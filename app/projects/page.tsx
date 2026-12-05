"use client";
import NavBar from "@/components/NavBar";
import ProjectCard from "@/components/ProjectCard";
import { APP_ORIGIN } from "@/lib/auth/domain";
import { Search, Plus, Loader2, FolderKanban } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
export default function Projects() {
  const [items, setItems] = useState<any[]>([]),
    [q, setQ] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/projects${q ? `?search=${encodeURIComponent(q)}` : ""}`)
        .then((r) => r.json())
        .then((d) => setItems(d.projects || []))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NavBar />
      <div className="bg-white py-12 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div>
              <p className="text-cyan-700 font-mono font-bold text-[11px] tracking-[.18em] uppercase">
                LIVE PROJECT DIRECTORY
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">
                Find something worth building.
              </h1>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">
                Explore real projects published by the IBF founder community.
              </p>
            </div>
            <a href={`${APP_ORIGIN}/projects/new`} className="btn btn-primary md:ml-auto">
              <Plus size={17} />
              Submit your project
            </a>
          </div>
          <label className="relative block max-w-2xl mt-7">
            <Search
              className="absolute left-4 top-3.5 text-slate-400"
              size={18}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="field py-3 pl-11"
              placeholder="Search by project, domain, or skill…"
            />
          </label>
        </div>
      </div>
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center mb-7">
          <p className="text-sm text-slate-600">
            <b className="text-slate-900">{items.length}</b> open projects
          </p>
          <a
            href={`${APP_ORIGIN}/projects/new`}
            className="ml-auto text-xs text-cyan-700 hover:text-cyan-800 font-bold flex items-center gap-1"
          >
            <Plus size={14} />
            Founder? Publish a project
          </a>
        </div>
        {loading ? (
          <div className="py-32 grid place-items-center">
            <Loader2 className="animate-spin text-cyan-600" />
          </div>
        ) : items.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((x) => (
              <ProjectCard
                key={x.id}
                p={{
                  id: x.id,
                  title: x.title,
                  desc: x.description,
                  domain: x.domain || "Startup",
                  stage: x.stage || "IDEA",
                  match: 0,
                  skills: x.required_skills || [],
                  founder: x.founder?.name || "IBF Founder",
                  initials: (x.title || "IB").slice(0, 2),
                  color: "#0891b2",
                  commit: x.commitment_hours
                    ? `${x.commitment_hours} hrs/wk`
                    : "Flexible",
                  type: x.engagement_type || "Collaboration",
                }}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 bg-white border border-dashed border-slate-300 rounded-2xl text-center">
            <FolderKanban size={40} className="mx-auto text-slate-400" />
            <h2 className="text-xl font-bold text-slate-900 mt-4">
              Be the first to publish a project
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Describe what you are building and the skills you need.
            </p>
            <a href={`${APP_ORIGIN}/projects/new`} className="btn btn-primary mt-6">
              <Plus size={16} />
              Submit project
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
