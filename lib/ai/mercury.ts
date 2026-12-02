export interface MercuryToolCall {
  name:
    | "create_issue"
    | "update_issue_state"
    | "summarize_cycle"
    | "suggest_next_sprint_tasks";
  arguments: Record<string, unknown>;
}

export interface MercuryResult {
  mode: "mercury" | "local";
  reply: string;
  toolCalls: MercuryToolCall[];
}

const MERCURY_TOOLS = [
  {
    type: "function",
    function: {
      name: "create_issue",
      description: "Create a new issue in the active project.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          priority: {
            type: "string",
            enum: ["urgent", "high", "medium", "low", "none"],
          },
          state: {
            type: "string",
            enum: ["backlog", "todo", "in_progress", "done", "canceled"],
          },
          due_date: { type: "string" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_issue_state",
      description: "Update the workflow state of an existing issue.",
      parameters: {
        type: "object",
        properties: {
          issue_id: { type: "string" },
          sequence_id: { type: "number" },
          state: {
            type: "string",
            enum: ["backlog", "todo", "in_progress", "done", "canceled"],
          },
        },
        required: ["state"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "summarize_cycle",
      description: "Summarize progress and blockers for a sprint cycle.",
      parameters: {
        type: "object",
        properties: {
          cycle_id: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "suggest_next_sprint_tasks",
      description: "Suggest prioritized backlog issues for the next sprint.",
      parameters: {
        type: "object",
        properties: {
          project_id: { type: "string" },
        },
      },
    },
  },
];

function parseLocalIntent(prompt: string, projectId: string): MercuryResult {
  const lower = prompt.toLowerCase();
  const toolCalls: MercuryToolCall[] = [];

  if (lower.includes("summarize") || lower.includes("blocker") || lower.includes("status")) {
    toolCalls.push({ name: "summarize_cycle", arguments: {} });
  } else if (lower.includes("suggest") || lower.includes("next sprint") || lower.includes("plan")) {
    toolCalls.push({
      name: "suggest_next_sprint_tasks",
      arguments: { project_id: projectId },
    });
  } else if (lower.startsWith("create ") || lower.includes("create issue") || lower.includes("add issue") || lower.includes("new issue")) {
    const cleaned = prompt
      .replace(/^(create|add)\s+(an?\s+)?(new\s+)?(high|urgent|medium|low)?\s*(priority\s+)?(issue|task)s?(\s+for|\s*:)?\s*/i, "")
      .trim();
    const priority = lower.includes("urgent")
      ? "urgent"
      : lower.includes("high")
      ? "high"
      : lower.includes("low")
      ? "low"
      : "medium";
    if (cleaned) {
      toolCalls.push({
        name: "create_issue",
        arguments: {
          title: cleaned.slice(0, 200),
          priority,
          state: "todo",
        },
      });
    }
  } else {
    const seqMatch = prompt.match(/(?:[a-z]+-)?(\d+)/i);
    const stateMatch = lower.match(/\b(backlog|todo|to do|in_progress|in progress|done|canceled)\b/);
    if (seqMatch && stateMatch) {
      const normalized = stateMatch[1].replace("to do", "todo").replace("in progress", "in_progress");
      toolCalls.push({
        name: "update_issue_state",
        arguments: {
          sequence_id: Number(seqMatch[1]),
          state: normalized,
        },
      });
    }
  }

  return {
    mode: "local",
    reply:
      toolCalls.length > 0
        ? "Executed PM command using built-in deterministic parser (set MERCURY_API_KEY to enable Mercury 2.5)."
        : "Try asking to summarize the active sprint, suggest next sprint tasks, move an issue (e.g. 'Move #12 to done'), or create an issue (e.g. 'Create high priority issue: Fix OAuth callback').",
    toolCalls,
  };
}

export async function runMercuryPmPrompt(params: {
  prompt: string;
  projectId: string;
  projectSummary: string;
}): Promise<MercuryResult> {
  const apiKey = process.env.MERCURY_API_KEY?.trim();
  if (!apiKey) {
    return parseLocalIntent(params.prompt, params.projectId);
  }

  const baseUrl = (process.env.MERCURY_BASE_URL || "https://api.inceptionlabs.ai/v1").replace(/\/$/, "");
  const model = process.env.MERCURY_MODEL || "mercury-coder-small";

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: `You are IBF Mercury PM Assistant for project ${params.projectId}. Context: ${params.projectSummary}. Use tool calls when the user asks to create issues, update issue states, summarize sprints, or suggest sprint tasks.`,
        },
        { role: "user", content: params.prompt },
      ],
      tools: MERCURY_TOOLS,
      tool_choice: "auto",
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    return parseLocalIntent(params.prompt, params.projectId);
  }

  const data = await res.json();
  const choice = data?.choices?.[0]?.message;
  const rawCalls = Array.isArray(choice?.tool_calls) ? choice.tool_calls : [];

  const toolCalls: MercuryToolCall[] = [];
  for (const tc of rawCalls) {
    const name = tc?.function?.name;
    if (
      name === "create_issue" ||
      name === "update_issue_state" ||
      name === "summarize_cycle" ||
      name === "suggest_next_sprint_tasks"
    ) {
      let args: Record<string, unknown> = {};
      try {
        args = typeof tc.function.arguments === "string"
          ? JSON.parse(tc.function.arguments)
          : tc.function.arguments || {};
      } catch {
        args = {};
      }
      toolCalls.push({ name, arguments: args });
    }
  }

  return {
    mode: "mercury",
    reply: typeof choice?.content === "string" && choice.content.trim()
      ? choice.content.trim()
      : "Completed Mercury PM actions.",
    toolCalls,
  };
}
