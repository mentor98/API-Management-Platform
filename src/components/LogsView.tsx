import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { RequestLog, HttpMethod } from '../types';
import {
  Activity,
  Search,
  Filter,
  Trash2,
  RefreshCw,
  Clock,
  Globe,
  Key,
  X,
  Copy,
  Check,
  AlertCircle,
  FileJson
} from 'lucide-react';

export const LogsView: React.FC = () => {
  const { logs, clearLogs } = useApi();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<RequestLog | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const getMethodBadgeClass = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      case 'POST':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'PUT':
      case 'PATCH':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'DELETE':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700';
    }
  };

  const getStatusBadge = (status: number) => {
    if (status >= 200 && status < 300) {
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
    }
    if (status >= 300 && status < 400) {
      return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30';
    }
    if (status >= 400 && status < 500) {
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
    }
    return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30';
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch =
      log.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip.includes(searchQuery) ||
      (log.apiKeyName && log.apiKeyName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMethod = selectedMethod === 'all' || log.method === selectedMethod;

    let matchesStatus = true;
    if (selectedStatus === '2xx') matchesStatus = log.status >= 200 && log.status < 300;
    else if (selectedStatus === '4xx') matchesStatus = log.status >= 400 && log.status < 500;
    else if (selectedStatus === '5xx') matchesStatus = log.status >= 500;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  const handleCopy = (sec: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedSection(sec);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div id="view-traffic-logs" className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-mono">
            Traffic Logs & Request Traces
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time ingress audit trail with headers, payload bodies, error codes, and latency diagnostics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-clear-logs"
            onClick={clearLogs}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs flex flex-col md:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by path, IP address, or API key..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedMethod}
            onChange={e => setSelectedMethod(e.target.value)}
            className="px-2 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-mono text-[11px]"
          >
            <option value="all">All Methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>

          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="px-2 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-mono text-[11px]"
          >
            <option value="all">All Status Codes</option>
            <option value="2xx">2xx Success</option>
            <option value="4xx">4xx Client Errors</option>
            <option value="5xx">5xx Server Errors</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] text-zinc-400 font-mono text-[10px]">
                <th className="py-2 px-3 font-medium">TIMESTAMP</th>
                <th className="py-2 px-3 font-medium">METHOD & PATH</th>
                <th className="py-2 px-3 font-medium">STATUS</th>
                <th className="py-2 px-3 font-medium">LATENCY</th>
                <th className="py-2 px-3 font-medium">IP & CLIENT</th>
                <th className="py-2 px-3 font-medium text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
              {filteredLogs.map(log => (
                <tr
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition cursor-pointer"
                >
                  <td className="py-2 px-3 text-zinc-500 text-[10px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>

                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getMethodBadgeClass(log.method)}`}>
                        {log.method}
                      </span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-sm text-[11px]">
                        {log.path}
                      </span>
                    </div>
                  </td>

                  <td className="py-2 px-3">
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${getStatusBadge(log.status)}`}>
                      {log.status}
                    </span>
                  </td>

                  <td className="py-2 px-3 text-zinc-600 dark:text-zinc-300 text-[11px]">
                    <span className={log.latencyMs > 200 ? 'text-amber-500 font-semibold' : ''}>
                      {log.latencyMs}ms
                    </span>
                  </td>

                  <td className="py-2 px-3 text-zinc-500 text-[10px]">
                    <div>{log.ip}</div>
                    <div className="text-[9px] text-zinc-400 truncate max-w-xs">{log.apiKeyName || 'Unauthenticated'}</div>
                  </td>

                  <td className="py-2 px-3 text-right">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setSelectedLog(log);
                      }}
                      className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500/10 text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-mono text-[10px] font-medium transition border border-zinc-200 dark:border-zinc-700"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Trace Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-3 border-b border-zinc-800 flex items-center justify-between bg-[#121215]">
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.2 rounded text-xs font-mono font-bold border ${getMethodBadgeClass(selectedLog.method)}`}>
                  {selectedLog.method}
                </span>
                <span className="font-mono font-bold text-xs text-zinc-100">
                  {selectedLog.path}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-xs font-mono font-bold border ${getStatusBadge(selectedLog.status)}`}>
                  {selectedLog.status}
                </span>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto font-mono text-xs">
              {/* Meta Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-2.5 rounded-lg bg-[#121215] border border-zinc-800">
                <div>
                  <div className="text-[9px] text-zinc-400">LATENCY</div>
                  <div className="font-bold text-zinc-200 text-[11px]">{selectedLog.latencyMs}ms</div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-400">CLIENT IP</div>
                  <div className="font-bold text-zinc-200 text-[11px]">{selectedLog.ip}</div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-400">ENVIRONMENT</div>
                  <div className="font-bold text-zinc-200 text-[11px]">{selectedLog.environmentName}</div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-400">TIMESTAMP</div>
                  <div className="font-bold text-zinc-200 text-[11px]">{new Date(selectedLog.timestamp).toLocaleString()}</div>
                </div>
              </div>

              {/* Request Headers */}
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 font-bold mb-1">
                  <span>REQUEST HEADERS</span>
                  <button
                    onClick={() => handleCopy('reqHeaders', JSON.stringify(selectedLog.requestHeaders, null, 2))}
                    className="text-zinc-400 hover:text-white text-[10px] flex items-center gap-1 font-mono"
                  >
                    {copiedSection === 'reqHeaders' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg bg-[#09090b] text-cyan-300 border border-zinc-800 overflow-x-auto text-[11px]">
                  {JSON.stringify(selectedLog.requestHeaders, null, 2)}
                </pre>
              </div>

              {/* Request Body */}
              {selectedLog.requestBody && (
                <div>
                  <div className="text-xs text-zinc-300 font-bold mb-1">
                    REQUEST BODY
                  </div>
                  <pre className="p-2.5 rounded-lg bg-[#09090b] text-zinc-200 border border-zinc-800 overflow-x-auto text-[11px]">
                    {selectedLog.requestBody}
                  </pre>
                </div>
              )}

              {/* Response Body */}
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-300 font-bold mb-1">
                  <span>RESPONSE BODY</span>
                  <button
                    onClick={() => handleCopy('resBody', selectedLog.responseBody || '')}
                    className="text-zinc-400 hover:text-white text-[10px] flex items-center gap-1 font-mono"
                  >
                    {copiedSection === 'resBody' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg bg-[#09090b] text-emerald-400 border border-zinc-800 overflow-x-auto text-[11px]">
                  {selectedLog.responseBody || 'No response body'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
