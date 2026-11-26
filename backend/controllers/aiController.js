const analyzeWithGemini = require("../services/geminiService");
const ResumeHistory = require("../models/ResumeHistory");

const analyzeResume = async (req, res) => {
  try {
    const { resumeText, fileName } = req.body;

    if (!resumeText || typeof resumeText !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resume text is required",
      });
    }

    if (resumeText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "Resume text is too short to analyze",
      });
    }

    if (resumeText.length > 100000) {
      return res.status(400).json({
        success: false,
        message: "Resume text is too large",
      });
    }

    const analysis = await analyzeWithGemini(resumeText);

    if (
      typeof analysis.atsScore !== "number" ||
      analysis.atsScore < 0 ||
      analysis.atsScore > 100
    ) {
      throw new Error("AI returned an invalid ATS score");
    }

    // Save the successful analysis to MongoDB
    const savedAnalysis = await ResumeHistory.create({
      user: req.user.id || req.user._id,
      fileName:
        typeof fileName === "string" && fileName.trim()
          ? fileName.trim()
          : "Resume.pdf",
      resumeText,
      atsScore: analysis.atsScore,
      overallFeedback: analysis.overallFeedback || "",
      strengths: analysis.strengths || [],
      weaknesses: analysis.weaknesses || [],
      missingKeywords: analysis.missingKeywords || [],
      technicalSkills: analysis.technicalSkills || [],
      softSkills: analysis.softSkills || [],
      improvements: analysis.improvements || [],
      summaryFeedback: analysis.summaryFeedback || "",
    });

    return res.status(200).json({
      success: true,
      message: "Resume analyzed and saved successfully",
      analysis,
      historyId: savedAnalysis._id,
    });
  } catch (error) {
    console.error("AI analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Resume AI analysis failed. Please try again.",
    });
  }
};

module.exports = { analyzeResume };