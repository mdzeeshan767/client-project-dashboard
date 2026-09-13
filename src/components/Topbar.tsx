import { useNavigate } from "react-router-dom";
import { logoutApi } from "../services/api";
import { useAuthStore } from "../store/authStore";

const Topbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logoutApi();
    } finally {
      logout();
      navigate("/login");
    }
  };

  const roleLabel =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.role === "PM"
      ? "Project Manager"
      : "Developer";

  return (
    <header className="topbar">
      <div className="topbar-title">
        <span className="topbar-eyebrow">CLIENTFLOW</span>
        <h1>Workspace</h1>
      </div>

      <div className="topbar-right">
        <button
          className="notification"
          type="button"
          aria-label="Notifications"
        >
          <span>♢</span>
        </button>

        <div className="top-user">
          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="top-user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>

        <button
          className="logout-button"
          type="button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;