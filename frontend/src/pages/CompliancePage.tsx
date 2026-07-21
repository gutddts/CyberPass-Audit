import { useState, useCallback } from 'react';
import { generateComplianceReport } from '../api/compliance';
import type { ComplianceReport as ComplianceReportType } from '../types';
import PasswordInput from '../components/PasswordInput';
import ComplianceChecklist from '../components/ComplianceChecklist';
import { StrengthBadge } from '../components/StrengthMeter';
import toast from 'react-hot-toast';

export default function CompliancePage() {
  const [password, setPassword] = useState('');
  const [report, setReport] = useState<ComplianceReportType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = useCallback(async () => {
    if (!password.trim()) {
      toast.error('Please enter a password');
      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const result = await generateComplianceReport(password);
      setReport(result);
      toast.success('Compliance report generated');
    } catch {
      toast.error('Failed to generate compliance report');
    } finally {
      setLoading(false);
    }
  }, [password]);

  return (
    <div className="page-container">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Compliance Checker</h1>
        <p className="text-dark-400 mt-1">
          Validate passwords against NIST SP 800-63, CIS Password Policy Guide, and PCI DSS v4.0
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input section */}
        <div className="lg:col-span-1">
          <div className="card space-y-4">
            <PasswordInput
              value={password}
              onChange={setPassword}
              onAnalyze={handleCheck}
              isAnalyzing={loading}
              label="Password to Check"
              placeholder="Enter password for compliance check"
              showStrength={false}
            />
            <button
              onClick={handleCheck}
              disabled={!password.trim() || loading}
              className="btn-primary w-full"
            >
              {loading ? 'Generating Report...' : 'Check Compliance'}
            </button>

            {/* Standards info */}
            <div className="pt-4 border-t border-dark-700">
              <h4 className="text-sm font-medium text-dark-300 mb-3">Standards Covered</h4>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyber-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-dark-200">NIST SP 800-63B</p>
                    <p className="text-[11px] text-dark-500">Digital Identity Guidelines</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-dark-200">CIS Password Policy Guide</p>
                    <p className="text-[11px] text-dark-500">Center for Internet Security</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-dark-200">PCI DSS v4.0</p>
                    <p className="text-[11px] text-dark-500">Payment Card Industry Standard</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results section */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="card flex items-center justify-center py-16">
              <div className="text-center">
                <svg className="w-10 h-10 mx-auto mb-4 text-cyber-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p className="text-dark-400">Analyzing password against compliance standards...</p>
              </div>
            </div>
          ) : report ? (
            <div className="space-y-6">
              {/* Summary */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="section-title mb-0">Compliance Report</h3>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    report.summary.overallStatus === 'pass'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {report.summary.overallStatus === 'pass' ? 'PASS' : 'FAIL'}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Overall Score</p>
                    <p className="text-xl font-bold font-mono text-dark-100">{report.summary.overallScore}%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Password Strength</p>
                    <div className="mt-1"><StrengthBadge strength={report.summary.passwordStrength} /></div>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Standards Passed</p>
                    <p className="text-xl font-bold font-mono text-dark-100">
                      {report.summary.passedStandards}/{report.summary.totalStandards}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Entropy</p>
                    <p className="text-xl font-bold font-mono text-dark-100">{report.summary.entropy.toFixed(1)}</p>
                  </div>
                </div>
              </div>

              {/* Detailed checklist */}
              <div className="card">
                <h3 className="section-title">Standard-by-Standard Analysis</h3>
                <ComplianceChecklist results={report.standards} />
              </div>

              {/* Recommendations */}
              {report.recommendations.length > 0 && (
                <div className="card">
                  <h3 className="section-title">Recommendations</h3>
                  <ul className="space-y-2">
                    {report.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-dark-300">
                        <svg className="w-4 h-4 mt-0.5 text-cyber-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="card flex items-center justify-center py-16">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-dark-400">Enter a password and check compliance</p>
                <p className="text-sm text-dark-500 mt-1">
                  The report will check against NIST, CIS, and PCI DSS standards
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
