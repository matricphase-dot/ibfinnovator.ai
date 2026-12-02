"use client";

import React from "react";
import { Module } from "@/types/database.types";
import {
  Calendar,
  CheckCircle2,
  Clock,
  PlayCircle,
  PauseCircle,
  XCircle,
  User,
  ArrowRight,
  Layers,
} from "lucide-react";

interface ModuleCardProps {
  module: Module;
  onClick?: () => void;
  onEdit?: () => void;
}

export function ModuleCard({ module, onClick, onEdit }: ModuleCardProps) {
  const totalIssues = module.issue_count || 0;
  const completedIssues = module.completed_issue_count || 0;
  const progressPercent =
    totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

  const leadName =
    module.lead?.full_name || module.lead?.name || "Unassigned";

  function getStatusBadge(status: Module["status"]) {
    switch (status) {
      case "in_progress":
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200 uppercase font-mono">
            <PlayCircle size={11} /> In Progress
          </span>
        );
      case "completed":
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 uppercase font-mono">
            <CheckCircle2 size={11} /> Completed
          </span>
        );
      case "paused":
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 uppercase font-mono">
            <PauseCircle size={11} /> Paused
          </span>
        );
      case "canceled":
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 uppercase font-mono">
            <XCircle size={11} /> Canceled
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 uppercase font-mono">
            <Clock size={11} /> Planned
          </span>
        );
    }
  }

  const targetDateStr = module.target_date
    ? new Date(module.target_date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div
      onClick={onClick}
      className="p-5 bg-white border border-slate-200 hover:border-cyan-400 rounded-2xl transition cursor-pointer select-none group flex flex-col justify-between shadow-2xs hover:shadow-sm"
    >
      <div>
        {/* Header: Status + Edit */}
        <div className="flex items-center justify-between mb-2.5">
          {getStatusBadge(module.status)}
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="text-[11px] text-slate-500 hover:text-slate-900 transition"
            >
              Edit
            </button>
          )}
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold text-slate-900 group-hover:text-cyan-700 transition leading-snug line-clamp-1 mb-1.5">
          {module.name}
        </h3>

        {/* Description */}
        {module.description ? (
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {module.description}
          </p>
        ) : (
          <div className="h-4 mb-2" />
        )}
      </div>

      <div className="pt-3 border-t border-slate-200 space-y-3">
        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="text-slate-600 font-medium">
              {completedIssues} of {totalIssues} Issues Completed
            </span>
            <span className="font-mono font-bold text-cyan-700">
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPercent === 100 ? "bg-emerald-500" : "bg-cyan-600"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Footer: Lead Owner + Target Date */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          {/* Lead Avatar */}
          <div className="flex items-center gap-1.5" title={`Lead: ${leadName}`}>
            {module.lead?.avatar_url ? (
              <img
                src={module.lead.avatar_url}
                alt={leadName}
                className="w-5 h-5 rounded-full object-cover border border-slate-200"
              />
            ) : module.lead ? (
              <div className="w-5 h-5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 grid place-items-center text-[10px] font-bold">
                {leadName.slice(0, 1).toUpperCase()}
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <User size={12} /> Unassigned Lead
              </span>
            )}
            {module.lead && (
              <span className="text-[11px] text-slate-700 truncate max-w-[100px]">
                {leadName}
              </span>
            )}
          </div>

          {/* Target Date */}
          {targetDateStr && (
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
              <Calendar size={11} />
              <span>{targetDateStr}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
