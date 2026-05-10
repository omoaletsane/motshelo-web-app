import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { validateTransaction } from '@/lib/validations/transactions';

const FIRST_ROUND_MONTHS = [1, 2, 3, 4];
const FIRST_ROUND_MAX_PER_MEMBER = 2000;
const FIRST_ROUND_MAX_BORROWERS_PER_MONTH = 3;

function monthName(monthId: number) {
  return [
    '',
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ][monthId] ?? `Month ${monthId}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const member_id = Number(body.member_id);
    const txn_year = Number(body.txn_year);
    const month_id = Number(body.month_id);
    const contribution = Number(body.contribution ?? 500);
    const savings = Number(body.savings ?? 0);
    const payment = Number(body.payment ?? 0);
    const loan_taken = Number(body.loan_taken ?? 0);

    if (!member_id || !txn_year || !month_id) {
      return NextResponse.json(
        { message: 'member_id, txn_year, and month_id are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Check if row already exists for this member/month/year
    const { data: existingRow, error: existingError } = await supabase
      .from('member_transactions')
      .select('*')
      .eq('member_id', member_id)
      .eq('txn_year', txn_year)
      .eq('month_id', month_id)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json({ message: existingError.message }, { status: 500 });
    }

    // Fetch prior months only
    const { data: priorRows, error: priorError } = await supabase
      .from('member_transactions')
      .select('month_id, contribution, savings, payment, loan_taken')
      .eq('member_id', member_id)
      .eq('txn_year', txn_year)
      .lt('month_id', month_id)
      .order('month_id', { ascending: true });

    if (priorError) {
      return NextResponse.json({ message: priorError.message }, { status: 500 });
    }

    const expectedPreviousMonths = month_id - 1;
    const actualPreviousMonths = priorRows?.length ?? 0;

    if (month_id > 1 && actualPreviousMonths < expectedPreviousMonths) {
      return NextResponse.json(
        {
          message: `Please enter all previous months before posting ${monthName(month_id)} for this member.`,
        },
        { status: 400 }
      );
    }

    const previousBalance = (priorRows ?? []).reduce(
      (sum, row) => sum + Number(row.contribution ?? 0) + Number(row.savings ?? 0),
      0
    );

    const previousLoanBalance = (priorRows ?? []).reduce(
      (sum, row) => sum + Number(row.loan_taken ?? 0) - Number(row.payment ?? 0),
      0
    );

    const validation = validateTransaction({
      contribution,
      savings,
      payment,
      loanTaken: loan_taken,
      previousBalance,
      previousLoanBalance,
      monthId: month_id,
    });

    if (!validation.valid) {
      return NextResponse.json(
        {
          errors: validation.errors,
          debug: {
            previousBalance,
            previousLoanBalance,
            contribution,
            savings,
            payment,
            loan_taken,
            nextBalance: validation.nextBalance,
            nextLoanBalance: validation.nextLoanBalance,
          },
        },
        { status: 400 }
      );
    }

    // Get all rows in year except current row if updating
    let yearQuery = supabase
      .from('member_transactions')
      .select('id, member_id, month_id, contribution, savings, payment, loan_taken')
      .eq('txn_year', txn_year);

    const { data: yearRows, error: yearRowsError } = await yearQuery;

    if (yearRowsError) {
      return NextResponse.json({ message: yearRowsError.message }, { status: 500 });
    }

    const otherYearRows = (yearRows ?? []).filter((row) =>
      existingRow ? row.id !== existingRow.id : true
    );

    const existingCashInHand = otherYearRows.reduce(
      (sum, row) =>
        sum +
        Number(row.contribution ?? 0) +
        Number(row.savings ?? 0) +
        Number(row.payment ?? 0) -
        Number(row.loan_taken ?? 0),
      0
    );

    const resultingCashInHand =
      existingCashInHand + contribution + savings + payment - loan_taken;

    if (resultingCashInHand < 0) {
      return NextResponse.json(
        {
          message: 'This loan cannot be issued because it exceeds the group cash available.',
        },
        { status: 400 }
      );
    }

    if (FIRST_ROUND_MONTHS.includes(month_id) && loan_taken > 0) {
      const { data: memberFirstRoundLoans, error: memberFirstRoundError } = await supabase
        .from('member_transactions')
        .select('id, month_id, loan_taken')
        .eq('member_id', member_id)
        .eq('txn_year', txn_year)
        .in('month_id', FIRST_ROUND_MONTHS)
        .gt('loan_taken', 0);

      if (memberFirstRoundError) {
        return NextResponse.json({ message: memberFirstRoundError.message }, { status: 500 });
      }

      const alreadyHasAnotherFirstRoundLoan = (memberFirstRoundLoans ?? []).some(
        (row) => !existingRow || row.id !== existingRow.id
      );

      if (alreadyHasAnotherFirstRoundLoan) {
        return NextResponse.json(
          {
            message:
              'This member already received a first-round loan. Between January and April, each member may receive only one first-round loan.',
          },
          { status: 400 }
        );
      }

      const { data: monthBorrowers, error: monthBorrowersError } = await supabase
        .from('member_transactions')
        .select('id, member_id')
        .eq('txn_year', txn_year)
        .eq('month_id', month_id)
        .gt('loan_taken', 0);

      if (monthBorrowersError) {
        return NextResponse.json({ message: monthBorrowersError.message }, { status: 500 });
      }

      const borrowerIds = new Set(
        (monthBorrowers ?? [])
          .filter((row) => !existingRow || row.id !== existingRow.id)
          .map((row) => row.member_id)
      );

      // If current row itself has loan > 0, count this member too
      if (loan_taken > 0) {
        borrowerIds.add(member_id);
      }

      if (borrowerIds.size > FIRST_ROUND_MAX_BORROWERS_PER_MONTH) {
        return NextResponse.json(
          {
            message: `Only ${FIRST_ROUND_MAX_BORROWERS_PER_MONTH} members can borrow in ${monthName(month_id)} during the first round.`,
          },
          { status: 400 }
        );
      }

      if (loan_taken > FIRST_ROUND_MAX_PER_MEMBER) {
        return NextResponse.json(
          {
            message: `First-round loan cannot exceed P${FIRST_ROUND_MAX_PER_MEMBER.toFixed(2)} per member.`,
          },
          { status: 400 }
        );
      }
    }

    let savedRow: any = null;
    let dbError: any = null;
    let action = 'CREATE';

    if (existingRow) {
      action = 'UPDATE';

      const { data, error } = await supabase
        .from('member_transactions')
        .update({
          contribution,
          savings,
          payment,
          loan_taken,
        })
        .eq('id', existingRow.id)
        .select()
        .single();

      savedRow = data;
      dbError = error;
    } else {
      const { data, error } = await supabase
        .from('member_transactions')
        .insert([
          {
            member_id,
            txn_year,
            month_id,
            contribution,
            savings,
            payment,
            loan_taken,
          },
        ])
        .select()
        .single();

      savedRow = data;
      dbError = error;
    }

    if (dbError) {
      return NextResponse.json({ message: dbError.message }, { status: 500 });
    }

    await supabase.from('audit_logs').insert([
      {
        action,
        table_name: 'member_transactions',
        record_id: savedRow.id,
        details: {
          ...savedRow,
          computed_balance: validation.nextBalance,
          computed_loan_balance: validation.nextLoanBalance,
          resulting_cash_in_hand: resultingCashInHand,
        },
      },
    ]);

    return NextResponse.json({
      message: existingRow
        ? 'Transaction updated successfully.'
        : 'Transaction saved successfully.',
      transaction: savedRow,
      preview: {
        balance: validation.nextBalance,
        loan_balance: validation.nextLoanBalance,
        resulting_cash_in_hand: resultingCashInHand,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Unexpected server error.', error: String(error) },
      { status: 500 }
    );
  }
}