"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Maximize2,
  Plus,
  Presentation,
  Settings2,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  createSlideFromTemplate,
  createStarterPitchDeck,
  PITCH_DECK_THEMES,
  SLIDE_TEMPLATES,
  type PitchDeckData,
  type PitchDeckThemeId,
  type PitchSlide,
  type PitchSlideLayout,
  type PitchSlideType,
  type PortfolioProject,
} from "@/lib/portfolio";
import { PitchDeckCanvas } from "./pitch-deck-canvas";

interface PitchDeckEditorProps {
  deck: PitchDeckData;
  onChange: (next: PitchDeckData) => void;
  username: string;
  profileContext: {
    companyName: string;
    tagline: string;
    round: string;
    industry: string;
    goals: string;
    bio: string;
    fullName: string;
    skills: string[];
    projects: PortfolioProject[];
    contactEmail: string;
    website: string;
  };
  showOnPortfolio: boolean;
  onToggleShowOnPortfolio: (next: boolean) => void;
}

export function PitchDeckEditor({
  deck,
  onChange,
  username,
  profileContext,
  showOnPortfolio,
  onToggleShowOnPortfolio,
}: PitchDeckEditorProps) {
  const [selectedSlideId, setSelectedSlideId] = useState<string>(
    deck.slides[0]?.id || "",
  );
  const [showSettings, setShowSettings] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const activeSlideIndex = Math.max(
    0,
    deck.slides.findIndex((s) => s.id === selectedSlideId),
  );
  const activeSlide = deck.slides[activeSlideIndex] || deck.slides[0];

  function patchDeck(patch: Partial<PitchDeckData>) {
    onChange({
      ...deck,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  }

  function handleGenerateStarter() {
    if (
      deck.slides.length > 0 &&
      !window.confirm(
        "Replace your current slides with a fresh 10-slide starter deck pre-filled from your profile?",
      )
    ) {
      return;
    }
    const generated = createStarterPitchDeck(profileContext);
    onChange(generated);
    setSelectedSlideId(generated.slides[0]?.id || "");
    toast.success("Generated 10-slide starter deck — customize each slide and save!");
  }

  function handleAddSlide(type: PitchSlideType) {
    const slide = createSlideFromTemplate(type, deck.slides.length + 1);
    const nextSlides = [...deck.slides, slide];
    patchDeck({ enabled: true, slides: nextSlides });
    setSelectedSlideId(slide.id);
    setAddMenuOpen(false);
  }

  function updateSlide(id: string, patch: Partial<PitchSlide>) {
    patchDeck({
      slides: deck.slides.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function moveSlide(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= deck.slides.length) return;
    const next = [...deck.slides];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    patchDeck({ slides: next });
  }

  function duplicateSlide(index: number) {
    const source = deck.slides[index];
    if (!source) return;
    const copy: PitchSlide = {
      ...source,
      id: `slide-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${source.title} (Copy)`,
      bullets: [...source.bullets],
      metrics: source.metrics.map((m) => ({ ...m })),
    };
    const next = [...deck.slides];
    next.splice(index + 1, 0, copy);
    patchDeck({ slides: next });
    setSelectedSlideId(copy.id);
  }

  function deleteSlide(index: number) {
    const next = deck.slides.filter((_, i) => i !== index);
    patchDeck({ slides: next });
    if (next.length > 0) {
      setSelectedSlideId(next[Math.min(index, next.length - 1)].id);
    } else {
      setSelectedSlideId("");
    }
  }

  if (deck.slides.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 text-center max-w-2xl mx-auto shadow-xs space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center mx-auto">
          <Presentation size={26} />
        </div>
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-700 font-semibold">
            Investor & Demo Pitch Deck Builder
          </p>
          <h2 className="text-2xl font-bold text-slate-900">
            Build a shareable 16:9 pitch deck in minutes
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Create an investor-ready deck linked directly to your{" "}
            <span className="font-mono text-cyan-700">
              /@{username || "username"}/deck
            </span>{" "}
            URL, embed it on your public portfolio, present fullscreen, or export to PDF.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleGenerateStarter}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold transition"
          >
            <Wand2 size={16} />
            Generate 10-Slide Starter Deck
          </button>
          <button
            type="button"
            onClick={() => handleAddSlide("cover")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition"
          >
            <Plus size={16} />
            Start with Blank Cover Slide
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Deck Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={deck.enabled}
              onChange={(e) => patchDeck({ enabled: e.target.checked })}
              className="h-4 w-4 accent-cyan-600"
            />
            Enable Deck
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={deck.isPublic}
              onChange={(e) => patchDeck({ isPublic: e.target.checked })}
              className="h-4 w-4 accent-cyan-600"
            />
            Public at /@{username || "handle"}/deck
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showOnPortfolio}
              onChange={(e) => onToggleShowOnPortfolio(e.target.checked)}
              className="h-4 w-4 accent-cyan-600"
            />
            Show on Portfolio Page
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
              showSettings
                ? "bg-cyan-50 border-cyan-300 text-cyan-800"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Settings2 size={14} />
            Deck Settings
            {showSettings ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          <button
            type="button"
            onClick={handleGenerateStarter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Wand2 size={13} />
            Regenerate Starter
          </button>
          <button
            type="button"
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Maximize2 size={13} />
            Preview Slide
          </button>
          {username && (
            <Link
              href={`/@${username}/deck`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold"
            >
              <Presentation size={13} />
              Open Presenter
            </Link>
          )}
        </div>
      </div>

      {/* Collapsible Deck Settings */}
      {showSettings && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Deck Metadata & Visual Theme</h3>
            <span className="text-[11px] font-mono text-slate-500">
              Applies across all slides
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PITCH_DECK_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => patchDeck({ theme: t.id as PitchDeckThemeId })}
                className={`text-left p-3 rounded-xl border transition ${
                  deck.theme === t.id
                    ? "border-cyan-500 ring-2 ring-cyan-500/20 bg-cyan-50/40"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-md border border-slate-300 shrink-0"
                    style={{ backgroundColor: t.bg }}
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: t.accent }}
                  />
                  <span className="text-xs font-bold text-slate-900 truncate">{t.name}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">{t.description}</p>
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Venture / Company Name</span>
              <input
                value={deck.companyName}
                onChange={(e) => patchDeck({ companyName: e.target.value })}
                placeholder="Acme Robotics"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Funding Round / Stage</span>
              <input
                value={deck.round}
                onChange={(e) => patchDeck({ round: e.target.value })}
                placeholder="Pre-Seed"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Target Ask</span>
              <input
                value={deck.askAmount}
                onChange={(e) => patchDeck({ askAmount: e.target.value })}
                placeholder="$500K"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Instrument / Cap</span>
              <input
                value={deck.valuationOrInstrument}
                onChange={(e) => patchDeck({ valuationOrInstrument: e.target.value })}
                placeholder="Post-money SAFE"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Investor Contact Email</span>
              <input
                type="email"
                value={deck.contactEmail}
                onChange={(e) => patchDeck({ contactEmail: e.target.value })}
                placeholder="founders@acme.ai"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">External PDF / DocSend URL</span>
              <input
                value={deck.externalDeckUrl}
                onChange={(e) => patchDeck({ externalDeckUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Deck One-Line Tagline</span>
              <input
                value={deck.tagline}
                onChange={(e) => patchDeck({ tagline: e.target.value })}
                placeholder="Autonomous QA infrastructure for hardware engineering teams"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Demo Video URL (https://)</span>
              <input
                value={deck.demoVideoUrl}
                onChange={(e) => patchDeck({ demoVideoUrl: e.target.value })}
                placeholder="https://loom.com/..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
              />
            </label>
          </div>
        </div>
      )}

      {/* Three-Pane Pitch Deck Workbench */}
      <div className="grid lg:grid-cols-[260px_1fr] xl:grid-cols-[260px_1fr_440px] gap-5 items-start">
        {/* LEFT: Slide Rail */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-900">
              Slides ({deck.slides.length}/24)
            </span>
            <div className="relative">
              <button
                type="button"
                disabled={deck.slides.length >= 24}
                onClick={() => setAddMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-semibold disabled:opacity-40"
              >
                <Plus size={12} />
                Add Slide
              </button>
              {addMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 max-h-80 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-30">
                  {SLIDE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.type}
                      type="button"
                      onClick={() => handleAddSlide(tpl.type)}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 text-slate-800 flex items-center justify-between"
                    >
                      <span className="font-medium">{tpl.label}</span>
                      <span className="text-[10px] font-mono text-slate-400">{tpl.type}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-0.5">
            {deck.slides.map((s, idx) => {
              const selected = s.id === activeSlide?.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSlideId(s.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedSlideId(s.id);
                    }
                  }}
                  className={`p-2.5 rounded-xl border transition cursor-pointer ${
                    selected
                      ? "bg-cyan-50 border-cyan-400"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                  } ${s.hidden ? "opacity-55" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase font-semibold text-cyan-700 truncate">
                      {String(idx + 1).padStart(2, "0")} · {s.type}
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                        aria-label="Move slide up"
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, 1)}
                        disabled={idx === deck.slides.length - 1}
                        className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                        aria-label="Move slide down"
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSlide(s.id, { hidden: !s.hidden })}
                        className="p-1 rounded hover:bg-slate-200 text-slate-500"
                        aria-label={s.hidden ? "Show slide" : "Hide slide"}
                        title={s.hidden ? "Hidden from public view" : "Visible"}
                      >
                        {s.hidden ? <EyeOff size={11} /> : <Eye size={11} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSlide(idx)}
                        className="p-1 rounded hover:bg-slate-200 text-slate-500"
                        aria-label="Duplicate slide"
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSlide(idx)}
                        className="p-1 rounded hover:bg-rose-100 text-rose-600"
                        aria-label="Delete slide"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 truncate mt-1">
                    {s.title || "Untitled Slide"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: Active Slide Editor */}
        {activeSlide && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Slide Template Type</span>
                <select
                  value={activeSlide.type}
                  onChange={(e) =>
                    updateSlide(activeSlide.id, {
                      type: e.target.value as PitchSlideType,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 bg-white"
                >
                  {SLIDE_TEMPLATES.map((tpl) => (
                    <option key={tpl.type} value={tpl.type}>
                      {tpl.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Slide Layout</span>
                <select
                  value={activeSlide.layout}
                  onChange={(e) =>
                    updateSlide(activeSlide.id, {
                      layout: e.target.value as PitchSlideLayout,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 bg-white"
                >
                  <option value="split">Split (Bullets + Metrics)</option>
                  <option value="centered">Centered Cover / Ask</option>
                  <option value="metrics-first">Metrics-First Grid</option>
                  <option value="comparison">3-Column Comparison</option>
                </select>
              </label>
            </div>

            <div className="grid sm:grid-cols-[0.45fr_1fr] gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Kicker / Section</span>
                <input
                  value={activeSlide.kicker}
                  onChange={(e) => updateSlide(activeSlide.id, { kicker: e.target.value })}
                  placeholder="01 · Problem"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Slide Headline</span>
                <input
                  value={activeSlide.title}
                  onChange={(e) => updateSlide(activeSlide.id, { title: e.target.value })}
                  placeholder="Concise, takeaway-driven slide title"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Subtitle / Narrative Lead</span>
              <textarea
                rows={2}
                value={activeSlide.subtitle}
                onChange={(e) => updateSlide(activeSlide.id, { subtitle: e.target.value })}
                placeholder="Supporting context or thesis statement..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            {/* Key Bullets */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Key Takeaways ({activeSlide.bullets.length}/8)
                </span>
                <button
                  type="button"
                  disabled={activeSlide.bullets.length >= 8}
                  onClick={() =>
                    updateSlide(activeSlide.id, {
                      bullets: [...activeSlide.bullets, "New point"],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800 disabled:opacity-40"
                >
                  <Plus size={13} />
                  Add Point
                </button>
              </div>
              <div className="space-y-2">
                {activeSlide.bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={bullet}
                      onChange={(e) => {
                        const next = [...activeSlide.bullets];
                        next[idx] = e.target.value;
                        updateSlide(activeSlide.id, { bullets: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSlide(activeSlide.id, {
                          bullets: activeSlide.bullets.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                      aria-label="Remove bullet"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Slide KPI Metrics */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Slide KPI Cards ({activeSlide.metrics.length}/4)
                </span>
                <button
                  type="button"
                  disabled={activeSlide.metrics.length >= 4}
                  onClick={() =>
                    updateSlide(activeSlide.id, {
                      metrics: [
                        ...activeSlide.metrics,
                        { label: "Metric", value: "Value", note: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800 disabled:opacity-40"
                >
                  <Plus size={13} />
                  Add KPI
                </button>
              </div>
              <div className="space-y-2">
                {activeSlide.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center"
                  >
                    <input
                      value={m.label}
                      placeholder="Label (e.g. TAM)"
                      onChange={(e) => {
                        const next = [...activeSlide.metrics];
                        next[idx] = { ...m, label: e.target.value };
                        updateSlide(activeSlide.id, { metrics: next });
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <input
                      value={m.value}
                      placeholder="Value (e.g. $4.2B)"
                      onChange={(e) => {
                        const next = [...activeSlide.metrics];
                        next[idx] = { ...m, value: e.target.value };
                        updateSlide(activeSlide.id, { metrics: next });
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                    />
                    <input
                      value={m.note || ""}
                      placeholder="Context"
                      onChange={(e) => {
                        const next = [...activeSlide.metrics];
                        next[idx] = { ...m, note: e.target.value };
                        updateSlide(activeSlide.id, { metrics: next });
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSlide(activeSlide.id, {
                          metrics: activeSlide.metrics.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                      aria-label="Remove metric"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Callout, CTA & Speaker Notes */}
            <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Callout / Pull Quote</span>
                <input
                  value={activeSlide.callout || ""}
                  onChange={(e) => updateSlide(activeSlide.id, { callout: e.target.value })}
                  placeholder="Optional key insight or quote"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">CTA Label</span>
                  <input
                    value={activeSlide.ctaLabel || ""}
                    onChange={(e) => updateSlide(activeSlide.id, { ctaLabel: e.target.value })}
                    placeholder="Try Live Demo"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700">CTA URL</span>
                  <input
                    value={activeSlide.ctaUrl || ""}
                    onChange={(e) => updateSlide(activeSlide.id, { ctaUrl: e.target.value })}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono text-slate-900"
                  />
                </label>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Private Speaker Notes (hidden from visitors)
              </span>
              <textarea
                rows={2}
                value={activeSlide.notes || ""}
                onChange={(e) => updateSlide(activeSlide.id, { notes: e.target.value })}
                placeholder="Talking points, anticipated investor questions..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </label>
          </div>
        )}

        {/* RIGHT: Live 16:9 Canvas Preview */}
        {activeSlide && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs lg:col-span-2 xl:col-span-1 xl:sticky xl:top-6">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <Sparkles size={13} className="text-cyan-700" />
                Live Slide Preview
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {activeSlideIndex + 1} / {deck.slides.length}
              </span>
            </div>

            <PitchDeckCanvas
              slide={activeSlide}
              deck={deck}
              slideIndex={activeSlideIndex}
              totalSlides={deck.slides.length}
              compact
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={activeSlideIndex === 0}
                onClick={() =>
                  setSelectedSlideId(deck.slides[activeSlideIndex - 1]?.id || "")
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Prev Slide
              </button>
              <button
                type="button"
                disabled={activeSlideIndex >= deck.slides.length - 1}
                onClick={() =>
                  setSelectedSlideId(deck.slides[activeSlideIndex + 1]?.id || "")
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next Slide
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Full-Size Slide Preview Modal */}
      {previewModalOpen && activeSlide && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <PitchDeckCanvas
              slide={activeSlide}
              deck={deck}
              slideIndex={activeSlideIndex}
              totalSlides={deck.slides.length}
            />
            <div className="flex items-center justify-between text-white text-xs">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={activeSlideIndex === 0}
                  onClick={() =>
                    setSelectedSlideId(deck.slides[activeSlideIndex - 1]?.id || "")
                  }
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activeSlideIndex >= deck.slides.length - 1}
                  onClick={() =>
                    setSelectedSlideId(deck.slides[activeSlideIndex + 1]?.id || "")
                  }
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-white text-slate-900 font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
