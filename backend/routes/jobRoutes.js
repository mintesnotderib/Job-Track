
import express from "express";

import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
} from "../controllers/jobController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getJobs);

// Employer routes
router.post("/", protect, authorize("employer"), createJob);
router.get("/my-jobs", protect, authorize("employer"), getMyJobs);

// Job details
router.get("/:id", getJobById);

// Employer and admin routes
router.put("/:id", protect, authorize("employer", "admin"), updateJob);
router.delete("/:id", protect, authorize("employer", "admin"), deleteJob);

export default router;
