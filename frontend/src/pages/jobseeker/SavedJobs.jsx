
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BookmarkX,
  Search,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  Building2,
  Trash2,
  RefreshCw,
  SlidersHorizontal,
  SearchX,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const navigation = [
  {
    label: "Overview",
    path: "/jobseeker/dashboard",
    icon: BriefcaseBusiness,
  },
  {
    label: "Find Jobs",
    path: "/jobs",
    icon: Search,
  },
  {
    label: "My Applications",
    path: "/my-applications",
    icon: BriefcaseBusiness,
  },
  {
    label: "Saved Jobs",
    path: "/saved-jobs",
    icon: Bookmark,
  },
];

const getJobId = (job) => job?._id || job?.id;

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

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const loadSavedJobs = async () => {
      try {
        const stored = JSON.parse(
          localStorage.getItem("jobtrack_saved_jobs") || "[]"
        );

        if (!Array.isArray(stored) || stored.length === 0) {
          setSavedJobs([]);
          return;
        }

        // Refresh saved job information from the API.
        const results = await Promise.all(
          stored.map(async (savedJob) => {
            const id =
              typeof savedJob === "string"
                ? savedJob
                : getJobId(savedJob);

            if (!id) return null;

            try {
              const { data } = await api.get(`/jobs/${id}`);

              return (
                data?.job ||
                data?.data?.job ||
                data?.data ||
                data
              );
            } catch {
              // Keep the saved item if its details cannot be refreshed.
              return typeof savedJob === "object" ? savedJob : null;
            }
          })
        );

        const validJobs = results.filter(Boolean);
        setSavedJobs(validJobs);

        localStorage.setItem(
          "jobtrack_saved_jobs",
          JSON.stringify(validJobs)
        );
      } catch (error) {
        console.error("Failed to load saved jobs:", error);
        setSavedJobs([]);
      } finally {
        setLoading(false);
      }
    };

    loadSavedJobs();
  }, []);

  const removeSavedJob = (jobId) => {
    setRemovingId(jobId);

    const updated = savedJobs.filter(
      (job) => String(getJobId(job)) !== String(jobId)
    );

    setSavedJobs(updated);

    localStorage.setItem(
      "jobtrack_saved_jobs",
      JSON.stringify(updated)
    );

    setRemovingId(null);
  };

  const filteredJobs = useMemo(() => {
    return savedJobs.filter((job) => {
      const company =
        typeof job.company === "string"
          ? job.company
          : job.company?.name || "";

      const matchesSearch = [
        job.title,
        company,
        job.location,
        job.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const status = String(job.status || "active").toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && status === "active") ||
        (filter === "closed" && status !== "active");

      return matchesSearch && matchesFilter;
    });
  }, [savedJobs, search, filter]);

  const activeCount = savedJobs.filter(
    (job) => String(job.status || "active").toLowerCase() === "active"
  ).length;

  const closedCount = savedJobs.length - activeCount;

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <DashboardLayout
      title="Saved Jobs"
      subtitle="Keep track of opportunities you're interested in."
      navigation={navigation}
      accent="emerald"
    >
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <Bookmark size={24} />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">
                  Your saved opportunities
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Revisit jobs you're interested in.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Total saved</p>
              <Bookmark size={19} className="text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {savedJobs.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Opportunities bookmarked
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Active jobs</p>
              <BriefcaseBusiness size={19} className="text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {activeCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Still accepting applications
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Closed jobs</p>
              <Clock3 size={19} className="text-amber-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {closedCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              No longer accepting applications
            </p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#101827] p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search saved jobs, companies, locations..."
              className="w-full rounded-xl border border-white/10 bg-[#0b1220] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
            />
          </div>

          <div className="relative sm:w-48">
            <SlidersHorizontal
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-white/10 bg-[#0b1220] py-3 pl-9 pr-4 text-sm text-slate-300 outline-none focus:border-emerald-500"
            >
              <option value="all">All saved jobs</option>
              <option value="active">Active jobs</option>
              <option value="closed">Closed jobs</option>
            </select>
          </div>
        </div>

        {/* Jobs list */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">
                Saved opportunities
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {filteredJobs.length} opportunities found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center rounded-2xl border border-white/[0.07] bg-[#101827]">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <RefreshCw size={19} className="animate-spin" />
                Loading saved jobs...
              </div>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101827] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
                <SearchX size={29} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-white">
                {savedJobs.length === 0
                  ? "No saved jobs yet"
                  : "No matching jobs"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                {savedJobs.length === 0
                  ? "When you find an opportunity you like, save it and it will appear here."
                  : "Try changing your search or filter to find your saved opportunities."}
              </p>

              {savedJobs.length === 0 ? (
                <Link
                  to="/jobs"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  Find jobs
                  <ArrowUpRight size={17} />
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                  className="mt-6 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredJobs.map((job) => {
                const id = getJobId(job);

                const company =
                  typeof job.company === "string"
                    ? job.company
                    : job.company?.name || "Company";

                const isActive =
                  String(job.status || "active").toLowerCase() === "active";

                return (
                  <article
                    key={id}
                    className="group rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition hover:border-emerald-500/30 hover:bg-[#121d2d]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-400">
                          <Building2 size={23} />
                        </div>

                        <div className="min-w-0">
                          <h4 className="truncate text-base font-bold text-white transition group-hover:text-emerald-400">
                            {job.title}
                          </h4>
                          <p className="mt-1 text-sm text-slate-400">
                            {company}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => removeSavedJob(id)}
                        disabled={removingId === id}
                        title="Remove saved job"
                        className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-400">
                        {job.employmentType || "Employment"}
                      </span>

                      {job.category && (
                        <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-400">
                          {job.category}
                        </span>
                      )}

                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs ${
                          isActive
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border-red-500/20 bg-red-500/10 text-red-400"
                        }`}
                      >
                        {isActive ? "Active" : "Closed"}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <MapPin size={15} className="shrink-0 text-slate-500" />
                        <span className="truncate">
                          {job.location || "Not specified"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <CalendarDays
                          size={15}
                          className="shrink-0 text-slate-500"
                        />
                        <span>{formatDate(job.createdAt)}</span>
                      </div>
                    </div>

                    {job.salary && (
                      <p className="mt-4 text-sm font-semibold text-slate-200">
                        {job.salary}
                      </p>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                      <span className="text-xs text-slate-500">
                        Saved opportunity
                      </span>

                      <Link
                        to={`/jobs/${id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-slate-950"
                      >
                        View details
                        <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default SavedJobs;
