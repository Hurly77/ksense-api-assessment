// API Endpoints
export const ENDPOINTS = {
  PATIENTS: '/patients',
  SUBMIT_RESULTS: '/submit-assessment',
} as const;

// Risk Score Thresholds

export const BP_RISK_CAP = {
  NORMAL: { systolic: 119, diastolic: 79 }, // <120/<80
  ELEVATED: { systolic: 129, diastolic: 84 }, // 120-129/<80
  STAGE_1_HYPERTENSION: { systolic: 139, diastolic: 89 }, // 130-139/80-89
  STAGE_2_HYPERTENSION: { systolic: 180, diastolic: 120 }, // 140+/90+
};

export const AGE_RISK_CAP = {
  LOW: 39, // up to 39
  MEDIUM: 65, // over 40 - 65
  HIGH_RISK: 66, // over 65 i.e 66+
};

export const TEMPERATURE_RISK_CAP = {
  NORMAL: 99.5, // <=99.5°F
  LOW_FEVER: 100.9, // 99.6°F - 100.9°F
  HIGH_FEVER: 101.0, // >=101.0°F+
};

// Data Quality
export const QUALITY_WEIGHTS = {
  MISSING_FIELD: -10,
  INVALID_FORMAT: -5,
  OUT_OF_RANGE: -3,
} as const;

// HTTP
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
} as const;
