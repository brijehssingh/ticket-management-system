import { Headphones, LogOut, TicketCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-base-300 bg-base-100/95 backdrop-blur">
        <div className="navbar mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex-1 gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-content">
              <TicketCheck size={22} />
            </div>
            <div>
              <p className="font-bold leading-tight">TicketFlow</p>
              <p className="text-xs text-base-content/60">Support made simple</p>
            </div>
          </div>

          <div className="flex-none gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs capitalize text-base-content/60">{user.role}</p>
            </div>
            <div className="avatar placeholder">
              <div className="w-10 rounded-full bg-primary/10 text-primary">
                <span className="font-bold">{user.name.charAt(0).toUpperCase()}</span>
              </div>
            </div>
            <button className="btn btn-ghost btn-square" onClick={handleLogout} title="Log out">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-primary">
              <Headphones size={18} />
              <span className="text-sm font-semibold uppercase tracking-wider">Support center</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 text-base-content/65">{subtitle}</p>
          </div>
          <div className="badge badge-primary badge-outline gap-2 px-4 py-4 capitalize">
            {user.role} account
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}
