import express from "express";

import {
  getAdminStats,
  getAllUsers,
  deleteUser,
  getAllJobs,
  updateJobStatus,
  deleteJob,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize("admin"));

// Dashboard
router.get("/stats", getAdminStats);

// User management
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

// Job management
router.get("/jobs", getAllJobs);
router.patch("/jobs/:id/status", updateJobStatus);
router.delete("/jobs/:id", deleteJob);

export default router;