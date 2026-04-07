import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpenText, LayoutDashboard, Send } from "lucide-react";
import { useContext } from "react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";

const ProposalForm = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/proposals", {
        title: formData.title,
        abstract: formData.abstract,
        keywords: formData.keywords,
      });

      navigate("/proposals");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit proposal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell
      user={user || { role: "student" }}
      title="Submit Proposal"
      subtitle="Write a focused brief, add relevant keywords, and submit it for allocation."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { to: "/proposals", label: "My Proposals", icon: BookOpenText },
        { to: "/proposals/new", label: "New Proposal", icon: Send },
      ]}
    >
      <div className="surface p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Student workspace</p>
            <h1 className="mt-2 text-4xl leading-tight">Proposal Details</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/proposals")}
            className="secondary-button"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to list
          </button>
        </div>

        {error && (
          <div className="mb-5 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-5">
          <div>
            <label className="field-label">Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="field-input"
              placeholder="Intelligent FYP Allocation System"
              required
            />
          </div>

          <div>
            <label className="field-label">Abstract</label>
            <textarea
              name="abstract"
              value={formData.abstract}
              onChange={handleChange}
              rows="8"
              className="field-input resize-none"
              placeholder="Describe the problem, method, and expected outcome..."
              required
            />
          </div>

          <div>
            <label className="field-label">Keywords</label>
            <input
              name="keywords"
              value={formData.keywords}
              onChange={handleChange}
              className="field-input"
              placeholder="AI, education, scheduling, allocation"
              required
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="primary-button disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Submitting..." : "Submit Proposal"}
              {!loading && <Send className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate("/proposals")}
              className="secondary-button"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
};

export default ProposalForm;
