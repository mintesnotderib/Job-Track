
import Job from "../models/Job.js";

// @desc Create a new job
// @route POST /api/jobs
// @access Employer
export const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      description,
      requirements,
      category,
      location,
      employmentType,
      salary,
    } = req.body;

    if (
      !title?.trim() ||
      !company?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !location?.trim() ||
      !employmentType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required job fields.",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      requirements: Array.isArray(requirements) ? requirements : [],
      category: category.trim(),
      location: location.trim(),
      employmentType,
      salary: salary?.trim() || "Negotiable",
      postedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Job created successfully.",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create job.",
    });
  }
};

// @desc Get all active jobs
// @route GET /api/jobs
// @access Public
export const getJobs = async (req, res) => {
  try {
    const {
      search,
      category,
      location,
      employmentType,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { status: "active" };

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { description: searchRegex },
      ];
    }

    if (category) filter.category = category;
    if (location) filter.location = new RegExp(
      location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    if (employmentType) filter.employmentType = employmentType;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("postedBy", "name")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),
      Job.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageLimit),
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve jobs.",
    });
  }
};

// @desc Get a single job
// @route GET /api/jobs/:id
// @access Public
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      status: "active",
    }).populate("postedBy", "name");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid job ID.",
    });
  }
};

// @desc Update a job
// @route PUT /api/jobs/:id
// @access Employer / Admin
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const isOwner = job.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot update another employer's job.",
      });
    }

    const allowedFields = [
      "title",
      "company",
      "description",
      "requirements",
      "category",
      "location",
      "employmentType",
      "salary",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    }

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to update job.",
    });
  }
};

// @desc Delete a job
// @route DELETE /api/jobs/:id
// @access Employer / Admin
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const isOwner = job.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete another employer's job.",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to delete job.",
    });
  }
};

// @desc Get jobs posted by the logged-in employer
// @route GET /api/jobs/my-jobs
// @access Employer
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      postedBy: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your jobs.",
    });
  }
};
