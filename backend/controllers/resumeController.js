const pdfParse = require("pdf-parse");

const extractResumeText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume",
      });
    }

    // Verify PDF signature
    const pdfHeader = req.file.buffer.subarray(0, 5).toString();

    if (pdfHeader !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "Invalid PDF file",
      });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const extractedText = pdfData.text.trim();

    if (!extractedText) {
      return res.status(422).json({
        success: false,
        message: "No text found. This may be a scanned PDF.",
      });
    }

    if (extractedText.length < 50) {
      return res.status(422).json({
        success: false,
        message: "Not enough resume text to analyze",
      });
    }

    res.status(200).json({
      success: true,
      message: "Resume text extracted successfully",
      resume: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        pageCount: pdfData.numpages,
        text: extractedText,
      },
    });
  } catch (error) {
    console.error("Resume extraction error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to extract resume text",
    });
  }
};

module.exports = { extractResumeText };