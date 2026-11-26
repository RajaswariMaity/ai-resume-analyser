const analyzeJobMatch = require("../services/jobMatchService");

// Delay helper
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Extract status code from Gemini error
const getErrorStatus = (error) => {
  return (
    error.status ||
    error.code ||
    error.response?.status ||
    error.error?.code ||
    500
  );
};

// Retry temporary Gemini errors
const analyzeWithRetry = async (resumeText, jobDescription) => {
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await analyzeJobMatch(resumeText, jobDescription);
    } catch (error) {
      const status = getErrorStatus(error);

      const retryableErrors = [429, 500, 502, 503, 504];

      const shouldRetry = retryableErrors.includes(Number(status));

      if (!shouldRetry || attempt === maxRetries) {
        throw error;
      }

      console.log(
        `Gemini temporarily unavailable. Retry ${attempt + 1}/${maxRetries}...`
      );

      await delay(1500 * (attempt + 1));
    }
  }
};

const matchResumeWithJob = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    // Validate resume
    if (!resumeText || typeof resumeText !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resume text is required",
      });
    }

    // Validate job description
    if (!jobDescription || typeof jobDescription !== "string") {
      return res.status(400).json({
        success: false,
        message: "Job description is required",
      });
    }

    // Minimum length
    if (resumeText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "Resume text is too short",
      });
    }

    if (jobDescription.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "Job description is too short",
      });
    }

    // Maximum length
    if (resumeText.length > 100000 || jobDescription.length > 30000) {
      return res.status(400).json({
        success: false,
        message: "Resume or job description is too large",
      });
    }

    // Gemini analysis with retry
    const analysis = await analyzeWithRetry(
      resumeText,
      jobDescription
    );

    // Validate AI score
    if (
      typeof analysis.matchScore !== "number" ||
      analysis.matchScore < 0 ||
      analysis.matchScore > 100
    ) {
      throw new Error("AI returned an invalid match score");
    }

    return res.status(200).json({
      success: true,
      message: "Job matching completed successfully",
      analysis,
    });
  } catch (error) {
    const status = Number(getErrorStatus(error));

    console.error("Gemini job match error:", error);

    // Temporary service error
    if ([429, 500, 502, 503, 504].includes(status)) {
      return res.status(503).json({
        success: false,
        message:
          "AI service is temporarily busy. Please try again in a few moments.",
      });
    }

    // API authentication error
    if (status === 401 || status === 403) {
      return res.status(500).json({
        success: false,
        message:
          "Gemini API authentication failed. Please check your API key.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Job matching failed. Please try again.",
    });
  }
};

module.exports = { matchResumeWithJob };