import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  Edit3,
  Trash2,
  MapPin,
  CalendarDays,
  Users,
  X,
  Loader2,
  RefreshCw,
  FileText,
  Building2,
  DollarSign,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Remote",
];

const initialForm = {
  title: "",
  company: "",
  location: "",
  category: "",
  employmentType: "Internship",
  salary: "",
  description: "",
  requirements: "",
};

const normalizeList = (response, key) => {
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.data?.[key])) return response.data[key];
  if (Array.isArray(response.data?.data)) return response.data.data;
  if (Array.isArray(response.data?.data?.[key])) return response.data.data[key];
  return [];
};

const formatDate = (date) => {
  if (!date) return "Recently posted";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently posted";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
};

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchJobs = useCallback(async () => {
    const response = await api.get("/jobs/my-jobs");
    setJobs(normalizeList(response, "jobs"));
  }, []);

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get("/applications/employer-applications");
      setApplications(normalizeList(response, "applications"));
    } catch (err) {
      console.error("Applications loading error:", err);
      setApplications([]);
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      await Promise.all([fetchJobs(), fetchApplications()]);
    } catch (err) {
      console.error("Manage jobs loading error:", err);
      setError(
        err.response?.data?.message || "Unable to load your job listings."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchJobs, fetchApplications]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredJobs = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return jobs;

    return jobs.filter((job) =>
      [
        job.title,
        typeof job.company === "string" ? job.company : job.company?.name,
        job.location,
        job.category,
        job.employmentType,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [jobs, search]);

  const getApplicationCount = (jobId) =>
    applications.filter(
      (application) =>
        getId(application.job || application.jobId) === String(jobId)
    ).length;

  const openCreateModal = () => {
    setEditingJob(null);
    setForm(initialForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title || "",
      company:
        typeof job.company === "string"
          ? job.company
          : job.company?.name || "",
      location: job.location || "",
      category: job.category || "",
      employmentType: EMPLOYMENT_TYPES.includes(job.employmentType)
        ? job.employmentType
        : "Internship",
      salary: job.salary || "",
      description: job.description || "",
      requirements: Array.isArray(job.requirements)
        ? job.requirements.join("\n")
        : typeof job.requirements === "string"
          ? job.requirements
          : "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingJob(null);
    setForm(initialForm);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.category.trim() ||
      !form.description.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (!EMPLOYMENT_TYPES.includes(form.employmentType)) {
      setFormError("Please select a valid employment type.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      category: form.category.trim(),
      employmentType: form.employmentType,
      salary: form.salary.trim() || "Negotiable",
      description: form.description.trim(),
      requirements: form.requirements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      setSaving(true);
      if (editingJob) {
        await api.put(`/jobs/${editingJob._id}`, payload);
        setSuccess("Job listing updated successfully.");
      } else {
        await api.post("/jobs", payload);
        setSuccess("Job published successfully.");
      }

      setModalOpen(false);
      setEditingJob(null);
      setForm(initialForm);
      await fetchJobs();
    } catch (err) {
      console.error("Save job error:", err.response?.data || err);
      setFormError(
        err.response?.data?.message ||
          "Unable to save this job. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );
    if (!confirmed) return;

    try {
      setDeletingId(job._id);
      setError("");
      setSuccess("");
      await api.delete(`/jobs/${job._id}`);
      setJobs((previous) =>
        previous.filter((item) => item._id !== job._id)
      );
      setSuccess("Job listing deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this job."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const navigation = [
    {
      label: "Overview",
      path: "/employer/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Jobs",
      path: "/employer/jobs",
      icon: BriefcaseBusiness,
    },
    {
      label: "Applicants",
      path: "/employer/applications",
      icon: ClipboardList,
    },
  ];

  const activeJobs = jobs.filter(
    (job) => String(job.status || "active").toLowerCase() === "active"
  ).length;

  return (
    <DashboardLayout
      title="My Jobs"
      subtitle="Create, update, and manage your job opportunities."
      navigation={navigation}
      accent="blue"
      actions={
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Publish a job</span>
          <span className="sm:hidden">Publish</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">
              Employer workspace / Job listings
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Manage your opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Keep your listings up to date and follow incoming applications.
            </p>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {success && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {success}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total jobs"
            value={jobs.length}
            description="Your published listings"
            icon={BriefcaseBusiness}
            iconClass="bg-blue-500/10 text-blue-400"
          />
          <StatCard
            label="Total applicants"
            value={applications.length}
            description="Applications received"
            icon={Users}
            iconClass="bg-violet-500/10 text-violet-400"
          />
          <StatCard
            label="Active listings"
            value={activeJobs}
            description="Currently active jobs"
            icon={FileText}
            iconClass="bg-emerald-500/10 text-emerald-400"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111b2c]">
          <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h3 className="font-semibold text-white">Your job listings</h3>
              <p className="mt-1 text-xs text-slate-500">
                {filteredJobs.length} {filteredJobs.length === 1 ? "listing" : "listings"} shown
              </p>
            </div>
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search jobs, company, location..."
                className="w-full rounded-xl border border-slate-700 bg-[#0b1220] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-blue-400" size={32} />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
                <BriefcaseBusiness size={26} />
              </div>
              <h3 className="text-lg font-semibold text-white">
                {search ? "No matching jobs found" : "No jobs published yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                {search
                  ? "Try another search term."
                  : "Publish your first opportunity to start receiving applications."}
              </p>
              {!search && (
                <button
                  onClick={openCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  <Plus size={17} />
                  Publish your first job
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredJobs.map((job) => {
                const status = String(job.status || "active").toLowerCase();
                const company =
                  typeof job.company === "string"
                    ? job.company
                    : job.company?.name || "Company";

                return (
                  <article
                    key={job._id}
                    className="p-4 transition hover:bg-white/[0.02] sm:p-5"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                            {job.category || "General"}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              status === "active"
                                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                : "border border-slate-600 bg-slate-700/30 text-slate-300"
                            }`}
                          >
                            {job.status || "Active"}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-white sm:text-xl">
                          {job.title || "Untitled job"}
                        </h3>
                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                          <Building2 size={15} />
                          {company}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-400 sm:text-sm">
                          <span className="inline-flex items-center gap-2">
                            <MapPin size={15} className="text-slate-500" />
                            {job.location || "Location not specified"}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <BriefcaseBusiness size={15} className="text-slate-500" />
                            {job.employmentType || "Not specified"}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <DollarSign size={15} className="text-slate-500" />
                            {job.salary || "Negotiable"}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays size={15} className="text-slate-500" />
                            {formatDate(job.createdAt)}
                          </span>
                          <span className="inline-flex items-center gap-2">
                            <Users size={15} className="text-slate-500" />
                            {getApplicationCount(job._id)} applicants
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                        <Link
                          to="/employer/applications"
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300"
                        >
                          <Users size={16} />
                          Applicants
                        </Link>
                        <button
                          onClick={() => openEditModal(job)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-sm font-medium text-blue-300 transition hover:bg-blue-500/20"
                        >
                          <Edit3 size={16} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(job)}
                          disabled={deletingId === job._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {deletingId === job._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111b2c] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#111b2c] px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-lg font-bold text-white sm:text-xl">
                  {editingJob ? "Edit job listing" : "Publish a new job"}
                </h3>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  Enter the details of your opportunity.
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6">
              {formError && (
                <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Job title *">
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Frontend Developer"
                    required
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Company *">
                  <input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Company name"
                    required
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Location *">
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Addis Ababa or Remote"
                    required
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Category *">
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Software Development"
                    required
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Employment type *">
                  <select
                    name="employmentType"
                    value={form.employmentType}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Salary">
                  <input
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder="e.g. Negotiable"
                    className={inputClass}
                  />
                </FormField>
              </div>

              <div className="mt-4">
                <FormField label="Job description *">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={5}
                    required
                    placeholder="Describe the job responsibilities and expectations..."
                    className={`${inputClass} resize-y`}
                  />
                </FormField>
              </div>

              <div className="mt-4">
                <FormField label="Requirements">
                  <textarea
                    name="requirements"
                    value={form.requirements}
                    onChange={handleChange}
                    rows={4}
                    placeholder={"Enter one requirement per line:\nReact knowledge\nJavaScript skills\nGit experience"}
                    className={`${inputClass} resize-y`}
                  />
                </FormField>
                <p className="mt-2 text-xs text-slate-500">
                  Enter each requirement on a separate line.
                </p>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingJob ? "Save changes" : "Publish job"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500";

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>
      {children}
    </label>
  );
}

function StatCard({ label, value, description, icon: Icon, iconClass }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111b2c] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default ManageJobs;