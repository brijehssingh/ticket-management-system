import {
  Bell,
  LifeBuoy,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleStyle = {
  user: {
    label: "End User",
    icon: UserRound,
    accent: "bg-blue-600",
    soft: "bg-blue-50 text-blue-700",
  },
  admin: {
    label: "Administrator",
    icon: ShieldCheck,
    accent: "bg-violet-600",
    soft: "bg-violet-50 text-violet-700",
  },
  engineer: {
    label: "Support Engineer",
    icon: Wrench,
    accent: "bg-emerald-600",
    soft: "bg-emerald-50 text-emerald-700",
  },
};

export default function DashboardLayout({
  title,
  subtitle,
  navigation = [],
  activeItem,
  onNavigate,
  headerAction,
  notificationCount = 0,
  onNotificationClick,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const style = roleStyle[user.role] || roleStyle.user;
  const RoleIcon = style.icon;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function chooseNavigation(id) {
    onNavigate?.(id);
    setMobileOpen(false);
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200">
          <LifeBuoy size={21} />
        </div>
        <div>
          <p className="text-[17px] font-bold tracking-tight text-slate-900">TicketFlow</p>
          <p className="text-[11px] font-medium text-slate-400">Support workspace</p>
        </div>
      </div>

      <div className="px-4 pt-5">
        <div className={`flex items-center gap-3 rounded-xl px-3 py-3 ${style.soft}`}>
          <div className={`grid h-8 w-8 place-items-center rounded-lg text-white ${style.accent}`}>
            <RoleIcon size={17} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{style.label}</p>
            <p className="truncate text-[11px] opacity-70">{user.name}</p>
          </div>
        </div>
      </div>

      <nav className="mt-5 flex-1 space-y-1 px-4">
        {navigation.map((item) => {
          const Icon = item.icon;
          const selected = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${selected ? "sidebar-link-active" : ""}`}
              onClick={() => chooseNavigation(item.id)}
            >
              <Icon size={18} strokeWidth={selected ? 2.3 : 1.9} />
              <span>{item.label}</span>
              {item.count > 0 && (
                <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <button type="button" className="sidebar-link text-rose-600 hover:bg-rose-50" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f8fc] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] border-r border-slate-200/80 lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="absolute inset-y-0 left-0 w-[290px] max-w-[86vw] shadow-2xl">
            {sidebar}
            <button
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-20 items-center border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            className="mr-3 grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          <div className="hidden max-w-sm flex-1 md:block">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Search size={17} />
              <span>Manage support requests efficiently</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
              onClick={onNotificationClick}
              aria-label={notificationCount ? `${notificationCount} active tickets` : "No active ticket alerts"}
              title={notificationCount ? "Show active tickets" : "No active ticket alerts"}
            >
              <Bell size={19} />
              {notificationCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="flex items-center gap-3 rounded-xl p-1.5 pr-2">
              <div className={`grid h-9 w-9 place-items-center rounded-xl text-sm font-bold text-white ${style.accent}`}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-xs font-bold text-slate-800">{user.name}</p>
                <p className="text-[10px] font-medium capitalize text-slate-400">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Support center</p>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px]">{title}</h1>
                <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
              </div>
              {headerAction}
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
