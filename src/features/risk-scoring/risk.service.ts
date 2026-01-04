import type { NormalizedPatient } from '../patients/patients.types';
import type { RiskScore } from './risk.types';
import { assessBloodPressureRisk } from './rules/bloodPressure';
import { assessTemperatureRisk } from './rules/temperature';
import { assessAgeRisk } from './rules/age';
import { logger } from '@/lib/logging/logger';

export class RiskScoringService {
  calculateRiskScore(patient: NormalizedPatient, malformedFields: string[] = []): RiskScore {
    logger.debug(`Calculating risk score for patient ${patient.patientId}`);
    const shouldSkipBpRisk = malformedFields.includes('blood_pressure');
    const shouldSkipTempRisk = malformedFields.includes('temperature');
    const shouldSkipAgeRisk = malformedFields.includes('age');

    const bpRisk = shouldSkipBpRisk ? 0 : assessBloodPressureRisk(patient);
    const tempRisk = shouldSkipTempRisk ? 0 : assessTemperatureRisk(patient);
    const ageRisk = shouldSkipAgeRisk ? 0 : assessAgeRisk(patient);
    const totalScore = bpRisk + tempRisk + ageRisk;

    return {
      patientId: patient.patientId,
      totalScore,
      isHighRisk: totalScore >= 4,
      isFeverRisk: tempRisk > 0,
      scores: {
        bp: bpRisk,
        temperature: tempRisk,
        age: ageRisk,
      },
    };
  }

  groupPatientIdByRiskCategory(
    patients: NormalizedPatient[],
    malformedPatients: { patient: NormalizedPatient; malformedFields: string[] }[],
  ): {
    highRiskPatients: string[];
    feverPatients: string[];
    noRiskPatients: string[];
  } {
    const highRiskPatients: string[] = [];
    const feverPatients: string[] = [];
    const noRiskPatients: string[] = [];

    patients.forEach((patient) => {
      const riskScore = this.calculateRiskScore(patient);
      if (riskScore.isHighRisk) highRiskPatients.push(patient.patientId);
      if (riskScore.isFeverRisk) feverPatients.push(patient.patientId);
      if (!riskScore.isHighRisk && !riskScore.isFeverRisk) noRiskPatients.push(patient.patientId);
    });

    malformedPatients.forEach(({ patient, malformedFields }) => {
      const riskScore = this.calculateRiskScore(patient, malformedFields);
      if (riskScore.isHighRisk) highRiskPatients.push(patient.patientId);
      if (riskScore.isFeverRisk) feverPatients.push(patient.patientId);
      if (!riskScore.isHighRisk && !riskScore.isFeverRisk) noRiskPatients.push(patient.patientId);
    });

    return {
      highRiskPatients,
      feverPatients,
      noRiskPatients,
    };
  }
}

export const riskScoringService = new RiskScoringService();
