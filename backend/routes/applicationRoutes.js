
import express from "express";

import {
  applyForJob,
  getMyApplications,
  getEmployerApplications,
  getApplicationResume,
  updateApplicationStatus,
} from "../controllers/applicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Job seeker applies for a job and uploads a PDF CV.
router.post(
  "/:jobId",
  protect,
  authorize("jobseeker"),
  upload.single("resume"),
  applyForJob
);

// Job seeker views their own applications.
router.get(
  "/my-applications",
  protect,
  authorize("jobseeker"),
  getMyApplications
);

// Employer views applications for their own jobs.
router.get(
  "/employer-applications",
  protect,
  authorize("employer"),
  getEmployerApplications
);

// Employer or admin downloads a CV through a temporary private URL.
router.get(
  "/:id/resume",
  protect,
  authorize("employer", "admin"),
  getApplicationResume
);

// Employer updates an application status.
router.patch(
  "/:id/status",
  protect,
  authorize("employer"),
  updateApplicationStatus
);

export default router;
