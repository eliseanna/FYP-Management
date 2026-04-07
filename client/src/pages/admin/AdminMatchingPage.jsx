import { useContext, useEffect, useMemo, useState } from "react";
import { Bot, CheckCircle2, Cpu, Search } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminMatchingPage = () => {
  const { user, logout } = useContext(AuthContext);
  const [proposals, setProposals] = useState([]);
  const [matches, setMatches] = useState([]);
  const [selectedProposalId, setSelectedProposalId] = useState("");
  const [selectedProposalDetails, setSelectedProposalDetails] = useState(null);
  const [matchedProposalStudentId, setMatchedProposalStudentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [allocatingSupervisorId, setAllocatingSupervisorId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedProposal = useMemo(
    () => proposals.find((proposal) => proposal._id === selectedProposalId),
    [selectedProposalId, proposals],
  );

  const loadProposals = async () => {
    try {
      const response = await api.get("/proposals");
      setProposals(response.data);
      if (response.data.length > 0 && !selectedProposalId) {
        setSelectedProposalId(response.data[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load proposals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProposals();
  }, []);

  const normalizeId = (value) => {
    if (!value) {
      return "";
    }

    if (typeof value === "string") {
      return value;
    }

    if (typeof value === "object") {
      return value._id || value.id || "";
    }

    return "";
  };

  const getStudentIdFromProposal = (proposal) => {
    if (!proposal) {
      return "";
    }

    const candidate = proposal.studentId ?? proposal.student;

    if (typeof candidate === "string") {
      return candidate;
    }

    if (candidate && typeof candidate === "object") {
      return candidate._id || candidate.id || "";
    }

    return "";
  };

  const runMatching = async () => {
    if (!selectedProposalId) {
      setError("Please select a proposal first");
      return;
    }

    setRunning(true);
    setError("");
    setMessage("");

    try {
      const [proposalResponse, matchResponse] = await Promise.all([
        api.get(`/proposals/${selectedProposalId}`),
        api.post(`/ai/match/${selectedProposalId}`),
      ]);

      setSelectedProposalDetails(proposalResponse.data);
      setMatchedProposalStudentId(matchResponse.data.studentId || "");
      setMatches(matchResponse.data.matches || []);

      if ((matchResponse.data.matches || []).length === 0) {
        setMessage("No suggestions returned for this proposal");
      }
    } catch (err) {
      setError(err.response?.data?.message || "AI matching failed");
    } finally {
      setRunning(false);
    }
  };

  const allocate = async (match) => {
    if (!selectedProposalId) {
      setError("Please select a proposal first");
      return;
    }

    setError("");
    setMessage("");
    setAllocatingSupervisorId(normalizeId(match?.supervisorId));

    try {
      // Fetch latest proposal detail at click-time so allocation does not depend on stale UI state.
      const proposalResponse = await api.get(
        `/proposals/${selectedProposalId}`,
      );
      const proposalForAllocation = proposalResponse.data;

      const proposalId =
        normalizeId(proposalForAllocation?._id) || selectedProposalId;
      const supervisorId = normalizeId(match?.supervisorId);
      const studentId =
        getStudentIdFromProposal(proposalForAllocation) ||
        normalizeId(matchedProposalStudentId) ||
        getStudentIdFromProposal(selectedProposalDetails) ||
        getStudentIdFromProposal(selectedProposal);

      if (!supervisorId) {
        setError(
          "Unable to create allocation: selected match has no valid supervisorId",
        );
        return;
      }

      if (!studentId) {
        setError(
          "Unable to create allocation: selected proposal does not include a valid studentId",
        );
        return;
      }

      await api.post("/allocations", {
        proposalId,
        supervisorId,
        studentId,
        matchScore: match.matchScore,
      });

      setMessage("Allocation created successfully");
      loadProposals();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create allocation");
    } finally {
      setAllocatingSupervisorId("");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="AI Matching Center"
      subtitle="Run supervisor matching for proposals and confirm allocations from ranked suggestions."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: Search },
        { to: "/admin/users", label: "Users", icon: Search },
        { to: "/admin/matching", label: "AI Matching", icon: Cpu },
        { to: "/admin/logs", label: "System Logs", icon: Search },
      ]}
    >
      {loading && <LoadingSpinner label="Loading proposals" />}

      {!loading && (
        <div className="grid gap-6">
          {error && (
            <div className="border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
              {error}
            </div>
          )}
          {message && (
            <div className="border border-[#c7e2c7] bg-[#f1faf1] px-4 py-3 text-[#2f6b3b]">
              {message}
            </div>
          )}

          <div className="surface p-6">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <label className="field-label">Select proposal</label>
                <select
                  className="field-input"
                  value={selectedProposalId}
                  onChange={(event) =>
                    setSelectedProposalId(event.target.value)
                  }
                >
                  {proposals.map((proposal) => (
                    <option key={proposal._id} value={proposal._id}>
                      {proposal.title} - {proposal.studentId?.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="primary-button self-end"
                onClick={runMatching}
                disabled={running}
              >
                <Bot className="h-4 w-4" />
                {running ? "Running..." : "Run AI Match"}
              </button>
            </div>
          </div>

          <div className="grid gap-4">
            {matches.map((match) => (
              <article key={match.supervisorId} className="surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm">Supervisor ID</p>
                    <h3 className="text-3xl leading-tight">
                      {match.supervisorId}
                    </h3>
                    <p className="mt-2 text-base">{match.reason}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="chip">Score: {match.matchScore}</span>
                    <button
                      type="button"
                      className="primary-button disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={() => allocate(match)}
                      disabled={
                        allocatingSupervisorId ===
                        normalizeId(match.supervisorId)
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {allocatingSupervisorId ===
                      normalizeId(match.supervisorId)
                        ? "Allocating..."
                        : "Allocate"}
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {matches.length === 0 && (
              <div className="surface p-6">
                Run the AI matcher to see ranked supervisor suggestions.
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

export default AdminMatchingPage;
