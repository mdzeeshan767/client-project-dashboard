import { useEffect, useState } from "react";
import {
  getProjectsApi,
  getTasksApi,
  getUsersApi,
} from "../services/api";

interface Project {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  dueDate?: string | null;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
}

function AdminDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [projectsData, tasksData, usersData] =
          await Promise.all([
            getProjectsApi(),
            getTasksApi(),
            getUsersApi(),
          ]);

        setProjects(
          Array.isArray(projectsData)
            ? projectsData
            : projectsData &&
                typeof projectsData === "object" &&
                "projects" in projectsData &&
                Array.isArray(projectsData.projects)
              ? projectsData.projects
              : []
        );

        setTasks(
          Array.isArray(tasksData)
            ? tasksData
            : tasksData &&
                typeof tasksData === "object" &&
                "tasks" in tasksData &&
                Array.isArray(tasksData.tasks)
              ? tasksData.tasks
              : []
        );

        setUsers(
          Array.isArray(usersData)
            ? usersData
            : usersData &&
                typeof usersData === "object" &&
                "users" in usersData &&
                Array.isArray(usersData.users)
              ? usersData.users
              : []
        );
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const today = new Date();

  const overdueTasks = tasks.filter((task) => {
    if (!task.dueDate) {
      return false;
    }

    return new Date(task.dueDate) < today;
  });

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <p>Welcome to the Client Project Dashboard</p>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <p>
          Error: {error}
        </p>
      )}

      {!loading && !error && (
        <div>
          <div>
            <h2>Projects</h2>
            <p>{projects.length}</p>
          </div>

          <div>
            <h2>Total Tasks</h2>
            <p>{tasks.length}</p>
          </div>

          <div>
            <h2>Overdue Tasks</h2>
            <p>{overdueTasks.length}</p>
          </div>

          <div>
            <h2>Active Users</h2>
            <p>{users.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;