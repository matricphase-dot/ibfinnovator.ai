"use client";

import React, { useState } from "react";
import { Sparkles, X, Send, Loader2, CheckCircle2 } from "lucide-react";

interface AssistantMessage {
  role: "user" | "assistant";
  text: string;
  mode?: "mercury" | "local";
}

interface MercuryAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  projectName: string;
  activeCycleId?: string | null;
  onIssuesMutated: () => void;
}

const QUICK_PROMPTS = [
  "Summarize the active sprint",
  "Suggest next sprint tasks",
  "Create high priority issue: Verify production auth cookies",
];

export function MercuryAssistantDrawer({
  isOpen,
  onClose,
  projectId,
  projectName,
  activeCycleId,
  onIssuesMutated,
}: MercuryAssistantDrawerProps) {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: "assistant",
      text: `Ready to assist on ${projectName}. Ask me to summarize sprints, suggest backlog tasks, create issues, or move issue states.`,
    },
  ]);

  if (!isOpen) return null;

  async function submitPrompt(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;

    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setPrompt("");
    setBusy(true);

    try {
      const res = await fetch("/api/ai/pm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projectId,
          prompt: clean,
          cycle_id: activeCycleId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: data.error || "Unable to execute PM command." },
        ]);
        return;
      }

      if ((data.createdIssues?.length || 0) > 0 || (data.updatedIssues?.length || 0) > 0) {
        onIssuesMutated();
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "Done.",
          mode: data.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Network error reaching AI PM assistant." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/30 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mercury AI PM Assistant"
        className="relative z-10 w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl"
      >
        <header className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-600 grid place-items-center">
              <Sparkles size={16} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Mercury AI PM</h2>
              <p className="text-[11px] text-slate-500 font-mono">Natural-language project ops</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Assistant"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </header>

        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => void submitPrompt(qp)}
              disabled={busy}
              className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-cyan-400 text-[11px] font-medium text-slate-700 transition"
            >
              {qp}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3 text-xs leading-relaxed whitespace-pre-line ${
                m.role === "user"
                  ? "bg-cyan-600 text-white ml-8"
                  : "bg-slate-100 text-slate-800 mr-6 border border-slate-200"
              }`}
            >
              {m.text}
              {m.mode && (
                <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                  <CheckCircle2 size={10} className="text-emerald-600" />
                  {m.mode === "mercury" ? "Mercury 2.5" : "Built-in PM parser"}
                </div>
              )}
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
              <Loader2 size={14} className="animate-spin text-cyan-600" />
              Running PM action...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitPrompt(prompt);
          }}
          className="p-4 border-t border-slate-200 flex items-center gap-2"
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Mercury to create issues or summarize sprint..."
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <button
            type="submit"
            disabled={busy || !prompt.trim()}
            aria-label="Send prompt"
            className="p-2.5 rounded-xl bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-40"
          >
            <Send size={14} />
          </button>
        </form>
      </aside>
    </div>
  );
}
