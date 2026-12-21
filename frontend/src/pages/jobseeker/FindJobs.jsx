
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  ArrowUpRight,
  Building2,
  SlidersHorizontal,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  X,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const SAVED_JOBS_KEY = "jobtrack_saved_jobs";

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
    icon: Clock3,
    path: "/my-applications",
  },
  {
    label: "Saved Jobs",
    icon: Bookmark,
    path: "/saved-jobs",
  },
];

const employmentTypes = [
  { value: "all", label: "All jobs" },
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
  { value: "remote", label: "Remote" },
];

const getSavedJobs = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SAVED_JOBS_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const getJobId = (job) => job?._id || job?.id;

export default function FindJobs() {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState(getSavedJobs);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const jobsPerPage = 8;

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/jobs");
      const data = response.data;

      const jobsList = Array.isArray(data)
        ? data
        : data.jobs || data.data?.jobs || [];

      setJobs(jobsList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // Save or remove a job.
  const toggleSaveJob = (job) => {
    const jobId = getJobId(job);

    if (!jobId) return;

    const alreadySaved = savedJobs.some(
      (savedJob) => String(getJobId(savedJob)) === String(jobId)
    );

    const updated = alreadySaved
      ? savedJobs.filter(
          (savedJob) =>
            String(getJobId(savedJob)) !== String(jobId)
        )
      : [...savedJobs, job];

    setSavedJobs(updated);

    localStorage.setItem(
      SAVED_JOBS_KEY,
      JSON.stringify(updated)
    );
  };

  const isJobSaved = (jobId) => {
    return savedJobs.some(
      (savedJob) =>
        String(getJobId(savedJob)) === String(jobId)
    );
  };

  const filteredJobs = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();
    const locationTerm = location.toLowerCase().trim();

    return jobs.filter((job) => {
      const company =
        typeof job.company === "string"
          ? job.company
          : job.company?.name || "";

      const searchableText = [
        job.title,
        company,
        job.location,
        job.category,
        job.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm);

      const matchesLocation = (job.location || "")
        .toLowerCase()
        .includes(locationTerm);

      const type = (job.employmentType || "").toLowerCase();

      const matchesType =
        employmentType === "all" ||
        type === employmentType ||
        (employmentType === "remote" &&
          (job.location || "").toLowerCase().includes("remote"));

      return matchesSearch && matchesLocation && matchesType;
    });
  }, [jobs, search, location, employmentType]);

  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  const paginatedJobs = filteredJobs.slice(
    (page - 1) * jobsPerPage,
    page * jobsPerPage
  );

  const formatDate = (date) => {
    if (!date) return "Recently posted";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Recently posted";
    }

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setEmploymentType("all");
    setPage(1);
  };

  const hasFilters =
    search.trim() !== "" ||
    location.trim() !== "" ||
    employmentType !== "all";

  return (
    <DashboardLayout
      title="Find Jobs"
      subtitle="Discover opportunities that match your skills"
      navigation={navigation}
      accent="emerald"
      actions={
        <button
          onClick={loadJobs}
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
      <div className="mx-auto max-w-7xl space-y-9">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#10302b] via-[#102521] to-[#111827] p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              <BriefcaseBusiness size={14} />
              Career opportunities
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find work that moves you{" "}
              <span className="text-emerald-400">forward.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore opportunities, discover companies, and find the role
              that matches your skills and ambitions.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-emerald-300">
              <span className="flex items-center gap-2">
                <BriefcaseBusiness size={17} />
                {jobs.length} opportunities available
              </span>

              <Link
                to="/saved-jobs"
                className="flex items-center gap-2 text-white transition hover:text-emerald-300"
              >
                <Bookmark size={16} />
                {savedJobs.length} saved jobs
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* Search */}
        <section className="rounded-2xl border border-slate-800 bg-[#111a29] p-4 shadow-2xl sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Job title, company, or keyword"
                className="w-full rounded-xl border border-slate-700 bg-[#080d18] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400/60"
              />
            </div>

            <div className="relative">
              <MapPin
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or location"
                className="w-full rounded-xl border border-slate-700 bg-[#080d18] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400/60"
              />
            </div>

            <button
              onClick={() => setPage(1)}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
            >
              <Search size={17} />
              Search jobs
            </button>
          </div>
        </section>

        {/* Results */}
        <section>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
                Explore opportunities
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Available positions
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {filteredJobs.length} matching opportunities
              </p>
            </div>
          </div>

          {/* Employment filters */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <SlidersHorizontal size={15} />
              Filter:
            </span>

            {employmentTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => {
                  setEmploymentType(type.value);
                  setPage(1);
                }}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  employmentType === type.value
                    ? "border-emerald-400 bg-emerald-400 text-slate-950"
                    : "border-slate-800 bg-[#101827] text-slate-400 hover:border-slate-600 hover:text-white"
                }`}
              >
                {type.label}
              </button>
            ))}

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="ml-1 inline-flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300"
              >
                <X size={14} />
                Clear
              </button>
            )}
          </div>

          {/* Job list */}
          <div className="mt-7">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-800 bg-[#101827]">
                <LoaderCircle
                  size={25}
                  className="mr-3 animate-spin text-emerald-400"
                />
                <span className="text-sm text-slate-400">
                  Loading opportunities...
                </span>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">
                <AlertCircle
                  size={30}
                  className="mx-auto mb-3 text-red-400"
                />

                <p className="font-semibold text-white">
                  Could not load jobs
                </p>

                <p className="mt-2 text-sm text-slate-400">{error}</p>

                <button
                  onClick={loadJobs}
                  className="mt-5 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950"
                >
                  Try again
                </button>
              </div>
            ) : paginatedJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#101827] px-5 py-16 text-center">
                <BriefcaseBusiness
                  size={35}
                  className="mx-auto mb-4 text-slate-600"
                />

                <h3 className="text-lg font-bold text-white">
                  No jobs found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  Try changing your search or filters to discover more
                  opportunities.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {paginatedJobs.map((job) => {
                  const saved = isJobSaved(getJobId(job));

                  const company =
                    typeof job.company === "string"
                      ? job.company
                      : job.company?.name || "Company";

                  return (
                    <article
                      key={getJobId(job)}
                      className="group rounded-2xl border border-slate-800 bg-[#101827] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-[#131f30] sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-emerald-400">
                            <Building2 size={22} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-base font-bold text-white transition group-hover:text-emerald-300">
                              {job.title}
                            </h3>

                            <p className="mt-1 truncate text-sm text-slate-400">
                              {company}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSaveJob(job)}
                          aria-label={
                            saved ? "Remove saved job" : "Save job"
                          }
                          title={saved ? "Remove from saved jobs" : "Save job"}
                          className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            saved
                              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400 hover:bg-red-500/10 hover:text-red-400"
                              : "border-slate-700 bg-slate-800/70 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-400"
                          }`}
                        >
                          {saved ? (
                            <>
                              <BookmarkCheck size={16} />
                              Saved
                            </>
                          ) : (
                            <>
                              <Bookmark size={16} />
                              Save
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-5">
                        <span className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1.5 text-[10px] font-bold text-emerald-400">
                          {job.employmentType || "Job"}
                        </span>
                      </div>

                      <p className="mt-5 line-clamp-2 min-h-10 text-sm leading-6 text-slate-400">
                        {job.description ||
                          "Explore this opportunity and learn more about the position."}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-500">
                        {job.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-emerald-400" />
                            {job.location}
                          </span>
                        )}

                        {job.category && (
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={14} />
                            {job.category}
                          </span>
                        )}

                        <span className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {formatDate(job.createdAt)}
                        </span>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            Salary
                          </p>

                          <p className="mt-1 text-sm font-bold text-emerald-400">
                            {job.salary || "Not specified"}
                          </p>
                        </div>

                        <Link
                          to={`/jobs/${getJobId(job)}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-300"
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

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-700 p-2.5 text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm text-slate-400">
                Page <strong className="text-white">{page}</strong> of{" "}
                <strong className="text-white">{totalPages}</strong>
              </span>

              <button
                disabled={page === totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-700 p-2.5 text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </section>

        <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600">
          © 2026 JobTrack. Find opportunities. Track progress. Grow.
        </footer>
      </div>
    </DashboardLayout>
  );
}
