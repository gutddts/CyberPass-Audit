import { COMMON_PASSWORDS } from './common-passwords';

export interface BreachCheckResult {
  isCompromised: boolean;
  breachCount: number;
  details: string[];
}

/**
 * Check if a password has been compromised by comparing against
 * the common passwords database (simulating a breach database lookup).
 *
 * In a production environment, this would query the Have I Been Pwned
 * API using k-anonymity model or a local breach database.
 */
export function checkPasswordBreach(password: string): BreachCheckResult {
  const lowerPassword = password.toLowerCase();
  const details: string[] = [];

  // Check against common passwords list
  const isCommon = COMMON_PASSWORDS.includes(lowerPassword);

  if (isCommon) {
    details.push('This password appears in our database of commonly used passwords.');
    details.push('Common passwords are frequently targeted in credential stuffing attacks.');
  }

  // Check for exact matches against very common passwords
  const veryCommonPasswords = [
    'password', '123456', '12345678', 'qwerty', '123456789',
    'admin', 'welcome', 'letmein', 'monkey', 'dragon'
  ];

  const isVeryCommon = veryCommonPasswords.includes(lowerPassword);
  if (isVeryCommon) {
    details.push('This is one of the most commonly used passwords worldwide.');
    details.push('It has likely been compromised in multiple data breaches.');
  }

  // Check for slight variations of common passwords
  const commonBase = ['password', 'passw0rd', 'admin', 'welcome', 'login',
    'master', 'qwerty', '123456', 'letmein', 'sunshine', 'princess'];
  const isVariation = commonBase.some((base) =>
    lowerPassword.startsWith(base) || lowerPassword.includes(base)
  );

  if (!isCommon && isVariation) {
    details.push('This password is a slight variation of a commonly used password.');
    details.push('Consider using a completely unique password instead.');
  }

  // Structural weakness checks for breach likelihood
  if (password.length < 8) {
    details.push('Short passwords are easily brute-forced and frequently compromised.');
  }

  if (/^\d+$/.test(password) && password.length < 12) {
    details.push('Numeric-only passwords are extremely vulnerable to brute force attacks.');
  }

  const breachCount = isCommon ? (isVeryCommon ? 5 : 1) : 0;

  return {
    isCompromised: isCommon || isVeryCommon,
    breachCount,
    details,
  };
}
