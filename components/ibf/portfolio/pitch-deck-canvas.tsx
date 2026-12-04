"use client";

import React from "react";
import { ArrowUpRight, CheckCircle2, Quote } from "lucide-react";
import type { PitchDeckData, PitchDeckThemeId, PitchSlide } from "@/lib/portfolio";
import { isSafeHttpsUrl } from "@/lib/security/url";

interface PitchDeckCanvasProps {
  slide: PitchSlide;
  deck: Pick<
    PitchDeckData,
    "companyName" | "round" | "askAmount" | "valuationOrInstrument" | "theme"
  >;
  slideIndex: number;
  totalSlides: number;
  compact?: boolean;
  className?: string;
}

const THEME_STYLES: Record<
  PitchDeckThemeId,
  {
    shell: string;
    surface: string;
    border: string;
    kicker: string;
    title: string;
    body: string;
    muted: string;
    accentBg: string;
    accentText: string;
    bulletDot: string;
    metricBg: string;
    calloutBg: string;
    isSerif: boolean;
  }
> = {
  foundry: {
    shell: "bg-[#F5F1EA] text-[#1A1816]",
    surface: "bg-[#EBE5DA]",
    border: "border-[#E0D8C8]",
    kicker: "text-[#C4553B]",
    title: "text-[#1A1816]",
    body: "text-[#35302B]",
    muted: "text-[#6B655B]",
    accentBg: "bg-[#C4553B] text-[#F5F1EA]",
    accentText: "text-[#C4553B]",
    bulletDot: "text-[#C4553B]",
    metricBg: "bg-[#FDFBF7] border-[#E0D8C8]",
    calloutBg: "bg-[#EBE5DA]/80 border-[#C4553B]",
    isSerif: true,
  },
  cyan: {
    shell: "bg-white text-slate-900",
    surface: "bg-slate-50",
    border: "border-slate-200",
    kicker: "text-cyan-700",
    title: "text-slate-900",
    body: "text-slate-700",
    muted: "text-slate-500",
    accentBg: "bg-cyan-600 text-white",
    accentText: "text-cyan-700",
    bulletDot: "text-cyan-600",
    metricBg: "bg-slate-50 border-slate-200",
    calloutBg: "bg-cyan-50/70 border-cyan-600",
    isSerif: false,
  },
  obsidian: {
    shell: "bg-[#090E1A] text-slate-100",
    surface: "bg-[#11192C]",
    border: "border-slate-800",
    kicker: "text-cyan-300",
    title: "text-white",
    body: "text-slate-300",
    muted: "text-slate-400",
    accentBg: "bg-cyan-400 text-slate-950",
    accentText: "text-cyan-300",
    bulletDot: "text-cyan-400",
    metricBg: "bg-[#11192C] border-slate-700/80",
    calloutBg: "bg-[#11192C] border-cyan-400",
    isSerif: false,
  },
  forest: {
    shell: "bg-[#F6F8F6] text-[#17211B]",
    surface: "bg-[#EBF0EC]",
    border: "border-[#D4DFD7]",
    kicker: "text-[#2E5A44]",
    title: "text-[#17211B]",
    body: "text-[#2E3C33]",
    muted: "text-[#586A5F]",
    accentBg: "bg-[#2E5A44] text-white",
    accentText: "text-[#2E5A44]",
    bulletDot: "text-[#2E5A44]",
    metricBg: "bg-white border-[#D4DFD7]",
    calloutBg: "bg-[#EBF0EC] border-[#2E5A44]",
    isSerif: true,
  },
};

