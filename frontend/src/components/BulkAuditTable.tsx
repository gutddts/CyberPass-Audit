import type { PasswordAnalysis } from '../types';
import { StrengthBadge } from './StrengthMeter';

interface BulkAuditTableProps {
  results: Array<{
    id: number;
    label: string | null;
    analysis: PasswordAnalysis;
  }>;
}

export default function BulkAuditTable({ results }: BulkAuditTableProps) {
  if (results.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-dark-700">
            <th className="table-header">#</th>
            <th className="table-header">Label</th>
            <th className="table-header">Score</th>
            <th className="table-header">Strength</th>
            <th className="table-header">Length</th>
            <th className="table-header">Entropy</th>
            <th className="table-header">Types</th>
            <th className="table-header">Common</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dark-800">
          {results.map((result, index) => {
            const { analysis } = result;
            const typesCount = [
              analysis.hasUppercase,
              analysis.hasLowercase,
              analysis.hasDigits,
              analysis.hasSpecial,
            ].filter(Boolean).length;

            return (
              <tr
                key={result.id}
                className="hover:bg-dark-800/30 transition-colors"
              >
                <td className="table-cell font-mono text-dark-400">{index + 1}</td>
                <td className="table-cell font-medium">
                  {result.label || (
                    <span className="text-dark-500 italic">Unlabeled</span>
                  )}
                </td>
                <td className="table-cell">
                  <span className={`font-mono font-bold ${
                    analysis.score >= 60 ? 'text-emerald-400' :
                    analysis.score >= 40 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {analysis.score}
                  </span>
                </td>
                <td className="table-cell">
                  <StrengthBadge strength={analysis.strength} />
                </td>
                <td className="table-cell font-mono">{analysis.length}</td>
                <td className="table-cell font-mono text-dark-400">{analysis.entropy.toFixed(1)}</td>
                <td className="table-cell">
                  <span className="font-mono">{typesCount}/4</span>
                </td>
                <td className="table-cell">
                  {analysis.isCommonPassword ? (
                    <span className="badge-red">Yes</span>
                  ) : (
                    <span className="badge-gray">No</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
