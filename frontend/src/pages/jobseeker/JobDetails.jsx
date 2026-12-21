
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  Upload,
  X,
  AlertCircle,
  LoaderCircle,
  Wallet,
  LockKeyhole,
} from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [applicationError, setApplicationError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(`/jobs/${jobId}`);

        const jobData =
          data?.job ||
          data?.data?.job ||
          data?.data ||
          data;

        setJob(jobData);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load this job. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0];

    setApplicationError("");
    setResume(null);

    if (!file) return;

    const isPDF =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      setApplicationError("Only PDF files are accepted.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setApplicationError("Your CV must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setResume(file);
  };

  const handleApply = async (event) => {
    event.preventDefault();
    setApplicationError("");

    if (!user) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    if (user.role !== "jobseeker") {
      setApplicationError(
        "Only job seekers can apply for job opportunities."
      );
      return;
    }

    if (isClosed) {
      setApplicationError("This job is no longer accepting applications.");
      return;
    }

    if (!resume) {
      setApplicationError("Please upload your CV in PDF format.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("coverLetter", coverLetter);

      await api.post(`/applications/${jobId}`, formData);

      setApplicationSuccess(true);
      setResume(null);
      setCoverLetter("");
    } catch (err) {
      setApplicationError(
        err.response?.data?.message ||
          "Application failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Recently posted";

    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const companyName =
    typeof job?.company === "string"
      ? job.company
      : job?.company?.name || "Company";

  const requirements = Array.isArray(job?.requirements)
    ? job.requirements
    : [];

  const isClosed =
    ["closed", "inactive", "expired"].includes(
      String(job?.status || "").toLowerCase()
    );

  const canApply = user?.role === "jobseeker";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d19] text-white">
        <div className="flex items-center gap-3 text-slate-400">
          <LoaderCircle className="animate-spin" size={22} />
          Loading job details...
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d19] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <AlertCircle size={30} />
          </div>

          <h1 className="text-2xl font-bold text-white">
            Job not found
          </h1>

          <p className="mt-3 text-slate-400">
            {error ||
              "This job may have been removed or is no longer available."}
          </p>

          <Link
            to="/jobs"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500"
          >
            <ArrowLeft size={18} />
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d19] text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080d19]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/jobs" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
              <BriefcaseBusiness size={19} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Job<span className="text-blue-500">Track</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/jobs"
              className="hidden items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white sm:flex"
            >
              <ArrowLeft size={16} />
              Browse jobs
            </Link>

            {user ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-sm font-bold text-blue-400">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold transition hover:bg-blue-500"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
        <Link
          to="/jobs"
          className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
        >
          <ArrowLeft size={16} />
          Back to job listings
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_370px]">
          {/* Main job information */}
          <section className="min-w-0">
            <div className="rounded-3xl border border-white/[0.08] bg-[#101827] p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                  {job.employmentType || "Employment"}
                </span>

                {job.category && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                    {job.category}
                  </span>
                )}

                {job.status && (
                  <span
                    className={`rounded-full border px-3 py-1 text-xs ${
                      isClosed
                        ? "border-red-500/20 bg-red-500/10 text-red-400"
                        : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    }`}
                  >
                    {job.status}
                  </span>
                )}
              </div>

              <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-blue-400">
                  <Building2 size={30} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                    {job.title}
                  </h1>

                  <p className="mt-3 text-lg font-medium text-slate-300">
                    {companyName}
                  </p>
                </div>
              </div>

              {/* Job information */}
              <div className="mt-8 grid grid-cols-1 gap-4 border-y border-white/[0.07] py-6 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <MapPin className="text-blue-400" size={19} />
                  <div>
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">
                      {job.location || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <BriefcaseBusiness className="text-blue-400" size={19} />
                  <div>
                    <p className="text-xs text-slate-500">Employment type</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">
                      {job.employmentType || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Wallet className="text-blue-400" size={19} />
                  <div>
                    <p className="text-xs text-slate-500">Salary</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">
                      {job.salary || "Not disclosed"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="text-blue-400" size={19} />
                  <div>
                    <p className="text-xs text-slate-500">Date posted</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">
                      {formatDate(job.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-8">
                <h2 className="text-xl font-bold">About this position</h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-400">
                  {job.description || "No job description provided."}
                </p>
              </div>

              {/* Requirements */}
              {requirements.length > 0 && (
                <div className="mt-9">
                  <h2 className="text-xl font-bold">
                    Requirements and qualifications
                  </h2>

                  <ul className="mt-5 space-y-4">
                    {requirements.map((requirement, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-sm leading-6 text-slate-400"
                      >
                        <CheckCircle2
                          size={18}
                          className="mt-1 shrink-0 text-blue-400"
                        />
                        {requirement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Company information */}
              <div className="mt-9 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                <div className="flex items-center gap-3">
                  <Building2 size={20} className="text-blue-400" />
                  <h2 className="font-bold">About the company</h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {companyName} is offering this opportunity through JobTrack.
                  Review the job details and submit your application if this
                  position matches your interests and qualifications.
                </p>
              </div>
            </div>
          </section>

          {/* Application sidebar */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-white/[0.08] bg-[#101827] p-6">
              <p className="text-sm font-medium text-slate-400">
                Interested in this position?
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Apply for this job
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Submit your CV and let the employer know why you are a good
                fit.
              </p>

              {applicationSuccess ? (
                <div className="mt-7 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 size={26} />
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-emerald-400">
                    Application submitted!
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Your application has been sent successfully. You can track
                    its progress from your applications page.
                  </p>

                  <Link
                    to="/my-applications"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                  >
                    View my applications
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              ) : isClosed ? (
                <div className="mt-7 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-5">
                  <LockKeyhole size={27} className="text-red-400" />
                  <h3 className="mt-3 font-bold text-red-400">
                    Applications closed
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    This position is no longer accepting applications. Explore
                    other opportunities on JobTrack.
                  </p>
                  <Link
                    to="/jobs"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-600"
                  >
                    Browse other jobs
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              ) : user && !canApply ? (
                <div className="mt-7 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-5">
                  <AlertCircle size={27} className="text-amber-400" />
                  <h3 className="mt-3 font-bold text-amber-400">
                    Job seeker account required
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Employer and admin accounts cannot submit job applications.
                    Sign in with a job seeker account to apply.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleApply} className="mt-7 space-y-5">
                  {/* CV upload */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-200">
                      Upload your CV <span className="text-red-400">*</span>
                    </label>

                    <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-white/[0.02] px-4 py-7 text-center transition hover:border-blue-500 hover:bg-blue-500/[0.04]">
                      {resume ? (
                        <>
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                            <FileText size={25} />
                          </div>

                          <p className="mt-3 max-w-full truncate text-sm font-semibold text-white">
                            {resume.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {(resume.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition group-hover:scale-105">
                            <Upload size={24} />
                          </div>

                          <p className="mt-3 text-sm font-semibold text-slate-200">
                            Click to upload your CV
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            PDF only · Maximum 5 MB
                          </p>
                        </>
                      )}

                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleResumeChange}
                        className="hidden"
                      />
                    </label>

                    {resume && (
                      <button
                        type="button"
                        onClick={() => setResume(null)}
                        className="mt-2 flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                      >
                        <X size={14} />
                        Remove file
                      </button>
                    )}
                  </div>

                  {/* Cover letter */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-200">
                      Cover letter
                      <span className="ml-2 font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      value={coverLetter}
                      onChange={(event) =>
                        setCoverLetter(event.target.value)
                      }
                      rows={6}
                      placeholder="Tell the employer why you are interested in this position..."
                      className="w-full resize-none rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                    />
                  </div>

                  {applicationError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-sm text-red-400">
                      <AlertCircle size={17} className="mt-0.5 shrink-0" />
                      <p>{applicationError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit application
                        <ArrowUpRight size={18} />
                      </>
                    )}
                  </button>

                  {!user && (
                    <p className="text-center text-xs text-slate-500">
                      You will be asked to sign in before applying.
                    </p>
                  )}

                  <p className="text-center text-xs leading-5 text-slate-500">
                    Your CV will be securely submitted to the employer.
                  </p>
                </form>
              )}
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <Clock3 size={18} className="mt-0.5 shrink-0 text-blue-400" />
              <p className="text-xs leading-5 text-slate-500">
                After applying, you can monitor your application status from
                your JobTrack dashboard.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default JobDetails;
