export interface TimingResult<T> {
  result: T;
  durationMs: number;
}

export interface RetryOptions<T> {
  callback: () => Promise<T>;
  shouldRetry: (result: T) => { retry: boolean; delayMs?: number };
  maxRetries: number;
}

export async function measureTime<T>(fn: () => Promise<T>): Promise<TimingResult<T>> {
  const startTime = performance.now();
  const result = await fn();
  const endTime = performance.now();
  const durationMs = endTime - startTime;

  return { result, durationMs };
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class Timer {
  private startTime: number = 0;

  start() {
    this.startTime = Date.now();
  }

  elapsed(): number {
    return Date.now() - this.startTime;
  }

  reset() {
    this.startTime = Date.now();
  }
}
