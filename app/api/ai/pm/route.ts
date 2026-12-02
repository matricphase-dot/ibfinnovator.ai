import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { apiError, parseBody } from "@/lib/api";
import { checkRateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";
import { runMercuryPmPrompt } from "@/lib/ai/mercury";

const requestSchema = z.object({
  project_id: z.string().uuid(),
  prompt: z.string().trim().min(1).max(2000),
  cycle_id: z.string().uuid().optional().nullable(),
});

const validStates = new Set(["backlog", "todo", "in_progress", "done", "canceled"]);
const validPriorities = new Set(["urgent", "high", "medium", "low", "none"]);

export async function POST(req: Request) {
  try {
    const { supabase, user } = await requireUser();

    const rl = await checkRateLimitAsync(`ai-pm:${user.id}`, 20, 60);
    if (!rl.allowed) return rateLimitResponse(rl);

    const body = await parseBody(req, requestSchema);
    if ("response" in body) return body.response;

    const { project_id, prompt, cycle_id } = body.data;

    const { data: project, error: projErr } = await supabase
      .from("projects")
      .select("id, title, name, identifier, workspace_id, founder_id")
      .eq("id", project_id)
      .maybeSingle();

    if (projErr || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const [{ data: issues }, { data: cycles }] = await Promise.all([
      supabase
        .from("issues")
        .select("id, sequence_id, title, state, priority, cycle_id, estimate_points")
        .eq("project_id", project_id)
        .is("parent_issue_id", null)
        .order("sequence_id", { ascending: false })
        .limit(100),
      supabase
        .from("cycles")
        .select("id, name, status, start_date, end_date")
        .eq("project_id", project_id)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const issueList = issues || [];
    const cycleList = cycles || [];
    const activeCycle =
      (cycle_id ? cycleList.find((c) => c.id === cycle_id) : null) ||
      cycleList.find((c) => c.status === "active") ||
      cycleList[0] ||
      null;

    const projectSummary = `${project.name || project.title} (${project.identifier || "IBF"}), ${issueList.length} issues, ${cycleList.length} cycles.`;

    const mercuryRes = await runMercuryPmPrompt({
      prompt,
      projectId: project_id,
      projectSummary,
    });

    const executedActions: Array<{ tool: string; detail: string }> = [];
    const createdIssues: any[] = [];
    const updatedIssues: any[] = [];

    for (const call of mercuryRes.toolCalls) {
      if (call.name === "create_issue") {
        const title = String(call.arguments.title || "").trim().slice(0, 255);
        if (!title) continue;
        const rawPriority = String(call.arguments.priority || "medium").toLowerCase();
        const rawState = String(call.arguments.state || "todo").toLowerCase();

        const { data: created, error: createErr } = await supabase
          .from("issues")
          .insert({
            project_id,
            title,
            description:
              typeof call.arguments.description === "string"
                ? call.arguments.description
                : null,
            priority: validPriorities.has(rawPriority) ? rawPriority : "medium",
            state: validStates.has(rawState) ? rawState : "todo",
            cycle_id: activeCycle?.id || null,
            created_by: user.id,
          })
          .select(
            "*, assignee:profiles!assignee_id(id, name, full_name, username, avatar_url), cycle:cycles!cycle_id(id, name, status), module:modules!module_id(id, name, status)",
          )
          .single();

        if (!createErr && created) {
          createdIssues.push({
            ...created,
            labels: [],
            subtasks: [],
            subtask_count: { total: 0, completed: 0 },
          });
          executedActions.push({
            tool: "create_issue",
            detail: `Created ${project.identifier || "IBF"}-${created.sequence_id}: ${created.title}`,
          });
        }
      } else if (call.name === "update_issue_state") {
        const nextState = String(call.arguments.state || "").toLowerCase();
        if (!validStates.has(nextState)) continue;

        let targetIssue =
          typeof call.arguments.issue_id === "string"
            ? issueList.find((i) => i.id === call.arguments.issue_id)
            : undefined;
        if (!targetIssue && call.arguments.sequence_id != null) {
          const seq = Number(call.arguments.sequence_id);
          targetIssue = issueList.find((i) => i.sequence_id === seq);
        }
        if (!targetIssue) continue;

        const { data: updated, error: updErr } = await supabase
          .from("issues")
          .update({ state: nextState, updated_at: new Date().toISOString() })
          .eq("id", targetIssue.id)
          .select("*")
          .single();

        if (!updErr && updated) {
          updatedIssues.push(updated);
          executedActions.push({
            tool: "update_issue_state",
            detail: `Updated #${targetIssue.sequence_id} to ${nextState}`,
          });
        }
      } else if (call.name === "summarize_cycle") {
        const targetCycleId =
          typeof call.arguments.cycle_id === "string"
            ? call.arguments.cycle_id
            : activeCycle?.id;
        const scoped = targetCycleId
          ? issueList.filter((i) => i.cycle_id === targetCycleId)
          : issueList;
        const done = scoped.filter((i) => i.state === "done").length;
        const inProgress = scoped.filter((i) => i.state === "in_progress").length;
        const urgentOpen = scoped.filter(
          (i) => (i.priority === "urgent" || i.priority === "high") && i.state !== "done" && i.state !== "canceled",
        );

        executedActions.push({
          tool: "summarize_cycle",
          detail: `${activeCycle ? activeCycle.name : "Project"}: ${done}/${scoped.length} done, ${inProgress} in progress, ${urgentOpen.length} high/urgent open.`,
        });
      } else if (call.name === "suggest_next_sprint_tasks") {
        const rank: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3, none: 4 };
        const candidates = issueList
          .filter((i) => !i.cycle_id && (i.state === "backlog" || i.state === "todo"))
          .sort((a, b) => (rank[a.priority] ?? 4) - (rank[b.priority] ?? 4))
          .slice(0, 5);

        const listText = candidates.length
          ? candidates.map((c) => `#${c.sequence_id} (${c.priority}) ${c.title}`).join("; ")
          : "No unassigned backlog tasks found.";
        executedActions.push({
          tool: "suggest_next_sprint_tasks",
          detail: `Top candidates: ${listText}`,
        });
      }
    }

    return NextResponse.json({
      mode: mercuryRes.mode,
      reply:
        executedActions.length > 0
          ? executedActions.map((a) => a.detail).join("\n")
          : mercuryRes.reply,
      actions: executedActions,
      createdIssues,
      updatedIssues,
    });
  } catch (e) {
    return apiError(e, "ai.pm");
  }
}
