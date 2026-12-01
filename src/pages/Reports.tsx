import { useEffect, useMemo, useState } from "react";
import { getProjectsApi, getTasksApi } from "../services/api";

interface Project {
  id: number;
  name: string;
  status: string;
}

interface Task {
  id: number;
  title: string;
  status: string;
  priority: string;
}

const Reports = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);

        const [projectsData, tasksData] = await Promise.all([
          getProjectsApi(),
          getTasksApi(),
        ]);

        setProjects(
          (projectsData as { projects?: Project[] }).projects || []
        );
        setTasks((tasksData as { tasks?: Task[] }).tasks || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load reports"
        );
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const stats = useMemo(() => {
    const completedTasks = tasks.filter(
      (task) => task.status === "DONE"
    ).length;

    const inProgressTasks = tasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length;

    const reviewTasks = tasks.filter(
      (task) => task.status === "REVIEW"
    ).length;

    const todoTasks = tasks.filter(
      (task) => task.status === "TODO"
    ).length;

    const activeProjects = projects.filter(
      (project) => project.status === "ACTIVE"
    ).length;

    const completedProjects = projects.filter(
      (project) => project.status === "COMPLETED"
    ).length;

    const planningProjects = projects.filter(
      (project) => project.status === "PLANNING"
    ).length;

    const onHoldProjects = projects.filter(
      (project) => project.status === "ON_HOLD"
    ).length;

    const completionRate =
      tasks.length > 0
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    return {
      completedTasks,
      inProgressTasks,
      reviewTasks,
      todoTasks,
      activeProjects,
      completedProjects,
      planningProjects,
      onHoldProjects,
      completionRate,
    };
  }, [projects, tasks]);

  const priorityStats = useMemo(() => {
    return {
      low: tasks.filter((task) => task.priority === "LOW").length,
      medium: tasks.filter((task) => task.priority === "MEDIUM").length,
      high: tasks.filter((task) => task.priority === "HIGH").length,
      critical: tasks.filter(
        (task) => task.priority === "CRITICAL"
      ).length,
    };
  }, [tasks]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <span>Loading reports...</span>
      </div>
    );
  }

  return (
    <div className="reports-page">
      {/* HEADER */}
      <section className="reports-hero">
        <div>
          <span className="dashboard-kicker">ANALYTICS</span>

          <h2>Reports</h2>

          <p>
            Get a clear overview of project progress and task
            performance.
          </p>
        </div>
      </section>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* MAIN STATS */}
      <section className="reports-stat-grid">
        <div className="panel reports-stat-card">
          <span className="panel-kicker">
            TOTAL PROJECTS
          </span>

          <strong>{projects.length}</strong>

          <p>Projects in workspace</p>
        </div>

        <div className="panel reports-stat-card">
          <span className="panel-kicker">
            TOTAL TASKS
          </span>

          <strong>{tasks.length}</strong>

          <p>Tasks across projects</p>
        </div>

        <div className="panel reports-stat-card">
          <span className="panel-kicker">
            COMPLETED TASKS
          </span>

          <strong>{stats.completedTasks}</strong>

          <p>Successfully completed</p>
        </div>

        <div className="panel reports-stat-card">
          <span className="panel-kicker">
            COMPLETION RATE
          </span>

          <strong>{stats.completionRate}%</strong>

          <p>Overall task completion</p>
        </div>
      </section>

      {/* TASK REPORT */}
      <section className="reports-grid">
        <div className="panel report-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">
                TASK PERFORMANCE
              </span>

              <h3>Task Status</h3>
            </div>
          </div>

          <div className="report-list">
            <div className="report-row">
              <div>
                <strong>To Do</strong>
                <span>{stats.todoTasks} tasks</span>
              </div>

              <b>{stats.todoTasks}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>In Progress</strong>
                <span>{stats.inProgressTasks} tasks</span>
              </div>

              <b>{stats.inProgressTasks}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>Review</strong>
                <span>{stats.reviewTasks} tasks</span>
              </div>

              <b>{stats.reviewTasks}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>Completed</strong>
                <span>{stats.completedTasks} tasks</span>
              </div>

              <b>{stats.completedTasks}</b>
            </div>
          </div>
        </div>

        {/* PRIORITY */}
        <div className="panel report-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">
                PRIORITY BREAKDOWN
              </span>

              <h3>Task Priority</h3>
            </div>
          </div>

          <div className="report-list">
            <div className="report-row">
              <div>
                <strong>Critical</strong>
                <span>Highest priority</span>
              </div>

              <b>{priorityStats.critical}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>High</strong>
                <span>High priority</span>
              </div>

              <b>{priorityStats.high}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>Medium</strong>
                <span>Normal priority</span>
              </div>

              <b>{priorityStats.medium}</b>
            </div>

            <div className="report-row">
              <div>
                <strong>Low</strong>
                <span>Low priority</span>
              </div>

              <b>{priorityStats.low}</b>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECT REPORT */}
      <section className="panel report-panel">
        <div className="panel-header">
          <div>
            <span className="panel-kicker">
              PROJECT OVERVIEW
            </span>

            <h3>Project Status</h3>
          </div>
        </div>

        <div className="project-report-grid">
          <div className="project-report-item">
            <span>Active</span>
            <strong>{stats.activeProjects}</strong>
          </div>

          <div className="project-report-item">
            <span>Planning</span>
            <strong>{stats.planningProjects}</strong>
          </div>

          <div className="project-report-item">
            <span>On Hold</span>
            <strong>{stats.onHoldProjects}</strong>
          </div>

          <div className="project-report-item">
            <span>Completed</span>
            <strong>{stats.completedProjects}</strong>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Reports;