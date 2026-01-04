import type { NormalizedPatient } from '@/features/patients/patients.types';
import { TEMPERATURE_RISK_CAP } from '../../../config/constants';

export function assessTemperatureRisk(patient: NormalizedPatient) {
  const patientTemp = patient.temperature;

  if (patientTemp >= TEMPERATURE_RISK_CAP.HIGH_FEVER) {
    return 2;
  } else if (patientTemp >= TEMPERATURE_RISK_CAP.LOW_FEVER) {
    return 1;
  }
  return 0;
}
