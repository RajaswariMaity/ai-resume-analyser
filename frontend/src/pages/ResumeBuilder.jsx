import jsPDF from "jspdf";

import { useEffect, useState } from "react";
import {
  User,
  GraduationCap,
  Briefcase,
  Code,
  Award,
  Plus,
  Trash2,
  Save,
  Sparkles,
  FileText,
  Loader2,
  AlertCircle,
  Download,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const initialResume = {
  personal: {
    name: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
  },
  summary: "",
  skills: "",
  education: [{ degree: "", institution: "", year: "", score: "" }],
  experience: [{ role: "", company: "", duration: "", description: "" }],
  projects: [{ title: "", technologies: "", description: "", link: "" }],
  certifications: [{ name: "", issuer: "", year: "" }],
};

const ResumeBuilder = () => {
  const [resume, setResume] = useState(() => {
    try {
      const saved = localStorage.getItem("resumeBuilderData");
      return saved ? JSON.parse(saved) : initialResume;
    } catch {
      return initialResume;
    }
  });

  const [jobDescription, setJobDescription] = useState("");
  const [generatedResume, setGeneratedResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  // Save data locally
  useEffect(() => {
    localStorage.setItem("resumeBuilderData", JSON.stringify(resume));
  }, [resume]);

  // Personal details
  const handlePersonalChange = (field, value) => {
    setResume((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        [field]: value,
      },
    }));
  };

  // General fields
  const handleChange = (field, value) => {
    setResume((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Array section fields
  const handleArrayChange = (section, index, field, value) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  // Add item
  const addItem = (section, item) => {
    setResume((prev) => ({
      ...prev,
      [section]: [...prev[section], item],
    }));
  };

  // Remove item
  const removeItem = (section, index) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Convert form data to resume text for AI
  const buildResumeText = () => {
    const { personal, summary, skills, education, experience, projects, certifications } =
      resume;

    let text = `RESUME

PERSONAL INFORMATION
Name: ${personal.name}
Email: ${personal.email}
Phone: ${personal.phone}
Location: ${personal.location}
LinkedIn: ${personal.linkedin}
GitHub: ${personal.github}

PROFESSIONAL SUMMARY
${summary}

SKILLS
${skills}

EDUCATION
`;

    education.forEach((item) => {
      text += `
Degree: ${item.degree}
Institution: ${item.institution}
Year: ${item.year}
Score: ${item.score}
`;
    });

    text += "\nEXPERIENCE\n";

    experience.forEach((item) => {
      text += `
Role: ${item.role}
Company: ${item.company}
Duration: ${item.duration}
Description: ${item.description}
`;
    });

    text += "\nPROJECTS\n";

    projects.forEach((item) => {
      text += `
Project: ${item.title}
Technologies: ${item.technologies}
Link: ${item.link}
Description: ${item.description}
`;
    });

    text += "\nCERTIFICATIONS\n";

    certifications.forEach((item) => {
      text += `
Certification: ${item.name}
Issuer: ${item.issuer}
Year: ${item.year}
`;
    });

    return text;
  };

  // Generate tailored resume using Gemini
  const handleGenerate = async () => {
    setError("");
    setGeneratedResume("");

    // Validate required personal details
    if (
      !resume.personal.name.trim() ||
      !resume.personal.email.trim() ||
      !resume.personal.phone.trim()
    ) {
      setError("Please fill in your name, email and phone number.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    if (jobDescription.trim().length < 50) {
      setError("Job description must contain at least 50 characters.");
      return;
    }

    const resumeText = buildResumeText();

    if (resumeText.trim().length < 50) {
      setError("Please enter sufficient resume information.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/resume-builder/generate", {
        resumeText,
        jobDescription,
      });

      setGeneratedResume(response.data.generatedResume);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Resume generation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Save
  const handleSave = () => {
    localStorage.setItem("resumeBuilderData", JSON.stringify(resume));
    setSavedMessage("Resume saved successfully!");

    setTimeout(() => setSavedMessage(""), 3000);
  };

  // Reset
  const handleReset = () => {
    if (!window.confirm("Are you sure you want to reset your resume?")) {
      return;
    }

    setResume(initialResume);
    setGeneratedResume("");
    setJobDescription("");
    localStorage.removeItem("resumeBuilderData");
    setSavedMessage("Resume reset successfully!");
  };

  const handleDownloadPDF = () => {
    if (!generatedResume.trim()) {
      setError("Please generate a resume first.");
      return;
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const margin = 15;
    const pageWidth = 210;
    const pageHeight = 297;
    const maxWidth = pageWidth - margin * 2;

    const lines = generatedResume.split("\n");
    let y = 20;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    lines.forEach((line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine) {
        y += 4;
        return;
      }

      // Section headings
      const isHeading =
        trimmedLine === trimmedLine.toUpperCase() &&
        trimmedLine.length < 50;

      if (isHeading) {
        y += 3;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
      }

      const wrappedLines = doc.splitTextToSize(trimmedLine, maxWidth);

      wrappedLines.forEach((wrappedLine) => {
        if (y > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        doc.text(wrappedLine, margin, y);
        y += isHeading ? 7 : 5;
      });

      if (isHeading) {
        y += 2;
      }
    });

    doc.save("tailored-resume.pdf");
  };

  // Styling
  const inputClass =
    "w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition";

  const textareaClass =
    "w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500 transition resize-y";

  const sectionClass =
    "bg-[#111627] border border-white/5 rounded-2xl p-5 sm:p-6 mb-5";

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-9">
        {/* Header */}
        <header className="mb-8">
          <p className="text-sm text-gray-500 mb-2">
            Workspace / Resume Builder
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            Resume Builder
          </h1>

          <p className="text-gray-400 mt-2">
            Build and tailor your resume to a target job.
          </p>
        </header>

        {/* Hero */}
        <section className="bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20 rounded-2xl p-5 sm:p-7 mb-7">
          <div className="flex gap-3 items-center mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
              <Sparkles size={23} />
            </div>

            <div>
              <h2 className="font-semibold text-lg">AI Resume Builder</h2>
              <p className="text-xs text-gray-500">
                Gemini-powered resume tailoring
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-400 leading-6">
            Fill in your details and provide a target job description.
            AI will generate a tailored ATS-friendly resume based on
            the information you provide.
          </p>
        </section>

        {/* Personal details */}
        <section className={sectionClass}>
          <div className="flex items-center gap-3 mb-6">
            <User className="text-indigo-400" size={20} />
            <h2 className="font-semibold text-lg">Personal Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ["name", "Full Name"],
              ["email", "Email Address"],
              ["phone", "Phone Number"],
              ["location", "Location"],
              ["linkedin", "LinkedIn URL"],
              ["github", "GitHub URL"],
            ].map(([field, placeholder]) => {
              const isRequired = ["name", "email", "phone"].includes(field);

              return (
                <input
                  key={field}
                  className={inputClass}
                  placeholder={`${placeholder}${isRequired ? " *" : ""}`}
                  required={isRequired}
                  type={field === "email" ? "email" : "text"}
                  value={resume.personal[field]}
                  onChange={(e) =>
                    handlePersonalChange(field, e.target.value)
                  }
                />
              );
            })}
          </div>
        </section>

        {/* Summary */}
        <section className={sectionClass}>
          <div className="flex items-center gap-3 mb-5">
            <FileText className="text-purple-400" size={20} />
            <h2 className="font-semibold text-lg">Professional Summary</h2>
          </div>

          <textarea
            rows={5}
            className={textareaClass}
            placeholder="Write your professional summary..."
            value={resume.summary}
            onChange={(e) => handleChange("summary", e.target.value)}
          />
        </section>

        {/* Skills */}
        <section className={sectionClass}>
          <div className="flex items-center gap-3 mb-5">
            <Code className="text-emerald-400" size={20} />
            <h2 className="font-semibold text-lg">Skills</h2>
          </div>

          <textarea
            rows={4}
            className={textareaClass}
            placeholder="React, JavaScript, Node.js, MongoDB, Git..."
            value={resume.skills}
            onChange={(e) => handleChange("skills", e.target.value)}
          />

          <p className="text-xs text-gray-600 mt-2">
            Separate skills with commas.
          </p>
        </section>

        {/* Education */}
        <section className={sectionClass}>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <GraduationCap className="text-blue-400" size={20} />
              <h2 className="font-semibold text-lg">Education</h2>
            </div>

            <button
              onClick={() =>
                addItem("education", {
                  degree: "",
                  institution: "",
                  year: "",
                  score: "",
                })
              }
              className="px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 text-sm"
            >
              <Plus size={16} className="inline mr-1" />
              Add
            </button>
          </div>

          {resume.education.map((item, index) => (
            <div key={index} className="border border-white/5 rounded-xl p-4 mb-4">
              <div className="flex justify-between mb-4">
                <p className="text-sm text-gray-300">
                  Education {index + 1}
                </p>

                {resume.education.length > 1 && (
                  <button
                    onClick={() => removeItem("education", index)}
                    className="text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["degree", "Degree / Course"],
                  ["institution", "Institution"],
                  ["year", "Year / Duration"],
                  ["score", "CGPA / Percentage"],
                ].map(([field, placeholder]) => (
                  <input
                    key={field}
                    className={inputClass}
                    placeholder={placeholder}
                    value={item[field]}
                    onChange={(e) =>
                      handleArrayChange(
                        "education",
                        index,
                        field,
                        e.target.value
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Experience */}
        <section className={sectionClass}>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Briefcase className="text-amber-400" size={20} />
              <h2 className="font-semibold text-lg">Experience</h2>
            </div>

            <button
              onClick={() =>
                addItem("experience", {
                  role: "",
                  company: "",
                  duration: "",
                  description: "",
                })
              }
              className="px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 text-sm"
            >
              <Plus size={16} className="inline mr-1" />
              Add
            </button>
          </div>

          {resume.experience.map((item, index) => (
            <div key={index} className="border border-white/5 rounded-xl p-4 mb-4">
              <div className="flex justify-between mb-4">
                <p className="text-sm text-gray-300">
                  Experience {index + 1}
                </p>

                {resume.experience.length > 1 && (
                  <button
                    onClick={() => removeItem("experience", index)}
                    className="text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {[
                  ["role", "Job Title"],
                  ["company", "Company"],
                  ["duration", "Duration"],
                ].map(([field, placeholder]) => (
                  <input
                    key={field}
                    className={inputClass}
                    placeholder={placeholder}
                    value={item[field]}
                    onChange={(e) =>
                      handleArrayChange(
                        "experience",
                        index,
                        field,
                        e.target.value
                      )
                    }
                  />
                ))}
              </div>

              <textarea
                rows={4}
                className={textareaClass}
                placeholder="Responsibilities and achievements..."
                value={item.description}
                onChange={(e) =>
                  handleArrayChange(
                    "experience",
                    index,
                    "description",
                    e.target.value
                  )
                }
              />
            </div>
          ))}
        </section>

        {/* Projects */}
        <section className={sectionClass}>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Code className="text-cyan-400" size={20} />
              <h2 className="font-semibold text-lg">Projects</h2>
            </div>

            <button
              onClick={() =>
                addItem("projects", {
                  title: "",
                  technologies: "",
                  description: "",
                  link: "",
                })
              }
              className="px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 text-sm"
            >
              <Plus size={16} className="inline mr-1" />
              Add
            </button>
          </div>

          {resume.projects.map((item, index) => (
            <div key={index} className="border border-white/5 rounded-xl p-4 mb-4">
              <div className="flex justify-between mb-4">
                <p className="text-sm text-gray-300">
                  Project {index + 1}
                </p>

                {resume.projects.length > 1 && (
                  <button
                    onClick={() => removeItem("projects", index)}
                    className="text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <input
                className={`${inputClass} mb-4`}
                placeholder="Project Name"
                value={item.title}
                onChange={(e) =>
                  handleArrayChange(
                    "projects",
                    index,
                    "title",
                    e.target.value
                  )
                }
              />

              <input
                className={`${inputClass} mb-4`}
                placeholder="Technologies Used"
                value={item.technologies}
                onChange={(e) =>
                  handleArrayChange(
                    "projects",
                    index,
                    "technologies",
                    e.target.value
                  )
                }
              />

              <input
                className={`${inputClass} mb-4`}
                placeholder="Project Link"
                value={item.link}
                onChange={(e) =>
                  handleArrayChange(
                    "projects",
                    index,
                    "link",
                    e.target.value
                  )
                }
              />

              <textarea
                rows={4}
                className={textareaClass}
                placeholder="Describe the project..."
                value={item.description}
                onChange={(e) =>
                  handleArrayChange(
                    "projects",
                    index,
                    "description",
                    e.target.value
                  )
                }
              />
            </div>
          ))}
        </section>

        {/* Certifications */}
        <section className={sectionClass}>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Award className="text-rose-400" size={20} />
              <h2 className="font-semibold text-lg">Certifications</h2>
            </div>

            <button
              onClick={() =>
                addItem("certifications", {
                  name: "",
                  issuer: "",
                  year: "",
                })
              }
              className="px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 text-sm"
            >
              <Plus size={16} className="inline mr-1" />
              Add
            </button>
          </div>

          {resume.certifications.map((item, index) => (
            <div key={index} className="border border-white/5 rounded-xl p-4 mb-4">
              <div className="flex justify-between mb-4">
                <p className="text-sm text-gray-300">
                  Certification {index + 1}
                </p>

                {resume.certifications.length > 1 && (
                  <button
                    onClick={() => removeItem("certifications", index)}
                    className="text-red-400"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["name", "Certification Name"],
                  ["issuer", "Issuing Organization"],
                  ["year", "Year"],
                ].map(([field, placeholder]) => (
                  <input
                    key={field}
                    className={inputClass}
                    placeholder={placeholder}
                    value={item[field]}
                    onChange={(e) =>
                      handleArrayChange(
                        "certifications",
                        index,
                        field,
                        e.target.value
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Job Description */}
        <section className={sectionClass}>
          <div className="flex items-center gap-3 mb-5">
            <Sparkles className="text-indigo-400" size={20} />
            <h2 className="font-semibold text-lg">
              Target Job Description
            </h2>
          </div>

          <textarea
            rows={8}
            className={textareaClass}
            placeholder="Paste the job description here. Include required skills, qualifications and responsibilities..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />

          <p className="text-xs text-gray-500 mt-2">
            Minimum 50 characters.
          </p>
        </section>

        {/* Errors */}
        {error && (
          <div className="mb-5 flex gap-3 items-start p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Save / Reset */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex justify-center items-center gap-2"
          >
            <Save size={18} />
            Save Resume
          </button>

          <button
            onClick={handleReset}
            className="flex-1 py-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/10 hover:bg-red-500/20"
          >
            Reset Resume
          </button>
        </div>

        {savedMessage && (
          <p className="text-emerald-400 text-sm mb-5">
            {savedMessage}
          </p>
        )}

        {/* AI Generate */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 font-semibold flex justify-center items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Generating Tailored Resume...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Tailored Resume
            </>
          )}
        </button>
        {/* Generated Resume */}
        {generatedResume && (
          <section className={sectionClass}>
            <div className="flex items-center gap-3 mb-6">
              <FileText className="text-emerald-400" size={20} />
              <h2 className="font-semibold text-lg">
                Generated Resume
              </h2>
            </div>

            <p className="text-sm text-gray-400 mb-4">
              Review and edit your resume before downloading.
            </p>

            <textarea
              rows={25}
              value={generatedResume}
              onChange={(e) => setGeneratedResume(e.target.value)}
              className={`${textareaClass} leading-7`}
            />

            <div className="flex flex-wrap gap-3 mt-5">
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition"
              >
                <Download size={18} />
                Download PDF
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ResumeBuilder;