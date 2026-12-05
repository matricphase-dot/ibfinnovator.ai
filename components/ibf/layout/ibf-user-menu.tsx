"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Settings,
  UserPlus,
  Moon,
  Sun,
  LogOut,
  ChevronsUpDown,
  Check,
  Copy,
  ExternalLink,
  X,
  Loader2,
  Send,
  Presentation,
  Ticket,
} from "lucide-react";
import toast from "react-hot-toast";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import {
  DEFAULT_SIGNIN_URL,
  isReferralAdminEmail,
  MARKETING_ORIGIN,
} from "@/lib/auth/domain";

export interface IbfUserMenuProps {
  userProfile?: {
    id?: string;
    name?: string;
    email?: string;
    username?: string | null;
    avatar_url?: string;
    role?: string;
  } | null;
  currentWorkspaceId?: string;
  isCollapsed?: boolean;
}

type ThemeMode = "light" | "warm" | "dark";

export function IbfUserMenu({
  userProfile,
  currentWorkspaceId,
  isCollapsed = false,
}: IbfUserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "admin">("member");
  const [inviting, setInviting] = useState(false);
  const [inviteResult, setInviteResult] = useState<{
    status: "added" | "invite_link";
    message: string;
    inviteUrl?: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ibf_theme");
      if (saved === "warm" || saved === "light" || saved === "dark") {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const name = userProfile?.name || "IBF Member";
  const email = userProfile?.email || "";
  const username = userProfile?.username || null;
  const role = userProfile?.role ? String(userProfile.role).replace("_", " ") : "Member";
  const initials = name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    try {
      const supabase = getSupabaseBrowser();
      await supabase.auth.signOut();
      await fetch("/api/auth/signout", { method: "POST" }).catch(() => {});
      toast.success("Logged out successfully");
      window.location.assign(DEFAULT_SIGNIN_URL);
    } catch {
      window.location.assign(DEFAULT_SIGNIN_URL);
    }
  }

  function handleSelectTheme(next: ThemeMode) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("ibf_theme", next);
    } catch {
      // Ignore storage errors
    }
    const label =
      next === "dark" ? "Dark Mode" : next === "warm" ? "Warm Paper" : "Light Crisp";
    toast.success(`Switched to ${label}`);
  }

  async function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim() || inviting) return;
    setInviting(true);
    setInviteResult(null);
    try {
      const res = await fetch("/api/workspace/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId:
            currentWorkspaceId && currentWorkspaceId !== "default"
              ? currentWorkspaceId
              : undefined,
          email: inviteEmail.trim(),
          role: inviteRole,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Failed to invite member");
        return;
      }
      setInviteResult({
        status: data.status,
        message: data.message,
        inviteUrl: data.inviteUrl,
      });
      if (data.status === "added") {
        toast.success(data.message);
        setInviteEmail("");
      }
    } catch {
      toast.error("Network error sending invite");
    } finally {
      setInviting(false);
    }
  }

  const signupLink =
    currentWorkspaceId && currentWorkspaceId !== "default"
      ? `${MARKETING_ORIGIN}/auth/signup?workspace=${currentWorkspaceId}`
      : `${MARKETING_ORIGIN}/auth/signup`;

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Footer Profile Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition hover:bg-slate-100 border border-transparent hover:border-slate-200 group ${
          isOpen ? "bg-slate-100 border-slate-200" : ""
        } ${isCollapsed ? "justify-center px-1" : ""}`}
        title={`${name} (${role})`}
      >
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center font-bold text-xs shadow-inner overflow-hidden">
            {userProfile?.avatar_url ? (
              <img
                src={userProfile.avatar_url}
                alt={name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-white" />
          </span>
        </div>

        {!isCollapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900 tracking-tight truncate group-hover:text-cyan-700 transition">
              {name}
            </p>
            <p className="text-[10px] text-slate-500 capitalize truncate font-mono">
              {role.toLowerCase()}
            </p>
          </div>
        )}

        {!isCollapsed && (
          <ChevronsUpDown
            size={14}
            className="text-slate-400 group-hover:text-slate-600 flex-shrink-0 transition"
          />
        )}
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <p className="text-xs font-bold text-slate-900 truncate">{name}</p>
            {email && (
              <p className="text-[10px] text-slate-500 font-mono truncate">{email}</p>
            )}
          </div>

          <div className="space-y-0.5">
            <Link
              href="/profile/edit"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <User size={14} className="text-slate-500" />
              Customize Portfolio
            </Link>

            <Link
              href="/pitch-deck"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <Presentation size={14} className="text-slate-500" />
              Pitch Deck Builder
            </Link>

            {isReferralAdminEmail(userProfile?.email) && (
              <Link
                href="/admin/referrals"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-cyan-800 bg-cyan-50/70 hover:bg-cyan-100/70 transition"
              >
                <span className="flex items-center gap-2.5">
                  <Ticket size={14} className="text-cyan-700" />
                  Referral Tracker
                </span>
                <span className="text-[10px] font-mono text-cyan-700">Admin</span>
              </Link>
            )}

            {username && (
              <>
                <a
                  href={`/@${username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <ExternalLink size={14} className="text-slate-500" />
                    View Portfolio
                  </span>
                  <span className="text-[10px] font-mono text-cyan-700">/@{username}</span>
                </a>
                <a
                  href={`/@${username}/deck`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Presentation size={14} className="text-slate-500" />
                    View Pitch Deck
                  </span>
                  <span className="text-[10px] font-mono text-cyan-700">/deck</span>
                </a>
              </>
            )}

            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <Settings size={14} className="text-slate-500" />
              Account Settings
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setInviteResult(null);
                setInviteOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition text-left"
            >
              <UserPlus size={14} className="text-slate-500" />
              Invite Team Members
            </button>

            <div className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-700">
              <div className="flex items-center justify-between mb-1.5">
                <span className="flex items-center gap-2">
                  {theme === "dark" ? (
                    <Moon size={14} className="text-cyan-600" />
                  ) : (
                    <Sun size={14} className={theme === "warm" ? "text-amber-600" : "text-slate-500"} />
                  )}
                  Theme
                </span>
                <span className="text-[10px] font-mono text-cyan-800 bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200">
                  {theme === "dark" ? "Dark" : theme === "warm" ? "Warm" : "Light"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 border border-slate-200 rounded-lg">
                {(
                  [
                    { id: "light", label: "Light" },
                    { id: "warm", label: "Warm" },
                    { id: "dark", label: "Dark" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectTheme(opt.id)}
                    className={`py-1 rounded-md text-[11px] font-semibold transition ${
                      theme === opt.id
                        ? "bg-white text-cyan-700 border border-cyan-200 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition text-left"
            >
              <LogOut size={14} />
              Log Out
            </button>
          </div>
        </div>
      )}

      {/* Invite Team Member Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl relative text-slate-900">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              aria-label="Close invite modal"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center">
                <UserPlus size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Invite Team Members</h3>
                <p className="text-xs text-slate-500">
                  Add an existing teammate by email or share an invite link.
                </p>
              </div>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teammate Email
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-cyan-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Workspace Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as "member" | "admin")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-cyan-600"
                >
                  <option value="member">Member (Projects & Issues)</option>
                  <option value="admin">Admin (Manage Workspace)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={inviting || !inviteEmail.trim()}
                className="btn btn-primary w-full text-xs py-2 disabled:opacity-50"
              >
                {inviting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Add to Workspace
              </button>
            </form>

            {inviteResult && (
              <div
                className={`mt-4 p-3 rounded-xl border text-xs ${
                  inviteResult.status === "added"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <p className="font-medium flex items-center gap-1.5">
                  {inviteResult.status === "added" && <Check size={14} />}
                  {inviteResult.message}
                </p>
                {inviteResult.inviteUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(inviteResult.inviteUrl!);
                      toast.success("Signup invite link copied!");
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <Copy size={12} /> Copy Signup Invite Link
                  </button>
                )}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">Or copy direct signup URL</span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(signupLink);
                  toast.success("Invite link copied!");
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
              >
                <Copy size={12} /> Copy Invite Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
