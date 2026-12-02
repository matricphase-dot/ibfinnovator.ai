"use client";
import Link from "next/link";
import { Bookmark, Clock, ArrowUpRight, Sparkles } from "lucide-react";
import { useState } from "react";

export default function ProjectCard({ p }: { p: any }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="bg-white border border-slate-200 hover:border-cyan-300 rounded-2xl p-6 flex flex-col justify-between transition shadow-2xs hover:shadow-sm group">
      <div>
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl shrink-0 grid place-items-center bg-cyan-50 border border-cyan-200 text-cyan-700 font-bold text-sm">
            {p.title.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-[15px] text-slate-900 group-hover:text-cyan-700 transition leading-snug line-clamp-2">
              {p.title}
            </h3>
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mt-1">
              {p.domain} · {p.stage}
            </p>
          </div>
          <button
            type="button"
            aria-label={saved ? "Remove bookmark" : "Bookmark project"}
            onClick={() => setSaved(!saved)}
            className={`p-2 rounded-lg border transition shrink-0 ${
              saved
                ? "bg-cyan-50 text-cyan-700 border-cyan-200"
                : "text-slate-400 border-slate-200 hover:text-cyan-700 hover:border-cyan-200"
            }`}
          >
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mt-4 line-clamp-3">
          {p.desc}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {(p.skills || []).map((s: string) => (
            <span
              key={s}
              className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100">
        {p.match > 0 && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-[11px] font-mono font-semibold text-cyan-700">
            <Sparkles size={11} />
            {p.match}% MATCH
          </span>
        )}
        <span className="text-xs text-slate-500 flex items-center gap-1">
          <Clock size={12} />
          {p.commit}
        </span>
        <Link
          href={`/projects/${p.id}`}
          aria-label={`View ${p.title}`}
          className="ml-auto h-8 w-8 rounded-lg border border-slate-200 text-slate-500 grid place-items-center hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 transition"
        >
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
