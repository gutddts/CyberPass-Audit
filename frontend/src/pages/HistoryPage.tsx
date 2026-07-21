import { useState, useEffect } from 'react';
import { getHistory, getHistoryDetail, deleteHistory } from '../api/audit';
import type { AuditHistoryRecord } from '../types';
import { StrengthBadge } from '../components/StrengthMeter';
import PasswordDetails from '../components/PasswordDetails';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [records, setRecords] = useState<AuditHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<AuditHistoryRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [page]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory(page, 20);
      setRecords(data.records || []);
      setTotalPages(data.pagination.totalPages);
    } catch {
      toast.error('Failed to load audit history');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (id: number) => {
    setDetailLoading(true);
    try {
      const detail = await getHistoryDetail(id);
      setSelectedRecord(detail);
    } catch {
      toast.error('Failed to load audit details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this audit record?')) return;
    try {
      await deleteHistory(id);
      toast.success('Audit record deleted');
      loadHistory();
      if (selectedRecord?.id === id) setSelectedRecord(null);
    } catch {
      toast.error('Failed to delete record');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="page-container">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Audit History</h1>
        <p className="text-dark-400 mt-1">View and manage all your password audit records</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Records list */}
        <div className="lg:col-span-2">
          <div className="card">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <svg className="w-6 h-6 text-cyber-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12 text-dark-500">
                <svg className="w-12 h-12 mx-auto mb-3 text-dark-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>No audit history yet.</p>
                <p className="text-sm mt-1">Go to the Audit page to analyze passwords.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-dark-700">
                        <th className="table-header">Date</th>
                        <th className="table-header">Label</th>
                        <th className="table-header">Score</th>
                        <th className="table-header">Strength</th>
                        <th className="table-header">Length</th>
                        <th className="table-header">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-800">
                      {records.map((record) => (
                        <tr
                          key={record.id}
                          className={`hover:bg-dark-800/30 transition-colors cursor-pointer ${
                            selectedRecord?.id === record.id ? 'bg-dark-800/50' : ''
                          }`}
                          onClick={() => handleViewDetail(record.id)}
                        >
                          <td className="table-cell text-xs text-dark-400 whitespace-nowrap">
                            {formatDate(record.created_at)}
                          </td>
                          <td className="table-cell font-medium">
                            {record.password_label || (
                              <span className="text-dark-500 italic">Unlabeled</span>
                            )}
                          </td>
                          <td className="table-cell">
                            <span className={`font-mono font-bold ${
                              record.score >= 60 ? 'text-emerald-400' :
                              record.score >= 40 ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                              {record.score}
                            </span>
                          </td>
                          <td className="table-cell">
                            <StrengthBadge strength={record.strength} />
                          </td>
                          <td className="table-cell font-mono text-dark-400">{record.length}</td>
                          <td className="table-cell">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(record.id);
                              }}
                              className="p-1.5 rounded text-dark-500 hover:text-red-400 hover:bg-dark-700 transition-colors"
                              title="Delete record"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-dark-700 mt-4">
                    <p className="text-sm text-dark-400">
                      Page {page} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="section-title">Record Details</h3>
            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <svg className="w-6 h-6 text-cyber-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            ) : selectedRecord ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Score</p>
                    <p className="text-xl font-bold font-mono text-dark-100">{selectedRecord.score}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Entropy</p>
                    <p className="text-xl font-bold font-mono text-dark-100">{selectedRecord.entropy.toFixed(1)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Length</p>
                    <p className="text-xl font-bold font-mono text-dark-100">{selectedRecord.length}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Types</p>
                    <p className="text-xl font-bold font-mono text-dark-100">
                      {[selectedRecord.has_uppercase, selectedRecord.has_lowercase, selectedRecord.has_digits, selectedRecord.has_special].filter(Boolean).length}/4
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-dark-500 mb-1">Strength</p>
                  <StrengthBadge strength={selectedRecord.strength} />
                </div>

                {selectedRecord.is_compromised ? (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-sm text-red-300 font-medium">Compromised Password</p>
                    <p className="text-xs text-red-400/80 mt-1">This password was found in breach databases</p>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-sm text-emerald-300 font-medium">No Breaches Found</p>
                  </div>
                )}

                {/* Compliance status */}
                <div>
                  <p className="text-xs text-dark-500 mb-2">Compliance</p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">NIST</span>
                      {selectedRecord.compliance_nist ? (
                        <span className="badge-green">Pass</span>
                      ) : (
                        <span className="badge-red">Fail</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">CIS</span>
                      {selectedRecord.compliance_cis ? (
                        <span className="badge-green">Pass</span>
                      ) : (
                        <span className="badge-red">Fail</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">PCI</span>
                      {selectedRecord.compliance_pci ? (
                        <span className="badge-green">Pass</span>
                      ) : (
                        <span className="badge-red">Fail</span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-dark-500">
                  Audited on {formatDate(selectedRecord.created_at)}
                </p>
              </div>
            ) : (
              <div className="text-center py-12 text-dark-500">
                <p>Select a record to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