export function PitchDeckCanvas({
  slide,
  deck,
  slideIndex,
  totalSlides,
  compact = false,
  className = "",
}: PitchDeckCanvasProps) {
  const t = THEME_STYLES[deck.theme] || THEME_STYLES.foundry;
  const hasMetrics = slide.metrics && slide.metrics.length > 0;
  const hasBullets = slide.bullets && slide.bullets.length > 0;
  const hasCta = Boolean(slide.ctaLabel && slide.ctaUrl && isSafeHttpsUrl(slide.ctaUrl));

  const titleClass = t.isSerif ? "font-[var(--font-display)]" : "font-sans";
  const pad = compact ? "p-4 sm:p-6" : "p-6 sm:p-10 md:p-12";

  return (
    <div
      className={`relative w-full aspect-video rounded-2xl border overflow-hidden flex flex-col justify-between select-none ${t.shell} ${t.border} ${pad} ${className}`}
    >
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          {slide.kicker && (
            <span
              className={`font-mono uppercase tracking-[0.16em] font-semibold truncate ${
                compact ? "text-[9px]" : "text-[11px]"
              } ${t.kicker}`}
            >
              {slide.kicker}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {deck.round && (
            <span
              className={`px-2 py-0.5 rounded-full border font-mono ${
                compact ? "text-[9px]" : "text-[10px]"
              } ${t.surface} ${t.border} ${t.muted}`}
            >
              {deck.round}
              {deck.askAmount ? ` · ${deck.askAmount}` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Main Slide Body */}
      <div
        className={`flex-1 flex flex-col justify-center min-h-0 ${
          compact ? "py-2 gap-2.5" : "py-4 md:py-6 gap-5"
        } ${slide.layout === "centered" ? "items-center text-center max-w-3xl mx-auto w-full" : ""}`}
      >
        <div className={slide.layout === "centered" ? "space-y-2" : "space-y-2 max-w-4xl"}>
          <h2
            className={`${titleClass} font-bold tracking-tight leading-[1.12] not-italic ${
              compact
                ? "text-base sm:text-xl"
                : slide.type === "cover"
                  ? "text-2xl sm:text-4xl md:text-[42px]"
                  : "text-xl sm:text-3xl md:text-[34px]"
            } ${t.title}`}
            style={{ overflowWrap: "anywhere" }}
          >
            {slide.title || "Untitled Slide"}
          </h2>
          {slide.subtitle && (
            <p
              className={`leading-relaxed ${
                compact ? "text-[11px] sm:text-xs line-clamp-2" : "text-sm sm:text-base md:text-lg"
              } ${t.muted}`}
            >
              {slide.subtitle}
            </p>
          )}
        </div>

        {/* Layout Variants */}
        {slide.layout === "metrics-first" && hasMetrics && (
          <div
            className={`grid gap-3 w-full ${
              slide.metrics.length === 1
                ? "grid-cols-1 max-w-xs"
                : slide.metrics.length === 2
                  ? "grid-cols-2"
                  : slide.metrics.length === 3
                    ? "grid-cols-3"
                    : "grid-cols-2 sm:grid-cols-4"
            }`}
          >
            {slide.metrics.map((m, i) => (
              <div
                key={`${m.label}-${i}`}
                className={`rounded-xl border ${compact ? "p-2.5" : "p-4"} ${t.metricBg}`}
              >
                <p
                  className={`font-mono uppercase tracking-wider ${
                    compact ? "text-[8px]" : "text-[10px]"
                  } ${t.muted}`}
                >
                  {m.label}
                </p>
                <p
                  className={`font-bold mt-1 ${
                    compact ? "text-sm sm:text-base" : "text-xl sm:text-2xl"
                  } ${t.title}`}
                >
                  {m.value}
                </p>
                {m.note && !compact && (
                  <p className={`text-xs mt-1 truncate ${t.muted}`}>{m.note}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {slide.layout === "split" && (hasBullets || hasMetrics) ? (
          <div
            className={`grid gap-4 w-full items-start ${
              hasBullets && hasMetrics ? "grid-cols-1 md:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
            }`}
          >
            {hasBullets && (
              <ul className={compact ? "space-y-1.5" : "space-y-2.5"}>
                {slide.bullets.slice(0, compact ? 4 : 6).map((b, i) => (
                  <li
                    key={i}
                    className={`flex items-start gap-2.5 ${
                      compact ? "text-[11px]" : "text-xs sm:text-sm md:text-base"
                    } ${t.body}`}
                  >
                    <CheckCircle2
                      size={compact ? 13 : 16}
                      className={`shrink-0 mt-0.5 ${t.bulletDot}`}
                    />
                    <span className="leading-snug">{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {hasMetrics && (
              <div className={`grid gap-2.5 ${slide.metrics.length > 1 ? "grid-cols-2 md:grid-cols-1" : "grid-cols-1"}`}>
                {slide.metrics.map((m, i) => (
                  <div
                    key={`${m.label}-${i}`}
                    className={`rounded-xl border ${compact ? "p-2" : "p-3.5"} ${t.metricBg}`}
                  >
                    <p
                      className={`font-mono uppercase tracking-wider ${
                        compact ? "text-[8px]" : "text-[10px]"
                      } ${t.muted}`}
                    >
                      {m.label}
                    </p>
                    <p
                      className={`font-bold mt-0.5 ${
                        compact ? "text-xs sm:text-sm" : "text-lg sm:text-xl"
                      } ${t.title}`}
                    >
                      {m.value}
                    </p>
                    {m.note && !compact && (
                      <p className={`text-[11px] mt-0.5 truncate ${t.muted}`}>{m.note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : slide.layout === "comparison" && hasBullets ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
            {slide.bullets.slice(0, compact ? 3 : 6).map((b, i) => (
              <div
                key={i}
                className={`rounded-xl border ${compact ? "p-2.5" : "p-4"} ${
                  i === slide.bullets.length - 1 ? t.calloutBg : t.metricBg
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${t.kicker}`}
                >
                  0{i + 1}
                </span>
                <p
                  className={`mt-1 leading-snug ${
                    compact ? "text-[11px]" : "text-xs sm:text-sm"
                  } ${t.body}`}
                >
                  {b}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <>
            {hasBullets && (
              <ul
                className={`${compact ? "space-y-1" : "space-y-2"} ${
                  slide.layout === "centered"
                    ? "flex flex-wrap justify-center gap-2 space-y-0"
                    : ""
                }`}
              >
                {slide.bullets.slice(0, compact ? 4 : 6).map((b, i) =>
                  slide.layout === "centered" ? (
                    <li
                      key={i}
                      className={`px-3 py-1 rounded-full border ${
                        compact ? "text-[10px]" : "text-xs sm:text-sm"
                      } ${t.surface} ${t.border} ${t.body}`}
                    >
                      {b}
                    </li>
                  ) : (
                    <li
                      key={i}
                      className={`flex items-start gap-2.5 ${
                        compact ? "text-[11px]" : "text-xs sm:text-sm md:text-base"
                      } ${t.body}`}
                    >
                      <CheckCircle2
                        size={compact ? 13 : 16}
                        className={`shrink-0 mt-0.5 ${t.bulletDot}`}
                      />
                      <span className="leading-snug">{b}</span>
                    </li>
                  ),
                )}
              </ul>
            )}

            {slide.layout !== "metrics-first" && hasMetrics && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
                {slide.metrics.map((m, i) => (
                  <div
                    key={`${m.label}-${i}`}
                    className={`rounded-xl border ${compact ? "p-2" : "p-3"} ${t.metricBg}`}
                  >
                    <p className={`font-mono uppercase text-[9px] ${t.muted}`}>{m.label}</p>
                    <p className={`font-bold text-sm sm:text-lg ${t.title}`}>{m.value}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Callout & CTA */}
        {(slide.callout || hasCta) && !compact && (
          <div
            className={`flex flex-wrap items-center gap-4 pt-1 ${
              slide.layout === "centered" ? "justify-center" : "justify-between"
            }`}
          >
            {slide.callout && (
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-l-4 text-xs sm:text-sm font-medium ${t.calloutBg} ${t.body}`}
              >
                <Quote size={14} className={`shrink-0 ${t.accentText}`} />
                <span>{slide.callout}</span>
              </div>
            )}
            {hasCta && (
              <a
                href={slide.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition hover:opacity-90 ${t.accentBg}`}
              >
                {slide.ctaLabel}
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Bottom Slide Footer */}
      <div
        className={`flex items-center justify-between pt-2 border-t ${t.border} ${
          compact ? "text-[9px]" : "text-[11px]"
        } font-mono ${t.muted}`}
      >
        <span className="truncate">
          {deck.companyName || "Venture Pitch Deck"}
          {deck.valuationOrInstrument ? ` · ${deck.valuationOrInstrument}` : ""}
        </span>
        <span className="shrink-0">
          {String(slideIndex + 1).padStart(2, "0")} / {String(totalSlides).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
