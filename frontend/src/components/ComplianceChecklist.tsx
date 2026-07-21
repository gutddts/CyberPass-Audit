import type { ComplianceResult } from '../types';

interface ComplianceChecklistProps {
  results: ComplianceResult[];
}

function ComplianceIcon({ passed }: { passed: boolean }) {
  return passed ? (
    <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ) : (
    <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export default function ComplianceChecklist({ results }: ComplianceChecklistProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-8 text-dark-400">
        <p>No compliance results available.</p>
        <p className="text-sm mt-1">Run a password audit to see compliance status.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {results.map((result) => {
        const passedCount = result.requirements.filter((r) => r.passed).length;
        const totalCount = result.requirements.length;

        return (
          <div
            key={result.standard}
            className={`rounded-lg border p-4 ${
              result.passed
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : 'bg-red-500/5 border-red-500/20'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ComplianceIcon passed={result.passed} />
                <div>
                  <h4 className="text-sm font-semibold text-dark-100">{result.name}</h4>
                  <p className="text-xs text-dark-500 font-mono">{result.standard}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-lg font-bold font-mono ${
                  result.passed ? 'text-emerald-400' : 'text-red-400'
                }`}>
                  {result.score}%
                </span>
                <p className="text-xs text-dark-500">
                  {passedCount}/{totalCount} passed
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-dark-700/50 rounded-full overflow-hidden mb-3">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  result.passed ? 'bg-emerald-500' : 'bg-red-500'
                }`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            {/* Requirements list */}
            <div className="space-y-1.5">
              {result.requirements.map((req) => (
                <div
                  key={req.id}
                  className="flex items-start gap-2 p-2 rounded text-sm"
                >
                  {req.passed ? (
                    <svg className="w-4 h-4 mt-0.5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mt-0.5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <div>
                    <span className={`text-xs font-medium ${
                      req.passed ? 'text-dark-300' : 'text-red-300'
                    }`}>
                      {req.id}:
                    </span>
                    <span className={`text-xs ml-1 ${
                      req.passed ? 'text-dark-400' : 'text-red-300/80'
                    }`}>
                      {req.description}
                    </span>
                    <p className="text-[11px] text-dark-500 mt-0.5">{req.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
