import type { RawPatient, NormalizedPatient } from './patients.types';
import { logger } from '@/lib/logging/logger';

import zod from 'zod';

// ZOD schema for validating raw patient fields
export const patientFieldSchema = zod.object({
  patient_id: zod.string().regex(/^DEMO\d{0,}$/),
  name: zod.string(),
  age: zod.number().min(0).max(130),
  gender: zod.enum(['M', 'F']),
  blood_pressure: zod.string().regex(/^\d{2,3}\/\d{2,3}$/), // format "120/80"
  temperature: zod.number(),
  visit_date: zod.string(), // format "YYYY-MM-DD"
  diagnosis: zod.string(),
  medications: zod.string(), // comma-separated "med1 50mg, med2 100mg"
});

// Normalize a batch of patient records into Standardized format
export function normalizePatients(rawPatients: RawPatient[]): {
  normalizedPatients: NormalizedPatient[];
  malformedPatients: { patient: NormalizedPatient; malformedFields: string[] }[];
} {
  const normalizedPatients: NormalizedPatient[] = [];
  const malformedPatients: { patient: NormalizedPatient; malformedFields: string[] }[] = [];

  rawPatients.forEach((raw: RawPatient | undefined) => {
    try {
      // Zod with throw an error if validation doesn't match the schema
      // This way we can catch and log malformed records
      const parsedResult = patientFieldSchema.parse(raw);
      const normalized = normalizePatient(parsedResult);
      normalizedPatients.push(normalized);
    } catch (error) {
      if (error instanceof zod.ZodError) {
        // collect the malformed fields for logging and later processing
        const malformedFields = error.issues.map(({ path }) => path).flat() as string[];

        logger.error(`ZOD Error patient ${raw?.patient_id || 'No Patient ID'}: ${error}`);
        // Here we want to group malformed patients separately but still normalize with best-effort defaults
        if (raw) malformedPatients.push({ patient: normalizeMalformedPatient(raw, malformedFields), malformedFields });
      } else logger.error(`Unknown error normalizing patient ${raw?.patient_id}: ${error}`);
    }
  });

  return {
    normalizedPatients,
    malformedPatients,
  };
}

// Normalize a single patient record into Standardized format
export function normalizePatient(raw: RawPatient): NormalizedPatient {
  logger.debug(`Normalizing patient ${raw.patient_id}`);
  if (!raw) throw new Error('Invalid raw patient data');

  return {
    patientId: raw.patient_id,
    name: raw.name || 'Unknown',
    age: raw.age,
    gender: raw.gender,
    bloodPressure: normalizeBloodPressure(raw.blood_pressure),
    temperature: raw.temperature,
    visitDate: normalizeVisitDate(raw.visit_date),
    diagnosis: raw.diagnosis || 'Not Provided',
    medications: raw.medications,
  };
}

// Normalize malformed raw patient data with best-effort defaults
export function normalizeMalformedPatient(raw: RawPatient, malformedFields: string[]): NormalizedPatient {
  const patient = {
    patientId: raw.patient_id,
    name: raw.name || 'John, Doe',
    // Idea is the -1 is still an integer but indicates missing/invalid age
    // and could be later replaced by by "Unknown" or null as to keep type consistency
    age: malformedFields.includes('age') ? -1 : raw.age,

    gender: malformedFields.includes('gender') ? ('U' as const) : raw.gender,
    bloodPressure: malformedFields.includes('blood_pressure')
      ? { systolic: -1, diastolic: -1 }
      : normalizeBloodPressure(raw.blood_pressure),
    temperature: malformedFields.includes('temperature') ? -1 : raw.temperature,
    visitDate: malformedFields.includes('visit_date') ? new Date(0) : normalizeVisitDate(raw.visit_date),
    diagnosis: malformedFields.includes('diagnosis') ? 'Not Provided' : raw.diagnosis,
    medications: malformedFields.includes('medications') ? 'Not Provided' : raw.medications,
  };

  return patient;
}

// blood pressure format is "systolic/diastolic", e.g. "120/80"
export function normalizeBloodPressure(bp: string): { systolic: number; diastolic: number } {
  const bpPattern = /^(\d{2,3})\/(\d{2,3})$/;

  if (!bpPattern.test(bp || '')) {
    throw new Error(`Invalid blood pressure format: ${bp}`);
  } else if (bp && bpPattern.test(bp)) {
    const [systolic, diastolic] = bp?.split('/').map((num) => parseInt(num, 10)) || [];
    return { systolic, diastolic };
  }
  return { systolic: 0, diastolic: 0 };
}

// date format is express as 'YYYY-MM-DD'
export function normalizeVisitDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map((part) => parseInt(part, 10));

  return new Date(year, month - 1, day);
}
