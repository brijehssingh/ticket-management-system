import { ArrowRight, CheckCircle2, ShieldCheck, TicketCheck, Wrench } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage, roleHome } from "../constants";
import { useAuth } from "../context/AuthContext";

const demoAccounts = [
  {
    label: "User",
    email: "user@demo.com",
    password: "User@123",
    icon: CheckCircle2,
  },
  {
    label: "Admin",
    email: "admin@demo.com",
    password: "Admin@123",
    icon: ShieldCheck,
  },
  {
    label: "Engineer",
    email: "engineer@demo.com",
    password: "Engineer@123",
    icon: Wrench,
  },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "user@demo.com", password: "User@123" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  function chooseAccount(account) {
    setForm({ email: account.email, password: account.password });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const loggedInUser = await login(form.email, form.password);
      navigate(roleHome[loggedInUser.role]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section className="hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary-content/15">
            <TicketCheck size={24} />
          </div>
          <span className="text-xl font-bold">TicketFlow</span>
        </div>

        <div className="max-w-xl">
          <div className="badge border-primary-content/30 bg-primary-content/10 text-primary-content">
            MERN Ticket Management
          </div>
          <h1 className="mt-6 text-5xl font-bold leading-tight">
            One simple place to manage every support request.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-primary-content/75">
            Users raise tickets, admins assign engineers, and engineers move each issue to resolution.
          </p>
        </div>

        <p className="text-sm text-primary-content/60">Built with React, DaisyUI, Express and MongoDB</p>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
          <div className="mb-8 lg:hidden">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-content">
              <TicketCheck size={24} />
            </div>
            <h1 className="text-3xl font-bold">Welcome to TicketFlow</h1>
          </div>

          <h2 className="text-3xl font-bold">Sign in</h2>
          <p className="mt-2 text-base-content/60">Choose a demo role or enter login details.</p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {demoAccounts.map((account) => {
              const Icon = account.icon;
              const selected = form.email === account.email;

              return (
                <button
                  key={account.label}
                  type="button"
                  className={`btn h-auto flex-col gap-2 rounded-xl py-3 ${selected ? "btn-primary" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"}`}
                  onClick={() => chooseAccount(account)}
                >
                  <Icon size={18} />
                  <span>{account.label}</span>
                </button>
              );
            })}
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error text-sm">{error}</div>}

            <label className="form-control w-full">
              <span className="label-text mb-2 font-semibold">Email</span>
              <input
                type="email"
                className="input input-bordered w-full rounded-xl focus:input-primary"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-2 font-semibold">Password</span>
              <input
                type="password"
                className="input input-bordered w-full rounded-xl focus:input-primary"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </label>

            <button className="btn btn-primary w-full rounded-xl shadow-lg shadow-blue-200" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : "Login"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-base-content/50">
            Demo passwords are filled automatically when you choose a role.
          </p>

          <div className="divider my-6 text-xs text-base-content/40">NEW CUSTOMER?</div>
          <p className="text-center text-sm text-base-content/65">
            Do not have an account?{" "}
            <Link to="/register" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
