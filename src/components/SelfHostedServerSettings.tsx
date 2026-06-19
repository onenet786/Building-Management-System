import React, { useState } from 'react';
import { Database, Shield, RotateCcw, Download, Upload, CheckCircle2, AlertTriangle, Play, Save, Key, RefreshCw } from 'lucide-react';
import { SelfHostedSettings } from '../types';

interface SelfHostedProps {
  settings: SelfHostedSettings;
  onUpdateSettings: (newSettings: SelfHostedSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (fileContent: string) => boolean;
}

export default function SelfHostedServerSettings({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup
}: SelfHostedProps) {
  const [dbType, setDbType] = useState<'internal_sqlite' | 'external_postgresql'>(settings.dbType);
  const [host, setHost] = useState(settings.host || '127.0.0.1');
  const [port, setPort] = useState(settings.port || 5432);
  const [database, setDatabase] = useState(settings.database || 'bm_db_private');
  const [username, setUsername] = useState(settings.username || 'postgres');
  const [password, setPassword] = useState('••••••••');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'failed' | null>(null);
  
  // Local Auth Simulation Settings
  const [activeUsers, setActiveUsers] = useState([
    { username: 'superadmin', role: 'Super Admin', status: 'Active', mfa: 'Enabled' },
    { username: 'finance_controller', role: 'Finance Officer', status: 'Active', mfa: 'Enabled' },
    { username: 'maintenance_dispatch', role: 'Maintenance Coordinator', status: 'Active', mfa: 'Disabled' }
  ]);
  const [newUsername, setNewUsername] = useState('');
  const [newUserRole, setNewUserRole] = useState('Data Entry Operator');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  const handleTestConnection = () => {
    setTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setTesting(false);
      if (dbType === 'internal_sqlite' || (host && database && username)) {
        setTestResult('success');
        onUpdateSettings({
          ...settings,
          dbType,
          host,
          port,
          database,
          username,
          connectionStatus: 'connected'
        });
      } else {
        setTestResult('failed');
      }
    }, 1500);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    setActiveUsers([
      ...activeUsers,
      {
        username: newUsername.toLowerCase().replace(/\s+/g, '_'),
        role: newUserRole,
        status: 'Active',
        mfa: 'Enabled'
      }
    ]);
    setNewUsername('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        // Parse simple JSON validation
        const success = onImportBackup(text);
        if (success) {
          setImportSuccess(true);
          onUpdateSettings({
            ...settings,
            lastRestoreTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
          });
        } else {
          setImportError('Invalid backup file. Structure must match a valid BMS database state.');
        }
      } catch (err) {
        setImportError('Failed to parse file. Please verify it is a valid JSON exported backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6" id="selfhosted-settings-panel">
      {/* Suggestion & Architecture Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 text-slate-100 rounded-xl space-y-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Shield className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Recommended Self-Hosted Architecture</h2>
            <p className="text-xs text-slate-400">Storing corporate and financial tenants privately over standard SQLite / Postgres databases.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <h4 className="font-medium text-slate-200 mb-1">1. High-Privacy Sandbox</h4>
            <p className="text-slate-400 leading-relaxed">Runs in Docker behind secure sub-nets. Database keys and scanned PDC images remain locally isolated within UAE or KSA sovereignty zone.</p>
          </div>
          <div className="p-3.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <h4 className="font-medium text-slate-200 mb-1">2. Decoupled Storage Layer</h4>
            <p className="text-slate-400 leading-relaxed font-mono">SQLite v3</p>
            <p className="text-slate-400 leading-relaxed">for single site developers or </p>
            <p className="text-indigo-400 font-mono text-xs">PostgreSQL 15+</p>
            <p className="text-slate-400 leading-relaxed">utilizing Row-Level Security for SaaS isolation.</p>
          </div>
          <div className="p-3.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <h4 className="font-medium text-slate-200 mb-1">3. Automated S3 Sync backups</h4>
            <p className="text-slate-400 leading-relaxed">Hourly state dumps zipped, encrypted with AES-256 and synchronized contextually to regional AWS Middle-East S3 buckets.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Connection Configuration */}
        <div className="lg:col-span-2 bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-slate-700" />
              <h3 className="font-semibold text-slate-900 text-sm">Target Server Database Connection</h3>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              settings.connectionStatus === 'connected' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${settings.connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              {settings.connectionStatus === 'connected' ? 'Active Connection' : 'Disconnected'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Database Engine type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setDbType('internal_sqlite'); setPort(0); }}
                  className={`py-2 px-3 text-xs font-medium rounded-lg border tracking-tight transition-all ${
                    dbType === 'internal_sqlite'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Local SQLite Engine
                </button>
                <button
                  type="button"
                  onClick={() => { setDbType('external_postgresql'); setPort(5432); }}
                  className={`py-2 px-3 text-xs font-medium rounded-lg border tracking-tight transition-all ${
                    dbType === 'external_postgresql'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  PostgreSQL cluster
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Host IP/URL</label>
              <input
                type="text"
                disabled={dbType === 'internal_sqlite'}
                value={dbType === 'internal_sqlite' ? ':memory: / disk_file.sqlite' : host}
                onChange={(e) => setHost(e.target.value)}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Port settings</label>
              <input
                type="number"
                disabled={dbType === 'internal_sqlite'}
                value={port}
                onChange={(e) => setPort(Number(e.target.value))}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Database Name</label>
              <input
                type="text"
                disabled={dbType === 'internal_sqlite'}
                value={dbType === 'internal_sqlite' ? 'bms_local_dev' : database}
                onChange={(e) => setDatabase(e.target.value)}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">DB Username</label>
              <input
                type="text"
                disabled={dbType === 'internal_sqlite'}
                value={dbType === 'internal_sqlite' ? 'local_host' : username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">DB Password</label>
              <input
                type="password"
                disabled={dbType === 'internal_sqlite'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="text-xs">
              {testResult === 'success' && (
                <p className="text-emerald-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Success: Server ping test coordinates validated!
                </p>
              )}
              {testResult === 'failed' && (
                <p className="text-rose-600 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" /> Error: Server timed out. Verify private host sub-net routing.
                </p>
              )}
              {!testResult && <p className="text-slate-400">PostgreSQL SSL handshakes active by default.</p>}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all flex items-center gap-1.5 disabled:opacity-60"
              >
                {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                Test Credentials
              </button>
              <button
                type="button"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> Save Configuration
              </button>
            </div>
          </div>
        </div>

        {/* Private Backups */}
        <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 text-sm">Backup & Recovery Centre</h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">Export, restore, and preserve tenant records offline with AES integrity checks.</p>
          </div>

          <div className="space-y-4">
            <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-lg text-xs space-y-2">
              <div className="flex justify-between items-center text-slate-700 font-medium">
                <span>Backup frequency</span>
                <span className="text-indigo-600 uppercase font-bold text-[10px]">Daily</span>
              </div>
              <div className="text-slate-400 leading-normal">
                Last encrypted local backup snapshot completed: <br />
                <span className="text-slate-800 font-mono">{settings.lastBackupTime || 'None taken in current session'}</span>
              </div>
            </div>

            {/* Back Up Button */}
            <button
              onClick={onExportBackup}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-white bg-slate-900 py-2.5 rounded-lg hover:bg-slate-800 tracking-tight transition-all"
            >
              <Download className="w-4 h-4" />
              Download Decentralized Backup (.json)
            </button>

            {/* Import Restore Area */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-600">Restore from local private dump:</p>
              
              <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-lg h-24 cursor-pointer hover:bg-slate-50 hover:border-slate-400 transition-all">
                <div className="flex flex-col items-center justify-center text-slate-500">
                  <Upload className="w-6 h-6 mb-1 text-slate-400" />
                  <span className="text-[11px] font-medium">Drag-and-drop or select file</span>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {importSuccess && (
                <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-[11px] text-emerald-800">
                  ✓ Success! Database completely restored and re-indexed. See updated figures.
                </div>
              )}
              {importError && (
                <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-[11px] text-rose-800">
                  ⚠ {importError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* User Authentication & Security */}
      <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-slate-700" />
            <h3 className="font-semibold text-slate-900 text-sm">Self-Hosted User Administration & MFA Protection</h3>
          </div>
          <p className="text-xs text-slate-400">Strict cryptographical credentials used for managing role authorization gates internally.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-150 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <th className="pb-2">User ID</th>
                    <th className="pb-2">Assigned Workspace Role</th>
                    <th className="pb-2">Gate Status</th>
                    <th className="pb-2">Local MFA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {activeUsers.map((u, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 font-medium text-slate-800 font-mono">{u.username}</td>
                      <td className="py-2.5 text-slate-600">{u.role}</td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                          {u.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-600">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                          u.mfa === 'Enabled' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {u.mfa}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Local Auth credentials */}
          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-800">Add Private Operator Access</h4>
            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500">Local username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. data_entry_2"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full py-1.5 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500">SaaS Authorization Node</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full py-1.5 px-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option>Super Admin</option>
                  <option>Property Manager</option>
                  <option>Finance Officer</option>
                  <option>Maintenance Coordinator</option>
                  <option>Data Entry Operator</option>
                  <option>HR / Admin Officer</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 text-white rounded-lg py-2 font-medium tracking-tight hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5"
              >
                Generate Authorized Profile
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
