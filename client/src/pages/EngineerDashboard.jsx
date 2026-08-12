import {
  CircleCheckBig,
  CircleDot,
  Bell,
  BookOpen,
  Clock3,
  LayoutDashboard,
  PauseCircle,
  Ticket,
  UserRound,
  Wrench,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import { EmptyState, ErrorAlert, LoadingState } from "../components/States";
import TicketDetailsDrawer from "../components/TicketDetailsDrawer";
import TicketTable from "../components/TicketTable";
import TicketToolbar from "../components/TicketToolbar";
import StatusBadge from "../components/StatusBadge";
import { formatRelativeDate, getErrorMessage, nextStatusOptions, statusLabels } from "../constants";
import { useAuth } from "../context/AuthContext";

const knowledgeArticles = [
  { title: "Ticket workflow", text: "Start assigned tickets from Pending, move them to In Progress, use On Hold only when work is blocked, and resolve once verified." },
  { title: "Writing a useful update", text: "Record what you checked, what changed, and the next action. Short and specific updates are easier for customers to understand." },
  { title: "Priority guide", text: "High means service-blocking, Medium means important but usable, and Low means a minor issue or improvement request." },
];

export default function EngineerDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeView, setActiveView] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sort, setSort] = useState("latest");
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
    const search = query.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const searchableText = `${ticket.title} ${ticket._id} ${ticket.createdBy?.name || ""} ${ticket.createdBy?.email || ""}`.toLowerCase();
        const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === "all" || (ticket.priority || "medium") === priorityFilter;
        return (!search || searchableText.includes(search)) && matchesStatus && matchesPriority;
      })
      .sort((first, second) => {
        const difference = new Date(second.updatedAt) - new Date(first.updatedAt);
        return sort === "latest" ? difference : -difference;
      });
  }, [tickets, query, statusFilter, priorityFilter, sort]);

  const notifications = useMemo(() => tickets
    .flatMap((ticket) => (ticket.statusHistory || []).map((item) => ({ ...item, ticket })))
    .sort((first, second) => new Date(second.changedAt) - new Date(first.changedAt)), [tickets]);

  const counts = {
    pending: tickets.filter((ticket) => ticket.status === "pending").length,
    progress: tickets.filter((ticket) => ticket.status === "in_progress").length,
    hold: tickets.filter((ticket) => ticket.status === "on_hold").length,
    resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
  };

  async function changeStatus(ticketId, newStatus) {
    const requestKey = `${ticketId}-${newStatus}`;
    try {
      setSavingKey(requestKey);
      setError("");
      const response = await api.patch(`/tickets/${ticketId}/status`, { status: newStatus });
      setTickets((currentTickets) => currentTickets.map((ticket) => ticket._id === ticketId ? response.data : ticket));
      setSelectedTicket(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingKey("");
    }
  }

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tickets", label: "My Tickets", icon: Ticket, count: tickets.length },
    { id: "knowledge", label: "Knowledge Base", icon: BookOpen },
    { id: "notifications", label: "Notifications", icon: Bell, count: counts.pending + counts.progress },
    { id: "profile", label: "Profile", icon: UserRound },
  ];

  const pageCopy = {
    dashboard: ["Engineer Dashboard", "See your workload and move support requests toward resolution."],
    tickets: ["My Assigned Tickets", "Search, filter, and update the tickets assigned to you."],
    knowledge: ["Knowledge Base", "Quick support guidelines for consistent ticket handling."],
    notifications: ["Notifications", "Recent activity across your assigned ticket queue."],
    profile: ["Engineer Profile", "Your support account and current workload at a glance."],
  };

  return (
    <DashboardLayout
      title={pageCopy[activeView][0]}
      subtitle={pageCopy[activeView][1]}
      navigation={navigation}
      activeItem={activeView}
      onNavigate={setActiveView}
      notificationCount={counts.pending + counts.progress}
      onNotificationClick={() => {
        setActiveView("notifications");
      }}
    >
      <ErrorAlert message={error} onClose={() => setError("")} />

      {["dashboard", "tickets"].includes(activeView) && (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Assigned to Me" value={tickets.length} icon={Ticket} color="bg-emerald-50 text-emerald-600" />
            <StatCard label="Pending" value={counts.pending} icon={CircleDot} color="bg-amber-50 text-amber-600" />
            <StatCard label="In Progress" value={counts.progress} icon={Clock3} color="bg-violet-50 text-violet-600" />
            <StatCard label="On Hold" value={counts.hold} icon={PauseCircle} color="bg-sky-50 text-sky-600" />
            <StatCard label="Resolved" value={counts.resolved} icon={CircleCheckBig} color="bg-green-50 text-green-600" />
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
            />
            {loading ? (
              <LoadingState />
            ) : filteredTickets.length === 0 ? (
              <EmptyState title={tickets.length ? "No matching tickets" : "No assigned tickets"} text={tickets.length ? "Try changing your search or filters." : "Admin assignments will appear here."} />
            ) : (
              <TicketTable tickets={filteredTickets} role="engineer" onSelect={setSelectedTicket} />
            )}
          </section>
        </>
      )}

      {activeView === "profile" && (
        <section className="page-card mx-auto max-w-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-3xl font-bold text-white shadow-lg shadow-emerald-200">{user.name.charAt(0).toUpperCase()}</div>
            <div>
              <h2 className="text-xl font-bold text-slate-950">{user.name}</h2>
              <p className="mt-1 text-sm text-slate-500">{user.email}</p>
              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold capitalize text-emerald-700">{user.role}</span>
            </div>
          </div>
          <div className="mt-7 grid gap-4 border-t border-slate-100 pt-7 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4"><p className="detail-label">Assigned</p><p className="mt-1 text-2xl font-bold text-slate-900">{tickets.length}</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="detail-label">Active</p><p className="mt-1 text-2xl font-bold text-slate-900">{counts.pending + counts.progress + counts.hold}</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="detail-label">Resolved</p><p className="mt-1 text-2xl font-bold text-slate-900">{counts.resolved}</p></div>
          </div>
        </section>
      )}

      {activeView === "knowledge" && (
        <div className="grid gap-4 lg:grid-cols-3">
          {knowledgeArticles.map((article, index) => (
            <article key={article.title} className="page-card p-5 sm:p-6">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><BookOpen size={19} /></div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-emerald-600">Guide {index + 1}</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{article.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">{article.text}</p>
            </article>
          ))}
        </div>
      )}

      {activeView === "notifications" && (
        <section className="page-card mx-auto max-w-4xl overflow-hidden">
          {notifications.length === 0 ? (
            <EmptyState title="No notifications yet" text="Assigned ticket updates will appear here." />
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((item, index) => (
                <button key={`${item.ticket._id}-${item.changedAt}-${index}`} type="button" className="flex w-full items-start gap-4 p-4 text-left transition hover:bg-emerald-50/40 sm:p-5" onClick={() => setSelectedTicket(item.ticket)}>
                  <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Bell size={17} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><p className="font-bold text-slate-900">{item.ticket.title}</p><StatusBadge status={item.status} /></div>
                    <p className="mt-1 text-sm text-slate-500">{item.note || "Ticket status updated"}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{formatRelativeDate(item.changedAt)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <TicketDetailsDrawer ticket={selectedTicket} onClose={() => setSelectedTicket(null)}>
        {selectedTicket && (() => {
          const nextStatuses = nextStatusOptions[selectedTicket.status] || [];
          return (
            <>
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"><Wrench size={17} className="text-emerald-600" />Update status</div>
              {nextStatuses.length ? (
                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((newStatus) => {
                    const requestKey = `${selectedTicket._id}-${newStatus}`;
                    return (
                      <button key={newStatus} className={`btn btn-sm rounded-xl ${newStatus === "resolved" ? "btn-success" : "btn-primary"}`} disabled={Boolean(savingKey)} onClick={() => changeStatus(selectedTicket._id, newStatus)}>
                        {savingKey === requestKey && <span className="loading loading-spinner loading-xs" />}
                        Move to {statusLabels[newStatus]}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><CircleCheckBig size={18} />This ticket is resolved and final.</div>
              )}
            </>
          );
        })()}
      </TicketDetailsDrawer>
    </DashboardLayout>
  );
}
