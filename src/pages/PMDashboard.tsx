import { useEffect, useMemo, useState } from "react";
import {
  getProjectsApi,
  getTasksApi,
  updateTaskStatusApi,
} from "../services/api";

interface Project {
  id: number;
  name: string;
  description?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  managerId: number;
  manager?: {
    id: number;
    name: string;
    email: string;
  };
  tasks?: Task[];
}

interface Task {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  dueDate?: string | null;
  projectId: number;
  assignedToId?: number | null;
  assignedTo?: {
    id: number;
    name: string;
    email: string;
  } | null;
  project?: {
    id: number;
    name: string;
  };
}

const PMDashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectsResponse, tasksResponse] = await Promise.all([
        getProjectsApi(),
        getTasksApi(),
      ]);

      setProjects(
        (projectsResponse as { projects?: Project[] }).projects || []
      );
      setTasks((tasksResponse as { tasks?: Task[] }).tasks || []);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const statistics = useMemo(() => {
    return {
      totalProjects: projects.length,

      activeProjects: projects.filter(
        (project) => project.status === "ACTIVE"
      ).length,

      planningProjects: projects.filter(
        (project) => project.status === "PLANNING"
      ).length,

      onHoldProjects: projects.filter(
        (project) => project.status === "ON_HOLD"
      ).length,

      completedProjects: projects.filter(
        (project) => project.status === "COMPLETED"
      ).length,

      totalTasks: tasks.length,

      todoTasks: tasks.filter(
        (task) => task.status === "TODO"
      ).length,

      inProgressTasks: tasks.filter(
        (task) => task.status === "IN_PROGRESS"
      ).length,

      reviewTasks: tasks.filter(
        (task) => task.status === "REVIEW"
      ).length,

      completedTasks: tasks.filter(
        (task) => task.status === "DONE"
      ).length,
    };
  }, [projects, tasks]);

  const handleTaskStatusChange = async (
    taskId: number,
    status: string
  ) => {
    try {
      await updateTaskStatusApi(taskId, status);

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status,
              }
            : task
        )
      );
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Failed to update task status"
      );
    }
  };

  if (loading) {
    return (
      <div>
        <h1>Project Manager Dashboard</h1>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Project Manager Dashboard</h1>

      <p>
        Manage your projects, tasks and development progress.
      </p>

      {error && (
        <div>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* PROJECT OVERVIEW */}

      <section>
        <h2>Project Overview</h2>

        <div>
          <div>
            <h3>Total Projects</h3>
            <strong>{statistics.totalProjects}</strong>
          </div>

          <div>
            <h3>Active Projects</h3>
            <strong>{statistics.activeProjects}</strong>
          </div>

          <div>
            <h3>Planning</h3>
            <strong>{statistics.planningProjects}</strong>
          </div>

          <div>
            <h3>On Hold</h3>
            <strong>{statistics.onHoldProjects}</strong>
          </div>

          <div>
            <h3>Completed Projects</h3>
            <strong>{statistics.completedProjects}</strong>
          </div>
        </div>
      </section>

      {/* TASK OVERVIEW */}

      <section>
        <h2>Task Overview</h2>

        <div>
          <div>
            <h3>Total Tasks</h3>
            <strong>{statistics.totalTasks}</strong>
          </div>

          <div>
            <h3>To Do</h3>
            <strong>{statistics.todoTasks}</strong>
          </div>

          <div>
            <h3>In Progress</h3>
            <strong>{statistics.inProgressTasks}</strong>
          </div>

          <div>
            <h3>Review</h3>
            <strong>{statistics.reviewTasks}</strong>
          </div>

          <div>
            <h3>Completed</h3>
            <strong>{statistics.completedTasks}</strong>
          </div>
        </div>
      </section>

      {/* PROJECT LIST */}

      <section>
        <h2>Projects</h2>

        {projects.length === 0 ? (
          <p>No projects found.</p>
        ) : (
          <div>
            {projects.map((project) => (
              <div key={project.id}>
                <h3>{project.name}</h3>

                {project.description && (
                  <p>{project.description}</p>
                )}

                <p>
                  <strong>Status:</strong>{" "}
                  {project.status}
                </p>

                {project.startDate && (
                  <p>
                    <strong>Start:</strong>{" "}
                    {new Date(
                      project.startDate
                    ).toLocaleDateString()}
                  </p>
                )}

                {project.endDate && (
                  <p>
                    <strong>End:</strong>{" "}
                    {new Date(
                      project.endDate
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TASK LIST */}

      <section>
        <h2>Development Tasks</h2>

        {tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <div>
            {tasks.map((task) => (
              <div key={task.id}>
                <h3>{task.title}</h3>

                {task.description && (
                  <p>{task.description}</p>
                )}

                <p>
                  <strong>Project:</strong>{" "}
                  {task.project?.name ||
                    `Project #${task.projectId}`}
                </p>

                <p>
                  <strong>Priority:</strong>{" "}
                  {task.priority}
                </p>

                <p>
                  <strong>Developer:</strong>{" "}
                  {task.assignedTo?.name ||
                    "Not assigned"}
                </p>

                {task.dueDate && (
                  <p>
                    <strong>Due:</strong>{" "}
                    {new Date(
                      task.dueDate
                    ).toLocaleDateString()}
                  </p>
                )}

                <label>
                  <strong>Status: </strong>

                  <select
                    value={task.status}
                    onChange={(event) =>
                      handleTaskStatusChange(
                        task.id,
                        event.target.value
                      )
                    }
                  >
                    <option value="TODO">
                      To Do
                    </option>

                    <option value="IN_PROGRESS">
                      In Progress
                    </option>

                    <option value="REVIEW">
                      Review
                    </option>

                    <option value="DONE">
                      Completed
                    </option>
                  </select>
                </label>
              </div>
            ))}
          </div>
        )}
      </section>

      <button onClick={loadDashboard}>
        Refresh Dashboard
      </button>
    </div>
  );
};

export default PMDashboard;