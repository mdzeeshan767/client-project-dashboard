import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getProjectsApi,
  getTasksApi,
} from "../services/api";

import type { Project, Task } from "../types";

const Dashboard = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [projectData, taskData] =
          await Promise.all([
            getProjectsApi(),
            getTasksApi(),
          ]);

        setProjects((projectData as { projects?: Project[] }).projects || []);
        setTasks((taskData as { tasks?: Task[] }).tasks || []);
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const completed = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const review = tasks.filter(
    (task) => task.status === "REVIEW"
  ).length;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "TODO":
        return "To Do";
      case "IN_PROGRESS":
        return "In Progress";
      case "REVIEW":
        return "Review";
      case "DONE":
        return "Completed";
      default:
        return status;
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "LOW":
        return "Low";
      case "MEDIUM":
        return "Medium";
      case "HIGH":
        return "High";
      case "CRITICAL":
        return "Critical";
      default:
        return priority;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* HERO */}
      <section className="dashboard-hero">
        <div>
          <span className="dashboard-kicker">
            OVERVIEW
          </span>

          <h2>Dashboard</h2>

          <p>
            Here's what's happening across your
            projects and tasks.
          </p>
        </div>

        <div className="hero-actions">
          <button
            className="secondary-button"
            onClick={() => navigate("/projects")}
          >
            View Projects
          </button>

          <button
            className="primary-button"
            onClick={() => navigate("/tasks")}
          >
            View Tasks
            <span>→</span>
          </button>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-grid">
        <button
          className="stat-card clickable"
          onClick={() => navigate("/projects")}
        >
          <div className="stat-card-top">
            <span className="stat-label">
              Total Projects
            </span>
            <span className="stat-icon">▦</span>
          </div>

          <strong>{projects.length}</strong>

          <small>
            Active workspace projects
          </small>

          <span className="stat-link">
            View projects →
          </span>
        </button>

        <button
          className="stat-card clickable"
          onClick={() => navigate("/tasks")}
        >
          <div className="stat-card-top">
            <span className="stat-label">
              Total Tasks
            </span>
            <span className="stat-icon">✓</span>
          </div>

          <strong>{tasks.length}</strong>

          <small>
            Tasks across all projects
          </small>

          <span className="stat-link">
            View tasks →
          </span>
        </button>

        <button
          className="stat-card clickable"
          onClick={() => navigate("/tasks")}
        >
          <div className="stat-card-top">
            <span className="stat-label">
              In Progress
            </span>
            <span className="stat-icon">◷</span>
          </div>

          <strong>{inProgress}</strong>

          <small>
            Currently being worked on
          </small>

          <span className="stat-link">
            Open tasks →
          </span>
        </button>

        <button
          className="stat-card clickable"
          onClick={() => navigate("/tasks")}
        >
          <div className="stat-card-top">
            <span className="stat-label">
              Completed
            </span>
            <span className="stat-icon">✓</span>
          </div>

          <strong>{completed}</strong>

          <small>
            Successfully completed
          </small>

          <span className="stat-link">
            View progress →
          </span>
        </button>
      </section>

      {/* MAIN CONTENT */}
      <section className="dashboard-grid">
        {/* PROJECTS */}
        <div className="panel dashboard-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">
                WORKSPACE
              </span>

              <h3>Recent Projects</h3>

              <p>
                Your latest client projects
              </p>
            </div>

            <button
              className="panel-action"
              onClick={() => navigate("/projects")}
            >
              View all →
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▦</div>
              <strong>No projects yet</strong>
              <span>
                Projects will appear here once
                they are created.
              </span>
            </div>
          ) : (
            <div className="project-list">
              {projects.slice(0, 5).map((project) => (
                <button
                  className="project-row clickable-row"
                  key={project.id}
                  onClick={() =>
                    navigate(`/projects`)
                  }
                >
                  <div className="project-icon">
                    {project.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="project-info">
                    <strong>{project.name}</strong>

                    <span>
                      {project.description ||
                        "No description"}
                    </span>
                  </div>

                  <span
                    className={`status status-${project.status.toLowerCase()}`}
                  >
                    {project.status.replace(
                      "_",
                      " "
                    )}
                  </span>

                  <span className="row-arrow">
                    →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* TASKS */}
        <div className="panel dashboard-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">
                TASKS
              </span>

              <h3>Recent Tasks</h3>

              <p>
                Your current task workload
              </p>
            </div>

            <button
              className="panel-action"
              onClick={() => navigate("/tasks")}
            >
              View all →
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <strong>No tasks yet</strong>
              <span>
                Tasks will appear here once
                they are created.
              </span>
            </div>
          ) : (
            <div className="recent-task-list">
              {tasks.slice(0, 5).map((task) => (
                <button
                  className="recent-task-row"
                  key={task.id}
                  onClick={() =>
                    navigate("/tasks")
                  }
                >
                  <div className="task-check">
                    {task.status === "DONE"
                      ? "✓"
                      : "○"}
                  </div>

                  <div className="recent-task-info">
                    <strong>{task.title}</strong>

                    <span>
                      {task.project?.name ||
                        "Project task"}
                    </span>
                  </div>

                  <div className="task-meta">
                    <span
                      className={`priority priority-${task.priority.toLowerCase()}`}
                    >
                      {getPriorityLabel(
                        task.priority
                      )}
                    </span>

                    <span className="task-status-label">
                      {getStatusLabel(
                        task.status
                      )}
                    </span>
                  </div>

                  <span className="row-arrow">
                    →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* QUICK OVERVIEW */}
      <section className="panel overview-panel">
        <div className="panel-header">
          <div>
            <span className="panel-kicker">
              PROGRESS
            </span>

            <h3>Task Overview</h3>

            <p>
              Current distribution of your tasks
            </p>
          </div>

          <button
            className="panel-action"
            onClick={() => navigate("/tasks")}
          >
            Manage tasks →
          </button>
        </div>

        <div className="task-overview">
          <button
            onClick={() => navigate("/tasks")}
          >
            <strong>{pending}</strong>
            <span>To Do</span>
          </button>

          <button
            onClick={() => navigate("/tasks")}
          >
            <strong>{inProgress}</strong>
            <span>In Progress</span>
          </button>

          <button
            onClick={() => navigate("/tasks")}
          >
            <strong>{review}</strong>
            <span>Review</span>
          </button>

          <button
            onClick={() => navigate("/tasks")}
          >
            <strong>{completed}</strong>
            <span>Completed</span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;