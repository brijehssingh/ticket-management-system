import {
  CircleCheckBig,
  CircleDot,
  Clock3,
  PauseCircle,
  Plus,
  Send,
  Ticket,
  Bell,
  UserRound,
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
import { priorityLabels, priorityOptions, getErrorMessage, formatRelativeDate } from "../constants";
import { useAuth } from "../context/AuthContext";

const emptyForm = { title: "", description: "", priority: "medium" };

export default function UserDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [activeView, setActiveView] = useState("tickets");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadTickets() {
    try {
      setLoading(true);
      const response = await api.get("/tickets/my");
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
        const matchesSearch = !search || ticket.title.toLowerCase().includes(search) || ticket._id.toLowerCase().includes(search);
        const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === "all" || (ticket.priority || "medium") === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((first, second) => {
        const difference = new Date(second.updatedAt) - new Date(first.updatedAt);
        return sort === "latest" ? difference : -difference;
      });
  }, [tickets, query, statusFilter, priorityFilter, sort]);

  const notifications = useMemo(() => tickets
    .flatMap((ticket) => (ticket.statusHistory || []).map((item) => ({ ...item, ticket })))
    .sort((first, second) => new Date(second.changedAt) - new Date(first.changedAt)), [tickets]);

  async function createTicket(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/tickets", form);
      setTickets((currentTickets) => [response.data, ...currentTickets]);
      setForm(emptyForm);
      setSuccess("Ticket raised successfully. An admin can now assign it.");
      setActiveView("tickets");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  const counts = {
    pending: tickets.filter((ticket) => ["unassigned", "pending"].includes(ticket.status)).length,
    progress: tickets.filter((ticket) => ticket.status === "in_progress").length,
    hold: tickets.filter((ticket) => ticket.status === "on_hold").length,
    resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
  };

  const navigation = [
    { id: "tickets", label: "My Tickets", icon: Ticket, count: tickets.length },
    { id: "new", label: "New Ticket", icon: Plus },
    { id: "profile", label: "Profile", icon: UserRound },
    { id: "notifications", label: "Notifications", icon: Bell, count: notifications.length },
  ];

  const pageCopy = {
    tickets: ["My Tickets", "Track and manage all your support requests."],
    new: ["Raise a New Ticket", "Tell us what went wrong and our support team will take it from here."],
    profile: ["My Profile", "Review the account attached to your support requests."],
    notifications: ["Notifications", "A simple timeline of changes across your support requests."],
  };

  return (
    <DashboardLayout
      title={pageCopy[activeView][0]}
      subtitle={pageCopy[activeView][1]}
      navigation={navigation}
      activeItem={activeView}
      onNavigate={(item) => {
        setActiveView(item);
        setSuccess("");
      }}
      notificationCount={counts.pending + counts.progress}
      onNotificationClick={() => {
        setActiveView("notifications");
      }}
      headerAction={activeView === "tickets" ? (
        <button className="btn btn-primary min-h-11 rounded-xl px-5 shadow-lg shadow-blue-200" onClick={() => setActiveView("new")}>
          <Plus size={17} /> Raise New Ticket
        </button>
      ) : null}
    >
      <ErrorAlert message={error} onClose={() => setError("")} />
      {success && <div className="alert alert-success mb-5 text-sm"><span>{success}</span></div>}

      {activeView === "tickets" && (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="All Tickets" value={tickets.length} icon={Ticket} />
            <StatCard label="Open" value={counts.pending} icon={CircleDot} color="bg-amber-50 text-amber-600" />
            <StatCard label="In Progress" value={counts.progress} icon={Clock3} color="bg-violet-50 text-violet-600" />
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
            />
            {loading ? (
              <LoadingState />
            ) : filteredTickets.length === 0 ? (
              <EmptyState
                title={tickets.length ? "No matching tickets" : "No tickets yet"}
                text={tickets.length ? "Try changing your search or filters." : "Raise your first support ticket to get started."}
              />
            ) : (
              <TicketTable tickets={filteredTickets} role="user" onSelect={setSelectedTicket} />
            )}
          </section>
        </>
      )}

      {activeView === "new" && (
        <section className="page-card mx-auto max-w-3xl overflow-hidden">
          <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-5 sm:px-7">
            <h2 className="font-bold text-slate-900">What can we help you with?</h2>
            <p className="mt-1 text-sm text-slate-500">A clear title and description helps the engineer respond faster.</p>
          </div>
          <form className="space-y-5 p-5 sm:p-7" onSubmit={createTicket}>
            <label className="form-control">
              <span className="mb-2 text-sm font-semibold text-slate-700">Ticket subject</span>
              <input className="input input-bordered w-full rounded-xl" placeholder="Example: Cannot access my account" minLength={3} maxLength={100} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            </label>
            <label className="form-control">
              <span className="mb-2 text-sm font-semibold text-slate-700">Priority</span>
              <select className="select select-bordered w-full rounded-xl" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                {priorityOptions.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}
              </select>
            </label>
            <label className="form-control">
              <span className="mb-2 text-sm font-semibold text-slate-700">Description</span>
              <textarea className="textarea textarea-bordered min-h-40 w-full rounded-xl" placeholder="Explain what happened, what you expected, and any steps to reproduce it." minLength={10} maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
              <span className="mt-1 text-right text-xs text-slate-400">{form.description.length}/1000</span>
            </label>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" className="btn btn-ghost rounded-xl" onClick={() => setActiveView("tickets")}>Cancel</button>
              <button className="btn btn-primary rounded-xl px-6" disabled={submitting}>
                {submitting ? <span className="loading loading-spinner loading-sm" /> : <Send size={17} />}
                {submitting ? "Creating..." : "Submit Ticket"}
              </button>
            </div>
          </form>
        </section>
      )}

      {activeView === "profile" && (
        <section className="page-card mx-auto max-w-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-3xl font-bold text-white shadow-lg shadow-blue-200">{user.name.charAt(0).toUpperCase()}</div>
            <div>
              <h2 className="text-xl font-bold text-slate-950">{user.name}</h2>
              <p className="mt-1 text-sm text-slate-500">{user.email}</p>
              <span className="mt-3 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-blue-700">{user.role}</span>
            </div>
          </div>
          <div className="mt-7 grid gap-4 border-t border-slate-100 pt-7 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4"><p className="detail-label">Total requests</p><p className="mt-1 text-2xl font-bold text-slate-900">{tickets.length}</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="detail-label">Resolved requests</p><p className="mt-1 text-2xl font-bold text-slate-900">{counts.resolved}</p></div>
          </div>
        </section>
      )}

      {activeView === "notifications" && (
        <section className="page-card mx-auto max-w-4xl overflow-hidden">
          {notifications.length === 0 ? (
            <EmptyState title="No notifications yet" text="Ticket updates will appear here." />
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((item, index) => (
                <button key={`${item.ticket._id}-${item.changedAt}-${index}`} type="button" className="flex w-full items-start gap-4 p-4 text-left transition hover:bg-blue-50/40 sm:p-5" onClick={() => setSelectedTicket(item.ticket)}>
                  <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><Bell size={17} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><p className="font-bold text-slate-900">{item.ticket.title}</p><StatusBadge status={item.status} /></div>
                    <p className="mt-1 text-sm text-slate-500">{item.note || "Ticket status updated"}{item.changedBy?.name ? ` by ${item.changedBy.name}` : ""}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{formatRelativeDate(item.changedAt)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <TicketDetailsDrawer ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
    </DashboardLayout>
  );
}
