import { statusLabels } from "../constants";

const statusClasses = {
  unassigned: "status-unassigned",
  pending: "status-pending",
  in_progress: "status-progress",
  on_hold: "status-hold",
  resolved: "status-resolved",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-pill ${statusClasses[status] || "status-unassigned"}`}>
      {statusLabels[status] || status}
    </span>
  );
}
