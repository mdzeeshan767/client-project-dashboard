import { NavLink } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const Sidebar = () => {
  const { user } = useAuthStore();

  const isAdmin = user?.role === "ADMIN";
  const isPM = user?.role === "PM";

  return (
    <aside className="sidebar">
      {/* =====================================================
          LOGO
      ===================================================== */}

      <div className="sidebar-logo">
        <div className="logo-mark">CP</div>

        <div className="logo-text">
          <h2>ClientFlow</h2>
          <span>Project Dashboard</span>
        </div>
      </div>

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <nav className="sidebar-nav">

        {/* =====================
            WORKSPACE
        ===================== */}

        <div className="nav-section">
          <span className="nav-section-title">
            WORKSPACE
          </span>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">⌂</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/projects"
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">▦</span>
            <span>Projects</span>
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">✓</span>
            <span>Tasks</span>
          </NavLink>

          {/* CALENDAR */}
          <NavLink
            to="/calendar"
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">▣</span>
            <span>Calendar</span>
          </NavLink>
        </div>
        <NavLink
  to="/reports"
  className={({ isActive }) =>
    `nav-item ${isActive ? "active" : ""}`
  }
>
  <span className="nav-icon">▥</span>
  <span>Reports</span>
</NavLink>
<NavLink
  to="/activity"
  className={({ isActive }) =>
    `nav-item ${isActive ? "active" : ""}`
  }
>
  <span className="nav-icon">◉</span>
  <span>Activity</span>
</NavLink>

        {/* =====================
            PM MANAGEMENT
        ===================== */}

        {isPM && (
          <div className="nav-section">
            <span className="nav-section-title">
              MANAGEMENT
            </span>

            <NavLink
              to="/pm"
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">▤</span>
              <span>PM Dashboard</span>
            </NavLink>
          </div>
        )}

        {/* =====================
            ADMIN MANAGEMENT
        ===================== */}

        {isAdmin && (
          <div className="nav-section">
            <span className="nav-section-title">
              MANAGEMENT
            </span>

            <NavLink
              to="/users"
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">♙</span>
              <span>Users</span>
            </NavLink>

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">▤</span>
              <span>Admin Panel</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* =====================================================
          USER
      ===================================================== */}

      <div className="sidebar-bottom">
        <div className="sidebar-user">

          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong>
              {user?.name || "User"}
            </strong>

            <span>
              {user?.role === "ADMIN"
                ? "Administrator"
                : user?.role === "PM"
                ? "Project Manager"
                : "Developer"}
            </span>
          </div>

        </div>
      </div>
    </aside>
  );
};

export default Sidebar;