import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [activeSection, setActiveSection] = useState('profile');

  return (
    <div className="page-container">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Settings</h1>
        <p className="text-dark-400 mt-1">Manage your account settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Side navigation */}
        <div className="lg:col-span-1">
          <div className="card p-3 space-y-1">
            {[
              { id: 'profile', label: 'Profile', icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z' },
              { id: 'security', label: 'Security', icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z' },
              { id: 'api', label: 'API Access', icon: 'M7.5 21L3 16.5m0 0L7.5 11M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === item.id
                    ? 'bg-cyber-600/15 text-cyber-400 border border-cyber-500/20'
                    : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/50'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeSection === 'profile' && (
            <div className="card space-y-6">
              <div>
                <h3 className="section-title">Profile Information</h3>
                <p className="text-sm text-dark-400 mb-4">Your account details and profile information</p>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-lg bg-dark-800/50 border border-dark-700/50">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyber-500 to-cyber-700 flex items-center justify-center text-2xl font-bold text-white">
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-lg font-semibold text-dark-100">{user?.username}</p>
                  <p className="text-sm text-dark-400">{user?.email}</p>
                  <span className={`inline-flex items-center px-2 py-0.5 mt-1 rounded-full text-xs font-medium ${
                    user?.role === 'admin' ? 'badge-blue' : 'badge-gray'
                  }`}>
                    {user?.role === 'admin' ? 'Administrator' : 'User'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-400 mb-1">Username</label>
                  <p className="text-dark-100 font-mono">{user?.username}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-400 mb-1">Email</label>
                  <p className="text-dark-100 font-mono">{user?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-400 mb-1">Role</label>
                  <p className="text-dark-100">{user?.role === 'admin' ? 'Administrator' : 'User'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-400 mb-1">Account Status</label>
                  <p className={user?.is_active ? 'text-emerald-400' : 'text-red-400'}>
                    {user?.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="card space-y-6">
              <div>
                <h3 className="section-title">Security Settings</h3>
                <p className="text-sm text-dark-400 mb-4">Manage your security preferences</p>
              </div>

              <div className="p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-yellow-300">Password change is not yet available in this UI</p>
                    <p className="text-xs text-yellow-400/70 mt-1">
                      To change your password, use the API directly or contact your administrator.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium text-dark-200">Session Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Authentication</p>
                    <p className="text-sm font-medium text-dark-200">JWT Token</p>
                  </div>
                  <div className="p-3 rounded-lg bg-dark-800/50">
                    <p className="text-xs text-dark-500">Token Expiry</p>
                    <p className="text-sm font-medium text-dark-200">24 hours</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'api' && (
            <div className="card space-y-6">
              <div>
                <h3 className="section-title">API Access</h3>
                <p className="text-sm text-dark-400 mb-4">API endpoints available for integration</p>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-sm text-cyber-400 font-mono">POST /api/auth/login</code>
                    <span className="badge-blue">Auth</span>
                  </div>
                  <p className="text-xs text-dark-400">Authenticate and receive a JWT token</p>
                </div>

                <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-sm text-cyber-400 font-mono">POST /api/audit/check</code>
                    <span className="badge-green">Audit</span>
                  </div>
                  <p className="text-xs text-dark-400">Analyze a single password (requires auth)</p>
                </div>

                <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-sm text-cyber-400 font-mono">POST /api/audit/bulk</code>
                    <span className="badge-green">Audit</span>
                  </div>
                  <p className="text-xs text-dark-400">Bulk password analysis (max 100 per request)</p>
                </div>

                <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-sm text-cyber-400 font-mono">POST /api/compliance/report</code>
                    <span className="badge-yellow">Compliance</span>
                  </div>
                  <p className="text-xs text-dark-400">Generate a full compliance report</p>
                </div>

                <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-sm text-cyber-400 font-mono">GET /api/health</code>
                    <span className="badge-gray">System</span>
                  </div>
                  <p className="text-xs text-dark-400">Health check endpoint (no auth required)</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-cyber-500/5 border border-cyber-500/20">
                <p className="text-xs text-cyber-400">
                  All API endpoints except /api/health and /api/auth/login require a Bearer token in the Authorization header.
                  Admin endpoints (/api/users) require the admin role.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
