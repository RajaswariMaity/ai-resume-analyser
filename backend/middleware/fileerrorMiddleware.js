const fileerrorMiddleware = (err, req, res, next) => {
  console.error(err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Multer file size error
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "File size must not exceed 5 MB";
  }

  // Multer file count error
  if (err.code === "LIMIT_FILE_COUNT") {
    statusCode = 400;
    message = "Only one resume can be uploaded at a time";
  }

  // Invalid file
  if (err.message === "Only PDF files are allowed") {
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = fileerrorMiddleware;