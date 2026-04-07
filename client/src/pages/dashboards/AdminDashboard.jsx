import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, UsersRound, FileSearch, Activity } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import DashboardShell from "../../components/layout/DashboardShell";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [summary, setSummary] = useState({
    users: 0,
    proposals: 0,
    allocations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [usersResponse, proposalsResponse, allocationsResponse] =
          await Promise.all([
            api.get("/users"),
            api.get("/proposals"),
            api.get("/allocations"),
          ]);

        setSummary({
          users: usersResponse.data.length,
          proposals: proposalsResponse.data.length,
          allocations: allocationsResponse.data.length,
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load admin dashboard",
        );
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  return (
    <DashboardShell
      user={user}
      title={`Welcome, Admin ${user?.name}`}
      subtitle="Control users, allocations, and AI matching from a clean operational command center."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: ShieldCheck },
        { to: "/admin/users", label: "Users", icon: UsersRound },
        { to: "/admin/matching", label: "AI Matching", icon: FileSearch },
        { to: "/admin/logs", label: "System Logs", icon: Activity },
      ]}
    >
      {loading && <LoadingSpinner label="Loading admin dashboard" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            <DashboardCard
              title="Users"
              description="Registered students, supervisors, and admins."
              value={summary.users}
            />
            <DashboardCard
              title="Proposals"
              description="All submitted project proposals."
              value={summary.proposals}
            />
            <DashboardCard
              title="Allocations"
              description="Confirmed supervisor assignments."
              value={summary.allocations}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="surface p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Operations</p>
                  <h2 className="mt-2 text-4xl leading-tight">
                    Management actions
                  </h2>
                </div>
                <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <div className="soft-panel p-5">
                  <UsersRound className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 text-3xl leading-tight">Manage Users</h3>
                  <p className="mt-2 text-base">
                    Review and update student and supervisor accounts.
                  </p>
                  <button
                    type="button"
                    className="secondary-button mt-4"
                    onClick={() => navigate("/admin/users")}
                  >
                    Open Users
                  </button>
                </div>
                <div className="soft-panel p-5">
                  <FileSearch className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 text-3xl leading-tight">AI Matching</h3>
                  <p className="mt-2 text-base">
                    Run Gemini-assisted matching on proposals and review the
                    ranked output.
                  </p>
                  <button
                    type="button"
                    className="primary-button mt-4"
                    onClick={() => navigate("/admin/matching")}
                  >
                    Open Matching
                  </button>
                </div>
                <div className="soft-panel p-5 sm:col-span-2 xl:col-span-1">
                  <Activity className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 text-3xl leading-tight">System Logs</h3>
                  <p className="mt-2 text-base">
                    Inspect logged administrative actions and allocation
                    activity.
                  </p>
                  <button
                    type="button"
                    className="secondary-button mt-4"
                    onClick={() => navigate("/admin/logs")}
                  >
                    View Logs
                  </button>
                </div>
              </div>
            </div>

            <div className="surface p-6">
              <p className="eyebrow">Summary</p>
              <h2 className="mt-2 text-4xl leading-tight">
                System health snapshot
              </h2>

              <div className="mt-5 space-y-4">
                <div className="soft-panel p-4">
                  <p>Active accounts</p>
                  <p className="mt-2 text-4xl leading-none text-[var(--text)]">
                    {summary.users}
                  </p>
                </div>
                <div className="soft-panel p-4">
                  <p>Submitted proposals</p>
                  <p className="mt-2 text-4xl leading-none text-[var(--text)]">
                    {summary.proposals}
                  </p>
                </div>
                <div className="soft-panel p-4">
                  <p>Confirmed allocations</p>
                  <p className="mt-2 text-4xl leading-none text-[var(--text)]">
                    {summary.allocations}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

export default AdminDashboard;
