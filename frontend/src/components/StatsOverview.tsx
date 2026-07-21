import StatCard from './StatCard';

interface StatsOverviewProps {
  totalAudits: number;
  averageScore: number;
  compromisedCount: number;
  weakPasswordCount?: number;
  strongPasswordCount?: number;
  compliancePassRate?: {
    nist_pass: number;
    cis_pass: number;
    pci_pass: number;
  };
}

export default function StatsOverview({
  totalAudits,
  averageScore,
  compromisedCount,
  compliancePassRate,
}: StatsOverviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Audits"
        value={totalAudits}
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
        }
        color="cyber"
      />

      <StatCard
        title="Average Score"
        value={averageScore}
        subtitle={`out of 100`}
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
        }
        color={averageScore >= 60 ? 'emerald' : averageScore >= 40 ? 'yellow' : 'red'}
      >
        <div className="flex items-center gap-2 text-xs text-dark-400">
          <span>Score:</span>
          <div className="flex-1 h-1.5 bg-dark-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                averageScore >= 60 ? 'bg-emerald-500' :
                averageScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${averageScore}%` }}
            />
          </div>
        </div>
      </StatCard>

      <StatCard
        title="Compromised"
        value={compromisedCount}
        subtitle="passwords found in breach DB"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        }
        color={compromisedCount > 0 ? 'red' : 'emerald'}
      />

      <StatCard
        title="Compliance"
        value={compliancePassRate ? `${Math.round(
          (compliancePassRate.nist_pass + compliancePassRate.cis_pass + compliancePassRate.pci_pass) / 3
        )}%` : 'N/A'}
        subtitle="avg. pass rate across standards"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        color="blue"
      >
        {compliancePassRate && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-dark-400">NIST</span>
              <span className="font-mono text-dark-200">{compliancePassRate.nist_pass}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-dark-400">CIS</span>
              <span className="font-mono text-dark-200">{compliancePassRate.cis_pass}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-dark-400">PCI</span>
              <span className="font-mono text-dark-200">{compliancePassRate.pci_pass}%</span>
            </div>
          </div>
        )}
      </StatCard>
    </div>
  );
}
