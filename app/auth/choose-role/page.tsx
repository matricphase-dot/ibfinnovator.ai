"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Rocket, GraduationCap, Loader2, Tag } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChooseRolePage() {
  const [role, setRole] = useState<"FOUNDER" | "STUDENT" | "EMPLOYEE" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [claimedCode, setClaimedCode] = useState<string | null>(null);
  const [referralStatus, setReferralStatus] = useState<{
    busy?: boolean;
    message?: string;
    ok?: boolean;
  }>({});
  const router = useRouter();

  useEffect(() => {
    fetch("/api/referrals/claim", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.claimed && d?.code) {
          setClaimedCode(d.code);
        }
      })
      .catch(() => {});
  }, []);

  async function applyReferralCode(raw: string): Promise<boolean> {
    const clean = raw.trim().toUpperCase();
    if (!clean) return true;
    setReferralStatus({ busy: true });
    try {
      const res = await fetch("/api/referrals/claim", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: clean, method: "onboarding" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setReferralStatus({
          busy: false,
          ok: false,
          message: data.error || "Invalid referral code",
        });
        return false;
      }
      if (data.claimed && data.code) {
        setClaimedCode(data.code);
        setReferralStatus({
          busy: false,
          ok: true,
          message: `Referral code ${data.code} applied`,
        });
        return true;
      }
      setReferralStatus({
        busy: false,
        ok: false,
        message: data.reason || "Referral code is invalid or unavailable",
      });
      return false;
    } catch {
      setReferralStatus({
        busy: false,
        ok: false,
        message: "Could not verify referral code",
      });
      return false;
    }
  }

  async function save() {
    if (!role) return;
    setLoading(true);
    setError("");
    if (!claimedCode && referralCode.trim()) {
      const ok = await applyReferralCode(referralCode);
      if (!ok) {
        setLoading(false);
        return;
      }
    }
    const r = await fetch("/api/auth/set-role", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const d = await r.json().catch(() => ({}));
    setLoading(false);
    if (r.status === 401) return router.replace("/auth/signin");
    if (!r.ok) return setError(d.error || "Unable to save role");
    router.replace("/auth/complete-onboarding");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[var(--base)] text-[var(--ink)] flex flex-col justify-between p-6 sm:p-8">
      {/* Top masthead */}
      <header className="w-full max-w-3xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="font-display text-2xl font-medium tracking-tight hover:opacity-85 transition"
        >
          IBF
        </Link>
        <span className="font-mono-eyebrow text-[10px]">INNOVATOR BRIDGE FOUNDRY</span>
      </header>

      {/* Main selection area */}
      <div className="w-full max-w-3xl mx-auto my-8">
        <div className="text-center sm:text-left mb-8">
          <p className="font-mono-eyebrow text-[10px] text-[var(--muted)]">STEP 2 OF 5 · WORKSPACE INTENT</p>
          <h1 className="editorial-title text-3xl sm:text-4xl mt-2 text-[var(--ink)]">
            How will you use Innovators?
          </h1>
          <p className="text-sm text-[var(--muted)] mt-2 max-w-xl">
            Choose your primary role to configure your workspace, matching preferences, and portfolio type.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setRole("FOUNDER")}
            className={`p-6 border text-left rounded-[2px] transition ${
              role === "FOUNDER"
                ? "border-[var(--accent)] bg-[var(--surface)] ring-1 ring-[var(--accent)] shadow-xs"
                : "border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--muted)]"
            }`}
          >
            <div className="w-10 h-10 rounded-[2px] bg-[var(--base)] border border-[var(--hairline)] flex items-center justify-center text-[var(--accent)]">
              <Rocket size={20} />
            </div>
            <h2 className="font-display text-xl font-medium text-[var(--ink)] mt-5">Founder</h2>
            <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
              Create startup workspaces, manage sprint issues with Plane, and host public company portfolios.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole("STUDENT")}
            className={`p-6 border text-left rounded-[2px] transition ${
              role === "STUDENT"
                ? "border-[var(--accent)] bg-[var(--surface)] ring-1 ring-[var(--accent)] shadow-xs"
                : "border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--muted)]"
            }`}
          >
            <div className="w-10 h-10 rounded-[2px] bg-[var(--base)] border border-[var(--hairline)] flex items-center justify-center text-[var(--deep)]">
              <GraduationCap size={20} />
            </div>
            <h2 className="font-display text-xl font-medium text-[var(--ink)] mt-5">Student / Builder</h2>
            <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
              Join venture projects, build verified proof of work, and showcase your developer bio link.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setRole("EMPLOYEE")}
            className={`p-6 border text-left rounded-[2px] transition ${
              role === "EMPLOYEE"
                ? "border-[var(--accent)] bg-[var(--surface)] ring-1 ring-[var(--accent)] shadow-xs"
                : "border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--muted)]"
            }`}
          >
            <div className="w-10 h-10 rounded-[2px] bg-[var(--base)] border border-[var(--hairline)] flex items-center justify-center text-cyan-400">
              <Rocket size={20} />
            </div>
            <h2 className="font-display text-xl font-medium text-[var(--ink)] mt-5">Startup Team</h2>
            <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
              Collaborate in real-time Mattermost channels, execute sprint cycles, and resolve project tasks.
            </p>
          </button>
        </div>

        <div className="mt-6 p-4 border border-[var(--hairline)] bg-[var(--surface)] rounded-[2px]">
          {claimedCode ? (
            <p className="text-xs text-[#2F5D46] font-medium flex items-center gap-1.5">
              <CheckCircle2 size={14} />
              Referral code <span className="font-mono font-bold">{claimedCode}</span> applied to your sign-up.
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <label
                htmlFor="choose-role-referral"
                className="text-xs font-mono uppercase tracking-wide text-[var(--ink)] flex items-center gap-1.5 shrink-0"
              >
                <Tag size={13} className="text-[var(--muted)]" />
                Referral code <span className="text-[var(--muted)] lowercase font-normal">(optional)</span>
              </label>
              <div className="flex flex-1 gap-2">
                <input
                  id="choose-role-referral"
                  value={referralCode}
                  onChange={(e) => {
                    setReferralCode(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                    );
                    if (referralStatus.message) setReferralStatus({});
                  }}
                  maxLength={32}
                  placeholder="e.g. IITBOMBAY"
                  className="field font-mono uppercase tracking-wider text-xs py-1.5"
                />
                <button
                  type="button"
                  disabled={!referralCode.trim() || referralStatus.busy}
                  onClick={() => void applyReferralCode(referralCode)}
                  className="btn bg-[var(--base)] border-[var(--hairline)] hover:border-[var(--ink)] text-xs font-medium px-4 shrink-0 disabled:opacity-50"
                >
                  {referralStatus.busy ? "Checking…" : "Apply"}
                </button>
              </div>
            </div>
          )}
          {referralStatus.message && !claimedCode && (
            <p
              className={`text-[11px] mt-1.5 ${
                referralStatus.ok ? "text-[#2F5D46]" : "text-[#9C3826]"
              }`}
            >
              {referralStatus.message}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 bg-[#FDF1EE] border border-[#F2C5BC] rounded-[2px] text-xs text-[#9C3826] leading-relaxed"
          >
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={!role || loading}
          onClick={save}
          className="btn-editorial w-full mt-6 text-sm font-medium disabled:opacity-50"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Saving role…
            </span>
          ) : (
            "Continue to onboarding"
          )}
        </button>
      </div>

      {/* Footer colophon */}
      <footer className="w-full max-w-2xl mx-auto text-center text-xs text-[var(--muted)] pt-4">
        © 2026 Innovator Bridge Foundry · Step 2 of 5
      </footer>
    </main>
  );
}
