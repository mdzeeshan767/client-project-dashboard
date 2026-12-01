
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import "./App.css";

import Dashboard from "./pages/Dashboard";
import Project from "./pages/Project";
import Task from "./pages/Task";
import Calendar from "./pages/Calendar";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import AdminDashboard from "./pages/AdminDashboard";

import Activity from "./pages/Activity";
import PMDashboard from './pages/PMDashboard'
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect login visits to the dashboard for the demo */}
        <Route
          path="/login"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* Main application */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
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

            {/* Project Manager */}
            <Route
              element={<ProtectedRoute allowedRoles={["PM"]} />}
            >
              <Route
                path="/pm"
                element={<PMDashboard />}
              />
            </Route>

            {/* Administration */}
            <Route
              element={<ProtectedRoute allowedRoles={["ADMIN"]} />}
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

        {/* Homepage and unknown URLs */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
