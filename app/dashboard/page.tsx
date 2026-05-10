import { StatCard } from '@/components/dashboard/stat-card';

export default function DashboardPage() {
  const stats = [
    ['Total Members', '12'],
    ['Total Contributions', 'P6,000.00'],
    ['Outstanding Loans', 'P0.00'],
    ['Cash In Hand', 'P6,000.00'],
  ] as const;

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-slate-600">Overview of members, savings, loans, and cash position.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </section>
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold">Starter Notes</h3>
        <p className="mt-2 text-slate-600">
          Replace placeholder metrics with live Supabase queries after you configure the environment variables and run the SQL schema.
        </p>
      </section>
    </div>
  );
}
