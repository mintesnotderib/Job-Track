
import { Routes, Route, Navigate, Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Search,
  FileText,
  Users,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  Building2,
  Target,
  ChartNoAxesCombined,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import Dashboard from "../pages/jobseeker/Dashboard";
import FindJobs from "../pages/jobseeker/FindJobs";
import JobDetails from "../pages/jobseeker/JobDetails";
import MyApplications from "../pages/jobseeker/MyApplications";
import SavedJobs from "../pages/jobseeker/SavedJobs";

import EmployerDashboard from "../pages/employer/Dashboard";
import ManageJobs from "../pages/employer/ManageJobs";
import Applications from "../pages/employer/Applications";

import AdminDashboard from "../pages/admin/Dashboard";

function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Loading JobTrack...
      </div>
    );
  }

  if (user) {
    if (user.role === "employer") {
      return <Navigate to="/employer/dashboard" replace />;
    }

    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/jobseeker/dashboard" replace />;
  }

  const features = [
    {
      icon: Search,
      title: "Discover opportunities",
      description:
        "Explore job opportunities and find positions that match your skills and career goals.",
    },
    {
      icon: FileText,
      title: "Apply with confidence",
      description:
        "Submit your applications with your CV and keep everything organized in one place.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Track your progress",
      description:
        "Follow your application status and stay informed throughout your job search.",
    },
    {
      icon: Users,
      title: "Manage candidates",
      description:
        "Employers can publish jobs, review applications, and manage candidates efficiently.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create your account",
      description: "Register as a job seeker or employer in a few simple steps.",
    },
    {
      number: "02",
      title: "Find or publish jobs",
      description:
        "Explore available opportunities or publish your own job listings.",
    },
    {
      number: "03",
      title: "Manage applications",
      description:
        "Apply, review candidates, and track every application.",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#080d18] text-white">
      {/* Navigation */}
      <nav className="relative z-20 border-b border-white/[0.07] bg-[#080d18]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
              <BriefcaseBusiness size={22} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight">
              Job<span className="text-emerald-400">Track</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#audience" className="transition hover:text-white">
              For everyone
            </a>
            <Link to="/jobs" className="transition hover:text-white">
              Explore jobs
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden px-4 py-2 text-sm font-semibold text-slate-300 transition hover:text-white sm:block"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
            >
              Get started <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2 text-sm text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your next opportunity starts here
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Build your future.
              <span className="mt-2 block text-emerald-400">
                Track every opportunity.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
              Your all-in-one platform for discovering jobs, submitting
              applications, and managing your career journey. Make every
              opportunity count.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-3 rounded-xl bg-emerald-400 px-7 py-4 font-bold text-slate-950 shadow-lg shadow-emerald-500/10 transition hover:-translate-y-1 hover:bg-emerald-300"
              >
                Start your journey <ArrowRight size={19} />
              </Link>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-7 py-4 font-semibold text-white transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                Explore jobs <Search size={18} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                Easy application tracking
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                One organized platform
              </span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-3xl bg-emerald-400/[0.06] blur-2xl" />

            <div className="relative rounded-2xl border border-white/10 bg-[#111a2b] p-5 shadow-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-5">
                <div>
                  <p className="text-sm text-slate-400">Your workspace</p>
                  <h3 className="mt-1 text-xl font-bold">
                    Application overview
                  </h3>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                  <TrendingUp size={22} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <p className="text-sm text-slate-400">Applications</p>
                  <p className="mt-2 text-3xl font-bold">12</p>
                  <p className="mt-2 text-xs text-emerald-400">
                    Your opportunities
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <p className="text-sm text-slate-400">Under review</p>
                  <p className="mt-2 text-3xl font-bold">04</p>
                  <p className="mt-2 text-xs text-blue-400">
                    Being considered
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-semibold">Recent applications</h4>
                  <span className="text-xs text-slate-500">Preview</span>
                </div>

                {[
                  {
                    company: "Technology Company",
                    role: "Frontend Developer",
                    status: "Reviewing",
                    color: "text-blue-400 bg-blue-400/10",
                  },
                  {
                    company: "Innovation Labs",
                    role: "Software Engineer",
                    status: "Shortlisted",
                    color: "text-emerald-400 bg-emerald-400/10",
                  },
                  {
                    company: "Digital Solutions",
                    role: "Backend Developer",
                    status: "Pending",
                    color: "text-amber-400 bg-amber-400/10",
                  },
                ].map((job) => (
                  <div
                    key={job.company}
                    className="flex items-center justify-between gap-3 border-t border-white/[0.06] py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-700/60 text-slate-300">
                        <Building2 size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {job.role}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${job.color}`}
                    >
                      {job.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.05] p-4">
                <ShieldCheck
                  className="shrink-0 text-emerald-400"
                  size={22}
                />
                <p className="text-xs leading-5 text-slate-300">
                  Keep your job search organized and monitor your application
                  progress.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-y border-white/[0.06] bg-[#0c1422] py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
              Everything in one place
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Tools to move your career forward
            </h2>

            <p className="mt-5 leading-7 text-slate-400">
              From finding opportunities to managing applications, JobTrack
              simplifies the entire process.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-white/[0.07] bg-[#111a2b] p-7 transition duration-300 hover:-translate-y-2 hover:border-emerald-400/30"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400 transition group-hover:bg-emerald-400 group-hover:text-slate-950">
                  <feature.icon size={23} />
                </div>

                <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
                Simple process
              </p>

              <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                A smarter way to manage your job search
              </h2>

              <p className="mt-5 leading-8 text-slate-400">
                JobTrack brings job seekers and employers together through one
                organized platform designed to make the hiring process easier.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 font-bold text-emerald-400 transition hover:text-emerald-300"
              >
                Create your free account <ArrowRight size={18} />
              </Link>
            </div>

            <div className="space-y-5">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="flex gap-5 rounded-2xl border border-white/[0.07] bg-[#111a2b] p-6"
                >
                  <span className="text-2xl font-extrabold text-emerald-400">
                    {step.number}
                  </span>

                  <div>
                    <h3 className="text-lg font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="bg-[#0c1422] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
              Built for both sides
            </p>

            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
              One platform. Two powerful experiences.
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#111a2b] p-8 sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
                <Target size={27} />
              </div>

              <h3 className="mt-7 text-2xl font-bold">For job seekers</h3>

              <p className="mt-3 leading-7 text-slate-400">
                Take control of your career journey and never lose track of an
                opportunity.
              </p>

              <ul className="mt-7 space-y-4 text-sm text-slate-300">
                {[
                  "Discover and search job opportunities",
                  "Submit applications with your CV",
                  "Track application statuses",
                  "Manage your career activities",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-emerald-400"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center gap-2 font-bold text-blue-400 hover:text-blue-300"
              >
                Join as a job seeker <ArrowRight size={17} />
              </Link>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-[#111a2b] p-8 sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <Building2 size={27} />
              </div>

              <h3 className="mt-7 text-2xl font-bold">For employers</h3>

              <p className="mt-3 leading-7 text-slate-400">
                Find the right talent and manage your recruitment process from
                a single workspace.
              </p>

              <ul className="mt-7 space-y-4 text-sm text-slate-300">
                {[
                  "Create and manage job listings",
                  "Review candidate applications",
                  "Access submitted CVs",
                  "Update candidate application status",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-emerald-400"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center gap-2 font-bold text-emerald-400 hover:text-emerald-300"
              >
                Join as an employer <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-blue-500/[0.04] px-7 py-16 text-center sm:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400 text-slate-950">
            <BriefcaseBusiness size={27} />
          </div>

          <h2 className="mt-7 text-3xl font-extrabold sm:text-4xl">
            Ready for your next opportunity?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Start organizing your career journey today. Create your account
            and make your next move.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-7 py-4 font-bold text-slate-950 transition hover:bg-emerald-300"
          >
            Get started today <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-[#060a12]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 py-10 sm:flex-row sm:items-center lg:px-8">
          <div>
            <Link to="/" className="text-2xl font-extrabold">
              Job<span className="text-emerald-400">Track</span>
            </Link>

            <p className="mt-2 text-sm text-slate-500">
              Connecting opportunities with talent.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-400">
            <Link to="/jobs" className="hover:text-white">
              Explore jobs
            </Link>
            <Link to="/login" className="hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-white">
              Register
            </Link>
          </div>

          <p className="text-sm text-slate-600">
            © {new Date().getFullYear()} JobTrack. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/jobs" element={<FindJobs />} />
      <Route path="/jobs/:jobId" element={<JobDetails />} />

      {/* Job seeker routes */}
      <Route element={<ProtectedRoute allowedRoles={["jobseeker"]} />}>
        <Route path="/jobseeker/dashboard" element={<Dashboard />} />
        <Route path="/my-applications" element={<MyApplications />} />
        <Route path="/saved-jobs" element={<SavedJobs />} />
      </Route>

      {/* Employer routes */}
      <Route element={<ProtectedRoute allowedRoles={["employer"]} />}>
        <Route path="/employer/dashboard" element={<EmployerDashboard />} />
        <Route path="/employer/jobs" element={<ManageJobs />} />
        <Route path="/employer/applications" element={<Applications />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
