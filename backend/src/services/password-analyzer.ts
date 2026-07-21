import { COMMON_PASSWORDS } from './common-passwords';

export interface PasswordAnalysisResult {
  score: number;
  strength: 'very-weak' | 'weak' | 'moderate' | 'strong' | 'very-strong';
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

export interface DetectedPattern {
  type: string;
  pattern: string;
  severity: 'info' | 'warning' | 'critical';
}

/**
 * Calculate Shannon entropy for a password
 */
export function calculateEntropy(password: string): number {
  const len = password.length;
  if (len === 0) return 0;

  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 33;

  if (charsetSize === 0) return 0;

  const entropyPerChar = Math.log2(charsetSize);
  return Math.round(entropyPerChar * len * 100) / 100;
}

/**
 * Estimate crack time in seconds based on score and entropy
 */
export function estimateCrackTime(score: number, entropy: number): number {
  if (score < 20) return 0.001; // milliseconds
  if (score < 40) return 1; // seconds
  if (score < 60) return 600; // 10 minutes
  if (score < 80) return 86400; // 1 day
  if (score < 90) return 31536000; // 1 year
  return 315360000; // 10 years
}

/**
 * Detect common patterns in passwords
 */
export function detectPatterns(password: string): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];
  const lower = password.toLowerCase();

  // Check for sequential characters
  const sequences = ['abcdefghijklmnopqrstuvwxyz', '0123456789'];
  for (const seq of sequences) {
    for (let i = 0; i < seq.length - 2; i++) {
      const fwd = seq.substring(i, i + 3);
      const rev = fwd.split('').reverse().join('');
      if (lower.includes(fwd)) {
        patterns.push({ type: 'sequential', pattern: fwd, severity: 'warning' });
      }
      if (lower.includes(rev)) {
        patterns.push({ type: 'sequential', pattern: rev, severity: 'warning' });
      }
    }
  }

  // Check for repeated characters (3+ same char)
  const repeatMatch = password.match(/(.)\1{2,}/g);
  if (repeatMatch) {
    repeatMatch.forEach((m) => {
      patterns.push({ type: 'repeated', pattern: m, severity: 'warning' });
    });
  }

  // Check for keyboard patterns
  const keyboardRows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  for (const row of keyboardRows) {
    for (let i = 0; i < row.length - 2; i++) {
      const fwd = row.substring(i, i + 3);
      if (lower.includes(fwd)) {
        patterns.push({ type: 'keyboard', pattern: fwd, severity: 'warning' });
      }
    }
  }

  // Check for common words (case insensitive)
  const commonWords = ['password', 'admin', 'login', 'welcome', 'master', 'qwerty',
    'pass', 'user', 'guest', 'test', 'demo', 'secret', 'letmein', 'trustno1',
    'iloveyou', 'sunshine', 'monkey', 'dragon', 'football', 'baseball',
    'shadow', 'master', 'superman', 'batman', 'starwars', 'harrypotter'];
  for (const word of commonWords) {
    if (lower.includes(word)) {
      patterns.push({ type: 'common-word', pattern: word, severity: 'info' });
    }
  }

  // Check for common date patterns
  const datePatterns = [
    /^(19|20)\d{2}$/,       // just a year
    /^(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{2}$/, // MMDDYY
    /^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])\d{2}$/, // DDMMYY
    /^\d{6,8}$/             // pure digit sequence
  ];
  for (const dp of datePatterns) {
    if (dp.test(password)) {
      patterns.push({ type: 'date-like', pattern: password, severity: 'info' });
      break;
    }
  }

  return patterns;
}

/**
 * Analyze a password and return a complete assessment
 */
