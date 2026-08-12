import { ArrowRight, CheckCircle2, ShieldCheck, TicketCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage, roleHome } from "../constants";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await register(form.name, form.email, form.password);
      navigate("/user");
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
            Customer registration
          </div>
          <h1 className="mt-6 text-5xl font-bold leading-tight">
            Create an account and get the help you need.
          </h1>

          <div className="mt-8 space-y-4 text-primary-content/80">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} />
              <span>Raise and track your own tickets</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} />
              <span>Your password is securely hashed</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-primary-content/60">New registrations receive the User role</p>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
          <div className="mb-7">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <UserPlus size={24} />
            </div>
            <h2 className="text-3xl font-bold">Create your account</h2>
            <p className="mt-2 text-base-content/60">Enter your details to start raising tickets.</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error text-sm">{error}</div>}

            <label className="form-control w-full">
              <span className="label-text mb-2 font-semibold">Full name</span>
              <input
                type="text"
                name="name"
                className="input input-bordered w-full rounded-xl focus:input-primary"
                placeholder="Enter your name"
                minLength={2}
                maxLength={60}
                value={form.name}
                onChange={updateField}
                required
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-2 font-semibold">Email</span>
              <input
                type="email"
                name="email"
                className="input input-bordered w-full rounded-xl focus:input-primary"
                placeholder="you@example.com"
                value={form.email}
                onChange={updateField}
                required
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="form-control w-full">
                <span className="label-text mb-2 font-semibold">Password</span>
                <input
                  type="password"
                  name="password"
                  className="input input-bordered w-full rounded-xl focus:input-primary"
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  value={form.password}
                  onChange={updateField}
                  required
                />
              </label>

              <label className="form-control w-full">
                <span className="label-text mb-2 font-semibold">Confirm password</span>
                <input
                  type="password"
                  name="confirmPassword"
                  className="input input-bordered w-full rounded-xl focus:input-primary"
                  placeholder="Repeat password"
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={updateField}
                  required
                />
              </label>
            </div>

            <button className="btn btn-primary w-full rounded-xl shadow-lg shadow-blue-200" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : <UserPlus size={18} />}
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="divider my-6 text-xs text-base-content/40">ALREADY REGISTERED?</div>
          <p className="text-center text-sm text-base-content/65">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
