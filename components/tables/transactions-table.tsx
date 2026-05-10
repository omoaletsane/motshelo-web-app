type Transaction = {
  id: number;
  full_name: string;
  month_name: string;
  contribution: number;
  savings: number;
  payment: number;
  loan_taken: number;
  balance: number;
  loan_balance: number;
};

export function TransactionsTable({ rows }: { rows: Transaction[] }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Transactions</h2>
      <table>
        <thead>
          <tr>
            <th>Member</th>
            <th>Month</th>
            <th>Contribution</th>
            <th>Savings</th>
            <th>Payment</th>
            <th>Loan</th>
            <th>Loan Balance</th>
            <th>Balance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.full_name}</td>
              <td>{row.month_name}</td>
              <td>P{row.contribution.toFixed(2)}</td>
              <td>P{row.savings.toFixed(2)}</td>
              <td>P{row.payment.toFixed(2)}</td>
              <td>P{row.loan_taken.toFixed(2)}</td>
              <td>P{row.loan_balance.toFixed(2)}</td>
              <td>P{row.balance.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
