
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  Clock3,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  LayoutDashboard,
  FileText,
} from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../../components/layout/DashboardLayout";

function EmployerDashboard() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [jobsResponse, applicationsResponse] = await Promise.all([
        api.get("/jobs/my-jobs"),
        api.get("/applications/employer-applications"),
      ]);

      const jobsData = jobsResponse.data;
      const applicationsData = applicationsResponse.data;

      const jobsList = Array.isArray(jobsData)
        ? jobsData
        : jobsData?.jobs ||
          jobsData?.data?.jobs ||
          jobsData?.data ||
          [];

      const applicationsList = Array.isArray(applicationsData)
        ? applicationsData
        : applicationsData?.applications ||
          applicationsData?.data?.applications ||
          applicationsData?.data ||
          [];

      setJobs(Array.isArray(jobsList) ? jobsList : []);
      setApplications(
        Array.isArray(applicationsList) ? applicationsList : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const pendingCount = applications.filter(
    (app) => app.status === "pending"
  ).length;

  const reviewingCount = applications.filter(
    (app) => app.status === "reviewing"
  ).length;

  const acceptedCount = applications.filter(
    (app) => app.status === "accepted"
  ).length;

  const getJob = (application) => {
    const job = application.job || application.jobId || {};
    return job && typeof job === "object" ? job : {};
  };

  const getApplicant = (application) =>
    application.applicant ||
    application.user ||
    application.jobSeeker ||
    {};

  const getApplicantName = (application) => {
    const applicant = getApplicant(application);
    return applicant.name || applicant.fullName || "Applicant";
  };

  const getJobTitle = (application) =>
    getJob(application).title || "Job opportunity";

  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const statusStyles = {
    pending: "bg-amber-500/10 text-amber-400",
    reviewing: "bg-blue-500/10 text-blue-400",
    accepted: "bg-emerald-500/10 text-emerald-400",
    rejected: "bg-red-500/10 text-red-400",
  };

  const stats = [
    {
      label: "Published jobs",
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Total applications",
      value: applications.length,
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      label: "Under review",
      value: pendingCount + reviewingCount,
      icon: Clock3,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Accepted",
      value: acceptedCount,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  const navigation = [
    {
      label: "Dashboard",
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
      icon: Users,
    },
  ];

  return (
    <DashboardLayout
      title="Employer Dashboard"
      subtitle="Manage your jobs and recruitment"
      navigation={navigation}
      accent="blue"
      actions={
        <>
          <button
            onClick={fetchDashboard}
            disabled={loading}
            title="Refresh dashboard"
            className="rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/[0.05] disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <Link
            to="/employer/jobs"
            className="hidden items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-blue-500 sm:flex"
          >
            <Plus size={17} />
            Manage jobs
          </Link>
        </>
      }
    >
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-[#111d35] to-[#101827] p-7 sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold text-blue-400">
            EMPLOYER OVERVIEW
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {user?.name?.split(" ")[0] || "Employer"}!
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            Manage your job listings, discover talented candidates,
            and keep track of your recruitment progress in one place.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/employer/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-500"
            >
              <BriefcaseBusiness size={17} />
              Manage jobs
            </Link>

            <Link
              to="/employer/applications"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.1]"
            >
              View applicants
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-300">
          <AlertCircle size={19} />
          <p>{error}</p>
          <button
            onClick={fetchDashboard}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mt-9">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recruitment overview</h2>
          {loading && (
            <LoaderCircle
              size={18}
              className="animate-spin text-blue-400"
            />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{stat.label}</p>

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                <p className="mt-5 text-3xl font-bold tabular-nums">
                  {loading ? "—" : stat.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Jobs and applicants */}
      <div className="mt-9 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent jobs */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]">
          <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
            <div>
              <h2 className="font-bold">Your job listings</h2>
              <p className="mt-1 text-xs text-slate-500">
                Recently published opportunities
              </p>
            </div>

            <Link
              to="/employer/jobs"
              className="text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Loading jobs...
              </p>
            ) : jobs.length === 0 ? (
              <div className="p-8 text-center">
                <BriefcaseBusiness
                  size={30}
                  className="mx-auto text-slate-600"
                />
                <p className="mt-3 font-semibold">
                  No jobs published yet
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Create your first job listing to attract candidates.
                </p>
                <Link
                  to="/employer/jobs"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500"
                >
                  <Plus size={16} />
                  Get started
                </Link>
              </div>
            ) : (
              jobs.slice(0, 5).map((job) => (
                <div
                  key={job._id}
                  className="flex items-start justify-between gap-4 p-5 transition hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">
                      {job.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {job.location || "Location not specified"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {formatDate(job.createdAt)}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-emerald-500/10 px-3 py-1 text-xs capitalize text-emerald-400">
                    {job.status || "Published"}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent applicants */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]">
          <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
            <div>
              <h2 className="font-bold">Recent applicants</h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest applications received
              </p>
            </div>

            <Link
              to="/employer/applications"
              className="text-sm font-semibold text-blue-400 hover:text-blue-300"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {loading ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Loading applicants...
              </p>
            ) : applications.length === 0 ? (
              <div className="p-8 text-center">
                <Users size={30} className="mx-auto text-slate-600" />
                <p className="mt-3 font-semibold">No applicants yet</p>
                <p className="mt-2 text-xs text-slate-500">
                  Applications will appear here when candidates apply.
                </p>
              </div>
            ) : (
              applications.slice(0, 5).map((application) => (
                <div
                  key={application._id}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-sm font-bold text-blue-400">
                      {getApplicantName(application)
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {getApplicantName(application)}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {getJobTitle(application)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs capitalize ${
                      statusStyles[application.status] ||
                      statusStyles.pending
                    }`}
                  >
                    {application.status || "pending"}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Quick actions */}
      <section className="mt-9">
        <h2 className="mb-5 text-lg font-bold">Quick actions</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Link
            to="/employer/jobs"
            className="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition hover:border-blue-500/40"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Plus size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Manage job listings</h3>
              <p className="mt-1 text-xs text-slate-500">
                Publish and update opportunities
              </p>
            </div>
            <ArrowUpRight
              size={18}
              className="text-slate-500 transition group-hover:text-blue-400"
            />
          </Link>

          <Link
            to="/employer/applications"
            className="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition hover:border-purple-500/40"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
              <Users size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Review applicants</h3>
              <p className="mt-1 text-xs text-slate-500">
                Evaluate candidate applications
              </p>
            </div>
            <ArrowUpRight
              size={18}
              className="text-slate-500 transition group-hover:text-purple-400"
            />
          </Link>

          <Link
            to="/employer/jobs"
            className="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition hover:border-emerald-500/40"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <FileText size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Review job performance</h3>
              <p className="mt-1 text-xs text-slate-500">
                Check your published opportunities
              </p>
            </div>
            <ArrowUpRight
              size={18}
              className="text-slate-500 transition group-hover:text-emerald-400"
            />
          </Link>
        </div>
      </section>

      <footer className="mt-12 border-t border-white/[0.07] py-6 text-center text-xs text-slate-600">
        JobTrack Employer Workspace · Manage your recruitment journey.
      </footer>
    </DashboardLayout>
  );
}

export default EmployerDashboard;
