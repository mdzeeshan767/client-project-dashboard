import {
  useEffect,
  useState,
} from "react";
import type { FormEvent } from "react";

import {
  createUserApi,
  deleteUserApi,
  getUsersApi,
  updateUserApi,
} from "../services/api";

interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "PM" | "DEVELOPER";
  createdAt?: string;
}

type UserRole = "ADMIN" | "PM" | "DEVELOPER";

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] =
    useState<User | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] =
    useState<UserRole>("DEVELOPER");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getUsersApi() as { users?: User[] };

      setUsers(data.users || []);
    } catch (error) {
      console.error(
        "Failed to load users:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setRole("DEVELOPER");
    setEditingUser(null);
  };

  const openCreateForm = () => {
    resetForm();
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (user: User) => {
    setEditingUser(user);

    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);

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

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingUser) {
        const updateData: {
          name: string;
          email: string;
          role: UserRole;
          password?: string;
        } = {
          name: name.trim(),
          email: email.trim(),
          role,
        };

        if (password.trim()) {
          updateData.password =
            password.trim();
        }

        await updateUserApi(
          editingUser.id,
          updateData
        );

        setSuccess(
          "User updated successfully."
        );
      } else {
        if (!password.trim()) {
          setError(
            "Password is required when creating a user."
          );

          return;
        }

        await createUserApi({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          role,
        });

        setSuccess(
          "User created successfully."
        );
      }

      resetForm();
      setShowForm(false);

      await loadUsers();
    } catch (error) {
      console.error(
        "User save error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save user"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: User) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteUserApi(user.id);

      setSuccess(
        "User deleted successfully."
      );

      await loadUsers();
    } catch (error) {
      console.error(
        "Delete user error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete user"
      );
    }
  };

  const getRoleLabel = (
    userRole: UserRole
  ) => {
    if (userRole === "ADMIN") {
      return "Admin";
    }

    if (userRole === "PM") {
      return "Project Manager";
    }

    return "Developer";
  };

  if (loading) {
    return (
      <div className="loading">
        Loading users...
      </div>
    );
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h2>Users</h2>

          <p>
            Manage project dashboard users.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateForm}
        >
          + Add User
        </button>
      </div>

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

      {showForm && (
        <div className="panel form-panel">
          <h3>
            {editingUser
              ? "Edit User"
              : "Create User"}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="user-name">
                Name
              </label>

              <input
                id="user-name"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Enter user name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-email">
                Email
              </label>

              <input
                id="user-email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-password">
                {editingUser
                  ? "New Password (optional)"
                  : "Password"}
              </label>

              <input
                id="user-password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                placeholder={
                  editingUser
                    ? "Leave empty to keep current password"
                    : "Enter password"
                }
                required={!editingUser}
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-role">
                Role
              </label>

              <select
                id="user-role"
                value={role}
                onChange={(event) =>
                  setRole(
                    event.target
                      .value as UserRole
                  )
                }
              >
                <option value="DEVELOPER">
                  Developer
                </option>

                <option value="PM">
                  Project Manager
                </option>

                <option value="ADMIN">
                  Admin
                </option>
              </select>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingUser
                    ? "Update User"
                    : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="table-user">
                      <div className="user-avatar">
                        {user.name
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <strong>
                        {user.name}
                      </strong>
                    </div>
                  </td>

                  <td>{user.email}</td>

                  <td>
                    <span
                      className={`role-badge role-${user.role.toLowerCase()}`}
                    >
                      {getRoleLabel(
                        user.role
                      )}
                    </span>
                  </td>

                  <td>
                    {user.createdAt
                      ? new Date(
                          user.createdAt
                        ).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="secondary-button"
                        onClick={() =>
                          openEditForm(user)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="danger-button"
                        onClick={() =>
                          handleDelete(user)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="empty-state">
              No users found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Users;