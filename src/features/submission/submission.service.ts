import { httpClient } from '@/lib/http/client';
import { ENDPOINTS } from '@/config/constants';
import type { SubmissionPayload, SubmissionResponse } from './submission.types';
import { logger } from '@/lib/logging/logger';
import fs from 'fs';

export class SubmissionService {
  async submitResults(payload: SubmissionPayload): Promise<SubmissionResponse> {
    let response: SubmissionResponse;

    try {
      logger.info('Submitting results...');
      response = await httpClient.post<SubmissionResponse>(ENDPOINTS.SUBMIT_RESULTS, {
        body: payload,
      });
    } catch (error) {
      logger.error('Error submitting results:', error);
      throw error;
    }

    return response;
  }

  logSubmissionSummary(submission: SubmissionResponse): void {
    const { results } = submission;
    try {
      fs.writeFileSync('submissionResults.json', JSON.stringify(results, null, 2), 'utf-8');
    } catch (error) {
      logger.error('Error writing submission results to file:', error);
      console.log(submission);
    }

    const dynamicLogger = results.status === 'PASS' ? logger.info : logger.error;
    const statusMessage = results.status === 'PASS' ? 'Assessment Passed' : 'Assessment Failed';

    dynamicLogger(`
      ===== ${statusMessage} =====
      Score: ${results.score} (${results.percentage}%)
      High Risk - Correct: ${results.breakdown.high_risk.correct} / Submitted: ${results.breakdown.high_risk.submitted}
      Fever Risk - Correct: ${results.breakdown.fever.correct} / Submitted: ${results.breakdown.fever.submitted}
      Data Quality Issues - Matches: ${results.breakdown.data_quality.matches} / Submitted: ${results.breakdown.data_quality.submitted}
      ============================
      `);
  }
}

export const submissionService = new SubmissionService();
