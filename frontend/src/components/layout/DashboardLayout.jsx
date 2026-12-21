
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function DashboardLayout({
  title,
  subtitle,
  navigation = [],
  children,
  actions,
  accent = "emerald",
}) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const colors = {
    emerald: {
      logo: "bg-emerald-400 text-slate-950",
      active: "bg-emerald-400/10 text-emerald-400",
      dot: "bg-emerald-400",
      avatar: "bg-emerald-500/15 text-emerald-400",
    },
    blue: {
      logo: "bg-blue-500 text-white",
      active: "bg-blue-500/10 text-blue-400",
      dot: "bg-blue-400",
      avatar: "bg-blue-500/15 text-blue-400",
    },
    violet: {
      logo: "bg-violet-500 text-white",
      active: "bg-violet-500/10 text-violet-400",
      dot: "bg-violet-400",
      avatar: "bg-violet-500/15 text-violet-400",
    },
  };

  const theme = colors[accent] || colors.emerald;

  const isActive = (item) => {
    if (item.active !== undefined) return item.active;
    return item.path === location.pathname;
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0b1220] px-5 py-6">
      <Link
        to="/"
        onClick={() => setSidebarOpen(false)}
        className="mb-10 flex items-center gap-3 px-2"
      >
        <div className={`rounded-xl p-2.5 ${theme.logo}`}>
          <BriefcaseBusiness size={23} />
        </div>

        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            JobTrack
          </h2>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
            Career platform
          </p>
        </div>
      </Link>

      <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          const className = `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
            active
              ? theme.active
              : "text-slate-400 hover:bg-slate-800 hover:text-white"
          }`;

          const content = (
            <>
              {Icon && <Icon size={19} />}
              <span>{item.label}</span>
              {active && (
                <span className={`ml-auto h-1.5 w-1.5 rounded-full ${theme.dot}`} />
              )}
            </>
          );

          return item.onClick ? (
            <button
              key={item.label}
              onClick={() => {
                item.onClick();
                setSidebarOpen(false);
              }}
              className={className}
            >
              {content}
            </button>
          ) : (
            <Link
              key={item.label}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={className}
            >
              {content}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <div className="mb-5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
          <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${theme.avatar}`}>
            {user?.role === "admin" ? (
              <ShieldCheck size={20} />
            ) : (
              <BriefcaseBusiness size={20} />
            )}
          </div>

          <p className="truncate text-sm font-semibold text-white">
            {user?.name || "JobTrack User"}
          </p>
          <p className="mt-1 text-xs capitalize text-slate-500">
            {user?.role || "Member"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080d18] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
          <div className="sticky top-0 h-screen">
            <SidebarContent />
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/70"
            />

            <aside className="relative h-full w-72 border-r border-slate-800">
              <button
                aria-label="Close sidebar"
                onClick={() => setSidebarOpen(false)}
                className="absolute right-3 top-4 z-10 rounded-lg p-2 text-slate-400 hover:bg-slate-800"
              >
                <X size={20} />
              </button>
              <SidebarContent />
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-slate-800/80 bg-[#080d18]/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open navigation"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden text-xs text-slate-500 sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {actions && (
              <div className="flex shrink-0 items-center gap-2">
                {actions}
              </div>
            )}
          </header>

          <div className="mx-auto w-full max-w-[1600px] p-5 sm:p-8 lg:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
