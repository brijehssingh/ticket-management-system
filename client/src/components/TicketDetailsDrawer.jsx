import { CalendarDays, Mail, UserRound, X } from "lucide-react";
import { formatDate } from "../constants";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";
import TicketHistory from "./TicketHistory";

export default function TicketDetailsDrawer({ ticket, onClose, children }) {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <button className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={onClose} aria-label="Close ticket details" />
      <aside className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-white shadow-2xl sm:max-w-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">Ticket details</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-500">#TKT-{ticket._id.slice(-6).toUpperCase()}</p>
          </div>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <h2 className="mt-4 text-xl font-bold leading-7 text-slate-950">{ticket.title}</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{ticket.description}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="detail-card">
              <UserRound size={17} />
              <div className="min-w-0">
                <p className="detail-label">Customer</p>
                <p className="truncate text-sm font-semibold text-slate-800">{ticket.createdBy?.name || "Unknown"}</p>
              </div>
            </div>
            <div className="detail-card">
              <Mail size={17} />
              <div className="min-w-0">
                <p className="detail-label">Customer email</p>
                <p className="truncate text-sm font-semibold text-slate-800">{ticket.createdBy?.email || "Not available"}</p>
              </div>
            </div>
            <div className="detail-card">
              <UserRound size={17} />
              <div className="min-w-0">
                <p className="detail-label">Assigned engineer</p>
                <p className="truncate text-sm font-semibold text-slate-800">{ticket.assignedTo?.name || "Waiting for assignment"}</p>
              </div>
            </div>
            <div className="detail-card">
              <CalendarDays size={17} />
              <div className="min-w-0">
                <p className="detail-label">Created</p>
                <p className="truncate text-sm font-semibold text-slate-800">{formatDate(ticket.createdAt)}</p>
              </div>
            </div>
          </div>

          {children && <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">{children}</div>}
          <TicketHistory history={ticket.statusHistory} />
        </div>
      </aside>
    </div>
  );
}
