import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import {
  Globe,
  Plus,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  CheckCircle2,
  Server,
  Layers
} from 'lucide-react';

export const EnvironmentsView: React.FC = () => {
  const {
    environments,
    activeEnvironment,
    setActiveEnvironment,
    addEnvironmentVariable,
    updateEnvironmentVariable,
    deleteEnvironmentVariable,
    currentUser
  } = useApi();

  const [selectedEnvId, setSelectedEnvId] = useState<string>(activeEnvironment.id);
  const [unmaskedVarIds, setUnmaskedVarIds] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // New Variable Form
  const [newVarKey, setNewVarKey] = useState('');
  const [newVarValue, setNewVarValue] = useState('');
  const [newVarSecret, setNewVarSecret] = useState(false);

  const currentEnv = environments.find(e => e.id === selectedEnvId) || activeEnvironment;

  const handleAddVar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVarKey) return;
    addEnvironmentVariable(currentEnv.id, newVarKey, newVarValue, newVarSecret);
    setNewVarKey('');
    setNewVarValue('');
    setNewVarSecret(false);
  };

  const toggleUnmask = (id: string) => {
    setUnmaskedVarIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const canEdit = currentUser.role !== 'viewer';

  return (
    <div id="view-environments" className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-mono">
            Environments & Configuration Variables
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure target base URLs, microservice upstream gateways, and encrypted variables.
          </p>
        </div>

        {activeEnvironment.id !== currentEnv.id && (
          <button
            onClick={() => setActiveEnvironment(currentEnv)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Set Active Workspace Environment</span>
          </button>
        )}
      </div>

      {/* Environment Selector Grid (High Density) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {environments.map(env => {
          const isSelected = env.id === currentEnv.id;
          const isActive = env.id === activeEnvironment.id;
          return (
            <button
              key={env.id}
              onClick={() => setSelectedEnvId(env.id)}
              className={`p-3 rounded-lg text-left border transition relative overflow-hidden ${
                isSelected
                  ? 'bg-white dark:bg-[#111114] border-emerald-500 shadow-xs ring-1 ring-emerald-500/20'
                  : 'bg-white/60 dark:bg-[#111114]/60 border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: env.color }} />
                  <span className="font-semibold text-xs text-zinc-900 dark:text-white">{env.name}</span>
                </div>
                {isActive && (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    Active
                  </span>
                )}
              </div>
              <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-1.5 truncate">
                {env.baseUrl}
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5 font-mono">
                {env.variables.length} environment vars
              </div>
            </button>
          );
        })}
      </div>

      {/* Variables Management Card */}
      <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white font-mono">
              Variables for {currentEnv.name}
            </h2>
            <p className="text-[10px] text-zinc-500">
              Reference variables anywhere in headers, query params, or URLs as <code className="font-mono text-emerald-500">{'{{variableName}}'}</code>
            </p>
          </div>
        </div>

        {/* Variables Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 font-mono text-[10px]">
                <th className="py-2 px-3 font-medium">VARIABLE KEY</th>
                <th className="py-2 px-3 font-medium">VALUE</th>
                <th className="py-2 px-3 font-medium">TYPE</th>
                <th className="py-2 px-3 font-medium text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
              {currentEnv.variables.map(v => {
                const isUnmasked = unmaskedVarIds[v.id];
                return (
                  <tr key={v.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 text-[11px]">{v.key}</span>
                        <button
                          onClick={() => handleCopy(v.id, `{{${v.key}}}`)}
                          title="Copy syntax {{key}}"
                          className="text-zinc-400 hover:text-emerald-500"
                        >
                          {copiedKey === v.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>

                    <td className="py-2 px-3">
                      {v.isSecret && !isUnmasked ? (
                        <span className="text-zinc-500 font-mono text-[10px]">••••••••••••••••</span>
                      ) : (
                        <span className="text-zinc-700 dark:text-zinc-300 font-mono break-all text-[11px]">{v.value}</span>
                      )}
                    </td>

                    <td className="py-2 px-3">
                      {v.isSecret ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px]">
                          <Lock className="w-2.5 h-2.5" />
                          Secret
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 text-[9px]">
                          Public
                        </span>
                      )}
                    </td>

                    <td className="py-2 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {v.isSecret && (
                          <button
                            onClick={() => toggleUnmask(v.id)}
                            className="p-1 rounded text-zinc-400 hover:text-zinc-200"
                            title={isUnmasked ? 'Mask Secret' : 'Reveal Secret'}
                          >
                            {isUnmasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        )}

                        {canEdit && (
                          <button
                            onClick={() => deleteEnvironmentVariable(currentEnv.id, v.id)}
                            className="p-1 rounded text-zinc-400 hover:text-rose-500"
                            title="Delete Variable"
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

        {/* Add Variable Form */}
        {canEdit && (
          <form onSubmit={handleAddVar} className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] flex flex-col md:flex-row items-center gap-2 font-mono text-xs">
            <input
              type="text"
              required
              placeholder="Variable key (e.g. merchantId)"
              value={newVarKey}
              onChange={e => setNewVarKey(e.target.value)}
              className="flex-1 w-full px-2.5 py-1.5 text-xs rounded bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Value"
              value={newVarValue}
              onChange={e => setNewVarValue(e.target.value)}
              className="flex-1 w-full px-2.5 py-1.5 text-xs rounded bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
            />
            <label className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 cursor-pointer shrink-0 font-sans">
              <input
                type="checkbox"
                checked={newVarSecret}
                onChange={e => setNewVarSecret(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Secret / Mask</span>
            </label>
            <button
              type="submit"
              className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shrink-0 font-mono"
            >
              Add Variable
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
