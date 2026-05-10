import { createAdminClient } from '@/lib/supabase/admin';

function money(value: number) {
  return new Intl.NumberFormat('en-BW', {
    style: 'currency',
    currency: 'BWP',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

type DistributionRow = {
  member_id: number;
  full_name: string;
  txn_year: number;
  balance_brought_forward: number;
  november_loan_balance: number;
  december_payment_required: number;
  december_loan_balance: number;
  distribution: number;
};

export default async function DistributionPage() {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('v_december_distribution')
    .select('*')
    .order('member_id', { ascending: true });

  const rows = (data ?? []) as DistributionRow[];

  const totals = rows.reduce(
    (acc, row) => {
      acc.balance_brought_forward += Number(row.balance_brought_forward ?? 0);
      acc.payment += Number(row.december_payment_required ?? 0);
      acc.loanBalance += Number(row.december_loan_balance ?? 0);
      acc.distribution += Number(row.distribution ?? 0);
      return acc;
    },
    { balance_brought_forward: 0, payment: 0, loanBalance: 0, distribution: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">December Distribution</h1>
        <p className="text-sm text-slate-500">
          Sheet-style December settlement based on November balances and outstanding loans.
        </p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          Failed to load distribution data: {error.message}
        </div>
      ) : (
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-3 py-2 font-medium text-slate-600">No.</th>
                  <th className="px-3 py-2 font-medium text-slate-600">Member</th>
                  <th className="px-3 py-2 font-medium text-slate-600">B/F</th>
                  <th className="px-3 py-2 font-medium text-slate-600">Payments</th>
                  <th className="px-3 py-2 font-medium text-slate-600">Loan Balance</th>
                  <th className="px-3 py-2 font-medium text-slate-600">Distribution</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-slate-500">
                      No November records found yet. Distribution will appear after November postings exist.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, index) => (
                    <tr key={row.member_id} className="border-b last:border-b-0">
                      <td className="px-3 py-2">{index + 1}</td>
                      <td className="px-3 py-2">{row.full_name}</td>
                      <td className="px-3 py-2">{money(row.balance_brought_forward)}</td>
                      <td className="px-3 py-2">{money(row.december_payment_required)}</td>
                      <td className="px-3 py-2">{money(row.december_loan_balance)}</td>
                      <td className="px-3 py-2">{money(row.distribution)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 ? (
                <tfoot>
                  <tr className="border-t bg-slate-50 font-semibold">
                    <td className="px-3 py-2" colSpan={2}>
                      Total
                    </td>
                    <td className="px-3 py-2">{money(totals.balance_brought_forward)}</td>
                    <td className="px-3 py-2">{money(totals.payment)}</td>
                    <td className="px-3 py-2">{money(totals.loanBalance)}</td>
                    <td className="px-3 py-2">{money(totals.distribution)}</td>
                  </tr>
                </tfoot>
              ) : null}
            </table>
          </div>
        </div>
      )}
    </div>
  );
}