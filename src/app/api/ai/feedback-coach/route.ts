import { errorResponse, generateGeminiJson } from "@/lib/ai/gemini";

type CoachPayload = {
  employeeName: string;
  outputQuality: number | null;
  attendance: number | null;
  teamwork: number | null;
  comment: string;
};

function isOptionalScore(value: unknown): value is number | null {
  return (
    value === null ||
    (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5)
  );
}

function parseBody(raw: unknown): CoachPayload | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.employeeName !== "string" ||
    !obj.employeeName.trim() ||
    !isOptionalScore(obj.outputQuality) ||
    !isOptionalScore(obj.attendance) ||
    !isOptionalScore(obj.teamwork) ||
    typeof obj.comment !== "string" ||
    obj.comment.trim().length < 10
  ) {
    return null;
  }

  return {
    employeeName: obj.employeeName.trim(),
    outputQuality: obj.outputQuality,
    attendance: obj.attendance,
    teamwork: obj.teamwork,
    comment: obj.comment.trim().slice(0, 500),
  };
}

function validateResult(data: unknown): { improved: string; tips: string[] } | null {
  if (typeof data !== "object" || data === null) {
    return null;
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.improved !== "string" || obj.improved.trim().length < 10) {
    return null;
  }
  if (!Array.isArray(obj.tips)) {
    return null;
  }
  const tips = obj.tips
    .filter((tip): tip is string => typeof tip === "string" && tip.trim().length > 0)
    .map((tip) => tip.trim())
    .slice(0, 3);

  return {
    improved: obj.improved.trim().slice(0, 500),
    tips,
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const body = parseBody(rawBody);
  if (!body) {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const prompt = [
    "You are a practical feedback coach helping a manager write clearer monthly performance comments.",
    "Rewrite the manager's draft comment so it sounds like a real, thoughtful manager: specific, grounded in their draft and scores, 1 to 3 sentences, under 450 characters. Do not invent fake project names.",
    "Also provide up to 3 short coaching tips (one short sentence each) on how to make the comment even more concrete.",
    `Employee: ${body.employeeName}`,
    `Scores (1-5, null if not selected yet): Output quality=${body.outputQuality}, Attendance=${body.attendance}, Teamwork=${body.teamwork}`,
    `Draft comment: ${body.comment}`,
  ].join("\n");

  try {
    const result = await generateGeminiJson({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          improved: { type: "STRING" },
          tips: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
        },
        required: ["improved", "tips"],
      },
      validate: validateResult,
    });
    return Response.json(result);
  } catch (err: unknown) {
    return errorResponse(err);
  }
}
