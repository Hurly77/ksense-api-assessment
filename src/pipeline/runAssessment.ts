import { patientsService } from '@/features/patients/patients.service';
import { riskScoringService } from '@/features/risk-scoring/risk.service';
import { logger } from '@/lib/logging/logger';
import { measureTime } from '@/lib/utils/timing';
import { SubmissionPayload } from '@/features/submission/submission.types';
import { submissionService } from '@/features/submission/submission.service';
import fs from 'fs';

export async function runAssessment({ withSubmission = false } = {}) {
  logger.info('=== Starting Assessment Pipeline ===');

  // Gather patients, Grouped by normalized vs malformed
  const { result, durationMs: patientFetchTime } = await measureTime(async () => {
    return patientsService.batchFetchPatients();
  });

  logger.info(
    `All Patients Fetched in ${patientFetchTime}ms,
    malformed count: ${result.malformedPatients.length},
    normalized count: ${result.normalizedPatients.length}\n`,
  );
  //
  const { normalizedPatients, malformedPatients } = result;
  const malformedPatientIds = malformedPatients.map(({ patient }) => patient.patientId);

  // group patients by High Risk vs Fever Risk
  const { highRiskPatients, feverPatients } = riskScoringService.groupPatientIdByRiskCategory(
    normalizedPatients,
    malformedPatients,
  );

  const submissionPayload: SubmissionPayload = {
    high_risk_patients: highRiskPatients,
    fever_patients: feverPatients,
    data_quality_issues: malformedPatientIds,
  };

  fs.writeFileSync(
    'submission.json',
    JSON.stringify(
      {
        payload: submissionPayload,
        patients: {
          normalizedPatients,
          malformedPatients,
          raw: result.raw,
        },
      },
      null,
      2,
    ),
    'utf-8',
  );

  logger.info('=== Assessment Pipeline Complete ===\n');
  if (withSubmission) {
    logger.info('=== Submitting Assessment Results ===');
    const { result: submissionResult, durationMs: submissionTime } = await measureTime(async () => {
      return submissionService.submitResults(submissionPayload);
    });

    logger.info(`Results Submitted in ${submissionTime}ms\n`);
    submissionService.logSubmissionSummary(submissionResult);
  } else {
    logger.info(`Submission Payload: ${JSON.stringify(submissionPayload, null, 2)}`);
  }
}
