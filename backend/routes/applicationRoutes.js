const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

// Protect all application routes
router.use(protect);

// GET all applications
router.get("/", getApplications);

// CREATE application
router.post("/", createApplication);

// UPDATE application
router.put("/:id", updateApplication);

// DELETE application
router.delete("/:id", deleteApplication);

module.exports = router;