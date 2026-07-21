import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    label: string;
  };
  color?: 'cyber' | 'emerald' | 'red' | 'yellow' | 'blue' | 'gray';
  children?: React.ReactNode;
}

const colorStyles: Record<string, { icon: string; border: string; glow: string }> = {
  cyber: { icon: 'bg-cyber-500/10 text-cyber-400', border: 'border-cyber-500/20', glow: 'shadow-cyber-600/10' },
  emerald: { icon: 'bg-emerald-500/10 text-emerald-400', border: 'border-emerald-500/20', glow: 'shadow-emerald-600/10' },
  red: { icon: 'bg-red-500/10 text-red-400', border: 'border-red-500/20', glow: 'shadow-red-600/10' },
  yellow: { icon: 'bg-yellow-500/10 text-yellow-400', border: 'border-yellow-500/20', glow: 'shadow-yellow-600/10' },
  blue: { icon: 'bg-blue-500/10 text-blue-400', border: 'border-blue-500/20', glow: 'shadow-blue-600/10' },
  gray: { icon: 'bg-dark-600/50 text-dark-300', border: 'border-dark-600/30', glow: '' },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'cyber',
  children,
}: StatCardProps) {
  const styles = colorStyles[color];

  return (
    <div className={`card hover:border-opacity-50 transition-all duration-300 ${styles.border} ${styles.glow}`}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="stat-label">{title}</p>
          <p className="stat-value text-dark-100 mt-0.5">{value}</p>
          {subtitle && (
            <p className="text-xs text-dark-500 mt-1">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`p-2.5 rounded-lg ${styles.icon}`}>
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-1 mt-2">
          {trend.direction === 'up' && (
            <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
            </svg>
          )}
          {trend.direction === 'down' && (
            <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6L9 12.75l4.286-4.286a11.948 11.948 0 015.306 6.324l.776 2.153m0 0l-2.153-.776m2.153.776l.776-2.153" />
            </svg>
          )}
          <span className={`text-xs font-medium ${
            trend.direction === 'up' ? 'text-emerald-400' :
            trend.direction === 'down' ? 'text-red-400' :
            'text-dark-400'
          }`}>
            {trend.label}
          </span>
        </div>
      )}

      {children && (
        <div className="mt-3 pt-3 border-t border-dark-700/50">
          {children}
        </div>
      )}
    </div>
  );
}
