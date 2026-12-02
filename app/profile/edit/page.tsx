"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  ExternalLink,
  Eye,
  Globe,
  GraduationCap,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Copy,
} from "lucide-react";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import { isSafeHttpsUrl } from "@/lib/security/url";

interface BioLink {
  title: string;
  url: string;
  icon?: string;
}

export default function EditPortfolioPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [role, setRole] = useState("STUDENT");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [startupName, setStartupName] = useState("");
  const [startupStage, setStartupStage] = useState("");
  const [education, setEducation] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [links, setLinks] = useState<BioLink[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load profile");
        return res.json();
      })
      .then((data) => {
        setRole(String(data.role || "STUDENT").toUpperCase());
        setFullName(data.full_name || data.name || "");
        setUsername(data.username || "");
        setHeadline(data.headline || "");
        setBio(data.bio || "");
        setStartupName(data.startup_name || data.company || "");
        setStartupStage(data.startup_stage || "");
        setEducation(data.education || data.college || "");
        setSkillsText(Array.isArray(data.skills) ? data.skills.join(", ") : "");
        setIsPublished(data.is_published !== false);
        setLinks(Array.isArray(data.links) ? data.links : []);
      })
      .catch(() => toast.error("Could not load portfolio settings"))
      .finally(() => setLoading(false));
  }, []);

  function addLink() {
    const title = newTitle.trim();
    const url = newUrl.trim();
    if (!title) {
      toast.error("Enter a link title");
      return;
    }
    if (!isSafeHttpsUrl(url)) {
      toast.error("Link URL must start with https://");
      return;
    }
    setLinks((prev) => [...prev, { title, url }]);
    setNewTitle("");
    setNewUrl("");
  }

  function moveLink(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= links.length) return;
    setLinks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function removeLink(index: number) {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const invalidLink = links.find((l) => !l.title.trim() || !isSafeHttpsUrl(l.url));
    if (invalidLink) {
      toast.error(`Invalid link "${invalidLink.title || invalidLink.url}": use https:// URLs`);
      return;
    }

    setSaving(true);
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim() || undefined,
          full_name: fullName.trim() || null,
          username: username.trim().toLowerCase() || undefined,
          headline: headline.trim() || null,
          bio: bio.trim() || null,
          startup_name: startupName.trim() || null,
          startup_stage: startupStage.trim() || null,
          education: education.trim() || null,
          skills,
          links: links.map((l) => ({ title: l.title.trim(), url: l.url.trim() })),
          is_published: isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Failed to save portfolio");
        return;
      }
      if (data.username) setUsername(data.username);
      toast.success("Public portfolio updated");
    } catch {
      toast.error("Network error saving portfolio");
    } finally {
      setSaving(false);
    }
  }

  const publicUrl = username ? `${MARKETING_ORIGIN}/@${username}` : "";
  const isFounder = role === "FOUNDER";
  const skillsList = skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-[60vh] grid place-items-center">
          <Loader2 className="animate-spin text-cyan-600" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto p-5 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-700 font-semibold">
              Public Portfolio Builder
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
              Customize your /@username page
            </h1>
          </div>
          {username && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(publicUrl);
                  toast.success("Portfolio URL copied");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy size={14} />
                Copy Link
              </button>
              <Link
                href={`/@${username}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700"
              >
                <Eye size={14} />
                View Live Page
              </Link>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
          {/* Form Editor */}
          <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2.5">
                <Globe size={18} className="text-cyan-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Publish public portfolio</p>
                  <p className="text-xs text-slate-500">
                    {publicUrl ? `Live at ${publicUrl}` : "Set a username to enable /@username"}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                aria-label="Publish public portfolio"
                className="h-4 w-4 accent-cyan-600"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Display Name</span>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Your full name"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Handle (/@username)</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="jatin_patel"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Headline</span>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Building autonomous workflows for early-stage teams"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Bio</span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Short narrative about what you build or study..."
              />
            </label>

            {isFounder ? (
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">Startup Name</span>
                  <input
                    value={startupName}
                    onChange={(e) => setStartupName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="Acme AI"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">Startup Stage</span>
                  <input
                    value={startupStage}
                    onChange={(e) => setStartupStage(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="Pre-Seed · Prototype"
                  />
                </label>
              </div>
            ) : (
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Education / University</span>
                <input
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="B.Tech Computer Science"
                />
              </label>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Skills (comma-separated)</span>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="TypeScript, Next.js, PostgreSQL, PyTorch"
              />
            </label>

            {/* Reorderable Bio Links */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Link-in-Bio Stack</span>
                <span className="text-[11px] text-slate-400">{links.length}/20 links</span>
              </div>

              <div className="space-y-2">
                {links.map((link, idx) => (
                  <div
                    key={`${link.url}-${idx}`}
                    className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{link.title}</p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">{link.url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => moveLink(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                      aria-label="Move link up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(idx, 1)}
                      disabled={idx === links.length - 1}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                      aria-label="Move link down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(idx)}
                      className="p-1.5 rounded hover:bg-rose-50 text-rose-600"
                      aria-label="Remove link"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-[1fr_1.4fr_auto] gap-2">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Title (e.g. GitHub)"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <input
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                />
                <button
                  type="button"
                  onClick={addLink}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-700 disabled:opacity-50"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Portfolio
              </button>
            </div>
          </form>

          {/* Live Preview */}
          <div className="rounded-2xl bg-[#070b14] text-slate-100 p-6 border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-4 border-b border-white/10">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Sparkles size={13} className="text-cyan-300" />
                Live Preview
              </span>
              <span className="font-mono text-[11px]">{isPublished ? "Published" : "Hidden"}</span>
            </div>

            <div className="py-8 flex flex-col items-center text-center">
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-full bg-[#101b2c] border border-cyan-300/40 grid place-items-center text-cyan-300 font-black text-lg">
                  {(fullName || username || "IB").slice(0, 2).toUpperCase()}
                </div>
                <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[#070b14] border border-cyan-300/40 text-cyan-300">
                  {isFounder ? <Building2 size={12} /> : <GraduationCap size={12} />}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white">{fullName || "Your Name"}</h2>
              <p className="text-xs text-cyan-300 mt-1">@{username || "username"}</p>
              <div className="mt-2 px-3 py-1 rounded-full text-[11px] bg-white/5 border border-white/10 text-slate-300">
                {isFounder ? "Founder & Operator" : "Student & Builder"}
                {isFounder && startupName ? ` · ${startupName}` : ""}
              </div>

              {(headline || bio) && (
                <p className="text-xs text-slate-400 mt-4 max-w-sm leading-relaxed">
                  {headline || bio}
                </p>
              )}

              {skillsList.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 mt-5">
                  {skillsList.slice(0, 8).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded text-[10px] bg-cyan-300/10 border border-cyan-300/20 text-cyan-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="w-full space-y-2.5 mt-6">
                {links.length > 0 ? (
                  links.map((l, idx) => (
                    <div
                      key={`${l.url}-${idx}`}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between text-xs font-semibold text-white"
                    >
                      <span className="truncate">{l.title}</span>
                      <ExternalLink size={13} className="text-slate-400 shrink-0" />
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 border border-dashed border-white/10 rounded-xl p-4">
                    Add links on the left to preview your bio stack.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
