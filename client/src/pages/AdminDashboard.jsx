import { CircleCheckBig, Clock3, ListFilter, Ticket, UserRoundCog, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorAlert, LoadingState } from "../components/States";
import TicketHistory from "../components/TicketHistory";
import { formatDate, getErrorMessage, statusLabels, statusOptions } from "../constants";

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [selectedEngineers, setSelectedEngineers] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      const [ticketsResponse, engineersResponse] = await Promise.all([
        api.get("/tickets/all"),
        api.get("/users/engineers"),
      ]);

      setTickets(ticketsResponse.data);
      setEngineers(engineersResponse.data);

      const currentAssignments = {};
      ticketsResponse.data.forEach((ticket) => {
        currentAssignments[ticket._id] = ticket.assignedTo?._id || "";
      });
      setSelectedEngineers(currentAssignments);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const filteredTickets = useMemo(() => {
    if (filter === "all") return tickets;
    return tickets.filter((ticket) => ticket.status === filter);
  }, [tickets, filter]);

  const pendingCount = tickets.filter((ticket) => ticket.status === "pending").length;
  const activeCount = tickets.filter((ticket) =>
    ["in_progress", "on_hold"].includes(ticket.status),
  ).length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "resolved").length;

  async function assignEngineer(ticketId) {
    const engineerId = selectedEngineers[ticketId];
    if (!engineerId) {
      setError("Please select an engineer first");
      return;
    }

    try {
      setSavingId(ticketId);
      setError("");
      const response = await api.patch(`/tickets/${ticketId}/assign`, { engineerId });
      setTickets((currentTickets) =>
        currentTickets.map((ticket) => (ticket._id === ticketId ? response.data : ticket)),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingId("");
    }
  }

  return (
    <DashboardLayout
      title="Admin dashboard"
      subtitle="See every ticket and assign the right engineer."
    >
      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All tickets" value={tickets.length} icon={Ticket} />
        <StatCard
          label="Pending"
          value={pendingCount}
          icon={Clock3}
          color="bg-warning/15 text-warning"
        />
        <StatCard
          label="Being handled"
          value={activeCount}
          icon={UsersRound}
          color="bg-info/15 text-info"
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
          <h2 className="text-xl font-bold">All support tickets</h2>
          <p className="text-sm text-base-content/55">Assignment immediately changes status to pending.</p>
        </div>

        <label className="input input-bordered flex items-center gap-2 bg-base-100">
          <ListFilter size={17} className="text-base-content/50" />
          <select
            className="grow bg-transparent text-sm outline-none"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statusOptions.map((status) => (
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
          title={tickets.length ? "No matching tickets" : "No tickets created"}
          text={tickets.length ? "Try a different status filter." : "User tickets will appear here."}
        />
      ) : (
        <div className="ticket-grid">
          {filteredTickets.map((ticket) => (
            <article key={ticket._id} className="page-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={ticket.status} />
                  <span className="text-xs text-base-content/45">#{ticket._id.slice(-6)}</span>
                </div>
                <span className="text-xs text-base-content/50">{formatDate(ticket.createdAt)}</span>
              </div>

              <h3 className="mt-4 text-lg font-bold">{ticket.title}</h3>
              <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-base-content/70">
                {ticket.description}
              </p>

              <div className="mt-4 rounded-xl bg-base-200 p-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-base-content/45">Raised by</p>
                <p className="mt-1 font-semibold">{ticket.createdBy?.name}</p>
                <p className="text-xs text-base-content/55">{ticket.createdBy?.email}</p>
              </div>

              <div className="mt-4 border-t border-base-300 pt-4">
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <UserRoundCog size={17} className="text-primary" />
                  {ticket.assignedTo ? "Reassign engineer" : "Assign engineer"}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    className="select select-bordered min-w-0 flex-1"
                    value={selectedEngineers[ticket._id] || ""}
                    disabled={ticket.status === "resolved"}
                    onChange={(event) =>
                      setSelectedEngineers({
                        ...selectedEngineers,
                        [ticket._id]: event.target.value,
                      })
                    }
                  >
                    <option value="">Select an engineer</option>
                    {engineers.map((engineer) => (
                      <option key={engineer._id} value={engineer._id}>
                        {engineer.name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-primary"
                    disabled={ticket.status === "resolved" || savingId === ticket._id}
                    onClick={() => assignEngineer(ticket._id)}
                  >
                    {savingId === ticket._id && <span className="loading loading-spinner loading-sm" />}
                    {ticket.assignedTo ? "Reassign" : "Assign"}
                  </button>
                </div>
                {ticket.status === "resolved" && (
                  <p className="mt-2 text-xs text-success">Resolved tickets are final.</p>
                )}
              </div>

              <TicketHistory history={ticket.statusHistory} />
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
