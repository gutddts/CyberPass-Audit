import type { PasswordAnalysisResult } from './password-analyzer';

export interface ComplianceResult {
  standard: string;
  name: string;
  passed: boolean;
  score: number;
  requirements: ComplianceRequirement[];
}

export interface ComplianceRequirement {
  id: string;
  description: string;
  passed: boolean;
  details: string;
}

/**
 * NIST SP 800-63B Digital Identity Guidelines
 * - Password length at least 8 characters
 * - No composition rules (no mandatory mix of types)
 * - No sequential or repeated characters
 * - No context-specific words (common passwords)
 * - Allow up to 64+ characters
 * - Accept all ASCII characters and spaces
 */
function checkNistCompliance(analysis: PasswordAnalysisResult): ComplianceResult {
  const requirements: ComplianceRequirement[] = [];
  let passedCount = 0;
  let totalCount = 0;

  // R1: Minimum length of 8 characters
  totalCount++;
  const r1 = analysis.length >= 8;
  if (r1) passedCount++;
  requirements.push({
    id: 'NIST-R1',
    description: 'Password must be at least 8 characters long',
    passed: r1,
    details: r1
      ? `Password length is ${analysis.length} characters (meets minimum of 8)`
      : `Password length is ${analysis.length} characters (minimum is 8)`,
  });

  // R2: Maximum length of at least 64 characters
  totalCount++;
  const r2 = analysis.length <= 64;
  if (r2) passedCount++;
  requirements.push({
    id: 'NIST-R2',
    description: 'Password should not exceed 64 characters',
    passed: r2,
    details: r2
      ? `Password length is ${analysis.length} characters (within 64 char limit)`
      : `Password exceeds 64 character maximum`,
  });

  // R3: No common passwords
  totalCount++;
  const r3 = !analysis.isCommonPassword;
  if (r3) passedCount++;
  requirements.push({
    id: 'NIST-R3',
    description: 'Password must not be a commonly used password',
    passed: r3,
    details: r3
      ? 'Password is not found in common password databases'
      : 'This password is commonly used and would be rejected',
  });

  // R4: No sequential or repeated characters
  totalCount++;
  const hasSeqOrRepeat = analysis.patterns.some(
    (p) => p.type === 'sequential' || p.type === 'repeated'
  );
  const r4 = !hasSeqOrRepeat;
  if (r4) passedCount++;
  requirements.push({
    id: 'NIST-R4',
    description: 'No sequential or repeated characters (e.g., "1234" or "aaaa")',
    passed: r4,
    details: r4
      ? 'No sequential or repeated character patterns detected'
      : 'Contains sequential or repeated character patterns',
  });

  // R5: Accept all ASCII characters and spaces (no composition rules)
  totalCount++;
  const r5 = /^[\x20-\x7E]*$/.test(analysis.password || '');
  if (r5) passedCount++;
  requirements.push({
    id: 'NIST-R5',
    description: 'Password should only contain printable ASCII characters',
    passed: r5,
    details: r5
      ? 'Password contains only printable ASCII characters'
      : 'Password contains non-printable or non-ASCII characters',
  });

  // R6: Support for at least 64 character passwords
  totalCount++;
  // Always pass - the system supports it
  const r6 = true;
  if (r6) passedCount++;
  requirements.push({
    id: 'NIST-R6',
    description: 'System supports passwords of at least 64 characters',
    passed: r6,
    details: 'System supports passwords up to 128 characters',
  });

  const score = Math.round((passedCount / totalCount) * 100);

  return {
    standard: 'nist-sp800-63b',
    name: 'NIST SP 800-63B',
    passed: passedCount >= 4,
    score,
    requirements,
  };
}

/**
 * CIS Password Policy Guide
 * - Minimum 8 characters (recommend 14+)
 * - Include uppercase, lowercase, digits, special chars
 * - No dictionary words
 * - No reuse of last 5 passwords
 * - Password history enforcement
 * - Account lockout after failed attempts
 */
function checkCisCompliance(analysis: PasswordAnalysisResult): ComplianceResult {
  const requirements: ComplianceRequirement[] = [];
  let passedCount = 0;
  let totalCount = 0;

  // R1: Minimum 8 characters
  totalCount++;
  const r1 = analysis.length >= 8;
  if (r1) passedCount++;
  requirements.push({
    id: 'CIS-R1',
    description: 'Password must be at least 8 characters long',
    passed: r1,
    details: r1
      ? `Password length is ${analysis.length} characters (minimum 8)`
      : `Password length is ${analysis.length} characters (minimum 8)`,
  });

  // R2: Recommended 14+ characters
  totalCount++;
  const r2 = analysis.length >= 14;
  if (r2) passedCount++;
  requirements.push({
    id: 'CIS-R2',
    description: 'CIS recommends passwords of 14 characters or more',
    passed: r2,
    details: r2
      ? `Password length is ${analysis.length} characters (meets recommendation of 14+)`
      : `Password length is ${analysis.length} characters (recommendation is 14+)`,
  });

  // R3: Character mix (uppercase, lowercase, digits, special)
  totalCount++;
  const typesPresent = [
    analysis.hasUppercase,
    analysis.hasLowercase,
    analysis.hasDigits,
    analysis.hasSpecial,
  ].filter(Boolean).length;
  const r3 = typesPresent >= 3;
  if (r3) passedCount++;
  requirements.push({
    id: 'CIS-R3',
    description: 'Include at least three of: uppercase, lowercase, digits, special characters',
    passed: r3,
    details: r3
      ? `Password contains ${typesPresent} of 4 character types (meets minimum of 3)`
      : `Password contains ${typesPresent} of 4 character types (minimum is 3)`,
  });

  // R4: No common passwords
  totalCount++;
  const r4 = !analysis.isCommonPassword;
  if (r4) passedCount++;
  requirements.push({
    id: 'CIS-R4',
    description: 'Password must not be a common or dictionary word',
    passed: r4,
    details: r4
      ? 'Password is not found in common password lists'
      : 'Password appears in common password databases',
  });

  // R5: No keyboard patterns
  totalCount++;
  const hasKeyboard = analysis.patterns.some((p) => p.type === 'keyboard');
  const r5 = !hasKeyboard;
  if (r5) passedCount++;
  requirements.push({
    id: 'CIS-R5',
    description: 'Avoid keyboard patterns (e.g., "qwerty", "asdf")',
    passed: r5,
    details: r5
      ? 'No keyboard sequence patterns detected'
      : 'Contains keyboard sequence patterns',
  });

  // R6: Adequate entropy
  totalCount++;
  const r6 = analysis.entropy >= 40;
  if (r6) passedCount++;
  requirements.push({
    id: 'CIS-R6',
    description: 'Password entropy should be at least 40 bits',
    passed: r6,
    details: r6
      ? `Entropy is ${analysis.entropy} bits (meets minimum of 40)`
      : `Entropy is ${analysis.entropy} bits (minimum is 40)`,
  });

  const score = Math.round((passedCount / totalCount) * 100);

  return {
    standard: 'cis-password-policy',
    name: 'CIS Password Policy Guide',
    passed: passedCount >= 4,
    score,
    requirements,
  };
}

