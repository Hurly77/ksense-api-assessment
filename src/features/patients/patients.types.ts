export interface RawPatient {
  patient_id: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  blood_pressure: string;
  temperature: number;
  visit_date: string;
  diagnosis: string;
  medications: string;
}

export interface NormalizedPatient {
  patientId: string;
  name: string;
  age: number;
  // U for unknown
  gender: 'M' | 'F' | 'U';
  bloodPressure: { systolic: number; diastolic: number };
  temperature: number;
  visitDate: Date;
  diagnosis: string;
  medications: string;
}

export interface PatientWithQuality extends NormalizedPatient {
  dataQualityScore: number;
  dataQualityIssues: string[];
}

// NOTE: if this types is an API standard response, consider abstracting to a shared location for reuse
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  metadata: {
    timestamp: string;
    version: string;
    requestId: string;
  };
}
