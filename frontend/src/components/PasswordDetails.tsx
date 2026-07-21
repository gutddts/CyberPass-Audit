import type { PasswordAnalysis, BreachResult } from '../types';
import { StrengthBadge } from './StrengthMeter';

interface PasswordDetailsProps {
  analysis: PasswordAnalysis;
  breach?: BreachResult;
}

function formatCrackTime(seconds: number): string {
  if (seconds < 1) return 'Instant';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 315360000) return `${Math.round(seconds / 31536000)} years`;
  return 'Centuries';
}

export default function PasswordDetails({ analysis, breach }: PasswordDetailsProps) {
  const charTypes = [
    { label: 'Uppercase', present: analysis.hasUppercase, count: (analysis.password?.match(/[A-Z]/g) || []).length },
    { label: 'Lowercase', present: analysis.hasLowercase, count: (analysis.password?.match(/[a-z]/g) || []).length },
    { label: 'Digits', present: analysis.hasDigits, count: (analysis.password?.match(/[0-9]/g) || []).length },
    { label: 'Special', present: analysis.hasSpecial, count: (analysis.password?.match(/[^a-zA-Z0-9]/g) || []).length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary row */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-dark-400">Strength:</span>
          <StrengthBadge strength={analysis.strength} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-dark-400">Score:</span>
          <span className="font-mono text-lg font-bold text-dark-100">{analysis.score}/100</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-dark-400">Entropy:</span>
          <span className="font-mono text-sm text-dark-200">{analysis.entropy} bits</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-dark-400">Crack time:</span>
          <span className={`font-mono text-sm ${analysis.crackTimeSeconds < 3600 ? 'text-red-400' : 'text-emerald-400'}`}>
            {formatCrackTime(analysis.crackTimeSeconds)}
          </span>
        </div>
      </div>

      {/* Character types */}
      <div>
        <h4 className="text-sm font-medium text-dark-300 mb-2">Character Composition</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {charTypes.map((ct) => (
            <div
              key={ct.label}
              className={`p-3 rounded-lg border ${
                ct.present
                  ? 'bg-emerald-500/5 border-emerald-500/20'
                  : 'bg-dark-800/50 border-dark-700/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {ct.present ? (
                  <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                <span className={`text-xs font-medium ${ct.present ? 'text-emerald-300' : 'text-dark-500'}`}>
                  {ct.label}
                </span>
              </div>
              <span className="font-mono text-lg font-bold text-dark-200">{ct.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Patterns detected */}
      {analysis.patterns.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-dark-300 mb-2">Detected Patterns</h4>
          <div className="space-y-1.5">
            {analysis.patterns.map((p, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                  p.severity === 'critical'
                    ? 'bg-red-500/5 text-red-300'
                    : p.severity === 'warning'
                    ? 'bg-yellow-500/5 text-yellow-300'
                    : 'bg-dark-800/50 text-dark-300'
                }`}
              >
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-dark-700/50">
                  {p.type}
                </span>
                <span className="font-mono text-xs">"{p.pattern}"</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Breach info */}
      {breach && (
        <div>
          <h4 className="text-sm font-medium text-dark-300 mb-2">Breach Status</h4>
          <div className={`p-3 rounded-lg border ${
            breach.isCompromised
              ? 'bg-red-500/5 border-red-500/20'
              : 'bg-emerald-500/5 border-emerald-500/20'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              {breach.isCompromised ? (
                <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className={`text-sm font-medium ${breach.isCompromised ? 'text-red-300' : 'text-emerald-300'}`}>
                {breach.isCompromised ? 'Compromised' : 'No breaches found'}
              </span>
            </div>
            {breach.details.map((d, i) => (
              <p key={i} className="text-xs text-dark-400 ml-7">{d}</p>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {analysis.warnings.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-red-400 mb-2">Warnings</h4>
          <ul className="space-y-1">
            {analysis.warnings.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-300/80">
                <svg className="w-4 h-4 mt-0.5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-cyber-400 mb-2">Suggestions</h4>
          <ul className="space-y-1">
            {analysis.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-dark-300">
                <svg className="w-4 h-4 mt-0.5 text-cyber-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
