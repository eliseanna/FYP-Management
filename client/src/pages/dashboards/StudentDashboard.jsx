import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpenText, FilePlus2 } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import DashboardShell from "../../components/layout/DashboardShell";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/proposals/my");
        setProposals(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const allocatedCount = proposals.filter(
    (proposal) => proposal.status === "allocated",
  ).length;
  const pendingCount = proposals.filter(
    (proposal) => proposal.status === "pending",
  ).length;

  return (
    <DashboardShell
      user={user}
      title={`Welcome back, ${user?.name}`}
      subtitle="Track your proposals, prepare new submissions, and monitor allocation progress from a single polished workspace."
      onLogout={logout}
    >
      {loading && <LoadingSpinner label="Loading student dashboard" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            <DashboardCard
              title="Total Proposals"
              description="All proposals submitted by you."
              value={proposals.length}
            />
            <DashboardCard
              title="Pending"
              description="Proposals awaiting allocation or review."
              value={pendingCount}
            />
            <DashboardCard
              title="Allocated"
              description="Proposals already matched to a supervisor."
              value={allocatedCount}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="surface p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Actions</p>
                  <h2 className="mt-2 text-4xl leading-tight">
                    Move your proposal workflow forward
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => navigate("/proposals")}
                  className="surface p-5 text-left"
                >
                  <BookOpenText className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 text-3xl leading-tight">My Proposals</h3>
                  <p className="mt-2 text-base">
                    Review history, status, and feedback in one place.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/proposals/new")}
                  className="surface p-5 text-left"
                >
                  <FilePlus2 className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-4 text-3xl leading-tight">New Proposal</h3>
                  <p className="mt-2 text-base">
                    Submit a fresh project idea for AI-assisted matching.
                  </p>
                </button>
              </div>
            </div>

            <div className="surface p-6">
              <p className="eyebrow">At a glance</p>
              <h2 className="mt-2 text-4xl leading-tight">Recent activity</h2>

              <div className="mt-5 space-y-4">
                {proposals.slice(0, 3).map((proposal) => (
                  <div key={proposal._id} className="soft-panel p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-2xl leading-tight">
                          {proposal.title}
                        </h3>
                        <p className="mt-1 text-base line-clamp-2">
                          {proposal.abstract}
                        </p>
                      </div>
                      <span className="chip">{proposal.status}</span>
                    </div>
                  </div>
                ))}

                {proposals.length === 0 && (
                  <div className="soft-panel p-4">
                    You have not submitted a proposal yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

export default StudentDashboard;
