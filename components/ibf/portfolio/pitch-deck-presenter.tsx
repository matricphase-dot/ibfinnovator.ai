"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  Pencil,
  Printer,
  StickyNote,
  Video,
} from "lucide-react";
import type { PitchDeckData } from "@/lib/portfolio";
import { isSafeHttpsUrl } from "@/lib/security/url";
import { PitchDeckCanvas } from "./pitch-deck-canvas";

interface PitchDeckPresenterProps {
  deck: PitchDeckData;
  username: string;
  ownerName: string;
  isOwner?: boolean;
  embedded?: boolean;
}

export function PitchDeckPresenter({
  deck,
  username,
  ownerName,
  isOwner = false,
  embedded = false,
}: PitchDeckPresenterProps) {
  const visibleSlides = deck.slides.filter((s) => !s.hidden);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, visibleSlides.length - 1));
  const currentSlide = visibleSlides[safeIndex];

  const goPrev = useCallback(() => {
    setActiveIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((i) => Math.min(visibleSlides.length - 1, i + 1));
  }, [visibleSlides.length]);

  useEffect(() => {
    if (embedded) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [embedded, goNext, goPrev]);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function toggleFullscreen() {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      toast.error("Fullscreen not available in this browser");
    }
  }

  if (visibleSlides.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-slate-800">No slides published yet</p>
        <p className="text-xs text-slate-500 mt-1">
          {ownerName} hasn&apos;t added public slides to this pitch deck yet.
        </p>
        {isOwner && (
          <Link
            href="/pitch-deck"
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700"
          >
            <Pencil size={13} />
            Open Pitch Deck Builder
          </Link>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={isFullscreen ? "bg-slate-950 p-4 md:p-8 flex flex-col justify-between min-h-screen" : "space-y-4"}>
      {/* Top Toolbar */}
      {!embedded && (
        <header className="print:hidden flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={`/@${username}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={14} />
              Portfolio
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {deck.companyName || `${ownerName}'s Pitch Deck`}
              </h1>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                @{username} · {visibleSlides.length} slides
                {deck.round ? ` · ${deck.round}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {deck.demoVideoUrl && isSafeHttpsUrl(deck.demoVideoUrl) && (
              <a
                href={deck.demoVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Video size={13} />
                Demo Video
              </a>
            )}
            {deck.externalDeckUrl && isSafeHttpsUrl(deck.externalDeckUrl) && (
              <a
                href={deck.externalDeckUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FileText size={13} />
                External PDF
                <ExternalLink size={11} />
              </a>
            )}
            {isOwner && (
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                  showNotes
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <StickyNote size={13} />
                Notes
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/@${username}/deck`;
                void navigator.clipboard.writeText(url);
                toast.success("Pitch deck link copied");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy size={13} />
              Share
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer size={13} />
              Export PDF
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              {isFullscreen ? "Exit" : "Present"}
            </button>
            {isOwner && (
              <Link
                href="/pitch-deck"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700"
              >
                <Pencil size={13} />
                Edit Deck
              </Link>
            )}
          </div>
        </header>
      )}

      {/* Active Slide Stage */}
      <div className="print:hidden space-y-3">
        <div className="relative">
          <PitchDeckCanvas
            slide={currentSlide}
            deck={deck}
            slideIndex={safeIndex}
            totalSlides={visibleSlides.length}
            compact={embedded}
            className="shadow-sm"
          />

          {/* Left / Right Overlay Controls */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={safeIndex === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={safeIndex === visibleSlides.length - 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
              <span className="text-xs font-mono text-slate-500 ml-1">
                Slide {safeIndex + 1} of {visibleSlides.length}
              </span>
            </div>

            {embedded && (
              <Link
                href={`/@${username}/deck`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700"
              >
                <Maximize2 size={12} />
                Full Presentation
              </Link>
            )}
          </div>
        </div>

        {/* Speaker Notes (Owner only) */}
        {showNotes && isOwner && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <p className="font-mono uppercase tracking-wider text-[10px] font-bold text-amber-800 mb-1">
              Private Speaker Notes — Slide {safeIndex + 1}
            </p>
            <p className="leading-relaxed whitespace-pre-wrap">
              {currentSlide.notes?.trim() || "No speaker notes added for this slide."}
            </p>
          </div>
        )}

        {/* Slide Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {visibleSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 text-left px-3 py-2 rounded-xl border transition min-w-[140px] max-w-[190px] ${
                idx === safeIndex
                  ? "bg-cyan-50 border-cyan-400 text-cyan-900"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <p className="text-[10px] font-mono uppercase text-slate-500">
                {String(idx + 1).padStart(2, "0")} · {s.type}
              </p>
              <p className="text-xs font-semibold truncate mt-0.5">{s.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Print-only all-slides stack for clean PDF export */}
      {!embedded && (
        <div className="hidden print:block space-y-6">
          {visibleSlides.map((s, idx) => (
            <div key={s.id} className="break-after-page">
              <PitchDeckCanvas
                slide={s}
                deck={deck}
                slideIndex={idx}
                totalSlides={visibleSlides.length}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
