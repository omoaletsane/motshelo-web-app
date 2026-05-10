import { TransactionForm } from '@/components/forms/transaction-form';
import { TransactionsTable } from '@/components/tables/transactions-table';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function TransactionsPage() {
  const supabase = createAdminClient();

  const [{ data: members, error: membersError }, { data: rows, error: rowsError }] = await Promise.all([
    supabase.from('members').select('id, member_no, full_name').eq('is_active', true).order('member_no'),
    supabase
      .from('v_member_monthly_positions')
      .select(
        'id, member_id, full_name, txn_year, month_id, month_name, contribution, savings, payment, loan_taken, balance, loan_balance'
      )
      .order('txn_year', { ascending: false })
      .order('month_id', { ascending: false })
      .limit(50),
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Transactions</h2>

      {membersError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          Failed to load members: {membersError.message}
        </div>
      ) : (
        <TransactionForm members={members ?? []} />
      )}

      {rowsError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          Failed to load transactions: {rowsError.message}
        </div>
      ) : (
        <TransactionsTable rows={rows ?? []} />
      )}
    </div>
  );
}