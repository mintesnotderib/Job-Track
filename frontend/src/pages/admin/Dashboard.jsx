
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  FileText,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock3,
  TrendingUp,
  UserRound,
  Building2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const initialStats = {
  totalUsers: 0,
  totalJobSeekers: 0,
  totalEmployers: 0,
  totalJobs: 0,
  activeJobs: 0,
  totalApplications: 0,
  pendingApplications: 0,
  acceptedApplications: 0,
};

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "jobs", label: "Jobs", icon: BriefcaseBusiness },
];

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-white">
            {Number(value || 0).toLocaleString()}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-emerald-500/10 text-emerald-400",
    closed: "bg-slate-700/60 text-slate-300",
    pending: "bg-amber-500/10 text-amber-400",
    accepted: "bg-emerald-500/10 text-emerald-400",
    rejected: "bg-red-500/10 text-red-400",
    reviewing: "bg-blue-500/10 text-blue-400",
    shortlisted: "bg-purple-500/10 text-purple-400",
    jobseeker: "bg-purple-500/10 text-purple-400",
    employer: "bg-blue-500/10 text-blue-400",
    admin: "bg-emerald-500/10 text-emerald-400",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-slate-700 text-slate-300"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function EmptyState({ message }) {
  return (
    <div className="px-6 py-16 text-center">
      <AlertCircle className="mx-auto mb-3 text-slate-600" size={32} />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(initialStats);

  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [userSearch, setUserSearch] = useState("");
  const [jobSearch, setJobSearch] = useState("");

  const [userRole, setUserRole] = useState("all");
  const [jobStatus, setJobStatus] = useState("all");

  const [userPage, setUserPage] = useState(1);
  const [jobPage, setJobPage] = useState(1);

  const [userPagination, setUserPagination] = useState({});
  const [jobPagination, setJobPagination] = useState({});

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  // Load platform statistics
  const loadStats = useCallback(async () => {
    const { data } = await api.get("/admin/stats");
    setStats(data.stats || initialStats);
  }, []);

  // Load users with search, role filter and pagination
  const loadUsers = useCallback(async () => {
    const params = {
      page: userPage,
      limit: 10,
      search: userSearch,
    };

    if (userRole !== "all") {
      params.role = userRole;
    }

    const { data } = await api.get("/admin/users", { params });

    setUsers(data.users || []);
    setUserPagination(data.pagination || {});
  }, [userPage, userSearch, userRole]);

  // Load jobs with search, status filter and pagination
  const loadJobs = useCallback(async () => {
    const params = {
      page: jobPage,
      limit: 10,
      search: jobSearch,
    };

    if (jobStatus !== "all") {
      params.status = jobStatus;
    }

    const { data } = await api.get("/admin/jobs", { params });

    setJobs(data.jobs || []);
    setJobPagination(data.pagination || {});
  }, [jobPage, jobSearch, jobStatus]);

  // Refresh all dashboard data
  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        loadStats(),
        loadUsers(),
        loadJobs(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load admin dashboard. Check your admin access and backend."
      );
    } finally {
      setLoading(false);
    }
  }, [loadStats, loadUsers, loadJobs]);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // Delete user
  const handleDeleteUser = async (id, name) => {
    const confirmed = window.confirm(
      `Delete ${name}? Their associated jobs and applications will also be deleted. This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionLoading(id);
    setError("");

    try {
      await api.delete(`/admin/users/${id}`);

      await Promise.all([
        loadUsers(),
        loadStats(),
        loadJobs(),
      ]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setActionLoading("");
    }
  };

  // Activate or close a job
  const handleJobStatus = async (job) => {
    const nextStatus =
      job.status === "active" ? "closed" : "active";

    setActionLoading(job._id);
    setError("");

    try {
      await api.patch(`/admin/jobs/${job._id}/status`, {
        status: nextStatus,
      });

      await Promise.all([loadJobs(), loadStats()]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update job.");
    } finally {
      setActionLoading("");
    }
  };

  // Delete job
  const handleDeleteJob = async (job) => {
    const confirmed = window.confirm(
      `Delete "${job.title}" at ${job.company}? All applications for this job will also be deleted.`
    );

    if (!confirmed) return;

    setActionLoading(job._id);
    setError("");

    try {
      await api.delete(`/admin/jobs/${job._id}`);

      await Promise.all([
        loadJobs(),
        loadStats(),
      ]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete job.");
    } finally {
      setActionLoading("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Shared sidebar navigation with internal admin tabs
  const navigation = tabs.map((tab) => ({
    label: tab.label,
    icon: tab.icon,
    active: activeTab === tab.id,
    onClick: () => {
      setActiveTab(tab.id);
      setError("");
    },
  }));

  return (
    <DashboardLayout
      title={tabs.find((tab) => tab.id === activeTab)?.label || "Admin"}
      subtitle="Manage your JobTrack platform"
      navigation={navigation}
      accent="emerald"
      actions={
        <button
          onClick={refreshDashboard}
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
      {loading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="text-center">
            <RefreshCw
              className="mx-auto mb-4 animate-spin text-emerald-400"
              size={32}
            />
            <p className="text-slate-400">
              Loading admin dashboard...
            </p>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-7">
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle
                className="mt-0.5 shrink-0"
                size={18}
              />
              <p>{error}</p>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <div>
                <h2 className="text-2xl font-bold">
                  Platform overview
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Here's what's happening across JobTrack.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Users"
                  value={stats.totalUsers}
                  icon={Users}
                  color="bg-blue-500/10 text-blue-400"
                  description="All registered accounts"
                />

                <StatCard
                  title="Job Seekers"
                  value={stats.totalJobSeekers}
                  icon={UserRound}
                  color="bg-purple-500/10 text-purple-400"
                  description="People looking for opportunities"
                />

                <StatCard
                  title="Employers"
                  value={stats.totalEmployers}
                  icon={Building2}
                  color="bg-amber-500/10 text-amber-400"
                  description="Companies and recruiters"
                />

                <StatCard
                  title="Total Jobs"
                  value={stats.totalJobs}
                  icon={BriefcaseBusiness}
                  color="bg-emerald-500/10 text-emerald-400"
                  description={`${stats.activeJobs} currently active`}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <StatCard
                  title="Total Applications"
                  value={stats.totalApplications}
                  icon={FileText}
                  color="bg-cyan-500/10 text-cyan-400"
                  description="Applications submitted by job seekers"
                />

                <StatCard
                  title="Pending Applications"
                  value={stats.pendingApplications}
                  icon={Clock3}
                  color="bg-amber-500/10 text-amber-400"
                  description={`${stats.acceptedApplications} applications accepted`}
                />
              </div>

              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                    <TrendingUp size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold">
                      Platform activity
                    </h3>
                    <p className="text-sm text-slate-400">
                      Current platform totals
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    {
                      label: "Job seekers",
                      value: stats.totalJobSeekers,
                      total: stats.totalUsers,
                      color: "bg-purple-400",
                    },
                    {
                      label: "Employers",
                      value: stats.totalEmployers,
                      total: stats.totalUsers,
                      color: "bg-amber-400",
                    },
                    {
                      label: "Active jobs",
                      value: stats.activeJobs,
                      total: stats.totalJobs,
                      color: "bg-emerald-400",
                    },
                    {
                      label: "Accepted applications",
                      value: stats.acceptedApplications,
                      total: stats.totalApplications,
                      color: "bg-cyan-400",
                    },
                  ].map((item) => {
                    const percentage = item.total
                      ? Math.min(
                          100,
                          (item.value / item.total) * 100
                        )
                      : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-slate-300">
                            {item.label}
                          </span>
                          <span className="text-slate-400">
                            {item.value} / {item.total}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* USERS */}
          {activeTab === "users" && (
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold">
                  User management
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  View and manage registered platform users.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    size={18}
                  />

                  <input
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setUserPage(1);
                    }}
                    placeholder="Search name or email..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-400"
                  />
                </div>

                <select
                  value={userRole}
                  onChange={(e) => {
                    setUserRole(e.target.value);
                    setUserPage(1);
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-emerald-400"
                >
                  <option value="all">All roles</option>
                  <option value="jobseeker">Job seekers</option>
                  <option value="employer">Employers</option>
                  <option value="admin">Admins</option>
                </select>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Joined</th>
                        <th className="px-6 py-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {users.map((item) => (
                        <tr
                          key={item._id}
                          className="hover:bg-slate-800/40"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {item.profilePicture ? (
                                <img
                                  src={item.profilePicture}
                                  alt=""
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300">
                                  <UserRound size={18} />
                                </div>
                              )}

                              <div>
                                <p className="font-semibold text-white">
                                  {item.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {item.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <StatusBadge status={item.role} />
                          </td>

                          <td className="px-6 py-4 text-slate-400">
                            {formatDate(item.createdAt)}
                          </td>

                          <td className="px-6 py-4">
                            {item.role === "admin" ? (
                              <span className="text-xs text-slate-500">
                                Protected account
                              </span>
                            ) : (
                              <button
                                onClick={() =>
                                  handleDeleteUser(
                                    item._id,
                                    item.name
                                  )
                                }
                                disabled={
                                  actionLoading === item._id
                                }
                                className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                title="Delete user"
                              >
                                {actionLoading === item._id ? (
                                  <RefreshCw
                                    size={17}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={17} />
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {users.length === 0 && (
                  <EmptyState message="No users found." />
                )}
              </div>

              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>
                  {userPagination.total || 0} users found
                </span>

                <div className="flex items-center gap-3">
                  <button
                    disabled={userPage <= 1}
                    onClick={() =>
                      setUserPage((page) => page - 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span>
                    {userPagination.page || userPage} /{" "}
                    {Math.max(1, userPagination.pages || 1)}
                  </span>

                  <button
                    disabled={
                      userPage >= (userPagination.pages || 1)
                    }
                    onClick={() =>
                      setUserPage((page) => page + 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* JOBS */}
          {activeTab === "jobs" && (
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold">
                  Job management
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Monitor and manage all job listings.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    size={18}
                  />

                  <input
                    value={jobSearch}
                    onChange={(e) => {
                      setJobSearch(e.target.value);
                      setJobPage(1);
                    }}
                    placeholder="Search title, company, location..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-400"
                  />
                </div>

                <select
                  value={jobStatus}
                  onChange={(e) => {
                    setJobStatus(e.target.value);
                    setJobPage(1);
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-emerald-400"
                >
                  <option value="all">All jobs</option>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  title="All Jobs"
                  value={stats.totalJobs}
                  icon={BriefcaseBusiness}
                  color="bg-blue-500/10 text-blue-400"
                  description="Total listings"
                />

                <StatCard
                  title="Active Jobs"
                  value={stats.activeJobs}
                  icon={CheckCircle2}
                  color="bg-emerald-500/10 text-emerald-400"
                  description="Currently available"
                />

                <StatCard
                  title="Closed Jobs"
                  value={stats.totalJobs - stats.activeJobs}
                  icon={XCircle}
                  color="bg-red-500/10 text-red-400"
                  description="No longer active"
                />
              </div>

              <div className="space-y-3">
                {jobs.map((job) => (
                  <div
                    key={job._id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold">
                            {job.title}
                          </h3>
                          <StatusBadge status={job.status} />
                        </div>

                        <p className="mt-1 text-sm text-slate-400">
                          {job.company} · {job.location}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                          <span className="rounded-lg bg-slate-800 px-3 py-1">
                            {job.employmentType}
                          </span>

                          <span className="rounded-lg bg-slate-800 px-3 py-1">
                            {job.category}
                          </span>

                          <span className="rounded-lg bg-slate-800 px-3 py-1">
                            Posted {formatDate(job.createdAt)}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          Posted by:{" "}
                          {job.postedBy?.name || "Unknown employer"}
                          {job.postedBy?.email
                            ? ` · ${job.postedBy.email}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          onClick={() => handleJobStatus(job)}
                          disabled={actionLoading === job._id}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                            job.status === "active"
                              ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                          }`}
                        >
                          {job.status === "active" ? (
                            <XCircle size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}

                          {job.status === "active"
                            ? "Close job"
                            : "Activate"}
                        </button>

                        <button
                          onClick={() => handleDeleteJob(job)}
                          disabled={actionLoading === job._id}
                          className="rounded-lg bg-red-500/10 p-2.5 text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                          title="Delete job"
                        >
                          {actionLoading === job._id ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {jobs.length === 0 && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70">
                    <EmptyState message="No jobs found." />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>
                  {jobPagination.total || 0} jobs found
                </span>

                <div className="flex items-center gap-3">
                  <button
                    disabled={jobPage <= 1}
                    onClick={() =>
                      setJobPage((page) => page - 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span>
                    {jobPagination.page || jobPage} /{" "}
                    {Math.max(1, jobPagination.pages || 1)}
                  </span>

                  <button
                    disabled={
                      jobPage >= (jobPagination.pages || 1)
                    }
                    onClick={() =>
                      setJobPage((page) => page + 1)
                    }
                    className="rounded-lg border border-slate-700 p-2 disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
