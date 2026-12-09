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

type TrendPayload = {
  employeeName: string;
  factsJson: string | null;
  reviews: ReviewSnippet[];
};

function parseBody(raw: unknown): TrendPayload | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.employeeName !== "string" ||
    !obj.employeeName.trim() ||
    obj.employeeName.trim().length > 100
  ) {
    return null;
  }
  if (!Array.isArray(obj.reviews) || obj.reviews.length < 2 || obj.reviews.length > 3) {
    return null;
  }

  let factsJson: string | null = null;
  if (obj.facts !== undefined) {
    if (typeof obj.facts !== "object" || obj.facts === null || Array.isArray(obj.facts)) {
      return null;
    }
    factsJson = JSON.stringify(obj.facts);
    if (factsJson.length > 2000) {
      return null;
    }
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

  return { employeeName: obj.employeeName.trim(), factsJson, reviews };
}

function validateResult(data: unknown): { summary: string } | null {
  if (typeof data !== "object" || data === null || !("summary" in data)) {
    return null;
  }
  const { summary } = data;
  if (typeof summary !== "string" || summary.trim().length < 10) {
    return null;
  }
  return { summary: summary.trim() };
}

export async function POST(request: Request) {
  try {
    const rawBody = await readJsonBody(request, 16_384);
    const body = parseBody(rawBody);
    if (!body) {
      return Response.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const prompt = [
      "You write a short, factual performance summary of an employee's recent monthly reviews in 2 to 3 plain sentences.",
      "Cover ONLY: what the employee worked on over these reviews, which dimensions improved, declined, or stayed steady, and their current overall standing.",
      "STRICT RULE: Do NOT include coaching advice, action steps, goals, or recommendations for what to do next month. This is a factual overview only.",
      "Do not invent facts or use emojis or bullet points.",
      `Employee: ${body.employeeName}`,
      body.factsJson ? `Pre-computed score facts: ${body.factsJson}` : "",
      `Recent reviews (newest first, scores are 1 to 5): ${JSON.stringify(body.reviews)}`,
    ]
      .filter(Boolean)
      .join("\n");

    const result = await generateGeminiJson({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          summary: { type: "STRING" },
        },
        required: ["summary"],
      },
      validate: validateResult,
    });
    return Response.json(result);
  } catch (err: unknown) {
    return errorResponse(err);
  }
}
