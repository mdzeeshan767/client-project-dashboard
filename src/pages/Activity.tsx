import { useEffect, useMemo, useState } from "react";
import { getProjectsApi, getTasksApi } from "../services/api";

interface Project {
  id: number;
  name: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Task {
  id: number;
  title: string;
  status: string;
  priority: string;
  createdAt?: string;
  updatedAt?: string;
  project?: {
    name: string;
  };
}

type ActivityItem = {
  id: string;
  type: "PROJECT" | "TASK";
  title: string;
  description: string;
  date: string;
};

const Activity = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PROJECT" | "TASK">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadActivity = async () => {
      try {
        setLoading(true);

        const [projectsData, tasksData] = await Promise.all([
          getProjectsApi(),
          getTasksApi(),
        ]);

        setProjects((projectsData as { projects?: Project[] }).projects || []);
        setTasks((tasksData as { tasks?: Task[] }).tasks || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load activity"
        );
      } finally {
        setLoading(false);
      }
    };

    loadActivity();
  }, []);

  const activities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];

    projects.forEach((project) => {
      if (project.updatedAt || project.createdAt) {
        items.push({
          id: `project-${project.id}`,
          type: "PROJECT",
          title: "Project activity",
          description: `${project.name} is currently ${project.status
            .replace("_", " ")
            .toLowerCase()}.`,
          date: project.updatedAt || project.createdAt || "",
        });
      }
    });

    tasks.forEach((task) => {
      if (task.updatedAt || task.createdAt) {
        items.push({
          id: `task-${task.id}`,
          type: "TASK",
          title: "Task activity",
          description: `${task.title} — ${task.status
            .replace("_", " ")
            .toLowerCase()}.`,
          date: task.updatedAt || task.createdAt || "",
        });
      }
    });

    return items.sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    );
  }, [projects, tasks]);

  const filteredActivities = activities.filter(
    (activity) =>
      filter === "ALL" || activity.type === filter
  );

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Unknown date";
    }

    return parsed.toLocaleString();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <span>Loading activity...</span>
      </div>
    );
  }

  return (
    <div className="activity-page">
      <section className="activity-hero">
        <div>
          <span className="dashboard-kicker">
            WORKSPACE HISTORY
          </span>

          <h2>Activity</h2>

          <p>
            Track recent project and task activity across
            your workspace.
          </p>
        </div>
      </section>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <section className="panel activity-panel">
        <div className="activity-toolbar">
          <div>
            <span className="panel-kicker">
              RECENT ACTIVITY
            </span>

            <h3>Workspace Timeline</h3>
          </div>

          <div className="activity-filters">
            <button
              type="button"
              className={filter === "ALL" ? "active" : ""}
              onClick={() => setFilter("ALL")}
            >
              All
            </button>

            <button
              type="button"
              className={filter === "PROJECT" ? "active" : ""}
              onClick={() => setFilter("PROJECT")}
            >
              Projects
            </button>

            <button
              type="button"
              className={filter === "TASK" ? "active" : ""}
              onClick={() => setFilter("TASK")}
            >
              Tasks
            </button>
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="empty-state">
            <strong>No activity found</strong>
            <span>
              Activity will appear here when projects and
              tasks are available.
            </span>
          </div>
        ) : (
          <div className="activity-timeline">
            {filteredActivities.map((activity) => (
              <div
                className="activity-item"
                key={activity.id}
              >
                <div className="activity-dot">
                  {activity.type === "PROJECT" ? "▦" : "✓"}
                </div>

                <div className="activity-content">
                  <div className="activity-top">
                    <strong>{activity.title}</strong>

                    <span>
                      {formatDate(activity.date)}
                    </span>
                  </div>

                  <p>{activity.description}</p>

                  <small>
                    {activity.type === "PROJECT"
                      ? "Project"
                      : "Task"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="activity-summary-grid">
        <div className="panel activity-summary-card">
          <span className="panel-kicker">
            PROJECT ACTIVITY
          </span>

          <strong>{projects.length}</strong>

          <p>Projects tracked</p>
        </div>

        <div className="panel activity-summary-card">
          <span className="panel-kicker">
            TASK ACTIVITY
          </span>

          <strong>{tasks.length}</strong>

          <p>Tasks tracked</p>
        </div>

        <div className="panel activity-summary-card">
          <span className="panel-kicker">
            TOTAL EVENTS
          </span>

          <strong>{activities.length}</strong>

          <p>Recent workspace events</p>
        </div>
      </section>
    </div>
  );
};

export default Activity;