import { logger } from '@/lib/logging/logger';
import { loadEnv } from '@/config/env';
import { runAssessment } from './pipeline/runAssessment';

async function main() {
  const shouldSubmitAssessment = process.argv.includes('--submit');

  try {
    loadEnv();
    logger.info('Starting DemoMed Assessment...');
    // Runs assessment with optional submission
    await runAssessment({ withSubmission: shouldSubmitAssessment });

    logger.info('Assessment completed successfully');
  } catch (error) {
    logger.error('Assessment failed:', error);
    process.exit(1);
  }
}

main();
