import { errorResponse, generateGeminiJson, readJsonBody } from "@/lib/ai/gemini";

type HrPayload = {
  question: string;
  factsJson: string;
};

function parseBody(raw: unknown): HrPayload | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.question !== "string" ||
    !obj.question.trim() ||
    obj.question.trim().length > 500 ||
    typeof obj.facts !== "object" ||
    obj.facts === null ||
    Array.isArray(obj.facts)
  ) {
    return null;
  }

  const factsJson = JSON.stringify(obj.facts);
  if (factsJson.length > 24_000) {
    return null;
  }

  return {
    question: obj.question.trim(),
    factsJson,
  };
}

function validateResult(data: unknown): { answer: string } | null {
  if (typeof data !== "object" || data === null || !("answer" in data)) {
    return null;
  }
  const { answer } = data;
  if (typeof answer !== "string" || answer.trim().length === 0) {
    return null;
  }
  return { answer: answer.trim() };
}

export async function POST(request: Request) {
  try {
    const rawBody = await readJsonBody(request, 32_768);
    const body = parseBody(rawBody);
    if (!body) {
      return Response.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const prompt = [
      "You are an HR assistant helping a manager review monthly team check-ins.",
      "Rules: Answer the manager's question using ONLY the pre-computed facts below. Do not recount, filter differently, or invent names or numbers. Keep the reply concise (1 to 4 plain sentences) with no emojis or markdown headers.",
      `Manager question: ${body.question}`,
      `Pre-computed team facts: ${body.factsJson}`,
    ].join("\n");

    const result = await generateGeminiJson({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          answer: { type: "STRING" },
        },
        required: ["answer"],
      },
      validate: validateResult,
    });
    return Response.json(result);
  } catch (err: unknown) {
    return errorResponse(err);
  }
}
