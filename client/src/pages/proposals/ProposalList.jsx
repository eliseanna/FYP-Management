import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpenText, LayoutDashboard, PlusCircle } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import DashboardShell from "../../components/layout/DashboardShell";

const statusStyles = {
  pending: "status-pending",
  allocated: "status-allocated",
  rejected: "status-rejected",
};

const ProposalList = () => {
  const { user } = useContext(AuthContext);
  const { logout } = useContext(AuthContext);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProposals = async () => {
      try {
        const response = await api.get("/proposals/my");
        setProposals(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load proposals");
      } finally {
        setLoading(false);
      }
    };

    loadProposals();
  }, []);

  return (
    <DashboardShell
      user={user}
      title="My Proposals"
      subtitle="Review your submissions, current status, and matching progress in a focused list view."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { to: "/proposals", label: "My Proposals", icon: BookOpenText },
        { to: "/proposals/new", label: "New Proposal", icon: PlusCircle },
      ]}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Student workspace</p>
          <h1 className="mt-2 text-4xl leading-tight">Proposal Tracker</h1>
        </div>
        <Link to="/proposals/new" className="primary-button">
          <PlusCircle className="h-4 w-4" />
          New Proposal
        </Link>
      </div>

      {loading && <LoadingSpinner label="Loading your proposals" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-4">
          {proposals.length === 0 ? (
            <div className="surface p-8">No proposals submitted yet.</div>
          ) : (
            proposals.map((proposal) => (
              <article key={proposal._id} className="surface p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-[var(--accent)]">
                      <BookOpenText className="h-5 w-5" />
                      <h2 className="text-3xl leading-tight">
                        {proposal.title}
                      </h2>
                    </div>
                    <p className="mt-3 text-base">{proposal.abstract}</p>
                  </div>
                  <span
                    className={`chip ${statusStyles[proposal.status] || ""}`}
                  >
                    {proposal.status}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {(proposal.keywords || []).map((keyword) => (
                    <span
                      key={keyword}
                      className="chip normal-case tracking-normal"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                <div className="mt-5">
                  <Link
                    to={`/proposals/${proposal._id}`}
                    className="secondary-button"
                  >
                    Manage Proposal
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </DashboardShell>
  );
};

export default ProposalList;
