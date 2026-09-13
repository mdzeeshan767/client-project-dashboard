import { Response } from "express";
import { prisma } from "../config/prisma.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";

const VALID_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "REVIEW",
  "DONE",
] as const;

const VALID_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
] as const;

export const createTask = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      title,
      description,
      projectId,
      assignedToId,
      priority,
      dueDate,
      status,
    } = req.body;

    if (!title?.trim() || !projectId) {
      return res.status(400).json({
        success: false,
        message: "Title and projectId are required",
      });
    }

    const project = await prisma.project.findUnique({
      where: {
        id: Number(projectId),
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // PM can only create tasks for their own projects
    if (
      req.user.role === "PM" &&
      project.managerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You can only create tasks for your projects",
      });
    }

    if (
      status &&
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    if (
      priority &&
      !VALID_PRIORITIES.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    if (assignedToId) {
      const developer =
        await prisma.user.findUnique({
          where: {
            id: Number(assignedToId),
          },
        });

      if (
        !developer ||
        developer.role !== "DEVELOPER"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "assignedToId must belong to a developer",
        });
      }
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description:
          description?.trim() || undefined,

        projectId: Number(projectId),

        assignedToId: assignedToId
          ? Number(assignedToId)
          : undefined,

        priority: priority || "MEDIUM",

        status: status || "TODO",

        dueDate: dueDate
          ? new Date(dueDate)
          : undefined,

        createdById: req.user.id,
      },

      include: {
        project: true,

        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error(
      "Create task error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
};

export const getTasks = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let where = {};

    // Developer sees only assigned tasks
    if (req.user.role === "DEVELOPER") {
      where = {
        assignedToId: req.user.id,
      };
    }

    // PM sees tasks from their projects
    else if (req.user.role === "PM") {
      where = {
        project: {
          managerId: req.user.id,
        },
      };
    }

    const tasks =
      await prisma.task.findMany({
        where,

        include: {
          project: {
            select: {
              id: true,
              name: true,
              status: true,
            },
          },

          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.error(
      "Get tasks error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
};

export const getTaskById = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task =
      await prisma.task.findUnique({
        where: {
          id,
        },

        include: {
          project: true,

          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Developer can only view assigned task
    if (
      req.user.role === "DEVELOPER" &&
      task.assignedToId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot access this task",
      });
    }

    // PM can only view tasks from their projects
    if (
      req.user.role === "PM" &&
      task.project.managerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot access this task",
      });
    }

    return res.json({
      success: true,
      task,
    });
  } catch (error) {
    console.error(
      "Get task error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch task",
    });
  }
};

export const updateTask = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const existingTask =
      await prisma.task.findUnique({
        where: {
          id,
        },

        include: {
          project: true,
        },
      });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const canEdit =
      req.user.role === "ADMIN" ||
      existingTask.createdById === req.user.id ||
      existingTask.project.managerId ===
        req.user.id;

    if (!canEdit) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot edit this task",
      });
    }

    const {
      title,
      description,
      projectId,
      assignedToId,
      priority,
      status,
      dueDate,
    } = req.body;

    const data: {
      title?: string;
      description?: string;
      projectId?: number;
      assignedToId?: number | null;
      priority?:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";
      status?:
        | "TODO"
        | "IN_PROGRESS"
        | "REVIEW"
        | "DONE";
      dueDate?: Date | null;
    } = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message:
            "Task title cannot be empty",
        });
      }

      data.title = title.trim();
    }

    if (description !== undefined) {
      data.description =
        description.trim();
    }

    if (projectId !== undefined) {
      const project =
        await prisma.project.findUnique({
          where: {
            id: Number(projectId),
          },
        });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // PM cannot move task to another PM's project
      if (
        req.user.role === "PM" &&
        project.managerId !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only use your own projects",
        });
      }

      data.projectId = Number(projectId);
    }

    if (assignedToId !== undefined) {
      if (
        assignedToId === null ||
        assignedToId === ""
      ) {
        data.assignedToId = null;
      } else {
        const developer =
          await prisma.user.findUnique({
            where: {
              id: Number(assignedToId),
            },
          });

        if (
          !developer ||
          developer.role !== "DEVELOPER"
        ) {
          return res.status(400).json({
            success: false,
            message:
              "assignedToId must belong to a developer",
          });
        }

        data.assignedToId =
          Number(assignedToId);
      }
    }

    if (priority !== undefined) {
      if (
        !VALID_PRIORITIES.includes(
          priority
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid task priority",
        });
      }

      data.priority = priority;
    }

    if (status !== undefined) {
      if (
        !VALID_STATUSES.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid task status",
        });
      }

      data.status = status;
    }

    if (dueDate !== undefined) {
      data.dueDate = dueDate
        ? new Date(dueDate)
        : null;
    }

    const updatedTask =
      await prisma.task.update({
        where: {
          id,
        },

        data,

        include: {
          project: {
            select: {
              id: true,
              name: true,
              status: true,
            },
          },

          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

    return res.json({
      success: true,
      task: updatedTask,
    });
  } catch (error) {
    console.error(
      "Update task error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update task",
    });
  }
};

export const updateTaskStatus = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const taskId = Number(
      req.params.id
    );

    const { status } = req.body;

    if (
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    const task =
      await prisma.task.findUnique({
        where: {
          id: taskId,
        },

        include: {
          project: true,
        },
      });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed =
      req.user.role === "ADMIN" ||
      task.createdById === req.user.id ||
      task.project.managerId ===
        req.user.id ||
      task.assignedToId === req.user.id;

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot update this task",
      });
    }

    const updatedTask =
      await prisma.task.update({
        where: {
          id: taskId,
        },

        data: {
          status,
        },
      });

    return res.json({
      success: true,
      task: updatedTask,
    });
  } catch (error) {
    console.error(
      "Update task status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update task status",
    });
  }
};

export const deleteTask = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const existingTask =
      await prisma.task.findUnique({
        where: {
          id,
        },

        include: {
          project: true,
        },
      });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const canDelete =
      req.user.role === "ADMIN" ||
      existingTask.createdById ===
        req.user.id ||
      existingTask.project.managerId ===
        req.user.id;

    if (!canDelete) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot delete this task",
      });
    }

    await prisma.task.delete({
      where: {
        id,
      },
    });

    return res.json({
      success: true,
      message:
        "Task deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete task error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};