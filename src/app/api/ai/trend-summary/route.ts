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

  return { employeeName: obj.employeeName.trim(), reviews };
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
      "You summarize monthly performance reviews for an employee in 2 to 3 plain, direct sentences.",
      "Rules: Mention what improved, what dropped (if anything), and one clear area to focus on next. Speak in second person or refer to the employee by first name naturally. No emojis, no bullet points, no marketing language.",
      `Employee: ${body.employeeName}`,
      `Recent reviews (newest first, scores are 1 to 5): ${JSON.stringify(body.reviews)}`,
    ].join("\n");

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
