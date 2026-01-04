export interface SubmissionPayload {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface SubmissionBreakdown {
  score: number;
  max: number;
  correct: number;
  submitted: number;
  matches: number;
}

export interface SubmissionResponse {
  success: boolean;
  message: string;
  results: {
    score: number;
    percentage: number;
    status: 'PASS' | 'FAIL';
    breakdown: {
      high_risk: SubmissionBreakdown;
      fever: SubmissionBreakdown;
      data_quality: SubmissionBreakdown;
    };
  };
  feedback: {
    strengths: string[];
    issues: string[];
  };
  attempt_number: number;
  remaining_attempts: number;
  is_personal_best: boolean;
  can_resubmit: boolean;
  submissionId: string;
}
