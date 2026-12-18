export type BatchResult<T> = { item: T; error: unknown };

/**
 * Sends many small requests a few at a time and keeps going after a failure,
 * because the backend has no bulk endpoint. Returns the items that failed.
 */
export async function runBatch<T>(
  items: readonly T[],
  worker: (item: T) => Promise<unknown>,
  onProgress?: (done: number) => void,
  concurrency = 4,
): Promise<BatchResult<T>[]> {
  const failures: BatchResult<T>[] = [];
  let next = 0;
  let done = 0;
  const run = async () => {
    while (next < items.length) {
      const item = items[next++];
      try {
        await worker(item);
      } catch (error) {
        failures.push({ item, error });
      }
      onProgress?.(++done);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return failures;
}
