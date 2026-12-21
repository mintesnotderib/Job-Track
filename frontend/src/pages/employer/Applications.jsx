import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  FileText,
  Download,
  Eye,
  X,
  RefreshCw,
  Loader2,
  BriefcaseBusiness,
  CalendarDays,
  Mail,
  LayoutDashboard,
  ClipboardList,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const STATUSES = [
  "pending",
  "reviewing",
  "shortlisted",
  "accepted",
  "rejected",
];

const statusStyles = {
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  reviewing: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  shortlisted: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  rejected: "border-red-500/20 bg-red-500/10 text-red-300",
};

const getApplicant = (application) => application?.applicant || {};
const getJob = (application) => application?.job || {};

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
};

const getList = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  return [];
};

const formatDate = (date) => {
  if (!date) return "Unknown date";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function Applications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplications = useCallback(async () => {
    const response = await api.get("/applications/employer-applications");
    setApplications(getList(response.data, "applications"));
  }, []);

  const fetchJobs = useCallback(async () => {
    const response = await api.get("/jobs/my-jobs");
    setJobs(getList(response.data, "jobs"));
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([fetchApplications(), fetchJobs()]);
    } catch (err) {
      console.error("Load applications error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load applications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchApplications, fetchJobs]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase().trim();

    return applications.filter((application) => {
      const applicant = getApplicant(application);
      const job = getJob(application);

      const company =
        typeof job.company === "string"
          ? job.company
          : job.company?.name;

      const matchesSearch =
        !query ||
        [applicant.name, applicant.email, job.title, company]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const matchesStatus =
        statusFilter === "all" ||
        application.status === statusFilter;

      const matchesJob =
        jobFilter === "all" ||
        getId(application.job || application.jobId) === jobFilter;

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applications, search, statusFilter, jobFilter]);

  const statusCount = (status) =>
    applications.filter((item) => item.status === status).length;

  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/applications/${applicationId}/status`,
        { status }
      );

      const updatedStatus =
        response.data?.application?.status || status;

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, status: updatedStatus }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous?._id === applicationId
          ? { ...previous, status: updatedStatus }
          : previous
      );

      setSuccess("Application status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const downloadResume = async (application) => {
    try {
      setDownloadingId(application._id);
      setError("");

      const response = await api.get(
        `/applications/${application._id}/resume`
      );

      const downloadUrl = response.data?.downloadUrl;

      if (!downloadUrl) {
        throw new Error(
          "No CV download URL was returned by the server."
        );
      }

      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("CV download error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to download this CV."
      );
    } finally {
      setDownloadingId(null);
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

  return (
    <DashboardLayout
      title="Applicants"
      subtitle="Review candidates and manage their application progress."
      navigation={navigation}
      accent="blue"
      actions={
        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-blue-400">
            Employer workspace / Applicants
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Manage applicants
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Review applications, download CVs, and manage candidate
            progress from one place.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total applications"
            value={applications.length}
            description="Applications received"
            icon={Users}
            iconClass="bg-blue-500/10 text-blue-400"
          />

          <StatCard
            label="Under review"
            value={statusCount("reviewing")}
            description="Candidates being reviewed"
            icon={FileText}
            iconClass="bg-violet-500/10 text-violet-400"
          />

          <StatCard
            label="Shortlisted"
            value={statusCount("shortlisted")}
            description="Candidates moved forward"
            icon={Users}
            iconClass="bg-emerald-500/10 text-emerald-400"
          />
        </div>

        {/* Status overview */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {STATUSES.map((status) => (
            <button
              key={status}
              onClick={() =>
                setStatusFilter((current) =>
                  current === status ? "all" : status
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                statusFilter === status
                  ? statusStyles[status]
                  : "border-slate-800 bg-[#111b2c] hover:border-slate-700"
              }`}
            >
              <p className="text-2xl font-bold text-white">
                {statusCount(status)}
              </p>

              <p className="mt-1 text-xs capitalize text-slate-400">
                {status}
              </p>
            </button>
          ))}
        </div>

        {/* Applications */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111b2c]">
          <div className="border-b border-slate-800 p-4 sm:p-5">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-white">
                  All applications
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredApplications.length} matching{" "}
                  {filteredApplications.length === 1
                    ? "application"
                    : "applications"}
                </p>
              </div>

              <Link
                to="/employer/jobs"
                className="mt-2 inline-flex items-center gap-2 self-start text-sm font-medium text-blue-400 hover:text-blue-300 sm:mt-0"
              >
                <BriefcaseBusiness size={16} />
                Manage job listings
              </Link>
            </div>

            {/* Search and filters */}
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_240px]">
              <div className="relative">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search applicants or jobs..."
                  className="w-full rounded-xl border border-slate-700 bg-[#0b1220] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="all">All statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  </option>
                ))}
              </select>

              <select
                value={jobFilter}
                onChange={(event) =>
                  setJobFilter(event.target.value)
                }
                className="rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="all">All jobs</option>

                {jobs.map((job) => (
                  <option key={job._id} value={job._id}>
                    {job.title || "Untitled job"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2
                size={32}
                className="animate-spin text-blue-400"
              />
            </div>
          ) : filteredApplications.length === 0 ? (
            /* Empty state */
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
                <Users size={26} />
              </div>

              <h3 className="text-lg font-semibold text-white">
                No applications found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                {applications.length === 0
                  ? "Applications will appear here when candidates apply to your jobs."
                  : "Try changing your search or filters to find applications."}
              </p>

              {(search ||
                statusFilter !== "all" ||
                jobFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setJobFilter("all");
                  }}
                  className="mt-4 text-sm font-semibold text-blue-400 hover:text-blue-300"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            /* Application cards */
            <div className="divide-y divide-slate-800">
              {filteredApplications.map((application) => {
                const applicant = getApplicant(application);
                const job = getJob(application);
                const status = application.status || "pending";
                const applicantName = applicant.name || "Applicant";
                const initial = applicantName.charAt(0).toUpperCase();

                return (
                  <article
                    key={application._id}
                    className="p-4 transition hover:bg-white/[0.02] sm:p-5"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-lg font-bold text-blue-400">
                          {initial}
                        </div>

                        <div className="min-w-0">
                          <h4 className="truncate text-base font-semibold text-white sm:text-lg">
                            {applicantName}
                          </h4>

                          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-400">
                            <Mail size={14} />
                            {applicant.email || "No email available"}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 sm:text-sm">
                            <span className="inline-flex items-center gap-2">
                              <BriefcaseBusiness size={14} />
                              {job.title || "Job unavailable"}
                            </span>

                            <span className="inline-flex items-center gap-2">
                              <CalendarDays size={14} />
                              {formatDate(application.createdAt)}
                            </span>
                          </div>

                          <span
                            className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                              statusStyles[status] ||
                              statusStyles.pending
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                        <button
                          onClick={() =>
                            setSelectedApplication(application)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
                        >
                          <Eye size={16} />
                          Details
                        </button>

                        <button
                          onClick={() => downloadResume(application)}
                          disabled={
                            downloadingId === application._id
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-sm font-medium text-blue-300 transition hover:bg-blue-500/20 disabled:opacity-50"
                        >
                          {downloadingId === application._id ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Download size={16} />
                          )}
                          CV
                        </button>

                        <div className="relative">
                          <select
                            value={status}
                            disabled={
                              updatingId === application._id
                            }
                            onChange={(event) =>
                              updateStatus(
                                application._id,
                                event.target.value
                              )
                            }
                            aria-label={`Update status for ${applicantName}`}
                            className="appearance-none rounded-lg border border-slate-700 bg-[#0b1220] py-2.5 pl-3 pr-9 text-sm capitalize text-slate-200 outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            {STATUSES.map((item) => (
                              <option key={item} value={item}>
                                {item.charAt(0).toUpperCase() +
                                  item.slice(1)}
                              </option>
                            ))}
                          </select>

                          {updatingId === application._id ? (
                            <Loader2
                              size={14}
                              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-400"
                            />
                          ) : (
                            <ChevronDown
                              size={14}
                              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedApplication(null);
            }
          }}
        >
          <div className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111b2c] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#111b2c] p-5">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Application details
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Candidate information and submitted details
                </p>
              </div>

              <button
                onClick={() => setSelectedApplication(null)}
                aria-label="Close application details"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Applicant
                </p>

                <p className="mt-1 text-lg font-semibold text-white">
                  {getApplicant(selectedApplication).name ||
                    "Applicant"}
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  {getApplicant(selectedApplication).email ||
                    "No email"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Applied for
                </p>

                <p className="mt-1 font-medium text-white">
                  {getJob(selectedApplication).title ||
                    "Job unavailable"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Application status
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                    statusStyles[selectedApplication.status] ||
                    statusStyles.pending
                  }`}
                >
                  {selectedApplication.status || "pending"}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Cover letter
                </p>

                <div className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#0b1220] p-4 text-sm leading-7 text-slate-300">
                  {selectedApplication.coverLetter ||
                    "No cover letter provided."}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Application date
                </p>

                <p className="mt-1 text-sm text-slate-300">
                  {formatDate(selectedApplication.createdAt)}
                </p>
              </div>

              <button
                onClick={() => downloadResume(selectedApplication)}
                disabled={
                  downloadingId === selectedApplication._id
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
              >
                {downloadingId === selectedApplication._id ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Download size={17} />
                )}

                {downloadingId === selectedApplication._id
                  ? "Preparing CV..."
                  : "Download applicant CV"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  iconClass,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111b2c] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default Applications;