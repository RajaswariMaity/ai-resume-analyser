const { PDFParse } = require("pdf-parse");

const extractResumeText = async (req, res) => {
  let parser;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume",
      });
    }

    // Verify PDF signature
    const pdfHeader = req.file.buffer
      .subarray(0, 5)
      .toString();

    if (pdfHeader !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "Invalid PDF file",
      });
    }

    // Debugging information
    console.log("========== PDF UPLOAD RECEIVED ==========");
    console.log("File name:", req.file.originalname);
    console.log("File size:", req.file.size);
    console.log(
      "Buffer exists:",
      Buffer.isBuffer(req.file.buffer)
    );
    console.log("PDF header:", pdfHeader);

    // Initialize new PDF parser
    parser = new PDFParse({
      data: req.file.buffer,
    });

    // Extract PDF text
    const pdfData = await parser.getText();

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

    console.log("PDF extraction successful");
    console.log("Pages:", pdfData.total);
    console.log("Extracted characters:", extractedText.length);

    return res.status(200).json({
      success: true,
      message: "Resume text extracted successfully",
      resume: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        pageCount: pdfData.total,
        text: extractedText,
      },
    });

  } catch (error) {
    console.error("========== RESUME EXTRACTION ERROR ==========");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("==============================================");

    return res.status(500).json({
      success: false,
      message: "Failed to extract resume text",
    });

  } finally {
    if (parser) {
      try {
        await parser.destroy();
      } catch (cleanupError) {
        console.error(
          "PDF parser cleanup error:",
          cleanupError.message
        );
      }
    }
  }
};

module.exports = { extractResumeText };