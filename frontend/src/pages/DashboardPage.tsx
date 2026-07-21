import { useState, useEffect } from 'react';
import { getStats } from '../api/audit';
import type { AuditStats } from '../types';
import StatsOverview from '../components/StatsOverview';
import ScoreDistribution from '../components/ScoreDistribution';
import StatCard from '../components/StatCard';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <svg className="w-8 h-8 mx-auto mb-4 text-cyber-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-dark-400">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const dist = stats?.scoreDistribution || { very_weak: 0, weak: 0, moderate: 0, strong: 0, very_strong: 0 };
  const weakTotal = dist.very_weak + dist.weak;
  const strongTotal = dist.strong + dist.very_strong;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Dashboard</h1>
          <p className="text-dark-400 mt-1">Overview of password security across your organization</p>
        </div>
        <button
          onClick={loadStats}
          className="btn-secondary text-sm py-2 px-4"
        >
          Refresh
        </button>
      </div>

      {stats ? (
        <>
          {/* Stats cards */}
          <StatsOverview
            totalAudits={stats.totalAudits}
            averageScore={stats.averageScore}
            compromisedCount={stats.compromisedCount}
            compliancePassRate={stats.compliancePassRate}
          />

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ScoreDistribution distribution={stats.scoreDistribution} />
            </div>

            {/* Quick stats */}
            <div className="space-y-4">
              <StatCard
                title="Weak Passwords"
                value={weakTotal}
                subtitle={`${stats.totalAudits > 0 ? Math.round((weakTotal / stats.totalAudits) * 100) : 0}% of total`}
                icon={
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                }
                color={weakTotal > 0 ? 'red' : 'emerald'}
              />

              <StatCard
                title="Strong Passwords"
                value={strongTotal}
                subtitle={`${stats.totalAudits > 0 ? Math.round((strongTotal / stats.totalAudits) * 100) : 0}% of total`}
                icon={
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                }
                color="emerald"
              />

              <StatCard
                title="Audit History"
                value={`${stats.totalAudits}`}
                subtitle="Total audits performed"
                icon={
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                color="blue"
              />
            </div>
          </div>

          {/* Recent audits */}
          <div className="card">
            <h3 className="section-title">Recent Audits</h3>
            {stats.recentAudits.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-700">
                      <th className="table-header">Label</th>
                      <th className="table-header">Score</th>
                      <th className="table-header">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-800">
                    {stats.recentAudits.map((audit) => (
                      <tr key={audit.id} className="hover:bg-dark-800/30 transition-colors">
                        <td className="table-cell font-medium">
                          {audit.password_label || <span className="text-dark-500 italic">Unlabeled</span>}
                        </td>
                        <td className="table-cell">
                          <span className={`font-mono font-bold ${
                            audit.score >= 60 ? 'text-emerald-400' :
                            audit.score >= 40 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {audit.score}
                          </span>
                        </td>
                        <td className="table-cell text-dark-400 text-xs">
                          {formatDate(audit.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-dark-500">
                <p>No audits performed yet.</p>
                <p className="text-sm mt-1">Go to the Audit page to get started.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="card text-center py-12">
          <svg className="w-16 h-16 mx-auto text-dark-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <h3 className="text-lg font-medium text-dark-300 mb-2">No data yet</h3>
          <p className="text-dark-500 max-w-md mx-auto">
            Start by auditing your first password to see security metrics and insights.
          </p>
        </div>
      )}
    </div>
  );
}
