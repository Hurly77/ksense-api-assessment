import type { NormalizedPatient } from '@/features/patients/patients.types';
import { BP_RISK_CAP } from '@/config/constants';

export function assessBloodPressureRisk(patient: NormalizedPatient) {
  const patientBPSystolic = patient.bloodPressure?.systolic ?? 0;
  const patientBPDiastolic = patient.bloodPressure?.diastolic ?? 0;

  if (
    patientBPDiastolic >= BP_RISK_CAP.STAGE_2_HYPERTENSION.diastolic ||
    patientBPSystolic >= BP_RISK_CAP.STAGE_2_HYPERTENSION.systolic
  ) {
    return 3;
  } else if (
    patientBPDiastolic >= BP_RISK_CAP.STAGE_1_HYPERTENSION.diastolic ||
    patientBPSystolic >= BP_RISK_CAP.STAGE_1_HYPERTENSION.systolic
  ) {
    return 2;
  } else if (
    patientBPDiastolic >= BP_RISK_CAP.ELEVATED.diastolic ||
    patientBPSystolic >= BP_RISK_CAP.ELEVATED.systolic
  ) {
    return 1;
  }
  return 0;
}
