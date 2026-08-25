import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import {
  Shield,
  Lock,
  Globe,
  Sliders,
  AlertTriangle,
  Ban,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  Server
} from 'lucide-react';

export const SecurityView: React.FC = () => {
  const { currentUser } = useApi();

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Rate Limiter Config
  const [algorithm, setAlgorithm] = useState<'token_bucket' | 'sliding_window' | 'fixed_window'>('sliding_window');
  const [defaultRpm, setDefaultRpm] = useState(600);
  const [burstMultiplier, setBurstMultiplier] = useState('1.5x');
  const [rateLimitHeader, setRateLimitHeader] = useState(true);

  // CORS Policy
  const [corsOrigins, setCorsOrigins] = useState('https://app.nexus-api.dev, http://localhost:3000');
  const [allowCredentials, setAllowCredentials] = useState(true);
  const [corsMaxAge, setCorsMaxAge] = useState(86400);

  // IP Blocklist
  const [blockedIps, setBlockedIps] = useState<Array<{ id: string; ip: string; reason: string; date: string }>>([
    { id: '1', ip: '198.51.100.44', reason: 'Excessive 401 Brute Force attempts', date: '2026-08-20' },
    { id: '2', ip: '203.0.113.19', reason: 'SQL Injection signature in query string', date: '2026-08-22' }
  ]);
  const [newBlockedIp, setNewBlockedIp] = useState('');
  const [newBlockedReason, setNewBlockedReason] = useState('');

  // Security Headers
  const [enableHsts, setEnableHsts] = useState(true);
  const [enableNoSniff, setEnableNoSniff] = useState(true);
  const [enableFrameOptions, setEnableFrameOptions] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleAddBlockedIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockedIp) return;
    setBlockedIps([
      ...blockedIps,
      {
        id: Date.now().toString(),
        ip: newBlockedIp,
        reason: newBlockedReason || 'Manual firewall block',
        date: new Date().toISOString().split('T')[0]
      }
    ]);
    setNewBlockedIp('');
    setNewBlockedReason('');
  };

  const canEdit = currentUser.role === 'owner' || currentUser.role === 'admin';

  return (
    <div id="view-security" className="space-y-4 pb-8 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Security Policies & Rate Limiting
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Configure gateway-level rate limiters, CORS cross-origin policies, and edge threat firewalls.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            {savedSuccess ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedSuccess ? 'Policies Applied!' : 'Save Rules'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Rate Limiting Configuration */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800">
            <Sliders className="w-3.5 h-3.5 text-emerald-500" />
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
              Global Gateway Rate Limiting
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block font-semibold text-zinc-400 mb-1 text-[10px]">
                Throttling Algorithm
              </label>
              <select
                value={algorithm}
                onChange={e => setAlgorithm(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs"
              >
                <option value="sliding_window">Sliding Window Counter (Recommended - smooth bursts)</option>
                <option value="token_bucket">Token Bucket (Refill rate + burst allowance)</option>
                <option value="fixed_window">Fixed Window (Standard 60s window)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-zinc-400 mb-1 text-[10px]">
                  Default Requests / Minute
                </label>
                <input
                  type="number"
                  value={defaultRpm}
                  onChange={e => setDefaultRpm(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-400 mb-1 text-[10px]">
                  Burst Multiplier
                </label>
                <select
                  value={burstMultiplier}
                  onChange={e => setBurstMultiplier(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 font-mono text-xs"
                >
                  <option value="1.0x">1.0x (Strict no burst)</option>
                  <option value="1.5x">1.5x (Moderate)</option>
                  <option value="2.0x">2.0x (High tolerance)</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-0.5 cursor-pointer text-[11px] font-sans">
              <input
                type="checkbox"
                checked={rateLimitHeader}
                onChange={e => setRateLimitHeader(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-zinc-600 dark:text-zinc-300">
                Emit standard RFC headers (<code className="font-mono text-[10px] text-emerald-400">X-RateLimit-Limit</code>, <code className="font-mono text-[10px] text-emerald-400">X-RateLimit-Remaining</code>)
              </span>
            </label>
          </div>
        </div>

        {/* CORS Cross-Origin Policies */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800">
            <Globe className="w-3.5 h-3.5 text-emerald-500" />
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
              CORS & Cross-Origin Rules
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block font-semibold text-zinc-400 mb-1 text-[10px]">
                Allowed Origins (comma-separated or *)
              </label>
              <input
                type="text"
                value={corsOrigins}
                onChange={e => setCorsOrigins(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-zinc-400 mb-1 text-[10px]">
                  Preflight Max Age (Seconds)
                </label>
                <input
                  type="number"
                  value={corsMaxAge}
                  onChange={e => setCorsMaxAge(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 font-mono text-xs"
                />
              </div>

              <div className="flex items-center pt-4">
                <label className="flex items-center gap-2 cursor-pointer text-[11px] font-sans">
                  <input
                    type="checkbox"
                    checked={allowCredentials}
                    onChange={e => setAllowCredentials(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    Allow Credentials
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Security Headers */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
              Edge Security Headers
            </h2>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <div className="font-semibold text-zinc-900 dark:text-white text-[11px]">Strict-Transport-Security (HSTS)</div>
                <div className="text-zinc-500 text-[10px]">Forces HTTPS connections.</div>
              </div>
              <input
                type="checkbox"
                checked={enableHsts}
                onChange={e => setEnableHsts(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <div className="font-semibold text-zinc-900 dark:text-white text-[11px]">X-Content-Type-Options: nosniff</div>
                <div className="text-zinc-500 text-[10px]">Prevents MIME-type sniffing vulnerabilities.</div>
              </div>
              <input
                type="checkbox"
                checked={enableNoSniff}
                onChange={e => setEnableNoSniff(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <div className="font-semibold text-zinc-900 dark:text-white text-[11px]">X-Frame-Options: DENY</div>
                <div className="text-zinc-500 text-[10px]">Prevents clickjacking framing.</div>
              </div>
              <input
                type="checkbox"
                checked={enableFrameOptions}
                onChange={e => setEnableFrameOptions(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>

        {/* Threat Firewall & IP Blocklist */}
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-100 dark:border-zinc-800">
            <Ban className="w-3.5 h-3.5 text-rose-500" />
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">
              Firewall IP Blocklist ({blockedIps.length})
            </h2>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {blockedIps.map(item => (
              <div
                key={item.id}
                className="p-2 rounded bg-rose-500/10 border border-rose-500/20 flex items-center justify-between text-xs font-mono"
              >
                <div>
                  <div className="font-bold text-rose-400 text-[11px]">{item.ip}</div>
                  <div className="text-[10px] text-rose-500/80 font-sans">{item.reason}</div>
                </div>
                {canEdit && (
                  <button
                    onClick={() => setBlockedIps(blockedIps.filter(b => b.id !== item.id))}
                    className="text-zinc-400 hover:text-rose-500"
                    title="Unblock IP"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {canEdit && (
            <form onSubmit={handleAddBlockedIp} className="space-y-1.5 pt-1.5 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="IP address (e.g. 192.0.2.1)"
                  value={newBlockedIp}
                  onChange={e => setNewBlockedIp(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 font-mono text-zinc-200"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition font-mono"
                >
                  Block IP
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
