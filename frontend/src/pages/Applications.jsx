import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Calendar,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import api from "../services/api";

const STATUSES = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
];

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Other",
];

const emptyForm = {
  companyName: "",
  jobTitle: "",
  location: "",
  jobType: "Full-time",
  jobUrl: "",
  applicationDate: new Date().toISOString().split("T")[0],
  status: "Applied",
  notes: "",
};

const statusStyles = {
  Applied: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Screening: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Interview: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Offer: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Rejected: "bg-red-500/10 text-red-400 border-red-500/20",
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Fetch applications
  const fetchApplications = async () => {
    try {
      setError("");

      const response = await api.get("/applications");

      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Search and filter
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        application.companyName?.toLowerCase().includes(searchText) ||
        application.jobTitle?.toLowerCase().includes(searchText) ||
        application.location?.toLowerCase().includes(searchText);

      const matchesStatus =
        filterStatus === "All" ||
        application.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, filterStatus]);

  // Open modal for adding
  const openAddModal = () => {
    setEditingApplication(null);
    setForm({
      ...emptyForm,
      applicationDate: new Date().toISOString().split("T")[0],
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open modal for editing
  const openEditModal = (application) => {
    setEditingApplication(application);

    setForm({
      companyName: application.companyName || "",
      jobTitle: application.jobTitle || "",
      location: application.location || "",
      jobType: application.jobType || "Full-time",
      jobUrl: application.jobUrl || "",
      applicationDate: application.applicationDate
        ? new Date(application.applicationDate)
            .toISOString()
            .split("T")[0]
        : "",
      status: application.status || "Applied",
      notes: application.notes || "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Form input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save application
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.companyName.trim() || !form.jobTitle.trim()) {
      setError("Company name and job title are required.");
      return;
    }

    try {
      setSaving(true);

      if (editingApplication) {
        const response = await api.put(
          `/applications/${editingApplication._id}`,
          form
        );

        setApplications((prev) =>
          prev.map((item) =>
            item._id === editingApplication._id
              ? response.data.application
              : item
          )
        );

        setSuccess("Application updated successfully.");
      } else {
        const response = await api.post("/applications", form);

        setApplications((prev) => [
          response.data.application,
          ...prev,
        ]);

        setSuccess("Application added successfully.");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingApplication(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save application."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change status
  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");
      setSuccess("");

      const response = await api.put(
        `/applications/${id}`,
        { status: newStatus }
      );

      setApplications((prev) =>
        prev.map((item) =>
          item._id === id
            ? response.data.application
            : item
        )
      );

      setSuccess("Application status updated.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update status."
      );
    }
  };

  // Delete application
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/applications/${id}`);

      setApplications((prev) =>
        prev.filter((item) => item._id !== id)
      );

      setSuccess("Application deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete application."
      );
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen flex bg-[#080b16] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-9">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-gray-500 mb-2">
              Workspace / My Applications
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              My Applications
            </h1>

            <p className="text-gray-400 mt-2 text-sm sm:text-base">
              Track your job applications in one place.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 px-5 py-3 rounded-xl font-medium text-sm transition w-full sm:w-auto"
          >
            <Plus size={18} />
            Add Application
          </button>
        </header>

        {/* Messages */}
        {error && !showModal && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && !showModal && (
          <div className="p-4 mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            {success}
          </div>
        )}

        {/* Summary cards */}
        <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Total Applications",
              value: applications.length,
            },
            {
              label: "Applied",
              value: applications.filter(
                (a) => a.status === "Applied"
              ).length,
            },
            {
              label: "Interviews",
              value: applications.filter(
                (a) => a.status === "Interview"
              ).length,
            },
            {
              label: "Offers",
              value: applications.filter(
                (a) => a.status === "Offer"
              ).length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#111627] border border-white/5 rounded-2xl p-4 sm:p-5"
            >
              <p className="text-xs sm:text-sm text-gray-400 mb-3">
                {item.label}
              </p>

              <p className="text-2xl sm:text-3xl font-bold">
                {loading ? "..." : item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Search and filters */}
        <section className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, job title or location..."
              className="w-full bg-[#111627] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-indigo-500 transition"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-[#111627] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="All">All Statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </section>

        {/* Applications list */}
        <section>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2
                size={30}
                className="animate-spin text-indigo-400"
              />
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="bg-[#111627] border border-white/5 rounded-2xl p-8 sm:p-12 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4">
                <ClipboardList size={30} />
              </div>

              <h2 className="text-lg font-semibold mb-2">
                {applications.length === 0
                  ? "No applications yet"
                  : "No matching applications"}
              </h2>

              <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
                {applications.length === 0
                  ? "Start tracking your job search by adding your first application."
                  : "Try changing your search or status filter."}
              </p>

              {applications.length === 0 && (
                <button
                  onClick={openAddModal}
                  className="bg-indigo-500 hover:bg-indigo-600 px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition"
                >
                  <Plus size={18} />
                  Add Your First Application
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredApplications.map((application) => (
                <article
                  key={application._id}
                  className="bg-[#111627] border border-white/5 rounded-2xl p-5 sm:p-6 hover:border-indigo-500/20 transition"
                >
                  {/* Card header */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                        <BriefcaseBusiness size={22} />
                      </div>

                      <div className="min-w-0">
                        <h2 className="font-semibold text-lg break-words">
                          {application.jobTitle}
                        </h2>

                        <p className="text-gray-400 text-sm mt-1 break-words">
                          {application.companyName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() =>
                          openEditModal(application)
                        }
                        title="Edit application"
                        className="p-2 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white transition"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(application._id)
                        }
                        title="Delete application"
                        className="p-2 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="mb-5">
                    <select
                      value={application.status}
                      onChange={(e) =>
                        handleStatusChange(
                          application._id,
                          e.target.value
                        )
                      }
                      className={`border rounded-lg px-3 py-2 text-xs font-medium outline-none ${statusStyles[application.status] || ""} bg-[#080b16]`}
                    >
                      {STATUSES.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-[#111627] text-white"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 text-sm text-gray-400">
                    {application.location && (
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="text-gray-500 shrink-0"
                        />
                        <span>
                          {application.location}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <BriefcaseBusiness
                        size={16}
                        className="text-gray-500 shrink-0"
                      />
                      <span>{application.jobType}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar
                        size={16}
                        className="text-gray-500 shrink-0"
                      />
                      <span>
                        Applied:{" "}
                        {formatDate(application.applicationDate)}
                      </span>
                    </div>
                  </div>

                  {/* Notes */}
                  {application.notes && (
                    <div className="mt-5 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <p className="text-xs text-gray-500 mb-1">
                        Notes
                      </p>

                      <p className="text-sm text-gray-300 whitespace-pre-wrap break-words">
                        {application.notes}
                      </p>
                    </div>
                  )}

                  {/* Job link */}
                  {application.jobUrl && (
                    <a
                      href={application.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition"
                    >
                      View job posting
                      <ExternalLink size={15} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Add / Edit modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
            <div className="bg-[#111627] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Modal header */}
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/5 sticky top-0 bg-[#111627] z-10">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingApplication
                      ? "Edit Application"
                      : "Add Application"}
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    {editingApplication
                      ? "Update your application details."
                      : "Add a job to your application tracker."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-lg hover:bg-white/5 text-gray-400 transition"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-6 space-y-5"
              >
                {error && (
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                {/* Company and title */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Company Name *
                    </label>

                    <input
                      name="companyName"
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="e.g. Google"
                      required
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Job Title *
                    </label>

                    <input
                      name="jobTitle"
                      value={form.jobTitle}
                      onChange={handleChange}
                      placeholder="e.g. React Developer"
                      required
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Location and type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Location
                    </label>

                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="e.g. Kolkata"
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Job Type
                    </label>

                    <select
                      name="jobType"
                      value={form.jobType}
                      onChange={handleChange}
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      {JOB_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Date and status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Application Date
                    </label>

                    <input
                      type="date"
                      name="applicationDate"
                      value={form.applicationDate}
                      onChange={handleChange}
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Job URL */}
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Job Posting URL
                  </label>

                  <input
                    type="url"
                    name="jobUrl"
                    value={form.jobUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Notes
                  </label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Interview details, contact info, reminders..."
                    rows={4}
                    className="w-full resize-y bg-[#080b16] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Buttons */}
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 text-sm transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-medium transition"
                  >
                    {saving ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      editingApplication
                        ? "Save Changes"
                        : "Add Application"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Applications;