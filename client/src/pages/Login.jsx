import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AuthContext from "../context/AuthContext";
import AuthShell from "../components/layout/AuthShell";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, error, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <AuthShell
      eyebrow="Access Portal"
      title="Sign in to your workspace"
      subtitle="Use your university account to manage proposals, supervision, and allocations from one modern dashboard."
      footer={
        <p>
          Need an account?{" "}
          <Link to="/register" className="font-semibold text-[var(--accent)]">
            Create one here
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="field-label">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
              placeholder="you@university.edu"
              required
            />
          </div>

          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="primary-button w-full disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export default Login;
