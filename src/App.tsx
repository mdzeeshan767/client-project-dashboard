import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import "./App.css";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Project from "./pages/Project";
import Task from "./pages/Task";
import Calendar from "./pages/Calendar";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import AdminDashboard from "./pages/AdminDashboard";
import PMDashboard from "./pages/PMDashboard";
import Activity from "./pages/Activity";

// Layout / Protection
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =====================================================
            PUBLIC ROUTES
        ===================================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* =====================================================
            PROTECTED APPLICATION
        ===================================================== */}

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            {/* =================================================
                WORKSPACE
            ================================================= */}

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/projects"
              element={<Project />}
            />

            <Route
              path="/tasks"
              element={<Task />}
            />

            <Route
              path="/calendar"
              element={<Calendar />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />
            <Route
  path="/activity"
  element={<Activity />}
/>

            {/* =================================================
                PROJECT MANAGER
            ================================================= */}

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["PM"]}
                />
              }
            >
              <Route
                path="/pm"
                element={<PMDashboard />}
              />
            </Route>

            {/* =================================================
                ADMINISTRATION
            ================================================= */}

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["ADMIN"]}
                />
              }
            >
              <Route
                path="/admin"
                element={<AdminDashboard />}
              />

              <Route
                path="/users"
                element={<Users />}
              />
            </Route>

          </Route>
        </Route>

        {/* =====================================================
            DEFAULT ROUTE
        ===================================================== */}

        <Route
          path="/"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />

        {/* =====================================================
            UNKNOWN ROUTES
        ===================================================== */}

        <Route
          path="*"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;