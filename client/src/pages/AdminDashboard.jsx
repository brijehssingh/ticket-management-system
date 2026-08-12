import {
  CircleCheckBig,
  CircleDot,
  Clock3,
  LayoutDashboard,
  PauseCircle,
  Ticket,
  UserRoundCog,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import { EmptyState, ErrorAlert, LoadingState } from "../components/States";
import TicketDetailsDrawer from "../components/TicketDetailsDrawer";
import TicketTable from "../components/TicketTable";
import TicketToolbar from "../components/TicketToolbar";
import { getErrorMessage } from "../constants";

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [selectedEngineers, setSelectedEngineers] = useState({});
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeView, setActiveView] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [engineerFilter, setEngineerFilter] = useState("all");
  const [sort, setSort] = useState("latest");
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

      const assignments = {};
      ticketsResponse.data.forEach((ticket) => {
        assignments[ticket._id] = ticket.assignedTo?._id || "";
      });
      setSelectedEngineers(assignments);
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
    const search = query.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const searchableText = `${ticket.title} ${ticket._id} ${ticket.createdBy?.name || ""} ${ticket.createdBy?.email || ""}`.toLowerCase();
        const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === "all" || (ticket.priority || "medium") === priorityFilter;
        const matchesEngineer = engineerFilter === "all"
          || (engineerFilter === "unassigned" && !ticket.assignedTo)
          || ticket.assignedTo?._id === engineerFilter;
        return (!search || searchableText.includes(search)) && matchesStatus && matchesPriority && matchesEngineer;
      })
      .sort((first, second) => {
        const difference = new Date(second.updatedAt) - new Date(first.updatedAt);
        return sort === "latest" ? difference : -difference;
      });
  }, [tickets, query, statusFilter, priorityFilter, engineerFilter, sort]);

  const counts = {
    unassigned: tickets.filter((ticket) => ticket.status === "unassigned").length,
    progress: tickets.filter((ticket) => ["pending", "in_progress"].includes(ticket.status)).length,
    hold: tickets.filter((ticket) => ticket.status === "on_hold").length,
    resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
  };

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
      setTickets((currentTickets) => currentTickets.map((ticket) => ticket._id === ticketId ? response.data : ticket));
      setSelectedTicket(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingId("");
    }
  }

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tickets", label: "All Tickets", icon: Ticket, count: tickets.length },
    { id: "engineers", label: "Engineers", icon: UsersRound, count: engineers.length },
  ];

  const pageCopy = {
    dashboard: ["Admin Dashboard", "A clear view of support volume, ownership, and progress."],
    tickets: ["All Tickets", "View, filter, and assign every ticket raised in the system."],
    engineers: ["Support Engineers", "Review your team and their current ticket workload."],
  };

  return (
    <DashboardLayout
      title={pageCopy[activeView][0]}
      subtitle={pageCopy[activeView][1]}
      navigation={navigation}
      activeItem={activeView}
      onNavigate={setActiveView}
      notificationCount={counts.unassigned}
      onNotificationClick={() => {
        setActiveView("tickets");
        setEngineerFilter("unassigned");
      }}
    >
      <ErrorAlert message={error} onClose={() => setError("")} />

      {activeView !== "engineers" && (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total Tickets" value={tickets.length} icon={Ticket} color="bg-violet-50 text-violet-600" />
            <StatCard label="Unassigned" value={counts.unassigned} icon={CircleDot} color="bg-amber-50 text-amber-600" />
            <StatCard label="Being Handled" value={counts.progress} icon={Clock3} color="bg-blue-50 text-blue-600" />
            <StatCard label="On Hold" value={counts.hold} icon={PauseCircle} color="bg-sky-50 text-sky-600" />
            <StatCard label="Resolved" value={counts.resolved} icon={CircleCheckBig} color="bg-emerald-50 text-emerald-600" />
          </div>

          <section className="page-card overflow-hidden">
            <TicketToolbar
              query={query}
              onQueryChange={setQuery}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              priority={priorityFilter}
              onPriorityChange={setPriorityFilter}
              sort={sort}
              onSortChange={setSort}
              extraFilter={(
                <select className="filter-select" value={engineerFilter} onChange={(event) => setEngineerFilter(event.target.value)}>
                  <option value="all">All engineers</option>
                  <option value="unassigned">Unassigned</option>
                  {engineers.map((engineer) => <option key={engineer._id} value={engineer._id}>{engineer.name}</option>)}
                </select>
              )}
            />
            {loading ? (
              <LoadingState />
            ) : filteredTickets.length === 0 ? (
              <EmptyState title={tickets.length ? "No matching tickets" : "No tickets created"} text={tickets.length ? "Try changing your search or filters." : "User tickets will appear here."} />
            ) : (
              <TicketTable tickets={filteredTickets} role="admin" onSelect={setSelectedTicket} />
            )}
          </section>
        </>
      )}

      {activeView === "engineers" && (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <StatCard label="Engineers" value={engineers.length} icon={UsersRound} color="bg-violet-50 text-violet-600" />
            <StatCard label="Assigned Tickets" value={tickets.filter((ticket) => ticket.assignedTo).length} icon={UserRoundCog} color="bg-blue-50 text-blue-600" />
            <StatCard label="Unassigned Tickets" value={counts.unassigned} icon={CircleDot} color="bg-amber-50 text-amber-600" />
          </div>
          {loading ? (
            <LoadingState text="Loading engineers..." />
          ) : engineers.length === 0 ? (
            <EmptyState title="No engineers found" text="Create an engineer account to begin assigning tickets." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {engineers.map((engineer) => {
                const assigned = tickets.filter((ticket) => ticket.assignedTo?._id === engineer._id);
                const active = assigned.filter((ticket) => ticket.status !== "resolved").length;
                return (
                  <article key={engineer._id} className="page-card p-5">
                    <div className="flex items-center gap-4">
                      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-lg font-bold text-white">{engineer.name.charAt(0).toUpperCase()}</div>
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-900">{engineer.name}</h3>
                        <p className="truncate text-xs text-slate-500">{engineer.email}</p>
                      </div>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                      <div><p className="detail-label">Assigned</p><p className="mt-1 text-xl font-bold text-slate-900">{assigned.length}</p></div>
                      <div><p className="detail-label">Active</p><p className="mt-1 text-xl font-bold text-slate-900">{active}</p></div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <TicketDetailsDrawer ticket={selectedTicket} onClose={() => setSelectedTicket(null)}>
        {selectedTicket && (
          <>
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
              <UserRoundCog size={17} className="text-violet-600" />
              {selectedTicket.assignedTo ? "Reassign engineer" : "Assign engineer"}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                className="select select-bordered min-w-0 flex-1 rounded-xl bg-white"
                value={selectedEngineers[selectedTicket._id] || ""}
                disabled={selectedTicket.status === "resolved"}
                onChange={(event) => setSelectedEngineers({ ...selectedEngineers, [selectedTicket._id]: event.target.value })}
              >
                <option value="">Select an engineer</option>
                {engineers.map((engineer) => <option key={engineer._id} value={engineer._id}>{engineer.name}</option>)}
              </select>
              <button className="btn btn-primary rounded-xl" disabled={selectedTicket.status === "resolved" || savingId === selectedTicket._id} onClick={() => assignEngineer(selectedTicket._id)}>
                {savingId === selectedTicket._id && <span className="loading loading-spinner loading-sm" />}
                {selectedTicket.assignedTo ? "Reassign" : "Assign"}
              </button>
            </div>
            {selectedTicket.status === "resolved" && <p className="mt-2 text-xs font-semibold text-emerald-600">Resolved tickets are final and cannot be reassigned.</p>}
          </>
        )}
      </TicketDetailsDrawer>
    </DashboardLayout>
  );
}
