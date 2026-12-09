import {
  errorResponse,
  generateGeminiJson,
  isScoreNumber,
  readJsonBody,
} from "@/lib/ai/gemini";

type ReviewSnippet = {
  month: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  comment: string;
};

type GrowthPayload = {
  employeeName: string;
  statsJson: string;
  reviews: ReviewSnippet[];
  isLimitedHistory: boolean;
};

const ALLOWED_DIMENSIONS = new Set([
  "Output quality",
  "Attendance",
  "Teamwork",
  "Consistency",
]);

const ALLOWED_PRIORITIES = new Set(["high", "medium", "maintain"]);

function parseBody(raw: unknown): GrowthPayload | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.employeeName !== "string" ||
    !obj.employeeName.trim() ||
    obj.employeeName.trim().length > 100 ||
    typeof obj.stats !== "object" ||
    obj.stats === null ||
    Array.isArray(obj.stats) ||
    !Array.isArray(obj.reviews) ||
    obj.reviews.length < 1 ||
    obj.reviews.length > 3
  ) {
    return null;
  }

  const statsJson = JSON.stringify(obj.stats);
  if (statsJson.length > 4000) {
    return null;
  }

  const reviews: ReviewSnippet[] = [];
  for (const item of obj.reviews) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return null;
    }
    const r = item as Record<string, unknown>;
    if (
      typeof r.month !== "string" ||
      !r.month.trim() ||
      r.month.trim().length > 40 ||
      !isScoreNumber(r.outputQuality) ||
      !isScoreNumber(r.attendance) ||
      !isScoreNumber(r.teamwork) ||
      typeof r.comment !== "string" ||
      r.comment.trim().length === 0 ||
      r.comment.length > 1000
    ) {
      return null;
    }
    reviews.push({
      month: r.month.trim(),
      outputQuality: r.outputQuality,
      attendance: r.attendance,
      teamwork: r.teamwork,
      comment: r.comment.trim(),
    });
  }

  return {
    employeeName: obj.employeeName.trim(),
    statsJson,
    reviews,
    isLimitedHistory: reviews.length === 1,
  };
}

function isNonEmptyString(value: unknown, maxLen: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLen;
}

function validateResult(data: unknown): Record<string, unknown> | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return null;
  }
  const obj = data as Record<string, unknown>;

  if (
    !isNonEmptyString(obj.overallGoal, 360) ||
    !isNonEmptyString(obj.strength, 450) ||
    !isNonEmptyString(obj.nextStep, 280) ||
    !Array.isArray(obj.focusAreas) ||
    obj.focusAreas.length < 1 ||
    obj.focusAreas.length > 2
  ) {
    return null;
  }

  const validatedAreas: Array<Record<string, unknown>> = [];
  for (const area of obj.focusAreas) {
    if (typeof area !== "object" || area === null || Array.isArray(area)) {
      return null;
    }
    const item = area as Record<string, unknown>;
    if (
      typeof item.dimension !== "string" ||
      !ALLOWED_DIMENSIONS.has(item.dimension) ||
      typeof item.priority !== "string" ||
      !ALLOWED_PRIORITIES.has(item.priority) ||
      !isNonEmptyString(item.evidence, 360) ||
      !isNonEmptyString(item.goal, 280) ||
      !isNonEmptyString(item.successMeasure, 320) ||
      !Array.isArray(item.actions)
    ) {
      return null;
    }

    const actions = item.actions
      .filter((step): step is string => isNonEmptyString(step, 220))
      .map((step) => step.trim())
      .slice(0, 3);

    if (actions.length < 2) {
      return null;
    }

    validatedAreas.push({
      dimension: item.dimension,
      priority: item.priority,
      evidence: item.evidence.trim(),
      goal: item.goal.trim(),
      actions,
      successMeasure: item.successMeasure.trim(),
    });
  }

  return {
    overallGoal: obj.overallGoal.trim(),
    strength: obj.strength.trim(),
    focusAreas: validatedAreas,
    nextStep: obj.nextStep.trim(),
  };
}

export async function POST(request: Request) {
  try {
    const rawBody = await readJsonBody(request, 16_384);
    const body = parseBody(rawBody);
    if (!body) {
      return Response.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const prompt = [
      "You create a practical, personalized monthly development plan for an employee from their real performance reviews.",
      "Rules:",
      "- Use ONLY the pre-computed score facts and manager comments below. Never invent projects, incidents, job duties, or achievements not mentioned in the comments.",
      "- Do not compare employees against each other.",
      "- Do not promise promotions, raises, or career advancement. Frame everything as practical workplace guidance, not official HR decisions.",
      "- If isLimitedHistory is true (only 1 review), explicitly note that these suggestions are based on a single check-in.",
      "- overallGoal: 1 short, clear sentence on the employee's main focus for the coming month.",
      "- strength: 1 to 2 sentences highlighting a real area going well (with evidence) and encouraging them to keep it up.",
      "- focusAreas: 1 to 2 items. If all scores are 4 or higher with no declines and no issues raised in manager comments, do NOT invent weaknesses; output 1 item with dimension 'Consistency' and priority 'maintain' focused on sustaining strong habits. Otherwise output up to 2 items from 'Output quality', 'Attendance', or 'Teamwork' with priority 'high' (for scores <= 3, declining scores, or issues noted in comments) or 'medium'. Each item needs: evidence (citing actual scores/trends/comments), goal (1 concise sentence), actions (2 to 3 concrete daily workplace habits), and successMeasure (observable behavior/outcome by next monthly review).",
      "- nextStep: 1 simple, concrete action the employee can start today.",
      "- Plain text only, no emojis or marketing buzzwords.",
      `Employee: ${body.employeeName}`,
      `Pre-computed review facts: ${body.statsJson}`,
      `Reviews (newest first, 1-5 scale): ${JSON.stringify(body.reviews)}`,
    ].join("\n");

    const result = await generateGeminiJson({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          overallGoal: { type: "STRING" },
          strength: { type: "STRING" },
          focusAreas: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                dimension: {
                  type: "STRING",
                  enum: ["Output quality", "Attendance", "Teamwork", "Consistency"],
                },
                priority: {
                  type: "STRING",
                  enum: ["high", "medium", "maintain"],
                },
                evidence: { type: "STRING" },
                goal: { type: "STRING" },
                actions: {
                  type: "ARRAY",
                  items: { type: "STRING" },
                },
                successMeasure: { type: "STRING" },
              },
              required: [
                "dimension",
                "priority",
                "evidence",
                "goal",
                "actions",
                "successMeasure",
              ],
            },
          },
          nextStep: { type: "STRING" },
        },
        required: ["overallGoal", "strength", "focusAreas", "nextStep"],
      },
      validate: validateResult,
    });

    return Response.json({
      ...result,
      isLimitedHistory: body.isLimitedHistory,
    });
  } catch (err: unknown) {
    return errorResponse(err);
  }
}
