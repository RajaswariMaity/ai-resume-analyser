const ResumeHistory = require("../models/ResumeHistory");

// Save resume analysis
const saveResumeHistory = async (req, res) => {
  try {
    const {
      fileName,
      resumeText,
      analysis,
    } = req.body;

    if (!fileName || !resumeText || !analysis) {
      return res.status(400).json({
        success: false,
        message: "Resume details and analysis are required",
      });
    }

    const savedResume = await ResumeHistory.create({
      user: req.user.id,
      fileName,
      resumeText,
      atsScore: analysis.atsScore || 0,
      overallFeedback: analysis.overallFeedback || "",
      strengths: analysis.strengths || [],
      weaknesses: analysis.weaknesses || [],
      missingKeywords: analysis.missingKeywords || [],
      technicalSkills: analysis.technicalSkills || [],
      softSkills: analysis.softSkills || [],
      improvements: analysis.improvements || [],
      summaryFeedback: analysis.summaryFeedback || "",
    });

    res.status(201).json({
      success: true,
      message: "Resume analysis saved",
      resume: savedResume,
    });
  } catch (error) {
    console.error("Save resume history error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to save resume history",
    });
  }
};

// Get user's resume history
const getResumeHistory = async (req, res) => {
  try {
    const resumes = await ResumeHistory.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      resumes,
    });
  } catch (error) {
    console.error("Get resume history error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve resume history",
    });
  }
};

// Delete one history record belonging to the user
const deleteResumeHistory = async (req, res) => {
  try {
    const resume = await ResumeHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume history not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Resume history deleted",
    });
  } catch (error) {
    console.error("Delete resume history error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete resume history",
    });
  }
};

module.exports = {
  saveResumeHistory,
  getResumeHistory,
  deleteResumeHistory,
};