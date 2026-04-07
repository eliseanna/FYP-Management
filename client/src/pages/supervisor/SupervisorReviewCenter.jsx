import { useContext, useEffect, useState } from "react";
import { ClipboardCheck, Save } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";
import LoadingSpinner from "../../components/LoadingSpinner";

const SupervisorReviewCenter = () => {
  const { user, logout } = useContext(AuthContext);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const response = await api.get("/allocations");
      const ownAllocations = response.data.filter(
        (item) => item.supervisorId?._id === user?._id,
      );
      setAllocations(ownAllocations);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load allocations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?._id]);

  const handleField = (allocationId, field, value) => {
    setAllocations((prev) =>
      prev.map((item) =>
        item._id === allocationId
          ? {
              ...item,
              proposalId: {
                ...item.proposalId,
                [field]: value,
              },
            }
          : item,
      ),
    );
  };

  const saveReview = async (allocation) => {
    setSavingId(allocation._id);
    setError("");

    try {
      await api.patch(`/proposals/${allocation.proposalId._id}`, {
        reviewScore: Number(allocation.proposalId.reviewScore || 0),
        reviewNotes: allocation.proposalId.reviewNotes || "",
        status: allocation.proposalId.status || "allocated",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save review");
    } finally {
      setSavingId("");
      load();
    }
  };

  const updateProfile = async () => {
    const newKeywords = window.prompt(
      "Update expertise keywords (comma separated):",
      (user?.expertiseKeywords || []).join(", "),
    );

    if (newKeywords === null) {
      return;
    }

    try {
      await api.put("/auth/profile", { expertiseKeywords: newKeywords });
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Supervisor Review Center"
      subtitle="Review assigned proposals, give feedback, and maintain your expertise profile."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: ClipboardCheck },
        {
          to: "/supervisor/reviews",
          label: "Review Center",
          icon: ClipboardCheck,
        },
      ]}
    >
      <div className="mb-5 flex items-center justify-between">
        <button
          type="button"
          className="secondary-button"
          onClick={updateProfile}
        >
          Update Expertise Keywords
        </button>
      </div>

      {loading && <LoadingSpinner label="Loading review center" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && (
        <div className="grid gap-5">
          {allocations.map((allocation) => (
            <article key={allocation._id} className="surface p-6">
              <h2 className="text-3xl leading-tight">
                {allocation.proposalId?.title}
              </h2>
              <p className="mt-1">Student: {allocation.studentId?.name}</p>
              <p className="mt-3 text-base">
                {allocation.proposalId?.abstract}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label">Review score (0-100)</label>
                  <input
                    className="field-input"
                    type="number"
                    min="0"
                    max="100"
                    value={allocation.proposalId?.reviewScore ?? ""}
                    onChange={(event) =>
                      handleField(
                        allocation._id,
                        "reviewScore",
                        event.target.value,
                      )
                    }
                  />
                </div>
                <div>
                  <label className="field-label">Status</label>
                  <select
                    className="field-input"
                    value={allocation.proposalId?.status || "allocated"}
                    onChange={(event) =>
                      handleField(allocation._id, "status", event.target.value)
                    }
                  >
                    <option value="allocated">allocated</option>
                    <option value="rejected">rejected</option>
                    <option value="pending">pending</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="field-label">Review notes</label>
                <textarea
                  className="field-input resize-none"
                  rows="4"
                  value={allocation.proposalId?.reviewNotes || ""}
                  onChange={(event) =>
                    handleField(
                      allocation._id,
                      "reviewNotes",
                      event.target.value,
                    )
                  }
                />
              </div>

              <button
                type="button"
                className="primary-button mt-5 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={() => saveReview(allocation)}
                disabled={savingId === allocation._id}
              >
                <Save className="h-4 w-4" />
                {savingId === allocation._id ? "Saving..." : "Save review"}
              </button>
            </article>
          ))}

          {allocations.length === 0 && (
            <div className="surface p-6">
              No allocated proposals found for your account.
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
};

export default SupervisorReviewCenter;
