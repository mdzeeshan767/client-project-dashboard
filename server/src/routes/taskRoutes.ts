import { Router } from "express";

import {
  createTask,
  getTasks,
  updateTaskStatus,
} from "../controllers/taskController.js";

import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
const router = Router();

router.use(authenticate);

router.get("/", getTasks);

router.post(
  "/",
  authorize("ADMIN", "PM"),
  createTask
);

router.patch(
  "/:id/status",
  updateTaskStatus
);

export default router;