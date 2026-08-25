import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { ApiKey } from '../types';
import {
  Key,
  Plus,
  Copy,
  Check,
  Shield,
  Clock,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Lock,
  Eye,
  CheckCircle2,
  X,
  Zap
} from 'lucide-react';

export const ApiKeysView: React.FC = () => {
  const {
    apiKeys,
    createApiKey,
    revokeApiKey,
    deleteApiKey,
    environments,
    currentUser,
    setActiveNavTab
  } = useApi();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createdKeyData, setCreatedKeyData] = useState<ApiKey | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState('sk_live_');
  const [environmentId, setEnvironmentId] = useState(environments[0]?.id || 'env_dev');
  const [rateLimitPerMin, setRateLimitPerMin] = useState(300);
  const [rateLimitPerDay, setRateLimitPerDay] = useState(100000);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'read:customers',
    'write:payments'
  ]);
  const [expiryOption, setExpiryOption] = useState<string>('never');

  const availableScopes = [
    { id: 'read:customers', label: 'read:customers', desc: 'Query customer records and balances' },
    { id: 'write:customers', label: 'write:customers', desc: 'Create and update customer profiles' },
    { id: 'read:payments', label: 'read:payments', desc: 'View payment intents and transactions' },
    { id: 'write:payments', label: 'write:payments', desc: 'Authorize and capture payments' },
    { id: 'events:publish', label: 'events:publish', desc: 'Dispatch pub/sub webhook notifications' },
    { id: 'admin:test', label: 'admin:test', desc: 'Run automated CI/CD test suites' }
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    let expiresAt: string | null = null;
    if (expiryOption === '30d') {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      expiresAt = d.toISOString();
    } else if (expiryOption === '90d') {
      const d = new Date();
      d.setDate(d.getDate() + 90);
      expiresAt = d.toISOString();
    } else if (expiryOption === '1y') {
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      expiresAt = d.toISOString();
    }

    const created = await createApiKey({
      name,
      prefix,
      scopes: selectedScopes,
      rateLimitPerMin,
      rateLimitPerDay,
      expiresAt,
      environmentId
    });

    setIsCreateModalOpen(false);
    setCreatedKeyData(created);
    setName('');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const canManage = currentUser.role === 'owner' || currentUser.role === 'admin';

  return (
    <div id="view-api-keys" className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-mono">
            API Keys & Authentication Tokens
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Provision scoped, rate-limited access tokens for backend microservices, SDK clients, and webhook verifiers.
          </p>
        </div>

        {canManage && (
          <button
            id="btn-create-api-key"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Generate New Key</span>
          </button>
        )}
      </div>

      {/* API Keys Table (High Density) */}
      <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] text-zinc-400 font-mono text-[10px]">
                <th className="py-2 px-3 font-medium">NAME & KEY PREFIX</th>
                <th className="py-2 px-3 font-medium">SCOPES</th>
                <th className="py-2 px-3 font-medium">RATE LIMIT</th>
                <th className="py-2 px-3 font-medium">USAGE COUNT</th>
                <th className="py-2 px-3 font-medium">STATUS</th>
                <th className="py-2 px-3 font-medium text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
              {apiKeys.map(k => {
                const env = environments.find(e => e.id === k.environmentId);
                return (
                  <tr key={k.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                    <td className="py-2.5 px-3">
                      <div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 text-[11px]">
                          <span>{k.name}</span>
                          {env && (
                            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                              {env.name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <code className="text-zinc-500 dark:text-zinc-400 font-mono text-[10px] bg-zinc-100 dark:bg-[#09090b] px-1 py-0.2 rounded border border-zinc-200 dark:border-zinc-800">
                            {k.maskedKey}
                          </code>
                          <button
                            onClick={() => handleCopy(k.id, k.maskedKey)}
                            title="Copy Masked Key"
                            className="text-zinc-400 hover:text-zinc-200"
                          >
                            {copiedKey === k.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {k.scopes.map(sc => (
                          <span
                            key={sc}
                            className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[9px] font-mono"
                          >
                            {sc}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 font-mono text-zinc-600 dark:text-zinc-300 text-[11px]">
                      <div>{k.rateLimitPerMin} req/min</div>
                      <div className="text-[10px] text-zinc-500">{k.rateLimitPerDay.toLocaleString()} / day</div>
                    </td>

                    <td className="py-2.5 px-3 font-mono">
                      <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px]">
                        {k.usageCount.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        {k.lastUsedAt ? `Last: ${new Date(k.lastUsedAt).toLocaleTimeString()}` : 'Never used'}
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-medium ${
                          k.status === 'active'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${k.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span className="capitalize">{k.status}</span>
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {k.status === 'active' && canManage && (
                          <button
                            onClick={() => revokeApiKey(k.id)}
                            className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-amber-500/10 text-zinc-600 dark:text-zinc-400 hover:text-amber-500 text-[10px] font-medium transition border border-zinc-200 dark:border-zinc-700"
                          >
                            Revoke
                          </button>
                        )}

                        {canManage && (
                          <button
                            onClick={() => deleteApiKey(k.id)}
                            className="p-1 rounded text-zinc-400 hover:text-rose-500"
                            title="Delete Key"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* One-Time Secret Key Reveal Modal */}
      {createdKeyData && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-zinc-100 font-mono">
                  API Key Created Successfully
                </h3>
                <p className="text-[10px] text-zinc-400">
                  Copy this key now. For security reasons, it will not be displayed again.
                </p>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#09090b] border border-zinc-800 font-mono text-xs flex items-center justify-between text-emerald-400">
              <span className="break-all text-[11px]">{createdKeyData.rawKey}</span>
              <button
                onClick={() => handleCopy('newly-created', createdKeyData.rawKey || '')}
                className="ml-2 flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold shrink-0 transition"
              >
                {copiedKey === 'newly-created' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'newly-created' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Do not commit secret API keys to public repositories or expose in client-side code.
              </span>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={() => setCreatedKeyData(null)}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition font-mono"
              >
                I have saved this key safely
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Key Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-zinc-100 font-mono">
                  Generate Scoped API Key
                </h3>
                <p className="text-[10px] text-zinc-400">
                  Assign granular permissions and request throttling policies.
                </p>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Key Name / Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stripe Webhook Handler, Mobile App Client"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Key Prefix Format
                  </label>
                  <select
                    value={prefix}
                    onChange={e => setPrefix(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200 font-bold"
                  >
                    <option value="sk_live_">sk_live_ (Production Secret)</option>
                    <option value="sk_test_">sk_test_ (Sandbox Secret)</option>
                    <option value="pk_test_">pk_test_ (Public Client Key)</option>
                    <option value="rk_live_">rk_live_ (Restricted Key)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Environment
                  </label>
                  <select
                    value={environmentId}
                    onChange={e => setEnvironmentId(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                  >
                    {environments.map(e => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.slug})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Scopes Selection */}
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Assigned Scopes & Permissions
                </label>
                <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                  {availableScopes.map(sc => (
                    <label
                      key={sc.id}
                      className="p-1.5 rounded bg-[#121215] border border-zinc-800 flex items-center justify-between text-xs cursor-pointer hover:border-emerald-500/40 transition"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedScopes.includes(sc.id)}
                          onChange={e => {
                            if (e.target.checked) {
                              setSelectedScopes([...selectedScopes, sc.id]);
                            } else {
                              setSelectedScopes(selectedScopes.filter(s => s !== sc.id));
                            }
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="font-mono text-emerald-400 text-[11px]">{sc.label}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-sans">{sc.desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rate Limits */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Rate Limit (Req / Min)
                  </label>
                  <input
                    type="number"
                    value={rateLimitPerMin}
                    onChange={e => setRateLimitPerMin(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Expiration
                  </label>
                  <select
                    value={expiryOption}
                    onChange={e => setExpiryOption(e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                  >
                    <option value="never">Never Expires</option>
                    <option value="30d">30 Days</option>
                    <option value="90d">90 Days</option>
                    <option value="1y">1 Year</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm"
                >
                  Generate Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
