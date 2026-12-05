"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import AppShell from "@/components/AppShell";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import {
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Tag,
  Trash2,
  Users,
} from "lucide-react";

interface ReferralCodeRow {
  id: string;
  code: string;
  label: string;
  owner_name?: string | null;
  owner_email?: string | null;
  notes?: string | null;
  max_uses?: number | null;
  uses_count: number;
  is_active: boolean;
  expires_at?: string | null;
  created_at: string;
}

interface ReferralSignupRow {
  id: string;
  referral_code_id: string;
  code: string;
  user_id: string;
  signup_method: string;
  created_at: string;
  user?: {
    id: string;
    name?: string | null;
    full_name?: string | null;
    email?: string | null;
    username?: string | null;
    role?: string | null;
    onboarding_completed?: boolean | null;
    created_at?: string | null;
  } | null;
}

function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection in spreadsheet apps
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function ReferralsDashboard() {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [codes, setCodes] = useState<ReferralCodeRow[]>([]);
  const [signups, setSignups] = useState<ReferralSignupRow[]>([]);

  const [selectedCodeFilter, setSelectedCodeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Create form state
  const [newCode, setNewCode] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newOwnerName, setNewOwnerName] = useState("");
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newMaxUses, setNewMaxUses] = useState("");
  const [newExpiresAt, setNewExpiresAt] = useState("");
  const [newNotes, setNewNotes] = useState("");

  async function loadReferrals() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/referrals", { cache: "no-store" });
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(
          typeof data.error === "string" ? data.error : "Unable to load referrals",
        );
        return;
      }
      setCodes(Array.isArray(data.codes) ? data.codes : []);
      setSignups(Array.isArray(data.signups) ? data.signups : []);
    } catch {
      setErrorMsg("Network error loading referrals");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReferrals();
  }, []);

  function randomizeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "IBF-";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setNewCode(code);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newLabel.trim()) {
      toast.error("Enter a campaign or partner label");
      return;
    }
    setCreating(true);
    try {
      const maxUsesNum = newMaxUses.trim() ? Number(newMaxUses.trim()) : null;
      const res = await fetch("/api/admin/referrals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: newCode.trim() || undefined,
          label: newLabel.trim(),
          owner_name: newOwnerName.trim() || null,
          owner_email: newOwnerEmail.trim() || null,
          max_uses: maxUsesNum && Number.isFinite(maxUsesNum) ? maxUsesNum : null,
          expires_at: newExpiresAt.trim() || null,
          notes: newNotes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(
          typeof data.error === "string" ? data.error : "Could not create referral code",
        );
        return;
      }
      toast.success(`Created referral code ${data.code}`);
      setNewCode("");
      setNewLabel("");
      setNewOwnerName("");
      setNewOwnerEmail("");
      setNewMaxUses("");
      setNewExpiresAt("");
      setNewNotes("");
      await loadReferrals();
    } catch {
      toast.error("Network error creating referral code");
    } finally {
      setCreating(false);
    }
  }

  async function toggleCodeActive(row: ReferralCodeRow) {
    try {
      const res = await fetch(`/api/admin/referrals/${row.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ is_active: !row.is_active }),
      });
      if (!res.ok) {
        toast.error("Failed to update status");
        return;
      }
      setCodes((prev) =>
        prev.map((c) => (c.id === row.id ? { ...c, is_active: !row.is_active } : c)),
      );
      toast.success(row.is_active ? `Paused ${row.code}` : `Activated ${row.code}`);
    } catch {
      toast.error("Network error");
    }
  }

  async function deleteCode(row: ReferralCodeRow) {
    if (
      !window.confirm(
        `Delete referral code ${row.code}? Existing attribution records for this code will also be removed.`,
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/referrals/${row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Failed to delete referral code");
        return;
      }
      setCodes((prev) => prev.filter((c) => c.id !== row.id));
      setSignups((prev) => prev.filter((s) => s.referral_code_id !== row.id));
      if (selectedCodeFilter === row.code) setSelectedCodeFilter("ALL");
      toast.success(`Deleted ${row.code}`);
    } catch {
      toast.error("Network error");
    }
  }

  const filteredSignups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return signups.filter((s) => {
      if (selectedCodeFilter !== "ALL" && s.code !== selectedCodeFilter) return false;
      if (!q) return true;
      const name = (s.user?.full_name || s.user?.name || "").toLowerCase();
      const email = (s.user?.email || "").toLowerCase();
      const uname = (s.user?.username || "").toLowerCase();
      return (
        s.code.toLowerCase().includes(q) ||
        name.includes(q) ||
        email.includes(q) ||
        uname.includes(q)
      );
    });
  }, [signups, selectedCodeFilter, searchQuery]);

  const topCode = useMemo(() => {
    if (codes.length === 0) return null;
    return [...codes].sort((a, b) => b.uses_count - a.uses_count)[0];
  }, [codes]);

  const onboardedByCode = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of signups) {
      if (s.user?.onboarding_completed) {
        map[s.code] = (map[s.code] || 0) + 1;
      }
    }
    return map;
  }, [signups]);

  function exportCsv() {
    const headers = [
      "Referral Code",
      "User Name",
      "Email",
      "Username",
      "Role",
      "Method",
      "Onboarding Completed",
      "Signed Up At",
    ];
    const rows = filteredSignups.map((s) => [
      s.code,
      s.user?.full_name || s.user?.name || "",
      s.user?.email || "",
      s.user?.username || "",
      s.user?.role || "",
      s.signup_method,
      s.user?.onboarding_completed ? "Yes" : "Pending",
      s.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => sanitizeCsvCell(cell)).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ibf-referral-signups-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell breadcrumbs={[{ label: "Admin" }, { label: "Referral Tracker" }]}>
      <div className="max-w-6xl mx-auto p-5 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-700 font-semibold">
              Admin Growth Attribution
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
              Referral Codes & Sign-Up Tracker
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Create private invite/campaign codes and track which referral brought each user sign-up.
            </p>
          </div>
          {!forbidden && (
            <button
              type="button"
              onClick={() => void loadReferrals()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-24 grid place-items-center">
            <Loader2 className="animate-spin text-cyan-600" size={28} />
          </div>
        ) : forbidden ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 grid place-items-center mx-auto mb-4">
              <ShieldAlert size={22} />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Admin Access Required</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Referral code generation and sign-up attribution tracking are restricted to authorized platform administrators.
            </p>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
                {errorMsg}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <Tag size={14} className="text-cyan-600" />
                  Total Codes
                </p>
                <p className="text-2xl font-black text-slate-900 mt-2">{codes.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  Active Codes
                </p>
                <p className="text-2xl font-black text-slate-900 mt-2">
                  {codes.filter((c) => c.is_active).length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <Users size={14} className="text-cyan-600" />
                  Attributed Sign-Ups
                </p>
                <p className="text-2xl font-black text-slate-900 mt-2">
                  {codes.reduce((sum, c) => sum + (c.uses_count || 0), 0)}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-600" />
                  Top Referral Code
                </p>
                <p className="text-lg font-mono font-bold text-slate-900 mt-2 truncate">
                  {topCode ? `${topCode.code} (${topCode.uses_count})` : "—"}
                </p>
              </div>
            </div>

            {/* Create New Referral Code */}
            <form
              onSubmit={handleCreate}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Create Referral Code</h2>
                  <p className="text-xs text-slate-500">
                    Share the generated <code className="font-mono">/auth/signup?ref=CODE</code> link with partners or campaigns.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Code (leave blank to auto-generate)
                  </span>
                  <div className="flex gap-1.5 mt-1">
                    <input
                      value={newCode}
                      onChange={(e) =>
                        setNewCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))
                      }
                      maxLength={32}
                      placeholder="SPRING26"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono uppercase text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={randomizeCode}
                      className="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                    >
                      Random
                    </button>
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Campaign / Partner Label *
                  </span>
                  <input
                    required
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="IIT Delhi Campus Ambassador"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Partner / Source Name
                  </span>
                  <input
                    value={newOwnerName}
                    onChange={(e) => setNewOwnerName(e.target.value)}
                    placeholder="Rohan Verma / LinkedIn Ad"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Partner Email (optional)
                  </span>
                  <input
                    type="email"
                    value={newOwnerEmail}
                    onChange={(e) => setNewOwnerEmail(e.target.value)}
                    placeholder="partner@example.com"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Max Sign-Ups Cap (optional)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={newMaxUses}
                    onChange={(e) => setNewMaxUses(e.target.value)}
                    placeholder="Unlimited"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">
                    Expiration Date (optional)
                  </span>
                  <input
                    type="datetime-local"
                    value={newExpiresAt}
                    onChange={(e) => setNewExpiresAt(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <input
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Internal notes (optional)"
                  className="flex-1 min-w-[220px] rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Create Referral Code
                </button>
              </div>
            </form>

            {/* Codes List */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Your Referral Codes</h2>
                <span className="text-xs font-mono text-slate-500">{codes.length} total</span>
              </div>

              {codes.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No referral codes created yet. Create one above to start tracking sign-ups.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Code</th>
                        <th className="px-4 py-3">Campaign / Partner</th>
                        <th className="px-4 py-3">Sign-Ups</th>
                        <th className="px-4 py-3">Onboarded</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {codes.map((row) => {
                        const signupUrl = `${MARKETING_ORIGIN}/auth/signup?ref=${encodeURIComponent(row.code)}`;
                        return (
                          <tr key={row.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono font-bold text-cyan-800">
                              <button
                                type="button"
                                onClick={() => setSelectedCodeFilter(row.code)}
                                className="hover:underline"
                                title="Filter sign-ups by this code"
                              >
                                {row.code}
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-900">{row.label}</p>
                              {(row.owner_name || row.owner_email) && (
                                <p className="text-[11px] text-slate-500">
                                  {[row.owner_name, row.owner_email].filter(Boolean).join(" · ")}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                              {row.uses_count}
                              {row.max_uses ? ` / ${row.max_uses}` : ""}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-700">
                              {onboardedByCode[row.code] || 0}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                                  row.is_active
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                    : "bg-slate-100 border-slate-200 text-slate-600"
                                }`}
                              >
                                {row.is_active ? "Active" : "Paused"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void navigator.clipboard.writeText(signupUrl);
                                    toast.success(`Copied ${row.code} invite link`);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                                >
                                  <Copy size={11} />
                                  Copy Link
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void toggleCodeActive(row)}
                                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                                  title={row.is_active ? "Pause code" : "Activate code"}
                                >
                                  {row.is_active ? (
                                    <PauseCircle size={14} />
                                  ) : (
                                    <PlayCircle size={14} />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteCode(row)}
                                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 text-rose-600"
                                  title="Delete code"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Attributed Sign-Ups Log */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Attributed Sign-Ups</h2>
                  <p className="text-xs text-slate-500">
                    Showing {filteredSignups.length} of {signups.length} tracked sign-ups
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedCodeFilter}
                    onChange={(e) => setSelectedCodeFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-800"
                  >
                    <option value="ALL">All Codes</option>
                    {codes.map((c) => (
                      <option key={c.id} value={c.code}>
                        {c.code} ({c.uses_count})
                      </option>
                    ))}
                  </select>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search user or email..."
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={exportCsv}
                    disabled={filteredSignups.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
                  >
                    <Download size={13} />
                    Export CSV
                  </button>
                </div>
              </div>

              {filteredSignups.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No sign-ups recorded for this filter yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Referral Code</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Role / Onboarding</th>
                        <th className="px-4 py-3">Signed Up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredSignups.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {s.user?.full_name || s.user?.name || "New User"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {s.user?.email || s.user_id}
                              {s.user?.username ? ` · @${s.user.username}` : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-md bg-cyan-50 border border-cyan-200 font-mono text-[11px] font-bold text-cyan-800">
                              {s.code}
                            </span>
                          </td>
                          <td className="px-4 py-3 capitalize font-medium text-slate-700">
                            {s.signup_method.replace("_oidc", "")}
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-mono text-[11px] text-slate-700">
                              {s.user?.role || "STUDENT"}
                            </span>{" "}
                            <span className="text-[11px] text-slate-500">
                              · {s.user?.onboarding_completed ? "Onboarded" : "Pending"}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                            {new Date(s.created_at).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
