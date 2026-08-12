import { ChevronRight, UserRound } from "lucide-react";
import { formatRelativeDate } from "../constants";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";

function ticketNumber(ticket) {
  return `#TKT-${ticket._id.slice(-6).toUpperCase()}`;
}

export default function TicketTable({ tickets, role, onSelect }) {
  const showCustomer = role !== "user";
  const showEngineer = role !== "engineer";

  return (
    <div className="table-shell">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[840px] border-collapse text-left">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Subject</th>
              {showCustomer && <th>Customer</th>}
              <th>Status</th>
              <th>Priority</th>
              {showEngineer && <th>Assigned To</th>}
              <th>Last Updated</th>
              <th aria-label="Open ticket" />
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket._id} onClick={() => onSelect(ticket)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onSelect(ticket)}>
                <td className="font-semibold text-slate-700">{ticketNumber(ticket)}</td>
                <td>
                  <p className="max-w-[270px] truncate font-semibold text-slate-800">{ticket.title}</p>
                </td>
                {showCustomer && (
                  <td>
                    <p className="max-w-32 truncate font-medium text-slate-700">{ticket.createdBy?.name || "Unknown"}</p>
                  </td>
                )}
                <td><StatusBadge status={ticket.status} /></td>
                <td><PriorityBadge priority={ticket.priority} /></td>
                {showEngineer && (
                  <td>
                    <div className="flex items-center gap-2 text-slate-600">
                      <UserRound size={15} className="text-slate-400" />
                      <span className="max-w-32 truncate">{ticket.assignedTo?.name || "Not assigned"}</span>
                    </div>
                  </td>
                )}
                <td className="whitespace-nowrap text-slate-500">{formatRelativeDate(ticket.updatedAt)}</td>
                <td><ChevronRight size={17} className="text-slate-400" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {tickets.map((ticket) => (
          <button key={ticket._id} type="button" className="mobile-ticket" onClick={() => onSelect(ticket)}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 text-left">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">{ticketNumber(ticket)}</p>
                <h3 className="mt-1 truncate text-sm font-bold text-slate-900">{ticket.title}</h3>
              </div>
              <ChevronRight size={18} className="mt-1 shrink-0 text-slate-400" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className="ml-auto text-xs text-slate-400">{formatRelativeDate(ticket.updatedAt)}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
