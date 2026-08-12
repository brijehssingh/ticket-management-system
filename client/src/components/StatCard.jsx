export default function StatCard({
  label,
  value,
  icon: Icon,
  color = "text-blue-600 bg-blue-50",
  helper,
}) {
  return (
    <div className="metric-card group">
      <div className={`metric-icon ${color}`}>
        <Icon size={19} strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-1 flex items-end gap-2">
          <p className="text-2xl font-bold leading-none tracking-tight text-slate-900">{value}</p>
          {helper && <span className="text-[11px] font-medium text-slate-400">{helper}</span>}
        </div>
      </div>
    </div>
  );
}
