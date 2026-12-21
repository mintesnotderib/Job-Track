
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Bookmark,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  Eye,
  MapPin,
  CalendarDays,
  Sparkles,
  TrendingUp,
  Building2,
  LoaderCircle,
  AlertCircle,
  Search,
  RefreshCw,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const statusStyles = {
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  reviewing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  shortlisted: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  accepted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
};

const getList = (response, key) => {
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.data?.[key])) return response.data[key];
  if (Array.isArray(response.data?.data?.[key])) {
    return response.data.data[key];
  }
  return [];
};

const formatDate = (date) => {
  if (!date) return "Recently";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Recently";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        api.get("/jobs"),
        api.get("/applications/my-applications"),
      ]);

      setJobs(getList(jobsResponse, "jobs"));
      setApplications(getList(applicationsResponse, "applications"));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = useMemo(
    () => ({
      total: applications.length,
      pending: applications.filter((app) => app.status === "pending").length,
      reviewing: applications.filter((app) => app.status === "reviewing")
        .length,
      accepted: applications.filter((app) => app.status === "accepted").length,
    }),
    [applications]
  );

  const filteredJobs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return jobs
      .filter((job) => {
        const searchable = [
          job.title,
          job.company,
          job.location,
          job.category,
          job.employmentType,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(query);
      })
      .slice(0, 4);
  }, [jobs, search]);

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.appliedAt || 0) -
            new Date(a.createdAt || a.appliedAt || 0)
        )
        .slice(0, 5),
    [applications]
  );

  const navigation = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      path: "/jobseeker/dashboard",
    },
    {
      label: "Find Jobs",
      icon: BriefcaseBusiness,
      path: "/jobs",
    },
    {
      label: "My Applications",
      icon: FileText,
      path: "/my-applications",
    },
    {
      label: "Saved Jobs",
      icon: Bookmark,
      path: "/saved-jobs",
    },
  ];

  const StatusBadge = ({ status }) => (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        statusStyles[status] ||
        "border-slate-700 bg-slate-800 text-slate-300"
      }`}
    >
      {status || "Unknown"}
    </span>
  );

  return (
    <DashboardLayout
      title="Overview"
      subtitle="Your career workspace"
      navigation={navigation}
      accent="emerald"
      actions={
        <button
          onClick={loadDashboard}
          disabled={loading}
          title="Refresh dashboard"
          className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* Welcome section */}
        <section className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#102c2a] via-[#102321] to-[#111827] p-7 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-[-100px] right-[25%] h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <Sparkles size={14} />
              Your career journey starts here
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Welcome back to your career journey!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              Stay organized, discover exciting opportunities, and take
              control of your next career move.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
              >
                Explore jobs
                <ArrowUpRight size={17} />
              </Link>

              <Link
                to="/my-applications"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                My applications
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-0 right-8 hidden opacity-30 xl:block">
            <BriefcaseBusiness size={190} strokeWidth={0.7} />
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Dashboard loading problem</p>
              <p className="mt-1 text-red-300/80">{error}</p>
              <button
                onClick={loadDashboard}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Your activity
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Application overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total applications",
                value: stats.total,
                icon: FileText,
                color: "text-blue-400",
                bg: "bg-blue-400/10",
                note: "All submitted applications",
              },
              {
                label: "Pending",
                value: stats.pending,
                icon: Clock3,
                color: "text-amber-400",
                bg: "bg-amber-400/10",
                note: "Waiting for a response",
              },
              {
                label: "Under review",
                value: stats.reviewing,
                icon: Eye,
                color: "text-violet-400",
                bg: "bg-violet-400/10",
                note: "Being reviewed by employers",
              },
              {
                label: "Accepted",
                value: stats.accepted,
                icon: CheckCircle2,
                color: "text-emerald-400",
                bg: "bg-emerald-400/10",
                note: "Successful applications",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-800 bg-[#101827] p-5 transition hover:-translate-y-1 hover:border-slate-700"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.bg}`}>
                      <Icon size={20} className={stat.color} />
                    </div>
                    <TrendingUp size={17} className="text-slate-600" />
                  </div>

                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-white">
                    {loading ? "—" : stat.value}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-300">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">{stat.note}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent applications and insights */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#101827] p-5 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Recent applications
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Keep track of your latest activity
                </p>
              </div>

              <Link
                to="/my-applications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12 text-slate-400">
                <LoaderCircle size={22} className="mr-2 animate-spin" />
                Loading applications...
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 px-4 py-10 text-center">
                <FileText
                  size={22}
                  className="mx-auto mb-4 text-slate-400"
                />
                <p className="font-semibold text-white">
                  No applications yet
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Your submitted job applications will appear here.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300"
                >
                  Find your first job <ArrowUpRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((application) => {
                  const job =
                    typeof application.job === "object"
                      ? application.job
                      : {};

                  return (
                    <div
                      key={application._id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
                          <Building2 size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {job.title || "Job application"}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {job.company || "Company not available"}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            Applied{" "}
                            {formatDate(
                              application.createdAt || application.appliedAt
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                        <StatusBadge status={application.status} />

                        {job.location && (
                          <span className="flex items-center gap-1 text-[11px] text-slate-500">
                            <MapPin size={12} />
                            {job.location}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">
                Application insights
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your application progress
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12 text-slate-400">
                <LoaderCircle size={22} className="animate-spin" />
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center gap-5">
                  <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-[9px] border-slate-800">
                    <div className="text-center">
                      <p className="text-2xl font-extrabold text-white">
                        {stats.total}
                      </p>
                      <p className="text-[9px] uppercase tracking-wider text-slate-500">
                        Applied
                      </p>
                    </div>

                    <div
                      className="absolute inset-[-9px] rounded-full border-[9px] border-emerald-400 border-r-transparent border-b-transparent"
                      style={{
                        transform: "rotate(-45deg)",
                        opacity: stats.total ? 1 : 0,
                      }}
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Keep moving forward
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      Every application is another step toward your next
                      opportunity.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      label: "Pending",
                      value: stats.pending,
                      color: "bg-amber-400",
                    },
                    {
                      label: "Reviewing",
                      value: stats.reviewing,
                      color: "bg-blue-400",
                    },
                    {
                      label: "Accepted",
                      value: stats.accepted,
                      color: "bg-emerald-400",
                    },
                    {
                      label: "Rejected",
                      value: applications.filter(
                        (a) => a.status === "rejected"
                      ).length,
                      color: "bg-red-400",
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="font-semibold text-white">
                          {item.value}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${item.color} transition-all`}
                          style={{
                            width: `${
                              stats.total
                                ? (item.value / stats.total) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Discover jobs */}
        <section className="pb-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-emerald-400" />
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
                  Discover opportunities
                </p>
              </div>

              <h2 className="mt-2 text-xl font-bold text-white">
                Explore available jobs
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Find opportunities that match your career goals.
              </p>
            </div>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Browse all jobs <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="relative mb-5 max-w-md">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs, companies, locations..."
              className="w-full rounded-xl border border-slate-800 bg-[#101827] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-emerald-400/60"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-[#101827] py-12 text-slate-400">
              <LoaderCircle size={22} className="mr-2 animate-spin" />
              Loading opportunities...
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-[#101827] px-5 py-12 text-center">
              <BriefcaseBusiness
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />
              <p className="font-semibold text-white">
                {jobs.length
                  ? "No matching jobs found"
                  : "No jobs available yet"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {jobs.length
                  ? "Try another search term."
                  : "New opportunities will appear here when employers publish jobs."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredJobs.map((job) => (
                <article
                  key={job._id}
                  className="group rounded-2xl border border-slate-800 bg-[#101827] p-5 transition hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-[#131f30]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-emerald-400">
                        <Building2 size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-white transition group-hover:text-emerald-300">
                          {job.title}
                        </h3>
                        <p className="mt-1 truncate text-sm text-slate-400">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
                      {job.employmentType || "Opportunity"}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-400">
                    {job.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {job.location}
                      </span>
                    )}

                    {job.category && (
                      <span className="flex items-center gap-1.5">
                        <BriefcaseBusiness size={14} />
                        {job.category}
                      </span>
                    )}
                  </div>

                  {job.salary && (
                    <p className="mt-4 text-sm font-semibold text-emerald-400">
                      {job.salary}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                    <span className="text-xs text-slate-500">
                      <CalendarDays size={13} className="mr-1 inline" />
                      {formatDate(job.createdAt)}
                    </span>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-400 hover:text-slate-950"
                    >
                      View details
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-slate-800 py-6 text-xs text-slate-600 sm:flex-row">
          <p>© 2026 JobTrack. Built for your next career move.</p>
          <p>Find opportunities. Track progress. Grow.</p>
        </footer>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