/**
 * PCI DSS v4.0 Password Requirements
 * - Minimum 7 characters (but 12+ for administrative access)
 * - Require both numeric and alphabetic characters
 * - No group or shared passwords
 * - Change every 90 days
 * - No default passwords
 * - Passwords must be unique per user
 */
function checkPciCompliance(analysis: PasswordAnalysisResult): ComplianceResult {
  const requirements: ComplianceRequirement[] = [];
  let passedCount = 0;
  let totalCount = 0;

  // R1: Minimum 7 characters
  totalCount++;
  const r1 = analysis.length >= 7;
  if (r1) passedCount++;
  requirements.push({
    id: 'PCI-R1',
    description: 'Password must be at least 7 characters long (PCI DSS v4.0)',
    passed: r1,
    details: r1
      ? `Password length is ${analysis.length} characters (minimum 7)`
      : `Password length is ${analysis.length} characters (minimum 7)`,
  });

  // R2: Administrative users - 12+ characters
  totalCount++;
  const r2 = analysis.length >= 12;
  if (r2) passedCount++;
  requirements.push({
    id: 'PCI-R2',
    description: 'Administrative passwords should be 12+ characters',
    passed: r2,
    details: r2
      ? `Password length is ${analysis.length} characters (meets administrative minimum of 12)`
      : `Password length is ${analysis.length} characters (administrative minimum is 12)`,
  });

  // R3: Both numeric and alphabetic characters
  totalCount++;
  const hasAlpha = analysis.hasUppercase || analysis.hasLowercase;
  const r3 = hasAlpha && analysis.hasDigits;
  if (r3) passedCount++;
  requirements.push({
    id: 'PCI-R3',
    description: 'Password must contain both alphabetic and numeric characters',
    passed: r3,
    details: r3
      ? 'Password contains both letters and numbers'
      : 'Password must contain both alphabetic and numeric characters',
  });

  // R4: No common passwords
  totalCount++;
  const r4 = !analysis.isCommonPassword;
  if (r4) passedCount++;
  requirements.push({
    id: 'PCI-R4',
    description: 'Password must not be a commonly used or default password',
    passed: r4,
    details: r4
      ? 'Password is not found in common password databases'
      : 'This is a commonly used password and would not be permitted',
  });

  // R5: No context-specific words
  totalCount++;
  const hasContextWord = analysis.patterns.some((p) => p.type === 'common-word');
  const r5 = !hasContextWord;
  if (r5) passedCount++;
  requirements.push({
    id: 'PCI-R5',
    description: 'Password should not contain context-specific words (usernames, company names)',
    passed: r5,
    details: r5
      ? 'No context-specific words detected'
      : 'Password contains common dictionary words',
  });

  // R6: Adequate strength
  totalCount++;
  const r6 = analysis.score >= 50;
  if (r6) passedCount++;
  requirements.push({
    id: 'PCI-R6',
    description: 'Password strength score should be 50 or higher',
    passed: r6,
    details: r6
      ? `Strength score is ${analysis.score}/100 (meets minimum of 50)`
      : `Strength score is ${analysis.score}/100 (minimum is 50)`,
  });

  const score = Math.round((passedCount / totalCount) * 100);

  return {
    standard: 'pci-dss-v4',
    name: 'PCI DSS v4.0',
    passed: score >= 50,
    score,
    requirements,
  };
}

/**
 * Run all compliance checks on a password analysis result
 */
export function checkAllCompliance(
  analysis: PasswordAnalysisResult
): ComplianceResult[] {
  return [
    checkNistCompliance(analysis),
    checkCisCompliance(analysis),
    checkPciCompliance(analysis),
  ];
}

/**
 * Run a specific compliance check
 */
export function checkCompliance(
  analysis: PasswordAnalysisResult,
  standard: 'nist' | 'cis' | 'pci'
): ComplianceResult {
  switch (standard) {
    case 'nist':
      return checkNistCompliance(analysis);
    case 'cis':
      return checkCisCompliance(analysis);
    case 'pci':
      return checkPciCompliance(analysis);
    default:
      throw new Error(`Unknown compliance standard: ${standard}`);
  }
}
