import { useMemo } from 'react';
import type { StrengthLabel } from '../types';

interface StrengthMeterProps {
  score: number;
  strength: StrengthLabel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const strengthConfig: Record<StrengthLabel, { label: string; color: string; bg: string }> = {
  'very-weak': { label: 'Very Weak', color: 'bg-red-500', bg: 'bg-red-500/10' },
  weak: { label: 'Weak', color: 'bg-orange-500', bg: 'bg-orange-500/10' },
  moderate: { label: 'Moderate', color: 'bg-yellow-500', bg: 'bg-yellow-500/10' },
  strong: { label: 'Strong', color: 'bg-emerald-500', bg: 'bg-emerald-500/10' },
  'very-strong': { label: 'Very Strong', color: 'bg-cyan-400', bg: 'bg-cyan-400/10' },
};

export default function StrengthMeter({
  score,
  strength,
  showLabel = true,
  size = 'md',
  animated = true,
}: StrengthMeterProps) {
  const config = strengthConfig[strength];
  const percentage = Math.max(0, Math.min(100, score));

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const textSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' };

  const barColor = useMemo(() => {
    if (percentage <= 20) return 'bg-red-500';
    if (percentage <= 40) return 'bg-orange-500';
    if (percentage <= 60) return 'bg-yellow-500';
    if (percentage <= 80) return 'bg-emerald-500';
    return 'bg-cyan-400';
  }, [percentage]);

  const barShadow = useMemo(() => {
    if (percentage <= 20) return 'shadow-red-500/30';
    if (percentage <= 40) return 'shadow-orange-500/30';
    if (percentage <= 60) return 'shadow-yellow-500/30';
    if (percentage <= 80) return 'shadow-emerald-500/30';
    return 'shadow-cyan-400/30';
  }, [percentage]);

  // Determine the track sections and their colors
  const sections = [
    { start: 0, end: 20, color: 'bg-red-500/30' },
    { start: 20, end: 40, color: 'bg-orange-500/30' },
    { start: 40, end: 60, color: 'bg-yellow-500/30' },
    { start: 60, end: 80, color: 'bg-emerald-500/30' },
    { start: 80, end: 100, color: 'bg-cyan-400/30' },
  ];

  return (
    <div className="w-full space-y-1.5">
      <div className={`relative w-full ${heights[size]} bg-dark-700/50 rounded-full overflow-hidden`}>
        {/* Background sections */}
        <div className="absolute inset-0 flex">
          {sections.map((s, i) => (
            <div
              key={i}
              className={`h-full ${s.color}`}
              style={{ width: `${s.end - s.start}%` }}
            />
          ))}
        </div>

        {/* Active bar */}
        <div
          className={`relative h-full rounded-full ${barColor} transition-all duration-500 ease-out
            ${animated ? 'animate-glow' : ''}`}
          style={{
            width: `${percentage}%`,
            boxShadow: animated ? `0 0 10px currentColor` : 'none',
            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>

      {showLabel && (
        <div className="flex items-center justify-between">
          <span className={`font-medium ${textSizes[size]} ${config.color.replace('bg-', 'text-')}`}>
            {config.label}
          </span>
          <span className={`${textSizes[size]} text-dark-400 font-mono`}>
            {score}/100
          </span>
        </div>
      )}
    </div>
  );
}

export function StrengthBadge({ strength }: { strength: StrengthLabel }) {
  const configs: Record<StrengthLabel, { label: string; classes: string }> = {
    'very-weak': { label: 'Very Weak', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
    weak: { label: 'Weak', classes: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
    moderate: { label: 'Moderate', classes: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
    strong: { label: 'Strong', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    'very-strong': { label: 'Very Strong', classes: 'bg-cyan-400/10 text-cyan-400 border-cyan-400/20' },
  };

  const c = configs[strength];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.classes}`}>
      {c.label}
    </span>
  );
}
