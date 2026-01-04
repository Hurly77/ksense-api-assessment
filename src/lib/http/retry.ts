import { sleep } from '@/lib/utils/timing';

export interface RetryOptions<T> {
  callback: () => Promise<T>;
  shouldRetry: (result: T) => { retry: boolean; delayMs?: number };
  maxRetries: number;
}

/**
 *
 * @param {object} options - Retry options
 * @param {function} options.callback - The async function to execute
 * @param {function} options.shouldRetry - Function to determine if a retry is needed based on the result
 * @param {number} options.maxRetries - Maximum number of retry attempts
 * @param {number} attempt - Current attempt count (used internally for recursion)
 * @returns {Promise<T>} - The result of the callback function
 * @example
 * const result = await withRetry({
 *   callback: async () => { ... },
 *   shouldRetry: (result) => ({ retry: true/false, delayMs: 1000 }),
 *   maxRetries: 5,
 * });
 */
export async function withRetry<T>(options: RetryOptions<T>, attempt = 0): Promise<T> {
  const { callback, shouldRetry, maxRetries } = options;

  if (!Number.isFinite(maxRetries) || maxRetries < 0) {
    throw new Error('maxRetries must be a non-negative finite number');
  }

  const result = await callback();
  const { retry, delayMs } = shouldRetry(result);

  if (retry && attempt < maxRetries) {
    await sleep(delayMs ?? 1000);
    return await withRetry(options, attempt + 1);
  }
  return result;
}
