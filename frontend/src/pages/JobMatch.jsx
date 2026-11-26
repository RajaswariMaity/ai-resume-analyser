import { useState } from "react";
import {
  Sparkles,
  Loader2,
  Target,
  CheckCircle,
  AlertCircle,
  Briefcase,
  Lightbulb,
  X,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const JobMatch = () => {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const handleMatch = async () => {
    setError("");
    setAnalysis(null);

    if (resumeText.trim().length < 50) {
      setError("Please enter your resume text (at least 50 characters).");
      return;
    }

    if (jobDescription.trim().length < 50) {
      setError("Please enter a job description (at least 50 characters).");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/job-match/match", {
        resumeText,
        jobDescription,
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Job matching failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setAnalysis(null);
    setError("");
  };

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-9">
        <header className="mb-8">
          <p className="text-sm text-gray-500 mb-2">
            Workspace / Job Match
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            Job Description Matching
          </h1>

          <p className="text-gray-400 mt-2">
            Compare your resume with a job description and discover
            where you match and where you need improvement.
          </p>
        </header>

        <div className="max-w-4xl space-y-6">
          {/* Intro */}
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 rounded-2xl p-5 md:p-7">
            <div className="flex gap-3 items-center mb-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                <Target size={22} />
              </div>

              <div>
                <h2 className="font-semibold">
                  Job Match Intelligence
                </h2>
                <p className="text-xs text-gray-400">
                  Resume vs job requirements
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-400 leading-6">
              Paste your extracted resume text and the target job
              description. AI will compare them and provide useful
              suggestions for tailoring your application.
            </p>
          </div>

          {/* Resume text */}
          <div className="bg-[#111627] border border-white/5 rounded-2xl p-5 md:p-6">
            <label className="flex items-center gap-2 font-semibold mb-4">
              <Briefcase size={18} className="text-indigo-400" />
              Your Resume Text
            </label>

            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste the extracted resume text from your Resume Analyzer here..."
              rows={12}
              className="w-full bg-[#080b16] border border-white/10 rounded-xl p-4 text-sm text-gray-300 outline-none focus:border-indigo-500 resize-y leading-6"
            />

            <p className="text-xs text-gray-500 mt-2">
              {resumeText.length} characters
            </p>
          </div>

          {/* Job description */}
          <div className="bg-[#111627] border border-white/5 rounded-2xl p-5 md:p-6">
            <label className="flex items-center gap-2 font-semibold mb-4">
              <Target size={18} className="text-purple-400" />
              Job Description
            </label>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here..."
              rows={12}
              className="w-full bg-[#080b16] border border-white/10 rounded-xl p-4 text-sm text-gray-300 outline-none focus:border-purple-500 resize-y leading-6"
            />

            <p className="text-xs text-gray-500 mt-2">
              {jobDescription.length} characters
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex gap-3 items-start p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Match button */}
          <button
            onClick={handleMatch}
            disabled={loading}
            className="w-full py-4 rounded-xl font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 flex items-center justify-center gap-2 transition"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Comparing Resume...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Match My Resume
              </>
            )}
          </button>

          {/* Results */}
          {analysis && (
            <div className="space-y-5 mt-8">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">
                  Job Match Results
                </h2>

                <button
                  onClick={clearResults}
                  className="text-gray-500 hover:text-white"
                  title="Clear results"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Score */}
              <div className="bg-[#111627] border border-indigo-500/20 rounded-2xl p-6">
                <h3 className="font-semibold mb-5">
                  Match Score
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="w-32 h-32 rounded-full border-8 border-indigo-500/20 flex items-center justify-center shrink-0">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-indigo-400">
                        {analysis.matchScore}
                      </p>
                      <p className="text-xs text-gray-500">/100</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 leading-7">
                    {analysis.matchSummary}
                  </p>
                </div>

                <p className="text-xs text-gray-500 mt-5">
                  AI-estimated match score, not an actual ATS result.
                </p>
              </div>

              {/* Matched keywords */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-emerald-400 mb-4">
                  Matched Keywords
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(analysis.matchedKeywords || []).map((item, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing keywords */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-amber-400 mb-4">
                  Missing Keywords
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(analysis.missingKeywords || []).map((item, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Matched skills */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-emerald-400 mb-4">
                  Matched Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(analysis.matchedSkills || []).map((item, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-300 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing skills */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-red-400 mb-4">
                  Skills to Develop
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(analysis.missingSkills || []).map((item, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 rounded-lg bg-red-500/10 text-red-300 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-emerald-400 mb-4">
                  Relevant Strengths
                </h3>

                {(analysis.strengths || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-3">
                    <CheckCircle size={16} className="inline text-emerald-400 mr-2" />
                    {item}
                  </p>
                ))}
              </div>

              {/* Skill gaps */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-amber-400 mb-4">
                  Skill Gap Analysis
                </h3>

                {(analysis.skillGaps || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-4">
                    <span className="text-amber-400 font-bold mr-2">
                      {index + 1}.
                    </span>
                    {item}
                  </p>
                ))}
              </div>

              {/* Suggestions */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-blue-400 mb-4">
                  Improvement Suggestions
                </h3>

                {(analysis.suggestions || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-4">
                    <Lightbulb size={16} className="inline text-blue-400 mr-2" />
                    {item}
                  </p>
                ))}
              </div>

              {/* Tailoring tips */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-purple-400 mb-4">
                  Resume Tailoring Tips
                </h3>

                {(analysis.tailoringTips || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-4">
                    <span className="text-purple-400 font-bold mr-2">
                      {index + 1}.
                    </span>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default JobMatch;