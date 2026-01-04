export interface RiskFactors {
  highBloodPressure: boolean;
  highTemperature: boolean;
  advancedAge: boolean;
}

export interface RiskScore {
  patientId: string;
  totalScore: number;
  isHighRisk: boolean;
  isFeverRisk: boolean;
  scores: {
    bp: number;
    temperature: number;
    age: number;
  };
}

export type RiskRule = (patient: unknown) => {
  triggered: boolean;
  score: number;
  message: string;
};
