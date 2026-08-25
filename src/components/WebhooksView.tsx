import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { Webhook } from '../types';
import {
  Webhook as WebhookIcon,
  Plus,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Trash2,
  Play,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  X
} from 'lucide-react';

export const WebhooksView: React.FC = () => {
  const {
    webhooks,
    addWebhook,
    deleteWebhook,
    toggleWebhook,
    triggerWebhookTest,
    currentUser
  } = useApi();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [testingWebhookId, setTestingWebhookId] = useState<string | null>(null);
  const [testEvent, setTestEvent] = useState<string>('payment_intent.succeeded');
  const [testPayload, setTestPayload] = useState<string>(
    JSON.stringify(
      {
        id: 'evt_test_99812',
        object: 'event',
        type: 'payment_intent.succeeded',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'pi_3MtwLw9912',
            amount: 4999,
            currency: 'usd',
            status: 'succeeded'
          }
        }
      },
      null,
      2
    )
  );

  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<any>(null);
  const [copiedSecretId, setCopiedSecretId] = useState<string | null>(null);

  // New Webhook Form
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newEvents, setNewEvents] = useState<string[]>([
    'payment_intent.succeeded',
    'payment_intent.failed'
  ]);

  const allEvents = [
    'payment_intent.succeeded',
    'payment_intent.failed',
    'customer.created',
    'customer.updated',
    'charge.refunded',
    'invoice.payment_failed'
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newUrl) return;
    addWebhook({ name: newName, url: newUrl, events: newEvents });
    setIsCreateModalOpen(false);
    setNewName('');
    setNewUrl('');
  };

  const handleTriggerTest = async (whId: string) => {
    setIsDispatching(true);
    setTestingWebhookId(whId);
    try {
      const res = await triggerWebhookTest(whId, testEvent, testPayload);
      setDispatchResult(res);
    } finally {
      setIsDispatching(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSecretId(id);
    setTimeout(() => setCopiedSecretId(null), 2000);
  };

  const canEdit = currentUser.role !== 'viewer';

  return (
    <div id="view-webhooks" className="space-y-4 pb-8 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Webhook Dispatcher & Subscriptions
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Configure secure HMAC-SHA256 event deliveries, retry policies, and test payload simulators.
          </p>
        </div>

        {canEdit && (
          <button
            id="btn-add-webhook"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Webhook</span>
          </button>
        )}
      </div>

      {/* Webhooks Grid */}
      <div className="grid grid-cols-1 gap-3">
        {webhooks.map(wh => (
          <div
            key={wh.id}
            className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-bold text-zinc-900 dark:text-white">{wh.name}</h2>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                      wh.isActive
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {wh.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                  {wh.url}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleTriggerTest(wh.id)}
                  disabled={isDispatching}
                  className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition disabled:opacity-50"
                >
                  <Send className={`w-3 h-3 ${isDispatching && testingWebhookId === wh.id ? 'animate-spin' : ''}`} />
                  <span>Send Test</span>
                </button>

                {canEdit && (
                  <>
                    <button
                      onClick={() => toggleWebhook(wh.id)}
                      className="px-2 py-1 rounded text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition"
                    >
                      {wh.isActive ? 'Disable' : 'Enable'}
                    </button>

                    <button
                      onClick={() => deleteWebhook(wh.id)}
                      className="p-1 rounded text-zinc-400 hover:text-rose-500 transition"
                      title="Delete Webhook"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Sub Info Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] font-mono text-zinc-500">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-zinc-400 font-sans text-[10px]">Events:</span>
                {wh.events.map(ev => (
                  <span key={ev} className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[9px] border border-zinc-200 dark:border-zinc-700">
                    {ev}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-500" />
                  <span>Secret: <code className="text-zinc-300 text-[10px]">{wh.secret.substring(0, 10)}...</code></span>
                  <button onClick={() => handleCopy(wh.id, wh.secret)} className="text-zinc-400 hover:text-white p-0.5">
                    {copiedSecretId === wh.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <span>Success: <strong className="text-emerald-500">{wh.successRate}%</strong></span>
              </div>
            </div>

            {/* Deliveries History List */}
            {wh.deliveries?.length > 0 && (
              <div className="space-y-1 pt-1">
                <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Recent Deliveries ({wh.deliveries.length})
                </div>
                <div className="space-y-1">
                  {wh.deliveries.slice(0, 3).map(del => (
                    <div
                      key={del.id}
                      className="p-1.5 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/60 dark:border-zinc-800 font-mono text-xs flex items-center justify-between"
                    >
                      <div className="flex items-center gap-1.5">
                        {del.success ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-3 h-3 text-rose-500 shrink-0" />
                        )}
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-[11px]">{del.event}</span>
                        <span className="text-zinc-400 text-[10px]">({del.statusCode} • {del.latencyMs}ms)</span>
                      </div>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(del.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Test Dispatch Result Card */}
      {dispatchResult && (
        <div className="p-3 rounded-lg bg-[#121215] border border-zinc-800 shadow-xl space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Test Webhook Dispatched</span>
            </div>
            <button onClick={() => setDispatchResult(null)} className="text-zinc-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-2.5 rounded bg-[#09090b] text-[11px] font-mono space-y-1 border border-zinc-800">
            <div className="text-cyan-400">
              Computed Signature: <code className="text-emerald-400">{dispatchResult.computedSignature}</code>
            </div>
            <div className="text-zinc-400">
              Delivery Result: Status {dispatchResult.delivery?.statusCode} ({dispatchResult.delivery?.latencyMs}ms)
            </div>
          </div>
        </div>
      )}

      {/* Create Webhook Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-zinc-100 font-mono">
                  Register Webhook Destination
                </h3>
                <p className="text-[10px] text-zinc-400">
                  Provide an HTTPS endpoint to receive HMAC-signed events.
                </p>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Webhook Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Production Billing Sync"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Endpoint URL (HTTPS)
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://api.myapp.com/webhooks/nexus"
                  value={newUrl}
                  onChange={e => setNewUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Subscribed Events
                </label>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {allEvents.map(ev => (
                    <label key={ev} className="flex items-center gap-2 text-xs font-mono cursor-pointer p-1 rounded bg-[#121215] border border-zinc-800">
                      <input
                        type="checkbox"
                        checked={newEvents.includes(ev)}
                        onChange={e => {
                          if (e.target.checked) setNewEvents([...newEvents, ev]);
                          else setNewEvents(newEvents.filter(x => x !== ev));
                        }}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-zinc-200 text-[11px]">{ev}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                >
                  Save Webhook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
