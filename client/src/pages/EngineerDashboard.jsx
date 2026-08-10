import { CircleCheckBig, Clock3, ListFilter, Tickets, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorAlert, LoadingState } from "../components/States";
import TicketHistory from "../components/TicketHistory";
import {
  formatDate,
  getErrorMessage,
  nextStatusOptions,
  statusLabels,
  statusOptions,
} from "../constants";

export default function EngineerDashboard() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("all");
  const [savingKey, setSavingKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTickets() {
    try {
      setLoading(true);
      const response = await api.get("/tickets/assigned");
      setTickets(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  const filteredTickets = useMemo(() => {
    if (filter === "all") return tickets;
    return tickets.filter((ticket) => ticket.status === filter);
  }, [tickets, filter]);

  const activeCount = tickets.filter((ticket) =>
    ["pending", "in_progress", "on_hold"].includes(ticket.status),
  ).length;
  const onHoldCount = tickets.filter((ticket) => ticket.status === "on_hold").length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "resolved").length;

  async function changeStatus(ticketId, newStatus) {
    const requestKey = `${ticketId}-${newStatus}`;

    try {
      setSavingKey(requestKey);
      setError("");
      const response = await api.patch(`/tickets/${ticketId}/status`, { status: newStatus });
      setTickets((currentTickets) =>
        currentTickets.map((ticket) => (ticket._id === ticketId ? response.data : ticket)),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingKey("");
    }
  }

  return (
    <DashboardLayout
      title="Engineer workspace"
      subtitle="Work only on tickets currently assigned to you."
    >
      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Active work" value={activeCount} icon={Tickets} />
        <StatCard
          label="On hold"
          value={onHoldCount}
          icon={Clock3}
          color="bg-secondary/15 text-secondary"
        />
        <StatCard
          label="Resolved"
          value={resolvedCount}
          icon={CircleCheckBig}
          color="bg-success/15 text-success"
        />
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">Assigned tickets</h2>
          <p className="text-sm text-base-content/55">The server verifies every status change.</p>
        </div>

        <label className="input input-bordered flex items-center gap-2 bg-base-100">
          <ListFilter size={17} className="text-base-content/50" />
          <select
            className="grow bg-transparent text-sm outline-none"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statusOptions.slice(1).map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <LoadingState />
      ) : filteredTickets.length === 0 ? (
        <EmptyState
          title={tickets.length ? "No matching tickets" : "No assigned tickets"}
          text={tickets.length ? "Try a different status filter." : "Admin assignments will appear here."}
        />
      ) : (
        <div className="ticket-grid">
          {filteredTickets.map((ticket) => {
            const nextStatuses = nextStatusOptions[ticket.status] || [];

            return (
              <article key={ticket._id} className="page-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={ticket.status} />
                    <span className="text-xs text-base-content/45">#{ticket._id.slice(-6)}</span>
                  </div>
                  <span className="text-xs text-base-content/50">Updated {formatDate(ticket.updatedAt)}</span>
                </div>

                <h3 className="mt-4 text-lg font-bold">{ticket.title}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-base-content/70">
                  {ticket.description}
                </p>

                <div className="mt-4 rounded-xl bg-base-200 p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-base-content/45">Customer</p>
                  <p className="mt-1 font-semibold">{ticket.createdBy?.name}</p>
                  <p className="text-xs text-base-content/55">{ticket.createdBy?.email}</p>
                </div>

                <div className="mt-4 border-t border-base-300 pt-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Wrench size={17} className="text-primary" />
                    Update status
                  </div>

                  {nextStatuses.length ? (
                    <div className="flex flex-wrap gap-2">
                      {nextStatuses.map((newStatus) => {
                        const requestKey = `${ticket._id}-${newStatus}`;

                        return (
                          <button
                            key={newStatus}
                            className={`btn btn-sm ${newStatus === "resolved" ? "btn-success" : "btn-primary"}`}
                            disabled={Boolean(savingKey)}
                            onClick={() => changeStatus(ticket._id, newStatus)}
                          >
                            {savingKey === requestKey && (
                              <span className="loading loading-spinner loading-xs" />
                            )}
                            Move to {statusLabels[newStatus]}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="alert alert-success py-3 text-sm">
                      <CircleCheckBig size={18} />
                      <span>This ticket is resolved and final.</span>
                    </div>
                  )}
                </div>

                <TicketHistory history={ticket.statusHistory} />
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
