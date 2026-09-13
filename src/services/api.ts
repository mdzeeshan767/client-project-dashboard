import { clearAuth, getAccessToken, saveAuth } from "../utils/auth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface ApiOptions extends RequestInit {
  auth?: boolean;
  skipRefresh?: boolean;
}

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
}

interface LoginResponse {
  success: boolean;
  accessToken: string;
  user: AuthUser;
}

interface RefreshResponse {
  accessToken: string;
  user: AuthUser;
}

let refreshPromise: Promise<RefreshResponse> | null = null;

const refreshAccessToken = async (): Promise<RefreshResponse> => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Session refresh failed");
        }

        saveAuth(data.accessToken, data.user);

        return data as RefreshResponse;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

const request = async <T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> => {
  const {
    auth = true,
    skipRefresh = false,
    headers,
    ...fetchOptions
  } = options;

  const token = getAccessToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(auth && token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...headers,
    },
  });

  /*
   * If the access token expired, try to refresh it once.
   */
  if (
    response.status === 401 &&
    auth &&
    !skipRefresh &&
    endpoint !== "/auth/refresh"
  ) {
    try {
      const refreshed = await refreshAccessToken();

      return request<T>(endpoint, {
        ...options,
        skipRefresh: true,
        headers: {
          ...(headers || {}),
          Authorization: `Bearer ${refreshed.accessToken}`,
        },
      });
    } catch (refreshError) {
      console.error("Session refresh failed:", refreshError);
      clearAuth();
      throw new Error("Your session has expired. Please log in again.");
    }
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

/* =========================
   AUTH
========================= */

export const loginApi = async (
  email: string,
  password: string
) => {
  const data = await request<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  saveAuth(data.accessToken, data.user);

  return data;
};

export const logoutApi = async () => {
  try {
    await request("/auth/logout", {
      method: "POST",
    });
  } finally {
    clearAuth();
  }
};

export const refreshApi = async () => {
  return refreshAccessToken();
};

/* =========================
   USERS
========================= */

export const getUsersApi = () =>
  request("/users");

export const getDevelopersApi = () =>
  request("/users/developers");

export const createUserApi = (user: {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
}) =>
  request("/users", {
    method: "POST",
    body: JSON.stringify(user),
  });

export const updateUserApi = (
  id: number,
  user: {
    name?: string;
    email?: string;
    password?: string;
    role?: "ADMIN" | "PM" | "DEVELOPER";
  }
) =>
  request(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(user),
  });

export const deleteUserApi = (id: number) =>
  request(`/users/${id}`, {
    method: "DELETE",
  });

/* =========================
   PROJECTS
========================= */

export const getProjectsApi = () =>
  request("/projects");

export const getProjectApi = (id: number) =>
  request(`/projects/${id}`);

export const createProjectApi = (project: {
  name: string;
  description?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  managerId?: number;
}) =>
  request("/projects", {
    method: "POST",
    body: JSON.stringify(project),
  });

export const updateProjectApi = (
  id: number,
  project: {
    name?: string;
    description?: string;
    status?: string;
    startDate?: string | null;
    endDate?: string | null;
    managerId?: number;
  }
) =>
  request(`/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(project),
  });

export const deleteProjectApi = (id: number) =>
  request(`/projects/${id}`, {
    method: "DELETE",
  });

/* =========================
   TASKS
========================= */

export const getTasksApi = () =>
  request("/tasks");

export const getTaskApi = (id: number) =>
  request(`/tasks/${id}`);

export const createTaskApi = (task: {
  title: string;
  description?: string;
  projectId: number;
  assignedToId?: number;
  priority?: string;
  status?: string;
  dueDate?: string;
}) =>
  request("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });

export const updateTaskApi = (
  id: number,
  task: {
    title?: string;
    description?: string;
    projectId?: number;
    assignedToId?: number | null;
    priority?: string;
    status?: string;
    dueDate?: string | null;
  }
) =>
  request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task),
  });

export const updateTaskStatusApi = (
  id: number,
  status: string
) =>
  request(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
    }),
  });

export const deleteTaskApi = (id: number) =>
  request(`/tasks/${id}`, {
    method: "DELETE",
  });