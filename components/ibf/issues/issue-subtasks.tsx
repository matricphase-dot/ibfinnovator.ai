"use client";

import React, { useState, useEffect } from "react";
import { CheckSquare, Plus, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { PlaneProgress, PlaneSequenceBadge } from "@/components/ibf/ui";

interface Subtask {
  id: string;
  sequence_id: number;
  title: string;
  state: string;
}

interface IssueSubtasksProps {
  parentIssueId: string;
  projectId: string;
  projectIdentifier?: string;
  initialSubtasks?: Subtask[];
  onSubtaskCreated?: (subtask: Subtask) => void;
  onSubtaskToggled?: (subtaskId: string, newState: string) => void;
}

export function IssueSubtasks({
  parentIssueId,
  projectId,
  projectIdentifier = "INN",
  initialSubtasks = [],
  onSubtaskCreated,
  onSubtaskToggled,
}: IssueSubtasksProps) {
  const [subtasks, setSubtasks] = useState<Subtask[]>(initialSubtasks);
  const [newTitle, setNewTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialSubtasks && initialSubtasks.length > 0) {
      setSubtasks(initialSubtasks);
    } else if (parentIssueId && projectId) {
      fetch(`/api/projects/${projectId}/issues?parent_issue_id=${parentIssueId}`)
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setSubtasks(data || []))
        .catch(() => {});
    } else {
      setSubtasks([]);
    }
  }, [parentIssueId, projectId, initialSubtasks]);

  const completedCount = subtasks.filter((s) => s.state === "done").length;
  const progressPercent =
    subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

  async function handleToggle(subtask: Subtask) {
    const newState = subtask.state === "done" ? "todo" : "done";
    const previous = [...subtasks];

    // Optimistic UI
    setSubtasks((prev) =>
      prev.map((s) => (s.id === subtask.id ? { ...s, state: newState } : s))
    );
    if (onSubtaskToggled) onSubtaskToggled(subtask.id, newState);

    try {
      const res = await fetch(`/api/issues/${subtask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: newState }),
      });
      if (!res.ok) throw new Error("Failed to update subtask");
    } catch {
      setSubtasks(previous);
    }
  }

  async function handleCreateSubtask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/issues`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          state: "todo",
          parent_issue_id: parentIssueId,
        }),
      });

      if (!res.ok) throw new Error("Failed to create subtask");
      const created = await res.json();
      setSubtasks((prev) => [...prev, created]);
      if (onSubtaskCreated) onSubtaskCreated(created);
      setNewTitle("");
      setIsAdding(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <CheckSquare size={14} className="text-cyan-600" />
          <span>
            Subtasks ({completedCount}/{subtasks.length})
          </span>
        </div>
        {subtasks.length > 0 && (
          <span className="font-mono text-[11px] text-cyan-700 font-semibold">
            {progressPercent}%
          </span>
        )}
      </div>

      {/* Progress Bar */}
      {subtasks.length > 0 && (
        <PlaneProgress percent={progressPercent} size="sm" showLabel={false} />
      )}

      {/* List */}
      <div className="flex flex-col gap-1.5">
        {subtasks.map((task) => {
          const isDone = task.state === "done";
          return (
            <div
              key={task.id}
              onClick={() => handleToggle(task)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition cursor-pointer group"
            >
              <button
                type="button"
                className="text-slate-400 group-hover:text-cyan-600 transition"
              >
                {isDone ? (
                  <CheckCircle2 size={15} className="text-emerald-600" />
                ) : (
                  <Circle size={15} />
                )}
              </button>
              <PlaneSequenceBadge
                identifier={projectIdentifier}
                sequence={task.sequence_id}
                enableCopy={false}
                className="text-[10px] py-0 px-1.5"
              />
              <span
                className={`text-xs flex-1 transition ${
                  isDone ? "line-through text-slate-400" : "text-slate-800"
                }`}
              >
                {task.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Inline Creator */}
      {isAdding ? (
        <form onSubmit={handleCreateSubtask} className="flex items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Subtask title... (Press Enter)"
            autoFocus
            className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-cyan-500 text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newTitle.trim() || loading}
            className="btn btn-primary px-2.5 py-1.5 rounded-lg font-bold text-xs transition"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : "Add"}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewTitle("");
            }}
            className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-900"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-cyan-700 font-medium py-1 px-2 rounded-md hover:bg-slate-100 transition w-fit"
        >
          <Plus size={13} />
          Add subtask
        </button>
      )}
    </div>
  );
}
