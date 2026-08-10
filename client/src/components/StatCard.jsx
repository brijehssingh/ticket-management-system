export default function StatCard({ label, value, icon: Icon, color = "text-primary bg-primary/10" }) {
  return (
    <div className="page-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-base-content/60">{label}</p>
          <p className="mt-1 text-3xl font-bold">{value}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}
