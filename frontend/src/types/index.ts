// --- User types ---
export interface User {
  id: number;
  email: string;
  username: string;
  role: 'user' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// --- Audit types ---
export type StrengthLabel = 'very-weak' | 'weak' | 'moderate' | 'strong' | 'very-strong';

export interface DetectedPattern {
  type: string;
  pattern: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface PasswordAnalysis {
  score: number;
  strength: StrengthLabel;
  entropy: number;
  length: number;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigits: boolean;
  hasSpecial: boolean;
  isCommonPassword: boolean;
  breachCount: number;
  warnings: string[];
  suggestions: string[];
  crackTimeSeconds: number;
  charsetSize: number;
  patterns: DetectedPattern[];
}

export interface BreachResult {
  isCompromised: boolean;
  breachCount: number;
  details: string[];
}

export interface ComplianceRequirement {
  id: string;
  description: string;
  passed: boolean;
  details: string;
}

export interface ComplianceResult {
  standard: string;
  name: string;
  passed: boolean;
  score: number;
  requirements: ComplianceRequirement[];
}

export interface AuditResponse {
  id: number;
  analysis: PasswordAnalysis;
  breach: BreachResult;
  compliance: ComplianceResult[];
}

export interface AuditHistoryRecord {
  id: number;
  user_id: number;
  target_id: number | null;
  target_name: string | null;
  password_label: string | null;
  score: number;
  strength: StrengthLabel;
  entropy: number;
  length: number;
  has_uppercase: number;
  has_lowercase: number;
  has_digits: number;
  has_special: number;
  is_common_password: number;
  is_compromised: number;
  breach_count: number;
  warnings: string[];
  suggestions: string[];
  compliance_nist: number;
  compliance_cis: number;
  compliance_pci: number;
  crack_time_seconds: number;
  created_at: string;
}

export interface BulkAuditResponse {
  total: number;
  averageScore: number;
  weakPasswords: number;
  strongPasswords: number;
  compromisedPasswords: number;
  results: Array<{
    id: number;
    label: string | null;
    analysis: PasswordAnalysis;
    breach: BreachResult;
    compliance: ComplianceResult[];
  }>;
}

export interface PaginatedResponse<T> {
  records?: T[];
  users?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// --- Stats types ---
export interface AuditStats {
  totalAudits: number;
  averageScore: number;
  scoreDistribution: {
    very_weak: number;
    weak: number;
    moderate: number;
    strong: number;
    very_strong: number;
  };
  compromisedCount: number;
  recentAudits: Array<{
    id: number;
    score: number;
    strength: StrengthLabel;
    password_label: string | null;
    created_at: string;
  }>;
  compliancePassRate: {
    nist_pass: number;
    cis_pass: number;
    pci_pass: number;
  };
}

// --- Compliance types ---
export interface ComplianceReport {
  summary: {
    overallStatus: 'pass' | 'fail';
    overallScore: number;
    passedStandards: number;
    totalStandards: number;
    passwordStrength: StrengthLabel;
    passwordScore: number;
    entropy: number;
  };
  standards: ComplianceResult[];
  failedRequirements: Array<{
    standard: string;
    requirement: string;
    details: string;
  }>;
  recommendations: string[];
}

// --- API Error ---
export interface ApiError {
  error: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}
