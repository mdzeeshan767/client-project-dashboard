import { Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";

/* =========================
   GET CURRENT USER
========================= */

export async function getMe(
  req: AuthenticatedRequest,
  res: Response
) {
  return res.json({
    success: true,
    user: req.user,
  });
}

/* =========================
   GET ALL USERS
   ADMIN ONLY
========================= */

export async function getUsers(
  _req: AuthenticatedRequest,
  res: Response
) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        id: "asc",
      },
    });

    return res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
}

/* =========================
   GET DEVELOPERS
   ADMIN + PM
========================= */

export async function getDevelopers(
  _req: AuthenticatedRequest,
  res: Response
) {
  try {
    const developers = await prisma.user.findMany({
      where: {
        role: "DEVELOPER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        id: "asc",
      },
    });

    return res.json({
      success: true,
      users: developers,
    });
  } catch (error) {
    console.error(
      "Get developers error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch developers",
    });
  }
}

/* =========================
   CREATE USER
   ADMIN ONLY
========================= */

export async function createUser(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const {
      name,
      email,
      password,
      role,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email, password and role are required",
      });
    }

    const validRoles = [
      "ADMIN",
      "PM",
      "DEVELOPER",
    ];

    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "A user with this email already exists",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user =
      await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

    return res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(
      "Create user error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
}

/* =========================
   UPDATE USER
   ADMIN ONLY
========================= */

export async function updateUser(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const {
      name,
      email,
      password,
      role,
    } = req.body;

    const existingUser =
      await prisma.user.findUnique({
        where: {
          id,
        },
      });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (role) {
      const validRoles = [
        "ADMIN",
        "PM",
        "DEVELOPER",
      ];

      if (!validRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
        });
      }
    }

    if (
      email &&
      email !== existingUser.email
    ) {
      const emailUser =
        await prisma.user.findUnique({
          where: {
            email,
          },
        });

      if (emailUser) {
        return res.status(409).json({
          success: false,
          message:
            "A user with this email already exists",
        });
      }
    }

    const data: {
      name?: string;
      email?: string;
      password?: string;
      role?:
        | "ADMIN"
        | "PM"
        | "DEVELOPER";
    } = {};

    if (name) {
      data.name = name;
    }

    if (email) {
      data.email = email;
    }

    if (role) {
      data.role = role;
    }

    if (password) {
      data.password =
        await bcrypt.hash(password, 10);
    }

    const user =
      await prisma.user.update({
        where: {
          id,
        },
        data,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(
      "Update user error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
}

/* =========================
   DELETE USER
   ADMIN ONLY
========================= */

export async function deleteUser(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (req.user?.id === id) {
      return res.status(400).json({
        success: false,
        message:
          "You cannot delete your own account",
      });
    }

    const existingUser =
      await prisma.user.findUnique({
        where: {
          id,
        },
      });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await prisma.user.delete({
      where: {
        id,
      },
    });

    return res.json({
      success: true,
      message:
        "User deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete user error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
}