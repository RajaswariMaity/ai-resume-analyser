import { useState } from "react";
import {
  Upload,
  FileText,
  X,
  Loader2,
  CheckCircle,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resumeData, setResumeData] = useState(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiError, setAiError] = useState("");

  // Save states
  const [saveLoading, setSaveLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Select and validate file
  const handleFile = (selectedFile) => {
    setError("");
    setAiError("");
    setSaveError("");
    setResumeData(null);
    setAiAnalysis(null);
    setSaved(false);

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file only.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  // Upload and extract PDF text
  const handleUpload = async () => {
    if (!file) {
      setError("Please select your resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setAiError("");
    setSaveError("");
    setResumeData(null);
    setAiAnalysis(null);
    setSaved(false);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await api.post("/resume/upload", formData);

      setResumeData(response.data.resume);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Analyze extracted resume using Gemini
  const handleAnalyze = async () => {
    if (!resumeData?.text) {
      setAiError("Please upload and extract your resume first.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setSaveError("");
    setAiAnalysis(null);
    setSaved(false);

    try {
      const response = await api.post("/ai/analyze", {
  resumeText: resumeData.text,
  fileName: resumeData.fileName || file?.name || "Resume.pdf",
});

      setAiAnalysis(response.data.analysis);
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
          "AI analysis failed. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Save AI analysis to MongoDB
  const handleSaveAnalysis = async () => {
    if (!resumeData?.text || !aiAnalysis) {
      setSaveError("Please analyze your resume first.");
      return;
    }

    if (saved) return;

    setSaveLoading(true);
    setSaveError("");

    try {
      await api.post("/resume-history", {
        fileName: file?.name || "Resume.pdf",
        resumeText: resumeData.text,
        analysis: aiAnalysis,
      });

      setSaved(true);
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          "Failed to save analysis. Please try again."
      );
    } finally {
      setSaveLoading(false);
    }
  };

  // Remove selected resume and results
  const removeFile = () => {
    setFile(null);
    setResumeData(null);
    setAiAnalysis(null);
    setAiError("");
    setError("");
    setSaved(false);
    setSaveError("");
  };

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-5 md:p-9">
        <header className="mb-8">
          <p className="text-sm text-gray-500 mb-2">
            Workspace / Resume Analyzer
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            Resume Analyzer
          </h1>

          <p className="text-gray-400 mt-2">
            Upload your resume to prepare it for AI-powered analysis.
          </p>
        </header>

        <div className="max-w-3xl">
          {/* Intro card */}
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 rounded-2xl p-5 md:p-7 mb-6">
            <div className="flex gap-3 items-center mb-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                <Sparkles size={22} />
              </div>

              <div>
                <h2 className="font-semibold">Resume Intelligence</h2>
                <p className="text-xs text-gray-400">
                  AI-powered resume analysis
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-400 leading-6">
              Upload your resume in PDF format. We'll extract its content
              and analyze its strengths, weaknesses and skills using AI.
            </p>
          </div>

          {/* Upload area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition ${
              dragging
                ? "border-indigo-400 bg-indigo-500/10"
                : "border-white/10 bg-[#111627] hover:border-indigo-500/40"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-5">
              <Upload size={28} />
            </div>

            <h3 className="text-lg font-semibold mb-2">
              Drop your resume here
            </h3>

            <p className="text-sm text-gray-500 mb-6">
              Or browse your files to select a PDF resume
            </p>

            <label className="inline-block bg-indigo-500 hover:bg-indigo-600 px-5 py-3 rounded-xl text-sm font-medium cursor-pointer transition">
              Browse Files

              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>

            <p className="text-xs text-gray-600 mt-5">
              PDF only · Maximum size 5 MB
            </p>
          </div>

          {/* Upload error */}
          {error && (
            <div className="mt-5 flex gap-3 items-start p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Selected file */}
          {file && (
            <div className="mt-5 bg-[#111627] border border-white/5 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                <FileText size={23} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {file.name}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {(file.size / 1024).toFixed(1)} KB · PDF
                </p>
              </div>

              <button
                onClick={removeFile}
                className="text-gray-500 hover:text-red-400 p-2"
                title="Remove file"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full mt-5 py-3.5 rounded-xl font-semibold bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Extracting resume text...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Upload & Extract Text
              </>
            )}
          </button>

          {/* Extracted resume */}
          {resumeData && (
            <div className="mt-7 bg-[#111627] border border-emerald-500/20 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/5 flex items-center gap-3">
                <CheckCircle size={20} className="text-emerald-400" />

                <div>
                  <h3 className="font-semibold text-emerald-400">
                    Resume text extracted successfully
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {resumeData.pageCount} pages · {resumeData.text.length} characters
                  </p>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium">
                    Extracted Text Preview
                  </h4>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(resumeData.text);
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300"
                  >
                    Copy text
                  </button>
                </div>

                <pre className="whitespace-pre-wrap break-words text-sm text-gray-400 bg-[#080b16] border border-white/5 rounded-xl p-4 max-h-[500px] overflow-y-auto font-sans leading-6">
                  {resumeData.text}
                </pre>
              </div>
            </div>
          )}

          {/* AI analysis button */}
          {resumeData && (
            <button
              onClick={handleAnalyze}
              disabled={aiLoading}
              className="w-full mt-5 py-4 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 flex items-center justify-center gap-2 transition"
            >
              {aiLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  AI is analyzing your resume...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Analyze Resume with AI
                </>
              )}
            </button>
          )}

          {/* AI error */}
          {aiError && (
            <div className="mt-4 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm">
              {aiError}
            </div>
          )}

          {/* AI results */}
          {aiAnalysis && (
            <div className="mt-8 space-y-5">
              {/* ATS score */}
              <div className="bg-[#111627] border border-indigo-500/20 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-4">
                  Resume Score
                </h2>

                <div className="flex items-center gap-6">
                  <div className="w-28 h-28 rounded-full border-8 border-indigo-500/20 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-indigo-400">
                        {aiAnalysis.atsScore}
                      </p>
                      <p className="text-xs text-gray-500">/100</p>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm leading-6">
                    {aiAnalysis.overallFeedback}
                  </p>
                </div>
              </div>

              {/* Strengths */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4">
                  Strengths
                </h3>

                {(aiAnalysis.strengths || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-3">
                    <CheckCircle size={16} className="inline text-emerald-400 mr-2" />
                    {item}
                  </p>
                ))}
              </div>

              {/* Weaknesses */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-red-400 mb-4">
                  Weaknesses
                </h3>

                {(aiAnalysis.weaknesses || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-3">
                    <AlertCircle size={16} className="inline text-red-400 mr-2" />
                    {item}
                  </p>
                ))}
              </div>

              {/* Missing keywords */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-amber-400 mb-4">
                  Missing Keywords
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(aiAnalysis.missingKeywords || []).map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 bg-amber-500/10 text-amber-300 rounded-lg text-xs"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Technical skills */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-indigo-400 mb-4">
                  Technical Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(aiAnalysis.technicalSkills || []).map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 bg-indigo-500/10 text-indigo-300 rounded-lg text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Soft skills */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-purple-400 mb-4">
                  Soft Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(aiAnalysis.softSkills || []).map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 bg-purple-500/10 text-purple-300 rounded-lg text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Improvements */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-blue-400 mb-4">
                  Improvement Suggestions
                </h3>

                {(aiAnalysis.improvements || []).map((item, index) => (
                  <p key={index} className="text-sm text-gray-300 mb-4">
                    <span className="text-blue-400 font-bold mr-2">
                      {index + 1}.
                    </span>
                    {item}
                  </p>
                ))}
              </div>

              {/* Summary feedback */}
              <div className="bg-[#111627] border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-purple-400 mb-4">
                  Professional Summary Feedback
                </h3>

                <p className="text-sm text-gray-300 leading-7">
                  {aiAnalysis.summaryFeedback}
                </p>
              </div>

              {/* Save Analysis */}
              <div className="bg-[#111627] border border-emerald-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-3">
                  Save Your Analysis
                </h3>

                <p className="text-sm text-gray-400 mb-5">
                  Save this analysis to your Resume History so you can
                  revisit it later.
                </p>

                {saveError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {saveError}
                  </div>
                )}

                <button
                  onClick={handleSaveAnalysis}
                  disabled={saveLoading || saved}
                  className="w-full py-3.5 rounded-xl font-semibold bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 flex items-center justify-center gap-2 transition"
                >
                  {saveLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving Analysis...
                    </>
                  ) : saved ? (
                    <>
                      <CheckCircle size={18} />
                      Analysis Saved Successfully
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      Save Analysis
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResumeAnalyzer;