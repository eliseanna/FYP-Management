import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AuthContext from "../context/AuthContext";
import AuthShell from "../components/layout/AuthShell";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    expertiseKeywords: "",
  });
  const { register, error, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userData = {
      ...formData,
      expertiseKeywords: formData.expertiseKeywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k !== ""),
    };
    const success = await register(userData);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <AuthShell
      eyebrow="Create Account"
      title="Register for the FYP platform"
      subtitle="Create a student, supervisor, or admin account to work inside the supervision and allocation workflow."
      footer={
        <p>
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-[var(--accent)]">
            Return to sign in
          </Link>
        </p>
      }
    >
      <div className="surface p-8">
        {error && (
          <div className="mb-5 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-sm text-[#8b3b3b]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-5">
          <div>
            <label className="field-label">Full name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="field-input"
              placeholder="Huzaiz Khalid"
              required
            />
          </div>

          <div>
            <label className="field-label">Email address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="field-input"
              placeholder="you@university.edu"
              required
            />
          </div>

          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="field-input"
              placeholder="Create a secure password"
              required
            />
          </div>

          <div>
            <label className="field-label">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="field-input"
            >
              <option value="student">Student</option>
              <option value="supervisor">Supervisor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {formData.role === "supervisor" && (
            <div>
              <label className="field-label">Expertise keywords</label>
              <input
                type="text"
                name="expertiseKeywords"
                value={formData.expertiseKeywords}
                onChange={handleChange}
                className="field-input"
                placeholder="AI, Machine Learning, Web Development"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="primary-button w-full disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Creating account..." : "Register"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export default Register;
