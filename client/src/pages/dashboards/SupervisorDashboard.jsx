import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, ClipboardList, Sparkles } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import DashboardShell from "../../components/layout/DashboardShell";

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAllocations = async () => {
      try {
        const response = await api.get("/allocations");
        const ownAllocations = response.data.filter(
          (allocation) => allocation.supervisorId?._id === user?._id,
        );
        setAllocations(ownAllocations);
      } finally {
        setLoading(false);
      }
    };

    loadAllocations();
  }, [user?._id]);

  return (
    <DashboardShell
      user={user}
      title={`Welcome back, ${user?.name}`}
      subtitle="Review allocations and keep your expertise profile aligned with the subjects you supervise."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: ClipboardList },
        {
          to: "/supervisor/reviews",
          label: "Review Center",
          icon: ClipboardCheck,
        },
      ]}
    >
      {loading ? (
        <LoadingSpinner label="Loading supervisor allocations" />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            <DashboardCard
              title="Allocated Projects"
              description="Students currently assigned to you."
              value={allocations.length}
            />
            <DashboardCard
              title="Expertise Keywords"
              description="Keep your matching profile current."
              value={(user?.expertiseKeywords || []).length}
              actionLabel="Update Profile"
              onAction={() => navigate("/supervisor/reviews")}
            />
            <DashboardCard
              title="Review Queue"
              description="Projects waiting for your feedback."
              value={allocations.length}
              actionLabel="Open Review Center"
              onAction={() => navigate("/supervisor/reviews")}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="surface p-6">
              <p className="eyebrow">Profile</p>
              <h2 className="mt-2 text-4xl leading-tight">
                Your supervision focus
              </h2>

              <div className="mt-5 space-y-3">
                {(user?.expertiseKeywords || []).length > 0 ? (
                  user.expertiseKeywords.map((keyword) => (
                    <div
                      key={keyword}
                      className="soft-panel flex items-center gap-3 px-4 py-3"
                    >
                      <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                      {keyword}
                    </div>
                  ))
                ) : (
                  <div className="soft-panel p-4">
                    No expertise keywords have been added yet.
                  </div>
                )}
              </div>
            </div>

            <div className="surface p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Assigned work</p>
                  <h2 className="mt-2 text-4xl leading-tight">
                    Your allocated proposals
                  </h2>
                </div>
                <ClipboardList className="h-5 w-5 text-[var(--accent)]" />
              </div>

              <div className="mt-5 space-y-4">
                {allocations.map((allocation) => (
                  <div key={allocation._id} className="soft-panel p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-2xl leading-tight">
                          {allocation.proposalId?.title}
                        </h3>
                        <p className="mt-1 text-base">
                          {allocation.studentId?.name}
                        </p>
                      </div>
                      <span className="chip">{allocation.matchScore}</span>
                    </div>
                  </div>
                ))}

                {allocations.length === 0 && (
                  <div className="soft-panel p-4">
                    No allocated students yet.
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

export default SupervisorDashboard;
