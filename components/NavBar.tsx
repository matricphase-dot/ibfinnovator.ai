"use client";
import Link from "next/link";
import { Bell, ChevronDown, Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function NavBar({ dashboard = false }: { dashboard?: boolean }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then(setProfile)
      .catch(() => null);
  }, []);

  const name = profile?.name || "IBF Member";
  const role = profile?.role ? String(profile.role).replace("_", " ") : "Member";
  const initials = name
    .split(" ")
    .map((x: string) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="h-16 flex items-center px-5 lg:px-8 border-b border-slate-200 bg-white/95 backdrop-blur-md text-slate-900 sticky top-0 z-50 shadow-2xs">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-lg bg-cyan-600 grid place-items-center text-white shadow-xs transition group-hover:bg-cyan-700">
            <Sparkles size={18} />
          </span>
          <span className="font-bold text-xl tracking-tight text-slate-900">
            IBF
          </span>
          {!dashboard && (
            <span className="hidden sm:inline-flex ml-1 px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-[10px] font-mono font-semibold tracking-wider text-cyan-700">
              BETA
            </span>
          )}
        </Link>

        {!dashboard && (
          <nav className="hidden md:flex gap-7 ml-10 text-xs font-semibold text-slate-600">
            <Link className="hover:text-slate-900 transition" href="/projects">
              Explore Projects
            </Link>
            <a className="hover:text-slate-900 transition" href="/dashboard">
              Workspace
            </a>
            <a className="hover:text-slate-900 transition" href="/problem-statements">
              Problem Bank
            </a>
            <Link className="hover:text-slate-900 transition" href="/#how-it-works">
              How It Works
            </Link>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-3">
          {dashboard ? (
            <>
              <a
                href="/notifications"
                aria-label="Notifications"
                className="relative p-2 text-slate-500 hover:text-cyan-700"
              >
                <Bell size={20} />
                <span className="sr-only" aria-live="polite">
                  Unread notifications available
                </span>
                <i className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-600 border-2 border-white" />
              </a>
              <div className="h-7 w-px bg-slate-200" />
              <a href="/settings" className="flex items-center gap-3 group">
                <div className="w-9 h-9 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center font-bold text-sm">
                  {initials}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-bold leading-none text-slate-900 group-hover:text-cyan-700">
                    {name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 capitalize">
                    {role.toLowerCase()}
                  </p>
                </div>
                <ChevronDown size={15} className="text-slate-400" />
              </a>
            </>
          ) : (
            <>
              {profile ? (
                <>
                  <a
                    href="/settings"
                    className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
                  >
                    <span className="w-7 h-7 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center font-bold">
                      {initials}
                    </span>
                    {name}
                  </a>
                  <a
                    href="/dashboard"
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition shadow-xs"
                  >
                    Dashboard
                  </a>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/signin"
                    className="hidden sm:block text-xs font-semibold px-3 py-2 text-slate-700 hover:text-slate-900"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition shadow-xs"
                  >
                    Join IBF <span className="hidden sm:inline">Free</span>
                  </Link>
                </>
              )}
              <button
                type="button"
                aria-label="Toggle menu"
                className="md:hidden p-1.5 text-slate-600 hover:text-slate-900"
                onClick={() => setOpen(!open)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </>
          )}
        </div>
      </header>
      {open && !dashboard && (
        <div className="fixed inset-x-0 top-16 z-40 md:hidden border-b border-slate-200 bg-white/95 backdrop-blur-xl p-4 grid gap-1.5 shadow-lg text-sm font-semibold text-slate-700">
          <Link
            onClick={() => setOpen(false)}
            className="p-3 rounded-lg hover:bg-slate-100"
            href="/projects"
          >
            Explore Projects
          </Link>
          <a
            onClick={() => setOpen(false)}
            className="p-3 rounded-lg hover:bg-slate-100"
            href="/dashboard"
          >
            Workspace
          </a>
          <a
            onClick={() => setOpen(false)}
            className="p-3 rounded-lg hover:bg-slate-100"
            href="/problem-statements"
          >
            Problem Bank
          </a>
          <Link
            onClick={() => setOpen(false)}
            className="p-3 rounded-lg hover:bg-slate-100"
            href="/#how-it-works"
          >
            How It Works
          </Link>
        </div>
      )}
    </>
  );
}
