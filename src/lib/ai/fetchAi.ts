export async function postAiJson<T>(
  path: string,
  body: unknown,
  validate: (data: unknown) => T | null,
): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("Couldn't generate this. Try again.");
  }

  const data: unknown = await response.json();
  const validated = validate(data);
  if (validated === null) {
    throw new Error("Couldn't generate this. Try again.");
  }

  return validated;
}
