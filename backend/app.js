const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authMiddleware = require("./middleware/authMiddleware");
const authRoute = require("./routes/authRoute");
const dashboardRoutes = require("./routes/dashboardRoutes");
const resumeRoutes=require("./routes/resumeRoutes");
const errorMiddleware = require("./middleware/fileerrorMiddleware");
const aiRoutes = require('./routes/aiRoutes');
const jobMatchRoutes=require('./routes/jobMatchRoutes');
const resumeHistoryRoutes=require('./routes/resumeHistoryRoutes');
const settingsRoutes=require('./routes/settingsRoutes');
const applicationRoutes=require('./routes/applicationRoutes');
const resumeBuilderRoutes=require('./routes/resumeBuilderRoutes');



const app = express();

// Security headers
app.use(helmet());

// CORS
app.use(cors({
  origin: "https://ai-resume-analyser-frontend-ireb.onrender.com",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON requests
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({extended:true}));
// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders:'draft-7',
  legacyHeaders:false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use(limiter);

// Routes
app.use("/api/auth", authRoute);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/resume",resumeRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/job-match',jobMatchRoutes);
app.use('/api/resume-history',resumeHistoryRoutes);
app.use('/api/settings',settingsRoutes);
app.use('/api/applications',applicationRoutes);
app.use('/api/resume-builder',resumeBuilderRoutes);


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use(authMiddleware);
app.use(errorMiddleware);


module.exports = app;