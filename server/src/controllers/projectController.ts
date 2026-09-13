import { Response } from "express";
import { prisma } from "../config/prisma.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";

export const createProject = async (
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
      name,
      description,
      status,
      startDate,
      endDate,
      managerId,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    let selectedManagerId = req.user.id;

    // Admin can choose a Project Manager
    if (req.user.role === "ADMIN" && managerId) {
      const manager = await prisma.user.findUnique({
        where: {
          id: Number(managerId),
        },
      });

      if (!manager || manager.role !== "PM") {
        return res.status(400).json({
          success: false,
          message: "managerId must belong to a Project Manager",
        });
      }

      selectedManagerId = Number(managerId);
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: description?.trim() || undefined,
        status: status || "PLANNING",
        startDate: startDate
          ? new Date(startDate)
          : undefined,
        endDate: endDate
          ? new Date(endDate)
          : undefined,
        managerId: selectedManagerId,
      },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        tasks: true,
      },
    });

    return res.status(201).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

export const getProjects = async (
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

    // PM sees only their projects
    if (req.user.role === "PM") {
      where = {
        managerId: req.user.id,
      };
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        tasks: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

export const getProjectById = async (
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
        message: "Invalid project ID",
      });
    }

    const project = await prisma.project.findUnique({
      where: {
        id,
      },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        tasks: {
          include: {
            assignedTo: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // PM can only view their own projects
    if (
      req.user.role === "PM" &&
      project.managerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this project",
      });
    }

    return res.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

export const updateProject = async (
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
        message: "Invalid project ID",
      });
    }

    const existingProject = await prisma.project.findUnique({
      where: {
        id,
      },
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // PM can only edit their own projects
    if (
      req.user.role === "PM" &&
      existingProject.managerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own projects",
      });
    }

    const {
      name,
      description,
      status,
      startDate,
      endDate,
      managerId,
    } = req.body;

    const data: {
      name?: string;
      description?: string;
      status?: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED";
      startDate?: Date | null;
      endDate?: Date | null;
      managerId?: number;
    } = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Project name cannot be empty",
        });
      }

      data.name = name.trim();
    }

    if (description !== undefined) {
      data.description = description.trim();
    }

    if (status !== undefined) {
      const validStatuses = [
        "PLANNING",
        "ACTIVE",
        "ON_HOLD",
        "COMPLETED",
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status",
        });
      }

      data.status = status;
    }

    if (startDate !== undefined) {
      data.startDate = startDate
        ? new Date(startDate)
        : null;
    }

    if (endDate !== undefined) {
      data.endDate = endDate
        ? new Date(endDate)
        : null;
    }

    // Only Admin can change the Project Manager
    if (managerId !== undefined) {
      if (req.user.role !== "ADMIN") {
        return res.status(403).json({
          success: false,
          message: "Only Admin can change the Project Manager",
        });
      }

      const manager = await prisma.user.findUnique({
        where: {
          id: Number(managerId),
        },
      });

      if (!manager || manager.role !== "PM") {
        return res.status(400).json({
          success: false,
          message: "managerId must belong to a Project Manager",
        });
      }

      data.managerId = Number(managerId);
    }

    const project = await prisma.project.update({
      where: {
        id,
      },
      data,
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        tasks: true,
      },
    });

    return res.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

export const deleteProject = async (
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
        message: "Invalid project ID",
      });
    }

    const existingProject = await prisma.project.findUnique({
      where: {
        id,
      },
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // PM can only delete their own projects
    if (
      req.user.role === "PM" &&
      existingProject.managerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own projects",
      });
    }

    await prisma.project.delete({
      where: {
        id,
      },
    });

    return res.json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};