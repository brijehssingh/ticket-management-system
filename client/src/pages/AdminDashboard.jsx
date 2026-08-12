import {
  CircleCheckBig,
  CircleDot,
  Clock3,
  BarChart3,
  Download,
  LayoutDashboard,
  PauseCircle,
  Settings,
  Ticket,
  UserRoundCog,
  Users,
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
import { getErrorMessage, priorityLabels, priorityOptions, statusLabels } from "../constants";

const defaultSettings = {
  showResolved: true,
  unassignedAlerts: true,
  defaultPriority: "all",
};

function readSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem("ticketflow-admin-settings")) };
  } catch {
    return defaultSettings;
  }
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedEngineers, setSelectedEngineers] = useState({});
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeView, setActiveView] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [engineerFilter, setEngineerFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [settings, setSettings] = useState(readSettings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      const [ticketsResponse, engineersResponse, usersResponse] = await Promise.all([
        api.get("/tickets/all"),
        api.get("/users/engineers"),
        api.get("/users"),
      ]);
      setTickets(ticketsResponse.data);
      setEngineers(engineersResponse.data);
      setUsers(usersResponse.data);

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
        const matchesResolvedPreference = settings.showResolved || statusFilter === "resolved" || ticket.status !== "resolved";
        const matchesEngineer = engineerFilter === "all"
          || (engineerFilter === "unassigned" && !ticket.assignedTo)
          || ticket.assignedTo?._id === engineerFilter;
        return (!search || searchableText.includes(search)) && matchesStatus && matchesPriority && matchesEngineer && matchesResolvedPreference;
      })
      .sort((first, second) => {
        const difference = new Date(second.updatedAt) - new Date(first.updatedAt);
        return sort === "latest" ? difference : -difference;
      });
  }, [tickets, query, statusFilter, priorityFilter, engineerFilter, sort, settings.showResolved]);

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

  function downloadTickets() {
    const escapeCell = (value) => {
      const text = String(value ?? "").replaceAll('"', '""');
      const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safeText}"`;
    };
    const rows = filteredTickets.map((ticket) => [
      ticket._id,
      ticket.title,
      ticket.createdBy?.name,
      statusLabels[ticket.status],
      priorityLabels[ticket.priority || "medium"],
      ticket.assignedTo?.name || "Unassigned",
      ticket.updatedAt,
    ]);
    const csv = [
      ["Ticket ID", "Subject", "Customer", "Status", "Priority", "Engineer", "Last Updated"],
      ...rows,
    ].map((row) => row.map(escapeCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ticketflow-tickets.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function saveSettings() {
    localStorage.setItem("ticketflow-admin-settings", JSON.stringify(settings));
    setPriorityFilter(settings.defaultPriority);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2500);
  }

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tickets", label: "All Tickets", icon: Ticket, count: tickets.length },
    { id: "users", label: "Users", icon: Users, count: users.filter((user) => user.role === "user").length },
    { id: "engineers", label: "Engineers", icon: UsersRound, count: engineers.length },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const pageCopy = {
    dashboard: ["Admin Dashboard", "A clear view of support volume, ownership, and progress."],
    tickets: ["All Tickets", "View, filter, and assign every ticket raised in the system."],
    users: ["Users", "Review the accounts that can raise support requests."],
    engineers: ["Support Engineers", "Review your team and their current ticket workload."],
    reports: ["Reports", "Live workload and ticket distribution from current system data."],
    settings: ["Dashboard Settings", "Choose how your admin ticket workspace behaves."],
  };

  return (
    <DashboardLayout
      title={pageCopy[activeView][0]}
      subtitle={pageCopy[activeView][1]}
      navigation={navigation}
      activeItem={activeView}
      onNavigate={setActiveView}
      notificationCount={settings.unassignedAlerts ? counts.unassigned : 0}
      onNotificationClick={() => {
        setActiveView("tickets");
        setEngineerFilter("unassigned");
      }}
      headerAction={["dashboard", "tickets"].includes(activeView) ? (
        <button className="btn min-h-11 rounded-xl border-violet-200 bg-white px-5 text-violet-700 hover:border-violet-300 hover:bg-violet-50" onClick={downloadTickets}>
          <Download size={17} /> Export CSV
        </button>
      ) : null}
    >
      <ErrorAlert message={error} onClose={() => setError("")} />

      {["dashboard", "tickets"].includes(activeView) && (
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

      {activeView === "users" && (
        loading ? (
          <LoadingState text="Loading users..." />
        ) : users.filter((item) => item.role === "user").length === 0 ? (
          <EmptyState title="No user accounts" text="New customer registrations will appear here." />
        ) : (
          <section className="page-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Tickets Raised</th><th className="px-5 py-3">Joined</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.filter((item) => item.role === "user").map((account) => (
                    <tr key={account._id} className="text-sm hover:bg-violet-50/30">
                      <td className="px-5 py-4 font-bold text-slate-800">{account.name}</td>
                      <td className="px-5 py-4 text-slate-500">{account.email}</td>
                      <td className="px-5 py-4"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold capitalize text-blue-700">{account.role}</span></td>
                      <td className="px-5 py-4 font-semibold text-slate-700">{tickets.filter((ticket) => ticket.createdBy?._id === account._id).length}</td>
                      <td className="px-5 py-4 text-slate-500">{account.createdAt ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(account.createdAt)) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      )}

      {activeView === "reports" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <section className="page-card p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600"><BarChart3 size={19} /></div><div><h2 className="font-bold text-slate-900">Status Distribution</h2><p className="text-xs text-slate-500">Share of all tickets</p></div></div>
            <div className="space-y-4">
              {Object.entries(statusLabels).map(([status, label]) => {
                const value = tickets.filter((ticket) => ticket.status === status).length;
                const percentage = tickets.length ? Math.round((value / tickets.length) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="mb-1.5 flex justify-between text-xs"><span className="font-semibold text-slate-600">{label}</span><span className="font-bold text-slate-800">{value} ({percentage}%)</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${percentage}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="page-card p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><CircleDot size={19} /></div><div><h2 className="font-bold text-slate-900">Priority Breakdown</h2><p className="text-xs text-slate-500">Current urgency mix</p></div></div>
            <div className="grid gap-3 sm:grid-cols-3">
              {priorityOptions.map((priority) => {
                const value = tickets.filter((ticket) => (ticket.priority || "medium") === priority).length;
                return <div key={priority} className="rounded-2xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">{priorityLabels[priority]}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p></div>;
              })}
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Engineer workload</p>
              <div className="space-y-3">
                {engineers.map((engineer) => (
                  <div key={engineer._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><span className="text-sm font-semibold text-slate-700">{engineer.name}</span><span className="text-xs font-bold text-violet-700">{tickets.filter((ticket) => ticket.assignedTo?._id === engineer._id && ticket.status !== "resolved").length} active</span></div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {activeView === "settings" && (
        <section className="page-card mx-auto max-w-3xl overflow-hidden">
          <div className="border-b border-slate-100 bg-violet-50/60 px-5 py-5 sm:px-7"><h2 className="font-bold text-slate-900">Ticket workspace preferences</h2><p className="mt-1 text-sm text-slate-500">These settings are saved in this browser.</p></div>
          <div className="space-y-6 p-5 sm:p-7">
            <label className="flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-slate-200 p-4">
              <div><p className="text-sm font-bold text-slate-800">Show resolved tickets</p><p className="mt-1 text-xs leading-5 text-slate-500">Keep completed work visible when All Statuses is selected.</p></div>
              <input type="checkbox" className="toggle toggle-primary" checked={settings.showResolved} onChange={(event) => setSettings({ ...settings, showResolved: event.target.checked })} />
            </label>
            <label className="flex cursor-pointer items-start justify-between gap-5 rounded-2xl border border-slate-200 p-4">
              <div><p className="text-sm font-bold text-slate-800">Unassigned ticket alerts</p><p className="mt-1 text-xs leading-5 text-slate-500">Show an alert dot when tickets need an engineer.</p></div>
              <input type="checkbox" className="toggle toggle-primary" checked={settings.unassignedAlerts} onChange={(event) => setSettings({ ...settings, unassignedAlerts: event.target.checked })} />
            </label>
            <label className="block rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-bold text-slate-800">Default priority filter</span>
              <p className="mt-1 text-xs text-slate-500">Apply this filter after saving preferences.</p>
              <select className="select select-bordered mt-3 w-full rounded-xl" value={settings.defaultPriority} onChange={(event) => setSettings({ ...settings, defaultPriority: event.target.value })}>
                <option value="all">All priorities</option>
                {priorityOptions.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}
              </select>
            </label>
            <div className="flex items-center justify-end gap-3">
              {settingsSaved && <span className="text-sm font-semibold text-emerald-600">Preferences saved</span>}
              <button className="btn btn-primary rounded-xl px-6" onClick={saveSettings}><Settings size={17} />Save Settings</button>
            </div>
          </div>
        </section>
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
