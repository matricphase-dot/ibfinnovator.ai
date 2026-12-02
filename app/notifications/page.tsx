"use client";

import AppShell from "@/components/AppShell";
import { Bell, CheckCheck, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Notifications() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [marking, setMarking] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/notifications");
      const d = await r.json().catch(() => null);
      if (r.ok && Array.isArray(d)) {
        setItems(d);
      } else if (r.status === 401) {
        setError("Session expired. Please sign in again to view notifications.");
      } else {
        setError(d?.error || "Unable to load notifications.");
      }
    } catch {
      setError("Network error while loading notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead() {
    setMarking(true);
    try {
      const r = await fetch("/api/notifications", { method: "PATCH" });
      if (r.ok) {
        await load();
      }
    } finally {
      setMarking(false);
    }
  }

  return (
    <AppShell
      breadcrumbs={[
        { label: "IBF Workspace", href: "/dashboard" },
        { label: "Notifications" },
      ]}
    >
      <div className="max-w-4xl mx-auto p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-[11px] font-mono tracking-[.2em] text-cyan-700 font-bold uppercase">
              Activity Inbox
            </p>
            <h1 className="text-3xl font-black text-slate-900 mt-1.5">Notifications</h1>
            <p className="text-slate-600 text-sm mt-1">
              Connections, messages, matches, and project updates.
            </p>
          </div>
          <button
            type="button"
            onClick={markRead}
            disabled={marking || loading || items.length === 0}
            className="btn btn-secondary disabled:opacity-50"
          >
            <CheckCheck size={15} /> {marking ? "Updating..." : "Mark all read"}
          </button>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="animate-spin text-cyan-600" size={24} />
            <span className="text-xs font-mono">Loading inbox…</span>
          </div>
        ) : error ? (
          <div className="mt-8 p-6 bg-white border border-rose-200 rounded-2xl text-center">
            <p className="text-sm font-semibold text-rose-700">{error}</p>
            <button type="button" onClick={load} className="btn btn-secondary mt-4">
              Retry
            </button>
          </div>
        ) : items.length ? (
          <div className="mt-6 bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200 shadow-xs">
            {items.map((n) => (
              <Link
                href={n.link || "#"}
                key={n.id}
                className={`p-5 flex gap-4 hover:bg-slate-50 transition ${!n.is_read ? "bg-cyan-50/40" : ""}`}
              >
                <span className="h-10 w-10 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center flex-shrink-0">
                  <Sparkles size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <b className="text-sm text-slate-900 block">
                    {n.title || "Notification"}
                  </b>
                  <p className="text-xs text-slate-600 mt-1">
                    {n.body || n.message || ""}
                  </p>
                  {n.created_at && (
                    <span className="text-[11px] font-mono text-slate-400 mt-1.5 block">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  )}
                </div>
                {!n.is_read && (
                  <span className="w-2 h-2 rounded-full bg-cyan-600 self-center flex-shrink-0" />
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 py-20 bg-white border border-dashed border-slate-300 rounded-2xl text-center px-6">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 grid place-items-center mx-auto">
              <Bell size={24} />
            </div>
            <h2 className="font-bold text-slate-900 mt-4">You&apos;re all caught up</h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
              Real notifications appear here when teammates apply, message you, or update project milestones.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
