import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  CircleCheck,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Clock,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    averageScore: 0,
    resumesUploaded: 0,
  });

  // Recent activity
  const [recentActivity, setRecentActivity] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");

        setStats(
          response.data.stats || {
            totalAnalyses: 0,
            averageScore: 0,
            resumesUploaded: 0,
          }
        );

        setRecentActivity(response.data.recentActivity || []);
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // Dashboard cards
  const cards = [
    {
      title: "Resume Analyses",
      value: stats.totalAnalyses,
      subtitle: "Total AI analyses",
      icon: FileText,
    },
    {
      title: "Average ATS Score",
      value: `${stats.averageScore}%`,
      subtitle: "Across all analyses",
      icon: CircleCheck,
    },
    {
      title: "Resumes Uploaded",
      value: stats.resumesUploaded,
      subtitle: "Documents in workspace",
      icon: TrendingUp,
    },
  ];

  // Quick tips
  const tips = [
    "Use measurable achievements in your resume.",
    "Tailor your resume to each job description.",
    "Include relevant technical skills and keywords.",
    "Keep your resume clean and ATS-friendly.",
  ];

  return (
    <div className="flex min-h-screen bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-9 overflow-hidden">
        {/* Header */}
        <header className="flex justify-between items-center mb-9">
          <div>
            <p className="text-gray-500 text-sm mb-2">
              Workspace / Overview
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              Dashboard
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2">
            <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-semibold">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <span className="text-sm">
              {user?.name || "User"}
            </span>
          </div>
        </header>

        {/* Welcome section */}
        <section className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent p-6 md:p-8 mb-8">
          <div className="flex items-center gap-2 text-indigo-400 mb-3">
            <Sparkles size={18} />
            <span className="text-sm font-medium">
              AI Career Assistant
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-bold mb-3">
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </h2>

          <p className="text-gray-400 text-sm max-w-xl mb-5 leading-6">
            Analyze your resume, improve your ATS score, and
            discover how well your profile matches your dream job.
          </p>

          <button
            onClick={() => navigate("/analyze")}
            className="bg-indigo-500 hover:bg-indigo-600 px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2 transition"
          >
            Analyze Resume
            <ArrowUpRight size={17} />
          </button>
        </section>

        {/* Dashboard statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
          {cards.map(({ title, value, subtitle, icon: Icon }) => (
            <div
              key={title}
              className="bg-[#111627] border border-white/5 rounded-2xl p-5 md:p-6"
            >
              <div className="flex justify-between items-start mb-5">
                <div className="w-11 h-11 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center">
                  <Icon size={21} />
                </div>

                <span className="text-xs text-gray-500">
                  Overview
                </span>
              </div>

              <h3 className="text-gray-400 text-sm mb-2">
                {title}
              </h3>

              <p className="text-3xl font-bold mb-2">
                {loading ? "..." : value}
              </p>

              <p className="text-xs text-gray-500">
                {subtitle}
              </p>
            </div>
          ))}
        </section>

        {/* Dashboard lower sections */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Recent Activity */}
          <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <Clock size={20} className="text-indigo-400" />

              <h3 className="font-semibold">
                Recent Activity
              </h3>
            </div>

            {/* Loading */}
            {loading && (
              <div className="py-10 text-center">
                <p className="text-gray-500 text-sm">
                  Loading activity...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="py-10 text-center">
                <p className="text-red-400 text-sm">
                  {error}
                </p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Empty activity */}
            {!loading && !error && recentActivity.length === 0 && (
              <div className="py-10 text-center">
                <FileText
                  size={34}
                  className="mx-auto text-gray-600 mb-3"
                />

                <p className="text-gray-400 text-sm">
                  No resume analyses yet
                </p>

                <p className="text-gray-600 text-xs mt-2">
                  Your activity will appear here once you start.
                </p>

                <button
                  onClick={() => navigate("/analyze")}
                  className="mt-5 px-4 py-2 bg-indigo-500/10 text-indigo-400 rounded-xl text-sm hover:bg-indigo-500/20 transition"
                >
                  Analyze your resume
                </button>
              </div>
            )}

            {/* Activity list */}
            {!loading && !error && recentActivity.length > 0 && (
              <div className="space-y-4">
                {recentActivity.slice(0, 5).map((activity, index) => (
                  <div
                    key={activity._id || index}
                    className="flex items-center justify-between gap-4 p-4 bg-[#080b16] border border-white/5 rounded-xl"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                        <FileText size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {activity.resumeName || "Resume Analysis"}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {activity.createdAt
                            ? new Date(
                                activity.createdAt
                              ).toLocaleDateString()
                            : "Date unavailable"}
                        </p>

                        <p className="text-xs text-emerald-400 mt-1">
                          <CheckCircle
                            size={12}
                            className="inline mr-1"
                          />
                          Analysis completed
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-indigo-400">
                        {activity.atsScore ?? activity.score ?? 0}
                      </p>

                      <p className="text-xs text-gray-500">
                        ATS Score
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Tips */}
          <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
            <h3 className="font-semibold mb-5">
              Quick Tips
            </h3>

            <div className="space-y-4">
              {tips.map((tip, index) => (
                <div
                  key={index}
                  className="flex gap-3 items-start"
                >
                  <div className="w-6 h-6 shrink-0 rounded-lg bg-indigo-500/10 text-indigo-400 text-xs flex items-center justify-center">
                    {index + 1}
                  </div>

                  <p className="text-sm text-gray-400">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;