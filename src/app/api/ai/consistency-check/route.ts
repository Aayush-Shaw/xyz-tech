import { errorResponse, generateGeminiJson } from "@/lib/ai/gemini";

type ConsistencyPayload = {
  outputQuality: number;
  attendance: number;
  teamwork: number;
  comment: string;
};

function isScoreNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

function parseBody(raw: unknown): ConsistencyPayload | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    !isScoreNumber(obj.outputQuality) ||
    !isScoreNumber(obj.attendance) ||
    !isScoreNumber(obj.teamwork) ||
    typeof obj.comment !== "string" ||
    obj.comment.trim().length < 10
  ) {
    return null;
  }

  return {
    outputQuality: obj.outputQuality,
    attendance: obj.attendance,
    teamwork: obj.teamwork,
    comment: obj.comment.trim().slice(0, 500),
  };
}

function validateResult(
  data: unknown,
): { isConsistent: boolean; message: string | null } | null {
  if (typeof data !== "object" || data === null) {
    return null;
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.isConsistent !== "boolean") {
    return null;
  }
  if (obj.isConsistent) {
    return { isConsistent: true, message: null };
  }
  if (typeof obj.message !== "string" || obj.message.trim().length < 5) {
    return null;
  }
  return { isConsistent: false, message: obj.message.trim() };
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
    "Check whether a manager's numeric review scores (1 = Needs work, 5 = Excellent) are consistent with their written comment.",
    "Only flag a clear contradiction (for example, high scores like 4 or 5 alongside complaints about missed deadlines, absences, or poor teamwork; or low scores like 1 or 2 alongside purely positive praise).",
    "Balanced feedback with high/moderate scores and a small minor suggestion is consistent (isConsistent: true, message: null).",
    "When inconsistent, set isConsistent to false and write one concise sentence explaining the mismatch.",
    `Scores: Output quality=${body.outputQuality}, Attendance=${body.attendance}, Teamwork=${body.teamwork}`,
    `Comment: ${body.comment}`,
  ].join("\n");

  try {
    const result = await generateGeminiJson({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          isConsistent: { type: "BOOLEAN" },
          message: { type: "STRING", nullable: true },
        },
        required: ["isConsistent"],
      },
      validate: validateResult,
    });
    return Response.json(result);
  } catch (err: unknown) {
    return errorResponse(err);
  }
}
