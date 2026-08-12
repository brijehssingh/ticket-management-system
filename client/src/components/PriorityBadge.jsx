import { priorityLabels } from "../constants";

const priorityClasses = {
  low: "bg-emerald-500",
  medium: "bg-amber-500",
  high: "bg-rose-500",
};

export default function PriorityBadge({ priority = "medium" }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-600">
      <span className={`h-1.5 w-1.5 rounded-full ${priorityClasses[priority] || priorityClasses.medium}`} />
      {priorityLabels[priority] || priorityLabels.medium}
    </span>
  );
}
