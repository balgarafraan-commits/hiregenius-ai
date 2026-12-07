export default function DashboardCard({ title, value, hint }) {
  return (
    <div className="card">
      <p className="text-sm text-muted">{title}</p>
      <p className="font-display mt-1 text-3xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
