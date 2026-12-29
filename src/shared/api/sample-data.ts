/** Set by the BFF on every answer made up of, or mixed with, invented rows (ADR 0013). */
export const SAMPLE_DATA_HEADER = "X-Sample-Data";

const samplePaths = new Set<string>();
const listeners = new Set<() => void>();

/** Called for each read, so a path stops counting as sample once the backend answers it. */
export function recordSampleData(path: string, isSample: boolean) {
  if (samplePaths.has(path) === isSample) return;
  if (isSample) samplePaths.add(path);
  else samplePaths.delete(path);
  listeners.forEach((listener) => listener());
}

export const hasSampleData = (path: string) => samplePaths.has(path);

export function subscribeSampleData(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
