import { Link, useLocation } from "react-router-dom";
import {
  BookOpenText,
  LayoutDashboard,
  LogOut,
  PenSquare,
  ShieldCheck,
  Users,
} from "lucide-react";

const navByRole = {
  student: [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/proposals", label: "My Proposals", icon: BookOpenText },
    { to: "/proposals/new", label: "New Proposal", icon: PenSquare },
  ],
  supervisor: [{ to: "/dashboard", label: "Overview", icon: LayoutDashboard }],
  admin: [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/dashboard", label: "Users", icon: Users },
    { to: "/dashboard", label: "Allocations", icon: ShieldCheck },
  ],
};

const DashboardShell = ({
  user,
  title,
  subtitle,
  children,
  onLogout,
  navItems: customNavItems,
}) => {
  const location = useLocation();
  const role = user?.role || "student";
  const navItems = customNavItems || navByRole[role] || navByRole.student;

  return (
    <div className="min-h-screen bg-[var(--bg)] fade-in">
      <div className="page-wrap">
        <header className="border-b border-[var(--line)] pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">FYP Platform</p>
              <h1 className="text-3xl sm:text-4xl">{title}</h1>
              <p className="mt-4 max-w-3xl">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="secondary-button"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          <nav className="mt-8 flex flex-wrap items-center gap-6 text-sm text-[var(--muted)]">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={label}
                  to={to}
                  className={`inline-flex items-center gap-2 border-b pb-1 transition ${active ? "border-[var(--accent)] text-[var(--text)]" : "border-transparent hover:text-[var(--text)]"}`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="pt-12">{children}</main>
      </div>
    </div>
  );
};

export default DashboardShell;
