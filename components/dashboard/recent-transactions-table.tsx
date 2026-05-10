type RecentRow = {
  id: number;
  full_name: string;
  txn_year: number;
  month_id: number;
  month_name: string;
  contribution: number;
  savings: number;
  payment: number;
  loan_taken: number;
  balance: number;
  loan_balance: number;
};

function money(value: number) {
  return new Intl.NumberFormat('en-BW', {
    style: 'currency',
    currency: 'BWP',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export function RecentTransactionsTable({ rows }: { rows: RecentRow[] }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Recent Transactions</h2>
        <p className="text-sm text-slate-500">Latest posted member activity.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left">
              <th className="px-3 py-2 font-medium text-slate-600">Member</th>
              <th className="px-3 py-2 font-medium text-slate-600">Month</th>
              <th className="px-3 py-2 font-medium text-slate-600">Contribution</th>
              <th className="px-3 py-2 font-medium text-slate-600">Savings</th>
              <th className="px-3 py-2 font-medium text-slate-600">Payment</th>
              <th className="px-3 py-2 font-medium text-slate-600">Loan</th>
              <th className="px-3 py-2 font-medium text-slate-600">Balance</th>
              <th className="px-3 py-2 font-medium text-slate-600">Loan Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center text-slate-500">
                  No transactions yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-b last:border-b-0">
                  <td className="px-3 py-2">{row.full_name}</td>
                  <td className="px-3 py-2">
                    {row.month_name} {row.txn_year}
                  </td>
                  <td className="px-3 py-2">{money(row.contribution)}</td>
                  <td className="px-3 py-2">{money(row.savings)}</td>
                  <td className="px-3 py-2">{money(row.payment)}</td>
                  <td className="px-3 py-2">{money(row.loan_taken)}</td>
                  <td className="px-3 py-2">{money(row.balance)}</td>
                  <td className="px-3 py-2">{money(row.loan_balance)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}