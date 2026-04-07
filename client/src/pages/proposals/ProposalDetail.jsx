import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";
import LoadingSpinner from "../../components/LoadingSpinner";

const ProposalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [proposal, setProposal] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isLocked = useMemo(() => proposal?.status === "allocated", [proposal]);

  useEffect(() => {
    const loadProposal = async () => {
      try {
        const response = await api.get(`/proposals/${id}`);
        setProposal(response.data);
        setFormData({
          title: response.data.title,
          abstract: response.data.abstract,
          keywords: (response.data.keywords || []).join(", "),
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load proposal");
      } finally {
        setLoading(false);
      }
    };

    loadProposal();
  }, [id]);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        title: formData.title,
        abstract: formData.abstract,
        keywords: formData.keywords,
      };

      const response = await api.patch(`/proposals/${id}`, payload);
      setProposal(response.data);
      setNotice("Proposal updated successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update proposal");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm("Delete this proposal? This action cannot be undone.")
    ) {
      return;
    }

    try {
      await api.delete(`/proposals/${id}`);
      navigate("/proposals");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete proposal");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="Proposal Details"
      subtitle="Review, edit, or delete your submission with full control over your proposal lifecycle."
      onLogout={logout}
    >
      {loading && <LoadingSpinner label="Loading proposal" />}

      {!loading && (
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/proposals" className="secondary-button">
              <ArrowLeft className="h-4 w-4" />
              Back to proposals
            </Link>
            <span className="chip">Status: {proposal?.status}</span>
          </div>

          {isLocked && (
            <div className="border border-[#ead9b3] bg-[#fcf7eb] px-4 py-3 text-[#805d18]">
              This proposal has already been allocated and can no longer be
              edited or deleted.
            </div>
          )}

          {notice && (
            <div className="border border-[#c7e2c7] bg-[#f1faf1] px-4 py-3 text-[#2f6b3b]">
              {notice}
            </div>
          )}
          {error && (
            <div className="border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="surface p-8">
            <div className="grid gap-5">
              <div>
                <label className="field-label">Title</label>
                <input
                  className="field-input"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={isLocked || saving}
                  required
                />
              </div>

              <div>
                <label className="field-label">Abstract</label>
                <textarea
                  className="field-input resize-none"
                  name="abstract"
                  value={formData.abstract}
                  onChange={handleChange}
                  rows="8"
                  disabled={isLocked || saving}
                  required
                />
              </div>

              <div>
                <label className="field-label">Keywords</label>
                <input
                  className="field-input"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleChange}
                  disabled={isLocked || saving}
                  required
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="primary-button disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isLocked || saving}
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save changes"}
                </button>

                <button
                  type="button"
                  className="secondary-button border-[#e8caca] text-[#8b3b3b] hover:bg-[#fdf3f3]"
                  disabled={isLocked || saving}
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete proposal
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
};

export default ProposalDetail;
