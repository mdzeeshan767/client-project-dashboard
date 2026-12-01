import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import {
  createProjectApi,
  deleteProjectApi,
  getProjectApi,
  getProjectsApi,
  getUsersApi,
  updateProjectApi,
} from "../services/api";

import { useAuthStore } from "../store/authStore";

interface Manager {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
}

interface ProjectTask {
  id: number;
  title: string;
  status: string;
  priority: string;
  dueDate?: string | null;
  assignedTo?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

interface Project {
  id: number;
  name: string;
  description?: string | null;
  status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED";
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  manager: Manager;
  tasks?: ProjectTask[];
}

interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
}

type ProjectStatus =
  | "PLANNING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED";

const Projects = () => {
  const { user } = useAuthStore();

  const isAdmin = user?.role === "ADMIN";

  const [projects, setProjects] = useState<Project[]>([]);
  const [managers, setManagers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

  const [loadingDetails, setLoadingDetails] =
    useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] =
    useState("");
  const [status, setStatus] =
    useState<ProjectStatus>("PLANNING");
  const [startDate, setStartDate] =
    useState("");
  const [endDate, setEndDate] =
    useState("");
  const [managerId, setManagerId] =
    useState("");

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = (await getProjectsApi()) as {
        projects?: Project[];
      };

      setProjects(data.projects || []);
    } catch (error) {
      console.error(
        "Failed to load projects:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load projects"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadManagers = async () => {
    try {
      const data = (await getUsersApi()) as {
        users?: User[];
      };

      const projectManagers = (
        data.users || []
      ).filter(
        (user: User) => user.role === "PM"
      );

      setManagers(projectManagers);
    } catch (error) {
      console.error(
        "Failed to load managers:",
        error
      );
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        loadProjects(),
        loadManagers(),
      ]);
    };

    loadData();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setStatus("PLANNING");
    setStartDate("");
    setEndDate("");
    setManagerId("");
    setEditingProject(null);
  };

  const openCreateForm = () => {
    resetForm();

    setError("");
    setSuccess("");

    setShowForm(true);
  };

  const openEditForm = (project: Project) => {
    setEditingProject(project);

    setName(project.name);
    setDescription(
      project.description || ""
    );
    setStatus(project.status);

    setStartDate(
      project.startDate
        ? project.startDate.substring(0, 10)
        : ""
    );

    setEndDate(
      project.endDate
        ? project.endDate.substring(0, 10)
        : ""
    );

    setManagerId(
      project.manager
        ? String(project.manager.id)
        : ""
    );

    setError("");
    setSuccess("");

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) {
      return;
    }

    resetForm();
    setShowForm(false);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      setError(
        "Project name is required."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingProject) {
        const updateData: {
          name: string;
          description: string;
          status: ProjectStatus;
          startDate: string | null;
          endDate: string | null;
          managerId?: number;
        } = {
          name: name.trim(),
          description: description.trim(),
          status,
          startDate:
            startDate || null,
          endDate:
            endDate || null,
        };

        if (isAdmin && managerId) {
          updateData.managerId =
            Number(managerId);
        }

        await updateProjectApi(
          editingProject.id,
          updateData
        );

        setSuccess(
          "Project updated successfully."
        );
      } else {
        const createData: {
          name: string;
          description?: string;
          status: ProjectStatus;
          startDate?: string;
          endDate?: string;
          managerId?: number;
        } = {
          name: name.trim(),
          description:
            description.trim(),
          status,
          startDate:
            startDate || undefined,
          endDate:
            endDate || undefined,
        };

        if (isAdmin && managerId) {
          createData.managerId =
            Number(managerId);
        }

        await createProjectApi(
          createData
        );

        setSuccess(
          "Project created successfully."
        );
      }

      resetForm();
      setShowForm(false);

      await loadProjects();
    } catch (error) {
      console.error(
        "Project save error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save project"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (
    project: Project
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteProjectApi(
        project.id
      );

      setSuccess(
        "Project deleted successfully."
      );

      if (
        selectedProject?.id ===
        project.id
      ) {
        setSelectedProject(null);
      }

      await loadProjects();
    } catch (error) {
      console.error(
        "Delete project error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete project"
      );
    }
  };

  const viewDetails = async (
    projectId: number
  ) => {
    try {
      setLoadingDetails(true);
      setError("");

      const data = (await getProjectApi(
        projectId
      )) as { project: Project };

      setSelectedProject(
        data.project
      );
    } catch (error) {
      console.error(
        "Failed to load project details:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load project details"
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const getStatusLabel = (
    projectStatus: ProjectStatus
  ) => {
    switch (projectStatus) {
      case "PLANNING":
        return "Planning";

      case "ACTIVE":
        return "Active";

      case "ON_HOLD":
        return "On Hold";

      case "COMPLETED":
        return "Completed";

      default:
        return projectStatus;
    }
  };

  const formatDate = (
    date?: string | null
  ) => {
    if (!date) {
      return "Not set";
    }

    return new Date(
      date
    ).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="loading">
        Loading projects...
      </div>
    );
  }

  return (
    <div>
      <div>
        <h1>Projects</h1>

        <p>
          Manage client projects and
          project managers.
        </p>

        <button
          type="button"
          onClick={openCreateForm}
        >
          + Create Project
        </button>
      </div>

      {error && (
        <p>
          {error}
        </p>
      )}

      {success && (
        <p>
          {success}
        </p>
      )}

      {showForm && (
        <div>
          <h2>
            {editingProject
              ? "Edit Project"
              : "Create Project"}
          </h2>

          <form
            onSubmit={handleSubmit}
          >
            <div>
              <label htmlFor="project-name">
                Project Name
              </label>

              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value
                  )
                }
                placeholder="Enter project name"
                required
              />
            </div>

            <div>
              <label htmlFor="project-description">
                Description
              </label>

              <textarea
                id="project-description"
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                placeholder="Enter project description"
              />
            </div>

            <div>
              <label htmlFor="project-status">
                Status
              </label>

              <select
                id="project-status"
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value as ProjectStatus
                  )
                }
              >
                <option value="PLANNING">
                  Planning
                </option>

                <option value="ACTIVE">
                  Active
                </option>

                <option value="ON_HOLD">
                  On Hold
                </option>

                <option value="COMPLETED">
                  Completed
                </option>
              </select>
            </div>

            {isAdmin && (
              <div>
                <label htmlFor="project-manager">
                  Project Manager
                </label>

                <select
                  id="project-manager"
                  value={managerId}
                  onChange={(event) =>
                    setManagerId(
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select Project Manager
                  </option>

                  {managers.map(
                    (manager) => (
                      <option
                        key={manager.id}
                        value={manager.id}
                      >
                        {manager.name} (
                        {manager.email})
                      </option>
                    )
                  )}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="project-start-date">
                Start Date
              </label>

              <input
                id="project-start-date"
                type="date"
                value={startDate}
                onChange={(event) =>
                  setStartDate(
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="project-end-date">
                End Date
              </label>

              <input
                id="project-end-date"
                type="date"
                value={endDate}
                onChange={(event) =>
                  setEndDate(
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingProject
                  ? "Update Project"
                  : "Create Project"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <hr />

      {projects.length === 0 ? (
        <div>
          <h2>
            No projects found
          </h2>

          <p>
            Create your first project
            to get started.
          </p>
        </div>
      ) : (
        <div>
          {projects.map(
            (project) => (
              <div
                key={project.id}
              >
                <h2>
                  {project.name}
                </h2>

                <p>
                  {project.description ||
                    "No description"}
                </p>

                <p>
                  <strong>
                    Status:
                  </strong>{" "}
                  {getStatusLabel(
                    project.status
                  )}
                </p>

                <p>
                  <strong>
                    Project Manager:
                  </strong>{" "}
                  {project.manager?.name ||
                    "Not assigned"}
                </p>

                <p>
                  <strong>
                    Start:
                  </strong>{" "}
                  {formatDate(
                    project.startDate
                  )}
                </p>

                <p>
                  <strong>
                    End:
                  </strong>{" "}
                  {formatDate(
                    project.endDate
                  )}
                </p>

                <p>
                  <strong>
                    Tasks:
                  </strong>{" "}
                  {project.tasks?.length ||
                    0}
                </p>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      viewDetails(
                        project.id
                      )
                    }
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openEditForm(
                        project
                      )
                    }
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(
                        project
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {loadingDetails && (
        <p>
          Loading project details...
        </p>
      )}

      {selectedProject && (
        <div>
          <hr />

          <h2>
            Project Details
          </h2>

          <h3>
            {selectedProject.name}
          </h3>

          <p>
            {selectedProject.description ||
              "No description"}
          </p>

          <p>
            <strong>
              Status:
            </strong>{" "}
            {getStatusLabel(
              selectedProject.status
            )}
          </p>

          <p>
            <strong>
              Project Manager:
            </strong>{" "}
            {selectedProject.manager
              ?.name ||
              "Not assigned"}
          </p>

          <p>
            <strong>
              Manager Email:
            </strong>{" "}
            {selectedProject.manager
              ?.email ||
              "Not available"}
          </p>

          <p>
            <strong>
              Start Date:
            </strong>{" "}
            {formatDate(
              selectedProject.startDate
            )}
          </p>

          <p>
            <strong>
              End Date:
            </strong>{" "}
            {formatDate(
              selectedProject.endDate
            )}
          </p>

          <h3>
            Project Tasks
          </h3>

          {!selectedProject.tasks ||
          selectedProject.tasks.length ===
            0 ? (
            <p>
              No tasks in this project.
            </p>
          ) : (
            <div>
              {selectedProject.tasks.map(
                (task) => (
                  <div
                    key={task.id}
                  >
                    <p>
                      <strong>
                        {task.title}
                      </strong>
                    </p>

                    <p>
                      Status:{" "}
                      {task.status}
                    </p>

                    <p>
                      Priority:{" "}
                      {task.priority}
                    </p>

                    <p>
                      Assigned to:{" "}
                      {task.assignedTo
                        ?.name ||
                        "Unassigned"}
                    </p>

                    <p>
                      Due:{" "}
                      {formatDate(
                        task.dueDate
                      )}
                    </p>
                  </div>
                )
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              setSelectedProject(null)
            }
          >
            Close Details
          </button>
        </div>
      )}
    </div>
  );
};

export default Projects;