import { errorResponse, generateGeminiJson } from "@/lib/ai/gemini";

type HrPayload = {
  question: string;
  facts: Record<string, unknown>;
};

function parseBody(raw: unknown): HrPayload | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.question !== "string" ||
    !obj.question.trim() ||
    typeof obj.facts !== "object" ||
    obj.facts === null
  ) {
    return null;
  }

  return {
    question: obj.question.trim().slice(0, 500),
    facts: obj.facts as Record<string, unknown>,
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
    "You are an HR assistant helping a manager review monthly team check-ins.",
    "Rules: Answer the manager's question using ONLY the pre-computed facts below. Do not recount, filter differently, or invent names or numbers. Keep the reply concise (1 to 4 plain sentences) with no emojis or markdown headers.",
    `Manager question: ${body.question}`,
    `Pre-computed team facts: ${JSON.stringify(body.facts)}`,
  ].join("\n");

  try {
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
