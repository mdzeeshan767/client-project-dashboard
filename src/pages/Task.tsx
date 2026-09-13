import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  createTaskApi,
  deleteTaskApi,
  getDevelopersApi,
  getProjectsApi,
  getTaskApi,
  getTasksApi,
  updateTaskApi,
  updateTaskStatusApi,
} from "../services/api";

import type {
  Project,
  Task,
  TaskStatus,
} from "../types";

import { getUser } from "../utils/auth";

interface User {
  id: number;
  name: string;
  email: string;
  role:
    | "ADMIN"
    | "PM"
    | "DEVELOPER";
}

const Tasks = () => {
  const [tasks, setTasks] =
    useState<Task[]>([]);

  const [projects, setProjects] =
    useState<Project[]>([]);

  const [developers, setDevelopers] =
    useState<User[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [showForm, setShowForm] =
    useState(false);

  const [showDetails, setShowDetails] =
    useState(false);

  const [editingTask, setEditingTask] =
    useState<Task | null>(null);

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const currentUser = getUser();

  /* =========================
     PERMISSIONS
  ========================= */

  const canManageTasks =
    currentUser?.role ===
      "ADMIN" ||
    currentUser?.role === "PM";

  /* =========================
     FORM STATE
  ========================= */

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [projectId, setProjectId] =
    useState("");

  const [assignedToId, setAssignedToId] =
    useState("");

  const [priority, setPriority] =
    useState("MEDIUM");

  const [status, setStatus] =
    useState("TODO");

  const [dueDate, setDueDate] =
    useState("");

  /* =========================
     LOAD TASKS
  ========================= */

  const loadTasks = async () => {
    try {
      const data =
        await getTasksApi();

      setTasks(data.tasks || []);
    } catch (error) {
      console.error(
        "Failed to load tasks:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load tasks"
      );
    }
  };

  /* =========================
     LOAD PROJECTS + DEVELOPERS
  ========================= */

  const loadFormData = async () => {
    try {
      /*
       * Developers do not need the developer list.
       * Only ADMIN and PM users can manage tasks,
       * so only they need projects + developers.
       */

      if (!canManageTasks) {
        setProjects([]);
        setDevelopers([]);
        return;
      }

      const [
        projectsData,
        developersData,
      ] = await Promise.all([
        getProjectsApi(),
        getDevelopersApi(),
      ]);

      setProjects(
        projectsData.projects || []
      );

      setDevelopers(
        developersData.users || []
      );
    } catch (error) {
      console.error(
        "Failed to load task form data:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load task form data"
      );
    }
  };

  /* =========================
     INITIAL LOAD
  ========================= */

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([
          loadTasks(),
          loadFormData(),
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  /* =========================
     RESET FORM
  ========================= */

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setProjectId("");
    setAssignedToId("");
    setPriority("MEDIUM");
    setStatus("TODO");
    setDueDate("");
    setEditingTask(null);
  };

  /* =========================
     CREATE FORM
  ========================= */

  const openCreateForm = () => {
    resetForm();

    setError("");
    setSuccess("");
    setShowDetails(false);
    setShowForm(true);
  };

  /* =========================
     EDIT FORM
  ========================= */

  const openEditForm = (
    task: Task
  ) => {
    setEditingTask(task);

    setTitle(task.title || "");

    setDescription(
      task.description || ""
    );

    setProjectId(
      String(task.projectId)
    );

    setAssignedToId(
      task.assignedToId
        ? String(task.assignedToId)
        : ""
    );

    setPriority(task.priority);

    setStatus(task.status);

    if (task.dueDate) {
      const date =
        new Date(task.dueDate);

      if (
        !Number.isNaN(
          date.getTime()
        )
      ) {
        const year =
          date.getFullYear();

        const month =
          String(
            date.getMonth() + 1
          ).padStart(2, "0");

        const day =
          String(
            date.getDate()
          ).padStart(2, "0");

        setDueDate(
          `${year}-${month}-${day}`
        );
      } else {
        setDueDate("");
      }
    } else {
      setDueDate("");
    }

    setError("");
    setSuccess("");
    setShowDetails(false);
    setShowForm(true);
  };

  /* =========================
     CREATE / UPDATE
  ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!title.trim()) {
      setError(
        "Task title is required."
      );
      return;
    }

    if (!projectId) {
      setError(
        "Please select a project."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingTask) {
        await updateTaskApi(
          editingTask.id,
          {
            title: title.trim(),
            description:
              description.trim(),
            projectId:
              Number(projectId),
            assignedToId:
              assignedToId
                ? Number(
                    assignedToId
                  )
                : null,
            priority,
            status,
            dueDate:
              dueDate || null,
          }
        );

        setSuccess(
          "Task updated successfully."
        );
      } else {
        await createTaskApi({
          title: title.trim(),
          description:
            description.trim(),
          projectId:
            Number(projectId),
          assignedToId:
            assignedToId
              ? Number(
                  assignedToId
                )
              : undefined,
          priority,
          status,
          dueDate:
            dueDate || undefined,
        });

        setSuccess(
          "Task created successfully."
        );
      }

      resetForm();
      setShowForm(false);

      await loadTasks();
    } catch (error) {
      console.error(
        "Failed to save task:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save task"
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================
     DELETE
  ========================= */

  const handleDelete = async (
    task: Task
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${task.title}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteTaskApi(
        task.id
      );

      setSuccess(
        "Task deleted successfully."
      );

      setTasks((current) =>
        current.filter(
          (item) =>
            item.id !== task.id
        )
      );

      if (
        selectedTask?.id ===
        task.id
      ) {
        setSelectedTask(null);
        setShowDetails(false);
      }
    } catch (error) {
      console.error(
        "Failed to delete task:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete task"
      );
    }
  };

  /* =========================
     STATUS UPDATE
  ========================= */

  const updateStatus = async (
    id: number,
    newStatus: TaskStatus
  ) => {
    try {
      setError("");

      await updateTaskStatusApi(
        id,
        newStatus
      );

      setTasks((current) =>
        current.map((task) =>
          task.id === id
            ? {
                ...task,
                status: newStatus,
              }
            : task
        )
      );

      if (
        selectedTask?.id === id
      ) {
        setSelectedTask(
          (current) =>
            current
              ? {
                  ...current,
                  status:
                    newStatus,
                }
              : null
        );
      }
    } catch (error) {
      console.error(
        "Failed to update task status:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to update task status"
      );
    }
  };

  /* =========================
     VIEW DETAILS
  ========================= */

  const handleViewDetails =
    async (task: Task) => {
      try {
        setError("");

        const data =
          await getTaskApi(
            task.id
          );

        setSelectedTask(
          data.task
        );

        setShowDetails(true);
        setShowForm(false);
      } catch (error) {
        console.error(
          "Failed to load task details:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load task details"
        );
      }
    };

  /* =========================
     HELPERS
  ========================= */

  const getProjectName = (
    task: Task
  ) => {
    if (task.project?.name) {
      return task.project.name;
    }

    const project =
      projects.find(
        (item) =>
          item.id ===
          task.projectId
      );

    return (
      project?.name ||
      "Unknown project"
    );
  };

  const getDeveloperName = (
    task: Task
  ) => {
    if (task.assignedTo?.name) {
      return task.assignedTo.name;
    }

    const developer =
      developers.find(
        (item) =>
          item.id ===
          task.assignedToId
      );

    return (
      developer?.name ||
      "Unassigned"
    );
  };

  const formatDate = (
    date?: string | null
  ) => {
    if (!date) {
      return "Not set";
    }

    const parsed =
      new Date(date);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return "Not set";
    }

    return parsed.toLocaleDateString();
  };

  const getStatusLabel = (
    taskStatus: string
  ) => {
    switch (taskStatus) {
      case "TODO":
        return "To Do";

      case "IN_PROGRESS":
        return "In Progress";

      case "REVIEW":
        return "Review";

      case "DONE":
        return "Done";

      default:
        return taskStatus;
    }
  };

  const getPriorityLabel = (
    taskPriority: string
  ) => {
    switch (taskPriority) {
      case "LOW":
        return "Low";

      case "MEDIUM":
        return "Medium";

      case "HIGH":
        return "High";

      case "CRITICAL":
        return "Critical";

      default:
        return taskPriority;
    }
  };

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <div className="loading">
        Loading tasks...
      </div>
    );
  }

  /* =========================
     PAGE
  ========================= */

  return (
    <div className="page">

      {/* HEADER */}

      <div className="page-header">
        <div>
          <h1>Tasks</h1>

          <p>
            Create, assign and manage
            project tasks.
          </p>
        </div>

        {canManageTasks && (
          <button
            type="button"
            onClick={
              openCreateForm
            }
          >
            + Create Task
          </button>
        )}
      </div>

      {/* MESSAGES */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* CREATE / EDIT FORM */}

      {showForm &&
        canManageTasks && (
          <div className="form-section">

            <div className="section-header">
              <h2>
                {editingTask
                  ? "Edit Task"
                  : "Create Task"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowForm(
                    false
                  );
                  resetForm();
                }}
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
            >

              <div>
                <label>
                  Task Title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(event) =>
                    setTitle(
                      event.target
                        .value
                    )
                  }
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label>
                  Description
                </label>

                <textarea
                  value={
                    description
                  }
                  onChange={(event) =>
                    setDescription(
                      event.target
                        .value
                    )
                  }
                  placeholder="Enter task description"
                  rows={4}
                />
              </div>

              <div>
                <label>
                  Project
                </label>

                <select
                  value={
                    projectId
                  }
                  onChange={(event) =>
                    setProjectId(
                      event.target
                        .value
                    )
                  }
                >
                  <option value="">
                    Select project
                  </option>

                  {projects.map(
                    (project) => (
                      <option
                        key={
                          project.id
                        }
                        value={
                          project.id
                        }
                      >
                        {
                          project.name
                        }
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label>
                  Assign Developer
                </label>

                <select
                  value={
                    assignedToId
                  }
                  onChange={(event) =>
                    setAssignedToId(
                      event.target
                        .value
                    )
                  }
                >
                  <option value="">
                    Unassigned
                  </option>

                  {developers.map(
                    (developer) => (
                      <option
                        key={
                          developer.id
                        }
                        value={
                          developer.id
                        }
                      >
                        {
                          developer.name
                        }
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label>
                  Priority
                </label>

                <select
                  value={
                    priority
                  }
                  onChange={(event) =>
                    setPriority(
                      event.target
                        .value
                    )
                  }
                >
                  <option value="LOW">
                    Low
                  </option>

                  <option value="MEDIUM">
                    Medium
                  </option>

                  <option value="HIGH">
                    High
                  </option>

                  <option value="CRITICAL">
                    Critical
                  </option>
                </select>
              </div>

              <div>
                <label>
                  Status
                </label>

                <select
                  value={
                    status
                  }
                  onChange={(event) =>
                    setStatus(
                      event.target
                        .value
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
                    Done
                  </option>
                </select>
              </div>

              <div>
                <label>
                  Due Date
                </label>

                <input
                  type="date"
                  value={
                    dueDate
                  }
                  onChange={(event) =>
                    setDueDate(
                      event.target
                        .value
                    )
                  }
                />
              </div>

              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingTask
                  ? "Update Task"
                  : "Create Task"}
              </button>

            </form>
          </div>
        )}

      {/* DETAILS */}

      {showDetails &&
        selectedTask && (
          <div className="details-section">

            <div className="section-header">
              <h2>
                Task Details
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowDetails(
                    false
                  );
                  setSelectedTask(
                    null
                  );
                }}
              >
                Close
              </button>
            </div>

            <h3>
              {
                selectedTask.title
              }
            </h3>

            <p>
              {
                selectedTask.description ||
                "No description"
              }
            </p>

            <p>
              <strong>
                Project:
              </strong>{" "}
              {getProjectName(
                selectedTask
              )}
            </p>

            <p>
              <strong>
                Developer:
              </strong>{" "}
              {getDeveloperName(
                selectedTask
              )}
            </p>

            <p>
              <strong>
                Priority:
              </strong>{" "}
              {getPriorityLabel(
                selectedTask.priority
              )}
            </p>

            <p>
              <strong>
                Status:
              </strong>{" "}
              {getStatusLabel(
                selectedTask.status
              )}
            </p>

            <p>
              <strong>
                Due Date:
              </strong>{" "}
              {formatDate(
                selectedTask.dueDate
              )}
            </p>

            {selectedTask.createdBy && (
              <p>
                <strong>
                  Created By:
                </strong>{" "}
                {
                  selectedTask
                    .createdBy
                    .name
                }
              </p>
            )}

          </div>
        )}

      {/* TASK LIST */}

      <div className="tasks-section">

        <h2>
          All Tasks ({tasks.length})
        </h2>

        {tasks.length === 0 ? (
          <p>
            No tasks found.
          </p>
        ) : (
          <div className="task-list">

            {tasks.map(
              (task) => (
                <div
                  key={task.id}
                  className="task-card"
                >

                  <div>
                    <h3>
                      {
                        task.title
                      }
                    </h3>

                    <p>
                      {
                        task.description ||
                        "No description"
                      }
                    </p>

                    <p>
                      <strong>
                        Project:
                      </strong>{" "}
                      {getProjectName(
                        task
                      )}
                    </p>

                    <p>
                      <strong>
                        Developer:
                      </strong>{" "}
                      {getDeveloperName(
                        task
                      )}
                    </p>

                    <p>
                      <strong>
                        Priority:
                      </strong>{" "}
                      {getPriorityLabel(
                        task.priority
                      )}
                    </p>

                    <p>
                      <strong>
                        Due:
                      </strong>{" "}
                      {formatDate(
                        task.dueDate
                      )}
                    </p>
                  </div>

                  <div>
                    <label>
                      Status
                    </label>

                    <select
                      value={
                        task.status
                      }
                      onChange={(
                        event
                      ) =>
                        updateStatus(
                          task.id,
                          event.target
                            .value as TaskStatus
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
                        Done
                      </option>
                    </select>
                  </div>

                  <div>

                    <button
                      type="button"
                      onClick={() =>
                        handleViewDetails(
                          task
                        )
                      }
                    >
                      View Details
                    </button>

                    {canManageTasks && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            openEditForm(
                              task
                            )
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              task
                            )
                          }
                        >
                          Delete
                        </button>
                      </>
                    )}

                  </div>

                </div>
              )
            )}

          </div>
        )}

      </div>

    </div>
  );
};

export default Tasks;