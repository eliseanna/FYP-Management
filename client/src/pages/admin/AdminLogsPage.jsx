import { useContext, useEffect, useState } from "react";
import { Activity, FileClock, UserCircle2 } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminLogsPage = () => {
  const { user, logout } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await api.get("/logs");
        setLogs(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load logs");
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  return (
    <DashboardShell
      user={user}
      title="System Activity Logs"
      subtitle="Review recent platform actions for traceability and administrative audit."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: Activity },
        { to: "/admin/users", label: "Users", icon: UserCircle2 },
        { to: "/admin/matching", label: "AI Matching", icon: Activity },
        { to: "/admin/logs", label: "System Logs", icon: FileClock },
      ]}
    >
      {loading && <LoadingSpinner label="Loading activity logs" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && (
        <div className="grid gap-4">
          {logs.map((log) => (
            <article key={log._id} className="surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-3xl leading-tight">{log.action}</h2>
                  <p className="mt-1 text-base">
                    {log.userId?.name || "Unknown user"} (
                    {log.userId?.role || "n/a"})
                  </p>
                </div>
                <span className="chip">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>

              <pre className="mt-3 overflow-x-auto border border-[var(--line)] bg-[#fcfcfb] p-3 text-xs text-[#444]">
                {JSON.stringify(log.details || {}, null, 2)}
              </pre>
            </article>
          ))}

          {logs.length === 0 && (
            <div className="surface p-6">No activity logs available yet.</div>
          )}
        </div>
      )}
    </DashboardShell>
  );
};

export default AdminLogsPage;
