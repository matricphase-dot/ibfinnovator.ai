"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  BarChart3,
  Check,
  Eye,
  FolderKanban,
  Kanban,
  Loader2,
  Plus,
  Presentation,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";

type FounderProject = {
  id: string;
  title: string;
  status?: string | null;
  created_at?: string;
};

type FounderApplication = {
  id: string;
  project_id: string;
  status: string;
  cover_letter?: string | null;
  created_at: string;
  student?: {
    id: string;
    name?: string | null;
    skills?: string[] | null;
  } | null;
  project?: {
    id: string;
    title?: string | null;
  } | null;
};

export default function FounderPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [founderInsights, setFounderInsights] = useState<any>(null);
  const [applications, setApplications] = useState<FounderApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);

  async function loadFounderWorkspace() {
    try {
      const profileRes = await fetch("/api/profile", { cache: "no-store" });
      if (!profileRes.ok) {
        setLoading(false);
        return;
      }
      const p = await profileRes.json();
      setProfile(p);

      const role = String(p?.role || "").toUpperCase();
      if (role !== "FOUNDER" && role !== "SUPER_ADMIN") {
        router.replace("/dashboard");
        return;
      }

      const [analyticsRes, insightsRes, appsRes] = await Promise.all([
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/analytics/founder", { cache: "no-store" }),
        fetch("/api/applications", { cache: "no-store" }),
      ]);

      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (insightsRes.ok) setFounderInsights(await insightsRes.json());
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(Array.isArray(appsData) ? appsData : []);
      }
    } catch {
      toast.error("Could not load founder workspace");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFounderWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function respondApplication(id: string, status: "ACCEPTED" | "REJECTED") {
    setUpdatingAppId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Could not update application");
      }
      toast.success(`Application ${status.toLowerCase()}`);
      await loadFounderWorkspace();
    } catch (e: any) {
      toast.error(e?.message || "Update failed");
    } finally {
      setUpdatingAppId(null);
    }
  }

  const projects: FounderProject[] = Array.isArray(analytics?.projects)
    ? analytics.projects
    : [];
  const pendingApps = applications.filter((a) => a.status === "PENDING");

  return (
    <AppShell showTabs={false} breadcrumbs={[{ label: "Founder Hub" }]}>
      <div className="max-w-6xl mx-auto p-5 md:p-8 space-y-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 flex flex-col md:flex-row md:items-center gap-5">
          <div className="flex-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-700 font-bold">
              FOUNDER COMMAND CENTER
            </p>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1.5">
              Welcome back{profile?.name ? `, ${profile.name}` : ""}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              {profile?.startup_name || profile?.company
                ? `${profile.startup_name || profile.company}${profile.startup_stage ? ` · ${profile.startup_stage}` : ""} — `
                : ""}
              Manage your published venture briefs, review builder applications, and jump into your Plane sprint board.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/projects/new"
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <Plus size={15} />
              Post project brief
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <Kanban size={15} />
              Plane workspace
            </Link>
            <Link
              href="/pitch-deck"
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-cyan-300 text-slate-700 text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <Presentation size={15} />
              Pitch Deck Builder
            </Link>
            <Link
              href="/analytics"
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <BarChart3 size={15} />
              Analytics
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-24 grid place-items-center">
            <Loader2 className="animate-spin text-cyan-600" size={28} />
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  icon: FolderKanban,
                  label: "Published Projects",
                  value: projects.length,
                },
                {
                  icon: Users,
                  label: "Pending Applicants",
                  value: pendingApps.length,
                },
                {
                  icon: Eye,
                  label: "30-Day Project Views",
                  value:
                    founderInsights?.funnel?.views ??
                    analytics?.counts?.view_project ??
                    0,
                },
                {
                  icon: Sparkles,
                  label: "Accepted Builders",
                  value:
                    founderInsights?.funnel?.accepted ??
                    applications.filter((a) => a.status === "ACCEPTED").length,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-white border border-slate-200 rounded-2xl p-5"
                  >
                    <span className="h-9 w-9 rounded-xl bg-cyan-50 text-cyan-700 grid place-items-center">
                      <Icon size={17} />
                    </span>
                    <p className="text-xs text-slate-500 mt-4">{stat.label}</p>
                    <p className="text-3xl font-black text-slate-900 mt-1">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <section className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Your Venture Projects
                  </h2>
                  <Link
                    href="/projects/new"
                    className="text-xs font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Plus size={13} /> New project
                  </Link>
                </div>
                {projects.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl px-4">
                    <FolderKanban
                      size={28}
                      className="mx-auto text-slate-400"
                    />
                    <p className="text-sm font-semibold text-slate-800 mt-3">
                      No published projects yet
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Publish your first brief to start matching with student builders.
                    </p>
                    <Link
                      href="/projects/new"
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-700 transition"
                    >
                      Create first project <ArrowRight size={13} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {projects.map((project) => (
                      <div
                        key={project.id}
                        className="p-4 rounded-xl border border-slate-200 hover:border-cyan-300 transition flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/projects/${project.id}`}
                            className="font-bold text-sm text-slate-900 hover:text-cyan-700 truncate block"
                          >
                            {project.title}
                          </Link>
                          <p className="text-[11px] font-mono text-slate-500 mt-0.5 uppercase">
                            {project.status || "OPEN"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`/projects/${project.id}/board`}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                          >
                            Board
                          </Link>
                          <Link
                            href={`/projects/${project.id}/settings`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-600 text-xs font-semibold"
                          >
                            Settings
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Applicant Pipeline
                  </h2>
                  <Link
                    href="/applications"
                    className="text-xs font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
                  >
                    View all <ArrowRight size={13} />
                  </Link>
                </div>
                {applications.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl px-4">
                    <Users size={28} className="mx-auto text-slate-400" />
                    <p className="text-sm font-semibold text-slate-800 mt-3">
                      No applications received yet
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Once builders apply to your projects, you can review and accept them here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.slice(0, 5).map((app) => (
                      <div
                        key={app.id}
                        className="p-4 rounded-xl border border-slate-200 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {app.student?.name || "Applicant"}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {app.project?.title || "Project"}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              app.status === "ACCEPTED"
                                ? "bg-emerald-50 text-emerald-700"
                                : app.status === "REJECTED"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        {app.cover_letter && (
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {app.cover_letter}
                          </p>
                        )}
                        {app.status === "PENDING" && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={updatingAppId === app.id}
                              onClick={() =>
                                respondApplication(app.id, "ACCEPTED")
                              }
                              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              <Check size={13} /> Accept
                            </button>
                            <button
                              type="button"
                              disabled={updatingAppId === app.id}
                              onClick={() =>
                                respondApplication(app.id, "REJECTED")
                              }
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              <X size={13} /> Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
