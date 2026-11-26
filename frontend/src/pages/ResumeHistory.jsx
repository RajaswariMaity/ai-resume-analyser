import { useEffect, useState } from "react";
import {
  FileText,
  Loader2,
  Trash2,
  Eye,
  Calendar,
  RefreshCw,
  AlertCircle,
  X,
  CheckCircle,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const ResumeHistory = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedResume, setSelectedResume] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/resume-history");
      setResumes(response.data.resumes || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load resume history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved resume analysis?"
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await api.delete(`/resume-history/${id}`);

      setResumes((prev) =>
        prev.filter((resume) => resume._id !== id)
      );

      if (selectedResume?._id === id) {
        setSelectedResume(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this resume."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-9">
        <header className="mb-8 flex flex-wrap justify-between gap-4 items-center">
          <div>
            <p className="text-sm text-gray-500 mb-2">
              Workspace / Resume History
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              Resume History
            </h1>

            <p className="text-gray-400 mt-2">
              Revisit your saved resume analyses.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="px-4 py-3 bg-[#111627] border border-white/10 rounded-xl text-sm flex items-center gap-2 hover:border-indigo-500/40 transition"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </header>

        {/* Error */}
        {error && (
          <div className="mb-6 flex gap-3 items-start p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 size={35} className="animate-spin text-indigo-400 mb-4" />
            <p>Loading resume history...</p>
          </div>
        ) : resumes.length === 0 ? (
          /* Empty state */
          <div className="bg-[#111627] border border-white/5 rounded-2xl p-10 md:p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-5">
              <FileText size={28} />
            </div>

            <h2 className="text-lg font-semibold mb-2">
              No saved analyses yet
            </h2>

            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Your saved resume analyses will appear here once
              you save them from the Resume Analyzer.
            </p>
          </div>
        ) : (
          /* Resume cards */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {resumes.map((resume) => (
              <div
                key={resume._id}
                className="bg-[#111627] border border-white/5 rounded-2xl p-5 hover:border-indigo-500/30 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                    <FileText size={23} />
                  </div>

                  <div className="px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 text-sm font-bold">
                    {resume.atsScore}/100
                  </div>
                </div>

                <h3 className="font-semibold mt-4 break-words">
                  {resume.fileName}
                </h3>

                <p className="flex items-center gap-2 text-xs text-gray-500 mt-3">
                  <Calendar size={14} />
                  {formatDate(resume.createdAt)}
                </p>

                <p className="text-sm text-gray-400 mt-4 leading-6 line-clamp-3">
                  {resume.overallFeedback || "No feedback available."}
                </p>

                <div className="flex gap-3 mt-5">
                  <button
                    onClick={() => setSelectedResume(resume)}
                    className="flex-1 py-3 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 text-sm font-medium flex items-center justify-center gap-2 transition"
                  >
                    <Eye size={16} />
                    View
                  </button>

                  <button
                    onClick={() => handleDelete(resume._id)}
                    disabled={deletingId === resume._id}
                    className="px-4 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-50 transition"
                    title="Delete analysis"
                  >
                    {deletingId === resume._id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Details modal */}
        {selectedResume && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#111627] border border-white/10 rounded-2xl">
              <div className="sticky top-0 bg-[#111627] border-b border-white/5 p-5 flex justify-between items-center gap-4">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold">
                    Saved Analysis
                  </h2>

                  <p className="text-xs text-gray-500 mt-1 break-words">
                    {selectedResume.fileName}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedResume(null)}
                  className="p-2 text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-5 space-y-6">
                {/* Score */}
                <div className="bg-[#080b16] rounded-xl p-5 flex items-center gap-5">
                  <div className="w-24 h-24 rounded-full border-8 border-indigo-500/20 flex items-center justify-center shrink-0">
                    <span className="text-2xl font-bold text-indigo-400">
                      {selectedResume.atsScore}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold">ATS Score</h3>
                    <p className="text-sm text-gray-400 mt-2">
                      {selectedResume.overallFeedback}
                    </p>
                  </div>
                </div>

                {/* Strengths */}
                <div>
                  <h3 className="font-semibold text-emerald-400 mb-3">
                    Strengths
                  </h3>

                  {(selectedResume.strengths || []).map((item, index) => (
                    <p key={index} className="text-sm text-gray-300 mb-3">
                      <CheckCircle size={16} className="inline text-emerald-400 mr-2" />
                      {item}
                    </p>
                  ))}
                </div>

                {/* Weaknesses */}
                <div>
                  <h3 className="font-semibold text-red-400 mb-3">
                    Weaknesses
                  </h3>

                  {(selectedResume.weaknesses || []).map((item, index) => (
                    <p key={index} className="text-sm text-gray-300 mb-3">
                      <AlertCircle size={16} className="inline text-red-400 mr-2" />
                      {item}
                    </p>
                  ))}
                </div>

                {/* Keywords */}
                <div>
                  <h3 className="font-semibold text-amber-400 mb-3">
                    Missing Keywords
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {(selectedResume.missingKeywords || []).map((item, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 rounded-lg bg-amber-500/10 text-amber-300 text-xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Technical skills */}
                <div>
                  <h3 className="font-semibold text-indigo-400 mb-3">
                    Technical Skills
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {(selectedResume.technicalSkills || []).map((item, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-300 text-xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Soft skills */}
                <div>
                  <h3 className="font-semibold text-purple-400 mb-3">
                    Soft Skills
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {(selectedResume.softSkills || []).map((item, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 rounded-lg bg-purple-500/10 text-purple-300 text-xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Improvements */}
                <div>
                  <h3 className="font-semibold text-blue-400 mb-3">
                    Improvements
                  </h3>

                  {(selectedResume.improvements || []).map((item, index) => (
                    <p key={index} className="text-sm text-gray-300 mb-3">
                      <span className="text-blue-400 mr-2">
                        {index + 1}.
                      </span>
                      {item}
                    </p>
                  ))}
                </div>

                {/* Summary */}
                <div>
                  <h3 className="font-semibold text-purple-400 mb-3">
                    Professional Summary Feedback
                  </h3>

                  <p className="text-sm text-gray-300 leading-7">
                    {selectedResume.summaryFeedback}
                  </p>
                </div>

                {/* Extracted text */}
                <div>
                  <h3 className="font-semibold mb-3">
                    Original Resume Text
                  </h3>

                  <pre className="whitespace-pre-wrap break-words text-sm text-gray-400 bg-[#080b16] border border-white/5 rounded-xl p-4 max-h-[400px] overflow-y-auto font-sans leading-6">
                    {selectedResume.resumeText}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ResumeHistory;