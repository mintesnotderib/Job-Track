
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Search,
  MapPin,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const navigation = [
  {
    label: "Overview",
    icon: BriefcaseBusiness,
    path: "/jobseeker/dashboard",
  },
  {
    label: "Find Jobs",
    icon: Search,
    path: "/jobs",
  },
  {
    label: "My Applications",
    icon: FileText,
    path: "/my-applications",
  },
];

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock3,
    style: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  reviewing: {
    label: "Reviewing",
    icon: Eye,
    style: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  accepted: {
    label: "Accepted",
    icon: CheckCircle2,
    style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    style: "bg-red-500/10 text-red-400 border-red-500/20",
  },
};

const filters = ["all", "pending", "reviewing", "accepted", "rejected"];

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/applications/my-applications");

      const results = Array.isArray(data)
        ? data
        : data?.applications ||
          data?.data?.applications ||
          data?.data ||
          [];

      setApplications(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your applications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const getJob = (application) => {
    return application.job || application.jobId || {};
  };

  const getJobTitle = (application) => {
    const job = getJob(application);

    return typeof job === "string"
      ? "Job opportunity"
      : job.title || "Untitled position";
  };

  const getCompany = (application) => {
    const job = getJob(application);
    const company = job?.company;

    if (typeof company === "string") return company;

    return company?.name || job?.companyName || "Company";
  };

  const getLocation = (application) => {
    const job = getJob(application);

    return typeof job === "object"
      ? job.location || "Location not specified"
      : "Location not specified";
  };

  const getStatus = (application) => {
    const status = String(application.status || "pending").toLowerCase();

    return statusConfig[status] || statusConfig.pending;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date unavailable";
    }

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const status = String(application.status || "pending").toLowerCase();

      const matchesStatus =
        activeFilter === "all" || status === activeFilter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        getJobTitle(application).toLowerCase().includes(query) ||
        getCompany(application).toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [applications, activeFilter, search]);

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter(
        (app) => String(app.status || "pending").toLowerCase() === "pending"
      ).length,
      reviewing: applications.filter(
        (app) => String(app.status || "").toLowerCase() === "reviewing"
      ).length,
      accepted: applications.filter(
        (app) => String(app.status || "").toLowerCase() === "accepted"
      ).length,
      rejected: applications.filter(
        (app) => String(app.status || "").toLowerCase() === "rejected"
      ).length,
    };
  }, [applications]);

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track your applications and recruitment progress"
      navigation={navigation}
      accent="emerald"
      actions={
        <button
          onClick={fetchApplications}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Page heading */}
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
            Your career journey
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Application history
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Keep track of every opportunity you've applied for and monitor
            your application progress.
          </p>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {filters.map((filter) => {
            const selected = activeFilter === filter;

            const colors = {
              all: "text-white",
              pending: "text-amber-400",
              reviewing: "text-blue-400",
              accepted: "text-emerald-400",
              rejected: "text-red-400",
            };

            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-2xl border p-5 text-left transition ${
                  selected
                    ? "border-emerald-400/40 bg-emerald-400/[0.08]"
                    : "border-slate-800 bg-slate-900/70 hover:border-slate-600"
                }`}
              >
                <p className="text-xs font-medium capitalize text-slate-400">
                  {filter === "all" ? "Total applications" : filter}
                </p>

                <p
                  className={`mt-3 text-3xl font-bold tabular-nums ${colors[filter]}`}
                >
                  {counts[filter]}
                </p>
              </button>
            );
          })}
        </section>

        {/* Search */}
        <section>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold">Your applications</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredApplications.length} matching applications
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search jobs or companies..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
              />
            </div>
          </div>
        </section>

        {/* Application list */}
        <section className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70 py-20 text-slate-400">
              <LoaderCircle size={22} className="mr-3 animate-spin" />
              Loading your applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <FileText size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold">
                {applications.length === 0
                  ? "No applications yet"
                  : "No matching applications"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                {applications.length === 0
                  ? "Start exploring opportunities and submit your first application."
                  : "Try another search term or choose a different status filter."}
              </p>

              {applications.length === 0 && (
                <Link
                  to="/jobs"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
                >
                  Explore jobs
                  <ArrowUpRight size={17} />
                </Link>
              )}
            </div>
          ) : (
            filteredApplications.map((application) => {
              const status = getStatus(application);
              const StatusIcon = status.icon;
              const job = getJob(application);

              const jobId =
                typeof job === "object"
                  ? job._id || job.id
                  : job;

              return (
                <article
                  key={application._id || application.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-emerald-400/30 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-emerald-400">
                        <BriefcaseBusiness size={23} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-white">
                          {getJobTitle(application)}
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          {getCompany(application)}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            {getLocation(application)}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            Applied{" "}
                            {formatDate(
                              application.createdAt ||
                                application.appliedAt
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.style}`}
                      >
                        <StatusIcon size={14} />
                        {status.label}
                      </span>

                      {jobId && (
                        <Link
                          to={`/jobs/${jobId}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
                        >
                          View job
                          <ArrowUpRight size={15} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {!loading && applications.length > 0 && (
          <p className="text-center text-xs text-slate-500">
            Showing {filteredApplications.length} of {applications.length}{" "}
            applications
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
