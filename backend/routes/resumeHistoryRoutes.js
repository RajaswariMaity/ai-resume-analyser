const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  saveResumeHistory,
  getResumeHistory,
  deleteResumeHistory,
} = require("../controllers/resumeHistoryController");

// Save analysis
router.post("/", authMiddleware, saveResumeHistory);

// Get user's history
router.get("/", authMiddleware, getResumeHistory);

// Delete history record
router.delete("/:id", authMiddleware, deleteResumeHistory);

module.exports = router;