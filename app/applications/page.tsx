"use client";
import AppShell from "@/components/AppShell";
import { Check, FileText, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
export default function Applications() {
  const [items, setItems] = useState<any[]>([]),
    [me, setMe] = useState<any>(null),
    [loading, setLoading] = useState(true);
  async function load() {
    const [a, p] = await Promise.all([
      fetch("/api/applications").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/profile").then((r) => (r.ok ? r.json() : null)),
    ]);
    setItems(a);
    setMe(p);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);
  async function respond(id: string, status: "ACCEPTED" | "REJECTED") {
    const r = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    r.ok
      ? (toast.success(`Application ${status.toLowerCase()}`), load())
      : toast.error("Could not update application");
  }
  const founder = me?.role === "FOUNDER" || me?.role === "SUPER_ADMIN";
  return (
    <AppShell>
      <div className="max-w-5xl mx-auto p-5 md:p-8">
        <p className="text-[11px] font-mono tracking-[.18em] text-cyan-700 font-bold uppercase">
          {founder ? "FOUNDER PIPELINE" : "YOUR OPPORTUNITIES"}
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-2">Applications</h1>
        <p className="text-slate-600 mt-2">
          {founder
            ? "Review real applicants across your open projects."
            : "Track the status of projects you have applied to."}
        </p>
        {loading ? (
          <div className="py-32 grid place-items-center">
            <Loader2 className="animate-spin text-cyan-600" />
          </div>
        ) : items.length ? (
          <div className="space-y-4 mt-8">
            {items.map((a) => (
              <article
                className="bg-white border border-slate-200 rounded-2xl p-5"
                key={a.id}
              >
                <div className="flex items-start">
                  <span className="h-11 w-11 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center">
                    <FileText />
                  </span>
                  <div className="ml-4">
                    <h2 className="font-bold text-slate-900">{a.project?.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {founder
                        ? `Applicant: ${a.student?.name}`
                        : `Submitted ${new Date(a.created_at).toLocaleDateString()}`}
                    </p>
                  </div>
                  <span
                    className={`pill ml-auto ${a.status === "ACCEPTED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : a.status === "REJECTED" ? "bg-red-50 text-red-700 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}
                  >
                    {a.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-6 mt-4 whitespace-pre-wrap">
                  {a.cover_letter}
                </p>
                {founder && a.student?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {a.student.skills.map((s: string) => (
                      <span
                        className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700"
                        key={s}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center mt-5 pt-4 border-t border-slate-100">
                  <a
                    href={`/projects/${a.project_id}`}
                    className="text-xs font-bold text-cyan-700 hover:underline"
                  >
                    View project
                  </a>
                  {founder && a.resume_url && (
                    <a
                      href={a.resume_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-cyan-300 ml-4"
                    >
                      View resume
                    </a>
                  )}
                  {founder && a.status === "PENDING" && (
                    <div className="ml-auto flex gap-2">
                      <button
                        onClick={() => respond(a.id, "REJECTED")}
                        className="btn btn-secondary !py-2 text-xs"
                      >
                        <X size={14} />
                        Decline
                      </button>
                      <button
                        onClick={() => respond(a.id, "ACCEPTED")}
                        className="btn btn-primary !py-2 text-xs"
                      >
                        <Check size={14} />
                        Accept
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 py-24 bg-white border border-dashed border-slate-300 rounded-2xl text-center">
            <FileText className="mx-auto text-slate-400" size={40} />
            <h2 className="font-bold text-slate-900 mt-4">No applications yet</h2>
            <p className="text-sm text-slate-600 mt-2">
              {founder
                ? "Applications will appear when students express interest."
                : "Explore matched projects and submit a thoughtful application."}
            </p>
            <Link
              href="/projects"
              className="btn btn-primary mt-5"
            >
              {founder ? "View projects" : "Find opportunities"}
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
