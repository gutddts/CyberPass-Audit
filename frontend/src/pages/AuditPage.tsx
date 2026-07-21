import { useState, useCallback } from 'react';
import { checkPassword, bulkCheck } from '../api/audit';
import type { PasswordAnalysis, AuditResponse, BulkAuditResponse } from '../types';
import PasswordInput from '../components/PasswordInput';
import PasswordDetails from '../components/PasswordDetails';
import BulkAuditTable from '../components/BulkAuditTable';
import toast from 'react-hot-toast';

type Tab = 'single' | 'bulk';

export default function AuditPage() {
  const [activeTab, setActiveTab] = useState<Tab>('single');

  // Single audit state
  const [password, setPassword] = useState('');
  const [analysis, setAnalysis] = useState<PasswordAnalysis | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Bulk audit state
  const [bulkInput, setBulkInput] = useState('');
  const [bulkResults, setBulkResults] = useState<BulkAuditResponse | null>(null);
  const [isBulkAnalyzing, setIsBulkAnalyzing] = useState(false);

  // Single audit handler
  const handleAnalyze = useCallback(async () => {
    if (!password.trim()) {
      toast.error('Please enter a password');
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);
    setAuditResult(null);

    try {
      const result = await checkPassword(password);
      setAnalysis(result.analysis);
      setAuditResult(result);
      toast.success('Password analyzed successfully');
    } catch (err) {
      toast.error('Failed to analyze password');
    } finally {
      setIsAnalyzing(false);
    }
  }, [password]);

  // Bulk audit handler
  const handleBulkAnalyze = useCallback(async () => {
    const lines = bulkInput.trim().split('\n').filter((l) => l.trim());
    if (lines.length === 0) {
      toast.error('Please enter at least one password');
      return;
    }
    if (lines.length > 100) {
      toast.error('Maximum 100 passwords per request');
      return;
    }

    setIsBulkAnalyzing(true);
    setBulkResults(null);

    const passwords = lines.map((line) => {
      const [pwd, ...labelParts] = line.split('|');
      return {
        password: pwd.trim(),
        label: labelParts.join('|').trim() || undefined,
      };
    });

    try {
      const results = await bulkCheck(passwords);
      setBulkResults(results);
      toast.success(`Analyzed ${results.total} passwords`);
    } catch (err) {
      toast.error('Bulk analysis failed');
    } finally {
      setIsBulkAnalyzing(false);
    }
  }, [bulkInput]);

  // Real-time analysis on typing (debounced)
  const handlePasswordChange = useCallback((value: string) => {
    setPassword(value);
    if (value.length > 0) {
      // Do a local quick analysis for real-time feedback
      const { analyzePassword } = { analyzePassword: (p: string) => {
        // Quick client-side estimation (the actual analysis happens server-side)
        return null;
      }};
    }
  }, []);

  return (
    <div className="page-container">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Password Audit</h1>
        <p className="text-dark-400 mt-1">Analyze password strength, check for breaches, and verify compliance</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-dark-800 pb-1">
        <button
          onClick={() => setActiveTab('single')}
          className={activeTab === 'single' ? 'tab-active' : 'tab'}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            Single Password
          </span>
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={activeTab === 'bulk' ? 'tab-active' : 'tab'}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
            </svg>
            Bulk Import
          </span>
        </button>
      </div>

      {/* Single password tab */}
      {activeTab === 'single' && (
        <div className="space-y-6">
          <div className="card">
            <PasswordInput
              value={password}
              onChange={handlePasswordChange}
              onAnalyze={handleAnalyze}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
              placeholder="Enter a password to analyze"
              label="Password to Audit"
            />

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleAnalyze}
                disabled={!password.trim() || isAnalyzing}
                className="btn-primary"
              >
                {isAnalyzing ? 'Analyzing...' : 'Audit Password'}
              </button>
              <button
                onClick={() => {
                  setPassword('');
                  setAnalysis(null);
                  setAuditResult(null);
                }}
                className="btn-secondary"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Results */}
          {auditResult && (
            <div className="card">
              <h3 className="section-title">Analysis Results</h3>
              <PasswordDetails
                analysis={auditResult.analysis}
                breach={auditResult.breach}
              />
            </div>
          )}

          {/* Live preview (local analysis while typing) */}
          {analysis && !auditResult && (
            <div className="card opacity-60">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-4 h-4 text-cyber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                <span className="text-sm text-dark-400">Click "Audit Password" for full analysis</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bulk import tab */}
      {activeTab === 'bulk' && (
        <div className="space-y-6">
          <div className="card">
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Enter passwords (one per line)
            </label>
            <p className="text-xs text-dark-500 mb-3">
              Format: <code className="text-cyber-400">password | optional_label</code>
            </p>
            <textarea
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={`password123\nP@ssw0rd! | admin\nWelcome1 | john@example.com`}
              className="input-field font-mono text-sm min-h-[200px] resize-y"
              rows={8}
            />
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleBulkAnalyze}
                disabled={!bulkInput.trim() || isBulkAnalyzing}
                className="btn-primary"
              >
                {isBulkAnalyzing ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Analyzing...
                  </span>
                ) : (
                  'Audit All'
                )}
              </button>
              <button
                onClick={() => {
                  setBulkInput('');
                  setBulkResults(null);
                }}
                className="btn-secondary"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Bulk results */}
          {bulkResults && (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card">
                  <p className="stat-label">Total</p>
                  <p className="stat-value text-dark-100">{bulkResults.total}</p>
                </div>
                <div className="card">
                  <p className="stat-label">Avg Score</p>
                  <p className={`stat-value ${
                    bulkResults.averageScore >= 60 ? 'text-emerald-400' :
                    bulkResults.averageScore >= 40 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {bulkResults.averageScore}
                  </p>
                </div>
                <div className="card">
                  <p className="stat-label">Weak</p>
                  <p className="stat-value text-red-400">{bulkResults.weakPasswords}</p>
                </div>
                <div className="card">
                  <p className="stat-label">Compromised</p>
                  <p className="stat-value text-orange-400">{bulkResults.compromisedPasswords}</p>
                </div>
              </div>

              {/* Results table */}
              <div className="card">
                <h3 className="section-title">Detailed Results</h3>
                <BulkAuditTable results={bulkResults.results} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
