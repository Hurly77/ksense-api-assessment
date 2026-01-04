import { httpClient } from '@/lib/http/client';
import { withRetry } from '@/lib/http/retry';
import { ENDPOINTS } from '@/config/constants';
import type { PaginatedResponse, RawPatient } from './patients.types';
import { logger } from '@/lib/logging/logger';
import { HttpError, InternalServerError, ServiceUnavailableError, TooManyRequestsError } from '@/lib/http/errors';
import { normalizePatients } from './normalize';

export class PatientsService {
  async fetchPatients({ limit = 20, page = 1 }: { limit?: number; page?: number }) {
    const responseOptions = { params: { limit, page } };

    try {
      // Use withRetry to handle retries for transient errors
      const result = await withRetry({
        maxRetries: 3,

        callback: async () => {
          try {
            return await httpClient.get<PaginatedResponse<RawPatient>>(ENDPOINTS.PATIENTS, responseOptions);
          } catch (error) {
            // If the error is acceptable for retry, return it
            if (
              error instanceof TooManyRequestsError ||
              error instanceof InternalServerError ||
              error instanceof ServiceUnavailableError
            ) {
              // returns The error only when it's acceptable for a retry
              return error;
            }
            throw error;
          }
        },
        shouldRetry: (result) => {
          // Determine if we should retry based on the type of error
          if (result instanceof TooManyRequestsError) {
            logger.warn(`Rate limited when fetching patients, retrying..., ${result.retryAfter}s`);
            return { retry: true, delayMs: (result.retryAfter || 1) * 1000 };
          } else if (result instanceof InternalServerError || result instanceof ServiceUnavailableError) {
            return { retry: true, delayMs: 3000 };
          }
          return { retry: false, delayMs: 0 };
        },
      });

      // regardless of retry outcome, we still want to throw if we ended up with an error
      if (result instanceof HttpError) throw result;

      return result;
    } catch (error) {
      logger.error('Error fetching patients:', error);
      throw error;
    }
  }

  async batchFetchPatients() {
    logger.info('Fetching patients in batches...');
    const PAGE_SIZE = 20;
    const firstPage = await this.fetchPatients({ limit: PAGE_SIZE, page: 1 });

    const totalPages = firstPage.pagination.totalPages;

    // const patientMap = new Map<string, PaginatedResponse<RawPatient>>();
    const responses = [firstPage];

    for (let page = 2; page <= totalPages; page++) {
      const currentPage = await this.fetchPatients({ limit: PAGE_SIZE, page });
      responses.push(currentPage);
    }
    const rawPatients = await Promise.all(
      responses.flatMap((page) => {
        console.log('Fetched: ', page.pagination);
        return page.data;
      }),
    );

    const result = normalizePatients(rawPatients);
    logger.info(
      `
      Total patients ${rawPatients.length}
      Normalized: ${result.normalizedPatients.length},
      Malformed: ${result.malformedPatients.length}
      `,
    );
    return { ...result, raw: rawPatients };
  }
}

export const patientsService = new PatientsService();
