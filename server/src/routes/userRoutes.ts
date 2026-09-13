import { Router } from "express";

import {
  getMe,
  getUsers,
  getDevelopers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

/* All user routes require authentication */
router.use(authenticate);

/* Current logged-in user */
router.get("/me", getMe);

/* All users - Admin only */
router.get(
  "/",
  requireRole("ADMIN"),
  getUsers
);

/* Developers - Admin + PM */
router.get(
  "/developers",
  requireRole("ADMIN", "PM"),
  getDevelopers
);

/* Create user - Admin only */
router.post(
  "/",
  requireRole("ADMIN"),
  createUser
);

/* Update user - Admin only */
router.put(
  "/:id",
  requireRole("ADMIN"),
  updateUser
);

/* Delete user - Admin only */
router.delete(
  "/:id",
  requireRole("ADMIN"),
  deleteUser
);

/* Admin test route */
router.get(
  "/admin-test",
  requireRole("ADMIN"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access confirmed",
      user: (req as typeof req & { user: unknown }).user,
    });
  }
);

export default router;