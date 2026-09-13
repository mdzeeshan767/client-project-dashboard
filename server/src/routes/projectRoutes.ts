import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/", getProjects);
router.get("/:id", getProjectById);

router.post(
  "/",
  authorize("ADMIN", "PM"),
  createProject
);

router.put(
  "/:id",
  authorize("ADMIN", "PM"),
  updateProject
);

router.delete(
  "/:id",
  authorize("ADMIN", "PM"),
  deleteProject
);

export default router;