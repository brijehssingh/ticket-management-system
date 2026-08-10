import { History } from "lucide-react";
import { formatDate } from "../constants";
import StatusBadge from "./StatusBadge";

export default function TicketHistory({ history = [] }) {
  if (!history.length) return null;

  return (
    <div className="collapse collapse-arrow mt-4 rounded-xl bg-base-200/70">
      <input type="checkbox" />
      <div className="collapse-title flex items-center gap-2 py-3 text-sm font-semibold">
        <History size={16} /> Status history ({history.length})
      </div>
      <div className="collapse-content">
        <div className="space-y-3 border-l-2 border-base-300 pl-4">
          {[...history].reverse().map((item, index) => (
            <div key={`${item.changedAt}-${index}`} className="text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="text-xs text-base-content/55">{formatDate(item.changedAt)}</span>
              </div>
              <p className="mt-1 text-base-content/70">
                {item.note} {item.changedBy?.name && `by ${item.changedBy.name}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
