"use client";

import AppShell from "@/components/AppShell";
import { ArrowRight, Loader2, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TeamRooms() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/team")
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (r.ok && Array.isArray(d)) setRooms(d);
        else setError(d?.error || "Unable to load team rooms");
      })
      .catch(() => setError("Unable to load team rooms"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      breadcrumbs={[
        { label: "IBF Workspace", href: "/dashboard" },
        { label: "Team Rooms" },
      ]}
    >
      <div className="max-w-6xl mx-auto p-6 md:p-8">
        <div className="pb-5 border-b border-slate-200">
          <p className="text-[11px] font-mono tracking-[.2em] text-cyan-700 font-bold uppercase">
            Collaboration Workspaces
          </p>
          <h1 className="text-3xl font-black text-slate-900 mt-1.5">Team rooms</h1>
          <p className="text-slate-600 text-sm mt-1">
            Rooms appear after a project forms an accepted collaboration.
          </p>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="animate-spin text-cyan-600" size={24} />
            <span className="text-xs font-mono">Loading team rooms…</span>
          </div>
        ) : error ? (
          <div className="mt-8 p-4 bg-white border border-rose-200 rounded-xl text-rose-700 text-sm">
            {error}
          </div>
        ) : rooms.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {rooms.map((room) => (
              <Link
                href={`/team/${room.project_id}`}
                className="bg-white border border-slate-200 hover:border-cyan-300 rounded-2xl p-6 shadow-xs transition group flex flex-col"
                key={room.id}
              >
                <div className="flex items-center">
                  <span className="h-11 w-11 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center">
                    <Users size={19} />
                  </span>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-mono font-bold text-slate-700">
                    {room.membership_role || "MEMBER"}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-5 group-hover:text-cyan-700 transition">
                  {room.project?.title || room.name || "Project team"}
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  {Array.isArray(room.channels) ? room.channels.length : 0} channels ·{" "}
                  {room.project?.status || "ACTIVE"}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 mt-5">
                  Open workspace <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 py-20 text-center bg-white border border-dashed border-slate-300 rounded-2xl px-6">
            <Users size={38} className="mx-auto text-slate-400" />
            <h2 className="font-bold text-slate-900 mt-4">No team rooms yet</h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Apply to a project or accept a collaborator before opening a room.
            </p>
            <Link href="/projects" className="btn btn-primary mt-5">
              Find collaborators
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
