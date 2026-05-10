type DashboardCardProps = {
  title: string;
  value: string;
  subtitle?: string;
};

export function DashboardCard({ title, value, subtitle }: DashboardCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold tracking-tight text-slate-900">{value}</h3>
        {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      </div>
    </div>
  );
}