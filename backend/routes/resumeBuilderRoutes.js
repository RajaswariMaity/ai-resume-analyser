const express = require("express");
const router = express.Router();

const {
  generateResume,
} = require("../controllers/resumeBuilderController");

const authMiddleware = require("../middleware/authMiddleware");

// Generate tailored resume
router.post("/generate", authMiddleware, generateResume);

module.exports = router;