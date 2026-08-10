import { statusLabels } from "../constants";

const statusClasses = {
  unassigned: "badge-neutral",
  pending: "badge-warning",
  in_progress: "badge-info",
  on_hold: "badge-secondary",
  resolved: "badge-success",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${statusClasses[status]} badge-outline font-semibold`}>
      {statusLabels[status] || status}
    </span>
  );
}
