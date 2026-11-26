const { buildResume } = require("../services/resumeBuilderService");

const generateResume = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        message: "Resume text and job description are required",
      });
    }

    if (jobDescription.trim().length < 50) {
      return res.status(400).json({
        message: "Job description must contain at least 50 characters",
      });
    }

//     // Validate personal details
// const { name, email, phone, location } = resume.personal;

// if (!name.trim() || !email.trim() || !phone.trim() || !location.trim()) {
//   setError("Please fill in all required personal details.");
//   return;
// }

    const generatedResume = await buildResume(
      resumeText,
      jobDescription
    );

    res.status(200).json({
      success: true,
      generatedResume,
    });
  } catch (error) {
    console.error("Resume builder error:", error);

    res.status(500).json({
      message: "Failed to generate tailored resume",
    });
  }
};

module.exports = { generateResume };