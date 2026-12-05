"use client";

import AppShell from "@/components/AppShell";
import Link from "next/link";
import { Bookmark, FolderKanban, Loader2, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

export default function Page() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"projects" | "people">("projects");

  async function load() {
    const r = await fetch("/api/bookmarks");
    const d = await r.json();
    if (r.ok) setItems(d);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(x: any) {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(
        x.project_id ? { project_id: x.project_id } : { profile_id: x.profile_id },
      ),
    });
    setItems(items.filter((i) => i.id !== x.id));
  }

  const visible = items.filter((x) =>
    tab === "projects" ? x.project_id : x.profile_id,
  );

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto p-5 md:p-8">
        <p className="text-[11px] font-mono tracking-[.18em] text-cyan-700 font-bold uppercase">
          SAVED FOR LATER
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-2 flex items-center gap-3">
          <Bookmark className="text-cyan-600" />
          Bookmarks
        </h1>
        <p className="text-slate-600 mt-2">
          Projects and people you want to return to.
        </p>
        <div className="flex gap-2 mt-7">
          <button
            type="button"
            onClick={() => setTab("projects")}
            className={`pill ${
              tab === "projects"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            Projects · {items.filter((x) => x.project_id).length}
          </button>
          <button
            type="button"
            onClick={() => setTab("people")}
            className={`pill ${
              tab === "people"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            People · {items.filter((x) => x.profile_id).length}
          </button>
        </div>

        {loading ? (
          <div className="py-32 grid place-items-center">
            <Loader2 className="animate-spin text-cyan-600" />
          </div>
        ) : visible.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {visible.map((x) => {
              const v = x.project || x.profile;
              return (
                <article
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                  key={x.id}
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <span className="h-11 w-11 shrink-0 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center font-bold">
                        {tab === "projects" ? (
                          <FolderKanban size={19} />
                        ) : (
                          <UserRound size={19} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-bold text-slate-900 truncate">
                          {v?.title || v?.name}
                        </h2>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mt-0.5">
                          {v?.domain || v?.role || "IBF member"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(x)}
                        aria-label="Remove bookmark"
                        className="text-slate-400 hover:text-rose-600 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 mt-4 line-clamp-3">
                      {v?.description || v?.bio || "No description added yet."}
                    </p>
                  </div>
                  <a
                    className="text-xs font-bold text-cyan-700 hover:underline"
                    href={
                      tab === "projects"
                        ? `/projects/${v.id}`
                        : `/profile/${v.id}`
                    }
                  >
                    View details →
                  </a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 py-24 bg-white border border-dashed border-slate-300 rounded-2xl text-center">
            <Bookmark size={34} className="mx-auto text-slate-400" />
            <h2 className="font-bold text-slate-900 mt-4">
              No saved {tab} yet
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Use the bookmark button while exploring IBF.
            </p>
            <Link href="/projects" className="btn btn-primary mt-5">
              Start exploring
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