export function analyzePassword(password: string): PasswordAnalysisResult {
  if (!password) {
    return {
      score: 0,
      strength: 'very-weak',
      entropy: 0,
      length: 0,
      hasUppercase: false,
      hasLowercase: false,
      hasDigits: false,
      hasSpecial: false,
      isCommonPassword: false,
      breachCount: 0,
      warnings: ['Password is empty'],
      suggestions: ['Enter a password to analyze'],
      crackTimeSeconds: 0,
      charsetSize: 0,
      patterns: [],
    };
  }

  const len = password.length;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasDigits = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const entropy = calculateEntropy(password);
  const patterns = detectPatterns(password);

  // Check if common password
  const isCommonPassword = COMMON_PASSWORDS.includes(password.toLowerCase());
  const breachCount = isCommonPassword ? 1 : 0;

  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Length-based checks
  if (len < 8) {
    warnings.push('Password should be at least 8 characters');
    suggestions.push('Increase password length to at least 12-16 characters');
  } else if (len < 12) {
    warnings.push('Consider using a longer password');
    suggestions.push('Aim for at least 12-16 characters for optimal security');
  }

  // Character variety checks
  if (!hasUppercase) {
    suggestions.push('Add uppercase letters');
  }
  if (!hasLowercase) {
    suggestions.push('Add lowercase letters');
  }
  if (!hasDigits) {
    suggestions.push('Add numbers');
  }
  if (!hasSpecial) {
    suggestions.push('Add special characters (!@#$%^&*)');
  }

  if (!hasUppercase && !hasLowercase && !hasDigits && !hasSpecial) {
    warnings.push('Password contains only one character type');
  } else if (!hasUppercase || !hasLowercase || !hasDigits || !hasSpecial) {
    if (len >= 12) {
      // Long enough to compensate
    } else {
      warnings.push('Password lacks character variety');
    }
  }

  // Common password check
  if (isCommonPassword) {
    warnings.push('This password is commonly used and easily guessed');
    suggestions.push('Choose a unique, randomly generated password');
  }

  // Pattern-based warnings
  const criticalPatterns = patterns.filter((p) => p.severity === 'critical');
  const warningPatterns = patterns.filter((p) => p.severity === 'warning');

  if (criticalPatterns.length > 0) {
    warnings.push('Password contains easily guessable patterns');
  }

  if (warningPatterns.length > 0) {
    warnings.push('Password contains common patterns (sequences, repeats, keyboard patterns)');
    suggestions.push('Avoid sequential characters, repeated characters, and keyboard patterns');
  }

  // Entropy-based warnings
  if (entropy < 30) {
    warnings.push('Password entropy is very low');
  } else if (entropy < 50) {
    warnings.push('Password entropy is below recommended minimum');
  }

  // --- Scoring ---
  let score = 0;

  // 1. Length score (max 25 points)
  if (len >= 16) score += 25;
  else if (len >= 14) score += 22;
  else if (len >= 12) score += 18;
  else if (len >= 10) score += 12;
  else if (len >= 8) score += 6;
  else score += Math.max(0, len - 1);

  // 2. Character variety (max 25 points)
  let varietyCount = 0;
  if (hasUppercase) varietyCount++;
  if (hasLowercase) varietyCount++;
  if (hasDigits) varietyCount++;
  if (hasSpecial) varietyCount++;
  score += varietyCount * 6;
  if (varietyCount >= 3) score += 1; // bonus

  // 3. Entropy score (max 30 points)
  if (entropy >= 100) score += 30;
  else if (entropy >= 80) score += 28;
  else if (entropy >= 60) score += 24;
  else if (entropy >= 50) score += 20;
  else if (entropy >= 40) score += 15;
  else if (entropy >= 30) score += 10;
  else if (entropy >= 20) score += 5;
  else score += Math.max(0, Math.floor(entropy / 4));

  // 4. Pattern penalties (max -20 points)
  let penalty = 0;
  if (isCommonPassword) penalty += 10;
  if (criticalPatterns.length > 0) penalty += Math.min(10, criticalPatterns.length * 4);
  if (warningPatterns.length > 0) penalty += Math.min(5, warningPatterns.length * 2);

  // Repeated patterns penalty
  const repeatedChars = password.match(/(.)\1{2,}/g);
  if (repeatedChars) {
    repeatedChars.forEach((rc) => {
      penalty += Math.min(3, rc.length - 2);
    });
  }

  // Pure numeric penalty
  if (/^\d+$/.test(password) && len > 2) penalty += 5;

  score = Math.max(0, Math.min(100, score - penalty));

  // --- Strength label ---
  let strength: PasswordAnalysisResult['strength'];
  if (score >= 81) strength = 'very-strong';
  else if (score >= 61) strength = 'strong';
  else if (score >= 41) strength = 'moderate';
  else if (score >= 21) strength = 'weak';
  else strength = 'very-weak';

  // Calculate charset size
  let charsetSize = 0;
  if (hasLowercase) charsetSize += 26;
  if (hasUppercase) charsetSize += 26;
  if (hasDigits) charsetSize += 10;
  if (hasSpecial) charsetSize += 33;

  const crackTimeSeconds = estimateCrackTime(score, entropy);

  return {
    score,
    strength,
    entropy,
    length: len,
    hasUppercase,
    hasLowercase,
    hasDigits,
    hasSpecial,
    isCommonPassword,
    breachCount,
    warnings: [...new Set(warnings)],
    suggestions: [...new Set(suggestions)],
    crackTimeSeconds,
    charsetSize,
    patterns,
  };
}
