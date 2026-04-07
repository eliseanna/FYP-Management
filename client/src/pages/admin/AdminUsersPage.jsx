import { useContext, useEffect, useState } from "react";
import { Shield, Trash2, Users } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";
import DashboardShell from "../../components/layout/DashboardShell";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminUsersPage = () => {
  const { user, logout } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (userId, role) => {
    try {
      await api.patch(`/users/${userId}`, { role });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user role");
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Delete this user account?")) {
      return;
    }

    try {
      await api.delete(`/users/${userId}`);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <DashboardShell
      user={user}
      title="User Management"
      subtitle="Review user records, update roles, and remove invalid accounts."
      onLogout={logout}
      navItems={[
        { to: "/dashboard", label: "Overview", icon: Shield },
        { to: "/admin/users", label: "Users", icon: Users },
        { to: "/admin/matching", label: "AI Matching", icon: Shield },
        { to: "/admin/logs", label: "System Logs", icon: Shield },
      ]}
    >
      {loading && <LoadingSpinner label="Loading users" />}
      {error && (
        <div className="mb-4 border border-[#e8caca] bg-[#fdf3f3] px-4 py-3 text-[#8b3b3b]">
          {error}
        </div>
      )}

      {!loading && (
        <div className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-[#f2f2ef] text-left text-xs uppercase tracking-[0.2em] text-[#666666]">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t border-[var(--line)] text-sm"
                  >
                    <td className="px-5 py-4">{item.name}</td>
                    <td className="px-5 py-4">{item.email}</td>
                    <td className="px-5 py-4">
                      <select
                        className="field-input max-w-[160px] py-2"
                        value={item.role}
                        onChange={(event) =>
                          updateRole(item._id, event.target.value)
                        }
                      >
                        <option value="student">student</option>
                        <option value="supervisor">supervisor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        className="secondary-button border-[#e8caca] text-[#8b3b3b] hover:bg-[#fdf3f3]"
                        onClick={() => deleteUser(item._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};

export default AdminUsersPage;
