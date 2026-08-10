import { CircleCheckBig, Clock3, Plus, Send, Ticket, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorAlert, LoadingState } from "../components/States";
import TicketHistory from "../components/TicketHistory";
import { formatDate, getErrorMessage } from "../constants";

const emptyForm = { title: "", description: "" };

export default function UserDashboard() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);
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
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  const openCount = tickets.filter((ticket) => ticket.status !== "resolved").length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "resolved").length;

  return (
    <DashboardLayout
      title="My support tickets"
      subtitle="Raise a new issue and follow its progress from one place."
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total tickets" value={tickets.length} icon={Ticket} />
        <StatCard
          label="Open tickets"
          value={openCount}
          icon={Clock3}
          color="bg-warning/15 text-warning"
        />
        <StatCard
          label="Resolved"
          value={resolvedCount}
          icon={CircleCheckBig}
          color="bg-success/15 text-success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="page-card h-fit p-6 lg:sticky lg:top-28">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <Plus size={20} />
            </div>
            <div>
              <h2 className="font-bold">Raise a ticket</h2>
              <p className="text-xs text-base-content/55">Describe the problem clearly.</p>
            </div>
          </div>

          <ErrorAlert message={error} onClose={() => setError("")} />
          {success && (
            <div className="alert alert-success mb-5 text-sm">
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={createTicket}>
            <label className="form-control">
              <span className="label-text mb-2 font-semibold">Title</span>
              <input
                className="input input-bordered w-full focus:input-primary"
                placeholder="Example: Cannot access my account"
                minLength={3}
                maxLength={100}
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-2 font-semibold">Description</span>
              <textarea
                className="textarea textarea-bordered min-h-32 w-full focus:textarea-primary"
                placeholder="What happened, and what did you expect?"
                minLength={10}
                maxLength={1000}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                required
              />
              <span className="mt-1 text-right text-xs text-base-content/45">
                {form.description.length}/1000
              </span>
            </label>

            <button className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? <span className="loading loading-spinner loading-sm" /> : <Send size={17} />}
              {submitting ? "Creating..." : "Submit ticket"}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold">Recent tickets</h2>
              <p className="text-sm text-base-content/55">Only tickets created by you are shown.</p>
            </div>
          </div>

          {loading ? (
            <LoadingState />
          ) : tickets.length === 0 ? (
            <EmptyState title="No tickets yet" text="Use the form to raise your first support ticket." />
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <article key={ticket._id} className="page-card p-5 sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <StatusBadge status={ticket.status} />
                        <span className="text-xs text-base-content/45">#{ticket._id.slice(-6)}</span>
                      </div>
                      <h3 className="text-lg font-bold">{ticket.title}</h3>
                    </div>
                    <span className="text-xs text-base-content/50">{formatDate(ticket.createdAt)}</span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-base-content/70">
                    {ticket.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-base-200 px-3 py-2 text-sm">
                    <UserRound size={16} className="text-base-content/50" />
                    <span className="text-base-content/55">Engineer:</span>
                    <span className="font-semibold">
                      {ticket.assignedTo?.name || "Waiting for assignment"}
                    </span>
                  </div>

                  <TicketHistory history={ticket.statusHistory} />
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
