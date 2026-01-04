import type { NormalizedPatient } from '@/features/patients/patients.types';
import { AGE_RISK_CAP } from '../../../config/constants';

export function assessAgeRisk(patient: NormalizedPatient) {
  if (patient.age >= AGE_RISK_CAP.HIGH_RISK) {
    return 2;
  } else if (patient.age >= AGE_RISK_CAP.MEDIUM) {
    return 1;
  }

  return 0;
}
