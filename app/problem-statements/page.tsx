"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Rocket,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AppShell from "@/components/AppShell";
import { useWorkspace } from "@/components/ibf/layout/workspace-context";
import {
  PROBLEM_DOMAINS,
  ProblemDifficulty,
  ProblemStatement,
  TOTAL_PROBLEMS,
  getProblemById,
  queryProblems,
} from "@/lib/problems/catalog";

const SELECTED_PROBLEM_KEY = "ibf_selected_problem_id";

function ProblemStatementsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userProfile } = useWorkspace();

  const isOnboarding = searchParams.get("onboarding") === "1";
  const nextParam = searchParams.get("next");
  const defaultWorkspaceHref = useMemo(() => {
    if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
      return nextParam;
    }
    const role = String(userProfile?.role || "").toUpperCase();
    return role === "FOUNDER" || role === "SUPER_ADMIN" ? "/founder" : "/dashboard";
  }, [nextParam, userProfile?.role]);

  const [domain, setDomain] = useState<string>("ALL");
  const [stage, setStage] = useState<ProblemDifficulty | "ALL">("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedQuery, setDebouncedQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [selectedProblem, setSelectedProblem] = useState<ProblemStatement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    try {
      const savedId = localStorage.getItem(SELECTED_PROBLEM_KEY);
      if (savedId) {
        const found = getProblemById(savedId);
        if (found) setSelectedProblem(found);
      }
    } catch {}
  }, []);

  const result = useMemo(
    () =>
      queryProblems({
        domain,
        stage,
        q: debouncedQuery,
        page,
        pageSize: 24,
      }),
    [domain, stage, debouncedQuery, page],
  );

  function handleSelect(problem: ProblemStatement) {
    setSelectedProblem(problem);
    try {
      localStorage.setItem(SELECTED_PROBLEM_KEY, problem.id);
    } catch {}
    toast.success(`Selected ${problem.id}`);
  }

  function handleClearSelection() {
    setSelectedProblem(null);
    try {
      localStorage.removeItem(SELECTED_PROBLEM_KEY);
    } catch {}
  }

  function handleSurpriseMe() {
    const randomNum = Math.floor(Math.random() * TOTAL_PROBLEMS) + 1;
    const picked = getProblemById(randomNum);
    if (picked) {
      handleSelect(picked);
      setDomain(picked.domain);
      setStage("ALL");
      setSearchInput(picked.id);
      setDebouncedQuery(picked.id);
      setPage(1);
    }
  }

  function launchProjectFromProblem(problem: ProblemStatement) {
    const params = new URLSearchParams({
      title: problem.title,
      domain: problem.domain,
      stage: problem.stage,
      description: `${problem.statement}\n\nProblem ID: ${problem.id}\nTarget Persona: ${problem.persona}\nCore Bottleneck: ${problem.bottleneck}`,
      skills: problem.skills.join(","),
    });
    router.push(`/projects/new?${params.toString()}`);
  }

  return (
    <div className="max-w-7xl mx-auto p-5 md:p-8 space-y-6">
      {/* Header / Onboarding Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 flex flex-col lg:flex-row lg:items-center gap-5">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[10px] font-mono font-bold uppercase tracking-wider">
            <Lightbulb size={12} />
            {TOTAL_PROBLEMS.toLocaleString()} STARTUP PROBLEM STATEMENTS
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-3">
            {isOnboarding
              ? "Onboarding complete — choose a problem to solve"
              : "Startup Problem Statement Bank"}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-3xl">
            Browse {TOTAL_PROBLEMS.toLocaleString()} (2.5 lakh) curated real-world industry bottlenecks across{" "}
            {PROBLEM_DOMAINS.length} startup sectors. Select any problem to anchor your venture or launch a project brief immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition"
          >
            <Shuffle size={14} />
            Random Problem
          </button>
          <Link
            href={defaultWorkspaceHref}
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-2 transition"
          >
            {isOnboarding ? "Skip to Workspace" : "Go to Workspace"}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Selected Problem Spotlight */}
      {selectedProblem && (
        <div className="bg-cyan-50/70 border border-cyan-200 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1 font-bold text-cyan-800">
                <CheckCircle2 size={14} /> SELECTED PROBLEM · {selectedProblem.id}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-cyan-200 text-cyan-800 font-semibold">
                {selectedProblem.domain}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold">
                {selectedProblem.stage}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-2">
              {selectedProblem.title}
            </h2>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {selectedProblem.statement}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => launchProjectFromProblem(selectedProblem)}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <Rocket size={14} />
              Launch Startup Brief
            </button>
            <button
              type="button"
              onClick={handleClearSelection}
              aria-label="Clear selected problem"
              className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 transition"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search 250,000 problems (e.g. cold-chain, invoice, HIPAA, or PROB-042187)…"
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setDebouncedQuery("");
                setPage(1);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          aria-label="Filter by domain"
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-cyan-500"
        >
          <option value="ALL">All {PROBLEM_DOMAINS.length} Domains ({TOTAL_PROBLEMS.toLocaleString()})</option>
          {PROBLEM_DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d} (10,000)
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by stage"
          value={stage}
          onChange={(e) => {
            setStage(e.target.value as ProblemDifficulty | "ALL");
            setPage(1);
          }}
          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-cyan-500"
        >
          <option value="ALL">All Stages</option>
          <option value="IDEA">IDEA</option>
          <option value="MVP">MVP</option>
          <option value="BETA">BETA</option>
        </select>
      </div>

      {/* Results Count + Top Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <p>
          Showing{" "}
          <span className="font-bold text-slate-900">
            {result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1}–
            {Math.min(result.total, result.page * result.pageSize)}
          </span>{" "}
          of{" "}
          <span className="font-bold text-slate-900">
            {result.total.toLocaleString()}
          </span>{" "}
          matching problem statements
        </p>

        {result.totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={result.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 inline-flex items-center gap-1 font-semibold"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span className="font-mono text-[11px] px-2">
              Page {result.page.toLocaleString()} / {result.totalPages.toLocaleString()}
            </span>
            <button
              type="button"
              disabled={result.page >= result.totalPages}
              onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 inline-flex items-center gap-1 font-semibold"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Problem Cards Grid */}
      {result.items.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <Sparkles size={28} className="mx-auto text-slate-400" />
          <h2 className="text-base font-bold text-slate-900 mt-3">
            No matching problem statements
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search filters or click Random Problem to discover a new venture angle.
          </p>
          <button
            type="button"
            onClick={() => {
              setDomain("ALL");
              setStage("ALL");
              setSearchInput("");
              setDebouncedQuery("");
              setPage(1);
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {result.items.map((item) => {
            const isSelected = selectedProblem?.id === item.id;
            return (
              <article
                key={item.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                  isSelected
                    ? "border-cyan-500 ring-1 ring-cyan-500 shadow-sm"
                    : "border-slate-200 hover:border-cyan-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-slate-500 font-semibold">{item.id}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 font-semibold">
                        {item.domain}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        {item.stage}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mt-3 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {item.statement}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-mono text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${
                      isSelected
                        ? "bg-cyan-50 text-cyan-800 border border-cyan-300"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-800"
                    }`}
                  >
                    {isSelected ? "Selected ✓" : "Select Problem"}
                  </button>
                  <button
                    type="button"
                    onClick={() => launchProjectFromProblem(item)}
                    className="py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-1 transition"
                  >
                    Build <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      {result.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={result.page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ChevronLeft size={14} /> Previous page
          </button>
          <span className="text-xs font-mono text-slate-500">
            Page {result.page.toLocaleString()} of {result.totalPages.toLocaleString()}
          </span>
          <button
            type="button"
            disabled={result.page >= result.totalPages}
            onClick={() => {
              setPage((p) => Math.min(result.totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1.5"
          >
            Next page <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProblemStatementsPage() {
  return (
    <AppShell showTabs={false} breadcrumbs={[{ label: "Problem Statements" }]}>
      <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading 250,000 problem statements…</div>}>
        <ProblemStatementsContent />
      </Suspense>
    </AppShell>
  );
}
