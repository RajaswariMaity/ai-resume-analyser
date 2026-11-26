const mongoose=require("mongoose");

const ResumeHistory = require("../models/ResumeHistory");

const getDashboard = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(
  req.user.id || req.user._id
);

    // Total saved AI analyses
    const totalAnalyses = await ResumeHistory.countDocuments({
      user: userId,
    });

    // Average ATS score
    const scoreResult = await ResumeHistory.aggregate([
      {
        $match: {
          user: userId,
        },
      },
      {
        $group: {
          _id: null,
          averageScore: { $avg: "$atsScore" },
        },
      },
    ]);

    const averageScore =
      scoreResult.length > 0
        ? Math.round(scoreResult[0].averageScore)
        : 0;

    // Count unique resume filenames
    const uniqueResumeNames = await ResumeHistory.distinct(
      "fileName",
      { user: userId }
    );

    const resumesUploaded = uniqueResumeNames.length;

    // Latest 5 analyses
    const recentActivity = await ResumeHistory.find({
      user: userId,
    })
      .select("fileName atsScore createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",
      stats: {
        totalAnalyses,
        averageScore,
        resumesUploaded,
      },
      recentActivity: recentActivity.map((item) => ({
        _id: item._id,
        resumeName: item.fileName,
        atsScore: item.atsScore,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
    });
  }
};

module.exports = { getDashboard };