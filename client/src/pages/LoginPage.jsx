import { ArrowRight, CheckCircle2, ShieldCheck, TicketCheck, Wrench, Mail, Lock } from "lucide-react";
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
    badge: "Customer",
  },
  {
    label: "Admin",
    email: "admin@demo.com",
    password: "Admin@123",
    icon: ShieldCheck,
    badge: "Control",
  },
  {
    label: "Engineer",
    email: "engineer@demo.com",
    password: "Engineer@123",
    icon: Wrench,
    badge: "Support",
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
    <div className="flex min-h-screen bg-slate-950 font-sans selection:bg-blue-500 selection:text-white">
      {/* Left Branding Section */}
      <section className="relative hidden w-1/2 overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-between border-r border-slate-800/60">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-600/30 blur-[120px]" />
        <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 border border-blue-500/30 shadow-inner shadow-blue-500/20 backdrop-blur-xl">
            <TicketCheck size={26} className="text-blue-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">TicketFlow</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-300 backdrop-blur-md">
            MERN Ticket Management System
          </div>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
            Smart ticketing for modern <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">engineering teams.</span>
          </h1>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            Centralize customer support, streamline engineer assignments, and track issue updates seamlessly.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-slate-800/80 pt-6 text-xs text-slate-500">
          <span>React • Tailwind • Express • MongoDB</span>
          <span>Protected Route Auth</span>
        </div>
      </section>

      {/* Right Form Section */}
      <section className="flex w-full items-center justify-center bg-slate-50 p-6 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Sign in</h2>
            <p className="mt-1.5 text-sm text-slate-500">Select a demo role or enter your credentials.</p>
          </div>

          {/* Interactive Role Cards */}
          <div className="mb-6 space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Quick Demo Select</label>
            <div className="grid grid-cols-3 gap-2.5">
              {demoAccounts.map((account) => {
                const Icon = account.icon;
                const selected = form.email === account.email;

                return (
                  <button
                    key={account.label}
                    type="button"
                    onClick={() => chooseAccount(account)}
                    className={`relative flex flex-col items-center justify-center rounded-2xl border p-3.5 transition-all duration-200 cursor-pointer ${
                      selected
                        ? "border-blue-600 bg-blue-50/60 text-blue-700 shadow-sm shadow-blue-600/10 ring-2 ring-blue-600"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100/50"
                    }`}
                  >
                    <Icon size={20} className={selected ? "text-blue-600" : "text-slate-400"} />
                    <span className="mt-1.5 text-xs font-bold">{account.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs font-semibold text-red-600 animate-in fade-in duration-200">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 shadow-sm"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 shadow-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-xs font-medium text-slate-400">
            Demo credentials auto-fill when selecting roles above.
          </p>

          <div className="relative my-8 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <span className="relative bg-slate-50 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              New Customer?
            </span>
          </div>

          <p className="text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}