import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const member_id = Number(searchParams.get('member_id'));
    const txn_year = Number(searchParams.get('txn_year'));
    const month_id = Number(searchParams.get('month_id'));

    if (!member_id || !txn_year || !month_id) {
      return NextResponse.json(
        { message: 'member_id, txn_year, and month_id are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data: yearRows, error: yearRowsError } = await supabase
      .from('member_transactions')
      .select('member_id, month_id, contribution, savings, payment, loan_taken')
      .eq('txn_year', txn_year);

    if (yearRowsError) {
      return NextResponse.json({ message: yearRowsError.message }, { status: 500 });
    }

    const cashInHand = (yearRows ?? []).reduce(
      (sum, row) =>
        sum +
        Number(row.contribution ?? 0) +
        Number(row.savings ?? 0) +
        Number(row.payment ?? 0) -
        Number(row.loan_taken ?? 0),
      0
    );

    let maxLoanAllowed = Math.max(0, cashInHand);
    let borrowerSlotsLeft: number | null = null;
    let firstRoundStatus = 'Not applicable';

    if (FIRST_ROUND_MONTHS.includes(month_id)) {
      const { data: monthBorrowers, error: monthBorrowersError } = await supabase
        .from('member_transactions')
        .select('member_id')
        .eq('txn_year', txn_year)
        .eq('month_id', month_id)
        .gt('loan_taken', 0);

      if (monthBorrowersError) {
        return NextResponse.json({ message: monthBorrowersError.message }, { status: 500 });
      }

      const { data: memberFirstRoundLoans, error: memberFirstRoundError } = await supabase
        .from('member_transactions')
        .select('id')
        .eq('member_id', member_id)
        .eq('txn_year', txn_year)
        .in('month_id', FIRST_ROUND_MONTHS)
        .gt('loan_taken', 0);

      if (memberFirstRoundError) {
        return NextResponse.json({ message: memberFirstRoundError.message }, { status: 500 });
      }

      const borrowerCountThisMonth = new Set((monthBorrowers ?? []).map((r) => r.member_id)).size;
      borrowerSlotsLeft = Math.max(0, FIRST_ROUND_MAX_BORROWERS_PER_MONTH - borrowerCountThisMonth);

      if ((memberFirstRoundLoans ?? []).length > 0) {
        maxLoanAllowed = 0;
        firstRoundStatus = 'Member already received first-round loan.';
      } else if (borrowerSlotsLeft <= 0) {
        maxLoanAllowed = 0;
        firstRoundStatus = `No first-round borrower slots left in ${monthName(month_id)}.`;
      } else {
        maxLoanAllowed = Math.min(cashInHand, FIRST_ROUND_MAX_PER_MEMBER);
        firstRoundStatus = `Eligible for first-round loan in ${monthName(month_id)}.`;
      }
    }

    return NextResponse.json({
      member_id,
      txn_year,
      month_id,
      cash_in_hand: cashInHand,
      max_loan_allowed: maxLoanAllowed,
      borrower_slots_left: borrowerSlotsLeft,
      first_round_status: firstRoundStatus,
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'Unexpected server error.', error: String(error) },
      { status: 500 }
    );
  }
}