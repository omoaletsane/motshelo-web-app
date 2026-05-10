import { DashboardCard } from '@/components/dashboard/dashboard-card';
import { RecentTransactionsTable } from '@/components/dashboard/recent-transactions-table';
import { createAdminClient } from '@/lib/supabase/admin';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-BW', {
    style: 'currency',
    currency: 'BWP',
    minimumFractionDigits: 2,
  }).format(value);
}

type PositionRow = {
  id: number;
  member_id: number;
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

export default async function HomePage() {
  const supabase = createAdminClient();

  const membersQuery = supabase
    .from('members')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const positionsQuery = supabase
    .from('v_member_monthly_positions')
    .select(
      'id, member_id, full_name, txn_year, month_id, month_name, contribution, savings, payment, loan_taken, balance, loan_balance'
    );

  const recentQuery = supabase
    .from('v_member_monthly_positions')
    .select(
      'id, member_id, full_name, txn_year, month_id, month_name, contribution, savings, payment, loan_taken, balance, loan_balance'
    )
    .order('txn_year', { ascending: false })
    .order('month_id', { ascending: false })
    .limit(10);

  const [membersResult, positionsResult, recentResult] = await Promise.all([
    membersQuery,
    positionsQuery,
    recentQuery,
  ]);

  const totalMembers = membersResult.count ?? 0;
  const positions = (positionsResult.data ?? []) as PositionRow[];
  const recentRows = (recentResult.data ?? []) as PositionRow[];

  const latestPerMember = new Map<number, PositionRow>();

  for (const row of positions) {
    const existing = latestPerMember.get(row.member_id);

    if (
      !existing ||
      row.txn_year > existing.txn_year ||
      (row.txn_year === existing.txn_year && row.month_id > existing.month_id)
    ) {
      latestPerMember.set(row.member_id, row);
    }
  }

  const latestRows = Array.from(latestPerMember.values());

  const totalSavings = latestRows.reduce(
    (sum, row) => sum + Number(row.balance ?? 0),
    0
  );

  const totalLoansOutstanding = latestRows.reduce(
    (sum, row) => sum + Number(row.loan_balance ?? 0),
    0
  );

  const cashInHand = positions.reduce(
    (sum, row) =>
      sum +
      Number(row.contribution ?? 0) +
      Number(row.savings ?? 0) +
      Number(row.payment ?? 0) -
      Number(row.loan_taken ?? 0),
    0
  );

  let thisMonthCollections = 0;

  if (positions.length > 0) {
    const latestYear = Math.max(...positions.map((r) => Number(r.txn_year)));
    const rowsForLatestYear = positions.filter(
      (r) => Number(r.txn_year) === latestYear
    );
    const latestMonth = Math.max(...rowsForLatestYear.map((r) => Number(r.month_id)));

    thisMonthCollections = rowsForLatestYear
      .filter((r) => Number(r.month_id) === latestMonth)
      .reduce(
        (sum, row) =>
          sum +
          Number(row.contribution ?? 0) +
          Number(row.savings ?? 0) +
          Number(row.payment ?? 0),
        0
      );
  }

  const hasError =
    membersResult.error || positionsResult.error || recentResult.error;

  if (hasError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
        <div>Failed to load dashboard data.</div>
        {membersResult.error ? <div>Members: {membersResult.error.message}</div> : null}
        {positionsResult.error ? <div>Positions: {positionsResult.error.message}</div> : null}
        {recentResult.error ? <div>Recent: {recentResult.error.message}</div> : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Live overview of your Motshelo system.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Active Members"
          value={String(totalMembers)}
          subtitle="Currently active group members"
        />
        <DashboardCard
          title="Total Savings"
          value={formatCurrency(totalSavings)}
          subtitle="Latest accrued balances across members"
        />
        <DashboardCard
          title="Loans Outstanding"
          value={formatCurrency(totalLoansOutstanding)}
          subtitle="Latest unpaid loan balances"
        />
        <DashboardCard
          title="Cash in Hand"
          value={formatCurrency(cashInHand)}
          subtitle="All postings net of loans issued"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <DashboardCard
          title="This Month's Collections"
          value={formatCurrency(thisMonthCollections)}
          subtitle="Contribution + savings + payments in latest month"
        />
        <DashboardCard
          title="Net Position"
          value={formatCurrency(totalSavings - totalLoansOutstanding)}
          subtitle="Total savings less outstanding loans"
        />
      </div>

      <RecentTransactionsTable rows={recentRows} />
    </div>
  );
}