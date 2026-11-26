const Application = require("../models/Application");

// GET: Fetch all applications for the logged-in user
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications.",
    });
  }
};

// POST: Create a new application
const createApplication = async (req, res) => {
  try {
    const {
      companyName,
      jobTitle,
      location,
      jobType,
      jobUrl,
      applicationDate,
      status,
      notes,
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required.",
      });
    }

    if (!jobTitle || !jobTitle.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job title is required.",
      });
    }

    const application = await Application.create({
      user: req.user.id,
      companyName: companyName.trim(),
      jobTitle: jobTitle.trim(),
      location,
      jobType,
      jobUrl,
      applicationDate,
      status,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully.",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add application.",
    });
  }
};

// PUT: Update an application
const updateApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const allowedFields = [
      "companyName",
      "jobTitle",
      "location",
      "jobType",
      "jobUrl",
      "applicationDate",
      "status",
      "notes",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        application[field] = req.body[field];
      }
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update application.",
    });
  }
};

// DELETE: Delete an application
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete application.",
    });
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
};