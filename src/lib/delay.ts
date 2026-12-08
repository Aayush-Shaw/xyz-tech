export const MIN_LOADING_MS = 1000;

export async function withMinDelay<T>(
  work: Promise<T>,
  ms: number = MIN_LOADING_MS,
): Promise<T> {
  const [result] = await Promise.all([
    work,
    new Promise<void>((resolve) => setTimeout(resolve, ms)),
  ]);
  return result;
}
