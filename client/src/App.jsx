import { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthContext from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProposalList from "./pages/proposals/ProposalList";
import ProposalForm from "./pages/proposals/ProposalForm";
import ProposalDetail from "./pages/proposals/ProposalDetail";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import SupervisorDashboard from "./pages/dashboards/SupervisorDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import SupervisorReviewCenter from "./pages/supervisor/SupervisorReviewCenter";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminMatchingPage from "./pages/admin/AdminMatchingPage";
import AdminLogsPage from "./pages/admin/AdminLogsPage";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  const { user } = useContext(AuthContext);

  const DashboardRedirect = () => {
    if (!user) return <Navigate to="/login" />;
    switch (user.role) {
      case "student":
        return <StudentDashboard />;
      case "supervisor":
        return <SupervisorDashboard />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <Navigate to="/login" />;
    }
  };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardRedirect />
          </PrivateRoute>
        }
      />
      <Route
        path="/proposals"
        element={
          <PrivateRoute roles={["student"]}>
            <ProposalList />
          </PrivateRoute>
        }
      />
      <Route
        path="/proposals/new"
        element={
          <PrivateRoute roles={["student"]}>
            <ProposalForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/proposals/:id"
        element={
          <PrivateRoute roles={["student"]}>
            <ProposalDetail />
          </PrivateRoute>
        }
      />
      <Route
        path="/supervisor/reviews"
        element={
          <PrivateRoute roles={["supervisor"]}>
            <SupervisorReviewCenter />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <PrivateRoute roles={["admin"]}>
            <AdminUsersPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/matching"
        element={
          <PrivateRoute roles={["admin"]}>
            <AdminMatchingPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/logs"
        element={
          <PrivateRoute roles={["admin"]}>
            <AdminLogsPage />
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default App;
