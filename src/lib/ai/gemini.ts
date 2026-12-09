const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_TIMEOUT_MS = 15_000;

class GeminiApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

export function isScoreNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

export async function readJsonBody(
  request: Request,
  maxBytes: number = 16_384,
): Promise<unknown> {
  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new GeminiApiError(413, "Request payload is too large.");
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    throw new GeminiApiError(400, "Invalid JSON body.");
  }
}

function extractCandidateText(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null || !("candidates" in payload)) {
    return null;
  }
  const { candidates } = payload;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }
  const first: unknown = candidates[0];
  if (typeof first !== "object" || first === null || !("content" in first)) {
    return null;
  }
  const { content } = first;
  if (typeof content !== "object" || content === null || !("parts" in content)) {
    return null;
  }
  const { parts } = content;
  if (!Array.isArray(parts) || parts.length === 0) {
    return null;
  }
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part: unknown = parts[i];
    if (
      typeof part === "object" &&
      part !== null &&
      !("thought" in part && part.thought === true) &&
      "text" in part &&
      typeof part.text === "string"
    ) {
      return part.text;
    }
  }
  return null;
}

async function callGemini(
  endpoint: string,
  apiKey: string,
  body: string,
): Promise<Response> {
  try {
    return await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body,
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }
}

export async function generateGeminiJson<T>(options: {
  prompt: string;
  schema: Record<string, unknown>;
  validate: (data: unknown) => T | null;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiApiError(500, "AI service is not configured.");
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const requestBody = JSON.stringify({
    contents: [
      {
        parts: [{ text: options.prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: options.schema,
      temperature: 0.3,
    },
  });

  let response = await callGemini(endpoint, apiKey, requestBody);
  if (response.status === 503) {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    response = await callGemini(endpoint, apiKey, requestBody);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new GeminiApiError(429, "Rate limit reached. Try again shortly.");
    }
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  const rawText = extractCandidateText(payload);
  if (!rawText) {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  const validated = options.validate(parsed);
  if (validated === null) {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  return validated;
}

export function errorResponse(err: unknown): Response {
  if (err instanceof GeminiApiError) {
    return Response.json({ error: err.message }, { status: err.status });
  }
  return Response.json(
    { error: "Couldn't generate this. Try again." },
    { status: 500 },
  );
}
