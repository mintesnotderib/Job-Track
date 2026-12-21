
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import cloudinary from "../config/cloudinary.js";

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private (Job Seeker)
export const applyForJob = async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const { jobId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your CV in PDF format.",
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "active") {
      await cloudinary.uploader.destroy(req.file.filename, {
        resource_type: "raw",
        type: "authenticated",
      });

      return res.status(404).json({
        success: false,
        message: "This job is no longer accepting applications.",
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id,
    });

    if (existingApplication) {
      await cloudinary.uploader.destroy(req.file.filename, {
        resource_type: "raw",
        type: "authenticated",
      });

      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resumePublicId: req.file.filename,
      coverLetter: coverLetter || "",
    });

    return res.status(201).json({
      success: true,
      message: "Your application was submitted successfully.",
      application: {
        _id: application._id,
        job: application.job,
        applicant: application.applicant,
        coverLetter: application.coverLetter,
        status: application.status,
        createdAt: application.createdAt,
      },
    });
  } catch (error) {
    console.error("Apply for job error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit your application.",
    });
  }
};


// @desc    Get applications submitted by the logged-in job seeker
// @route   GET /api/applications/my-applications
// @access  Private (Job Seeker)
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user._id,
    })
      .populate("job", "title company location employmentType status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your applications.",
    });
  }
};


// @desc    Get applications for jobs posted by the logged-in employer
// @route   GET /api/applications/employer-applications
// @access  Private (Employer)
export const getEmployerApplications = async (req, res) => {
  try {
    const employerJobs = await Job.find({
      postedBy: req.user._id,
    }).select("_id");

    const jobIds = employerJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .select("-resumePublicId")
      .populate("applicant", "name email profilePicture")
      .populate("job", "title company status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get employer applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve applications.",
    });
  }
};


// @desc    Generate a temporary private CV download URL
// @route   GET /api/applications/:id/resume
// @access  Private (Employer / Admin)
export const getApplicationResume = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .select("+resumePublicId")
      .populate("job", "postedBy");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (!application.job) {
      return res.status(404).json({
        success: false,
        message: "The job associated with this application no longer exists.",
      });
    }

    const isEmployerOwner =
      application.job.postedBy.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isEmployerOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this CV.",
      });
    }

    const downloadUrl = cloudinary.utils.private_download_url(
      application.resumePublicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: true,
      }
    );

    return res.status(200).json({
      success: true,
      downloadUrl,
      expiresIn: 300,
    });
  } catch (error) {
    console.error("Get application resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate CV download link.",
    });
  }
};


// @desc    Update an application status
// @route   PATCH /api/applications/:id/status
// @access  Private (Employer)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "reviewing",
      "shortlisted",
      "rejected",
      "accepted",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
        allowedStatuses,
      });
    }

    const application = await Application.findById(req.params.id)
      .populate("job", "postedBy status title");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (!application.job) {
      return res.status(404).json({
        success: false,
        message: "The job associated with this application no longer exists.",
      });
    }

    const isEmployerOwner =
      application.job.postedBy.toString() === req.user._id.toString();

    if (!isEmployerOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only update applications for your own jobs.",
      });
    }

    // Prevent accepting multiple candidates for the same job.
    if (status === "accepted") {
      const alreadyAccepted = await Application.findOne({
        job: application.job._id,
        status: "accepted",
        _id: { $ne: application._id },
      });

      if (alreadyAccepted) {
        return res.status(409).json({
          success: false,
          message:
            "Another applicant has already been accepted for this job.",
        });
      }
    }

    application.status = status;
    await application.save();

    // Automatically close the job when an applicant is accepted.
    if (status === "accepted") {
      await Job.findByIdAndUpdate(application.job._id, {
        $set: { status: "closed" },
      });
    }

    return res.status(200).json({
      success: true,
      message:
        status === "accepted"
          ? "Applicant accepted successfully. The job is now closed."
          : "Application status updated successfully.",
      application,
      jobStatus: status === "accepted" ? "closed" : application.job.status,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update application status.",
    });
  }
};
