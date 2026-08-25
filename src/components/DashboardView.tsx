import React from 'react';
import { useApi } from '../context/ApiContext';
import {
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Clock,
  AlertTriangle,
  Key,
  Plus,
  PlaySquare,
  ChevronRight,
  TrendingUp,
  Server
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const DashboardView: React.FC = () => {
  const {
    analytics,
    endpoints,
    apiKeys,
    logs,
    setActiveNavTab,
    setSelectedEndpointForTest,
    runAllTestSuites,
    isTestingSuiteRunning
  } = useApi();

  const handleTestEndpoint = (epPath: string, method: string) => {
    const matched = endpoints.find(e => e.path === epPath && e.method === method);
    if (matched) {
      setSelectedEndpointForTest(matched);
      setActiveNavTab('tester');
    } else {
      setActiveNavTab('tester');
    }
  };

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

  const getStatusBadgeClass = (status: number) => {
    if (status >= 200 && status < 300) return 'text-emerald-500 font-semibold';
    if (status >= 300 && status < 400) return 'text-blue-500 font-semibold';
    if (status >= 400 && status < 500) return 'text-amber-500 font-semibold';
    return 'text-rose-500 font-semibold';
  };

  return (
    <div id="view-dashboard" className="space-y-4 pb-8">
      {/* Top Banner / Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900 dark:bg-[#121215] text-white p-4 rounded-lg border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            TELEMETRY INGRESS ACTIVE
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-100 mt-0.5">
            API Performance & Operational Metrics
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5 max-w-xl">
            Real-time traffic aggregation across multi-region edge gateways, rate-limiting policies, and automated endpoint tests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 relative z-10">
          <button
            id="btn-dash-new-endpoint"
            onClick={() => setActiveNavTab('endpoints')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Endpoint</span>
          </button>

          <button
            id="btn-dash-run-tests"
            disabled={isTestingSuiteRunning}
            onClick={runAllTestSuites}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition font-mono disabled:opacity-50"
          >
            <PlaySquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isTestingSuiteRunning ? 'Running Tests...' : 'Run All Tests'}</span>
          </button>
        </div>

        {/* Decorative Grid Accent */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-emerald-950/20 to-transparent pointer-events-none" />
      </div>

      {/* KPI Stats Row (High Density 4-column) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-mono">
            <span>Requests (24h)</span>
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-white mt-1 font-mono tracking-tight">
            {analytics.totals.totalRequests.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium font-mono">
            <TrendingUp className="w-3 h-3" />
            <span>+14.2% vs yesterday</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-mono">
            <span>Success Rate</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 font-mono tracking-tight">
            {analytics.totals.successRate}%
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5 font-mono">
            Error rate: {analytics.totals.errorRate}%
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-mono">
            <span>Avg Latency</span>
            <Clock className="w-3.5 h-3.5 text-cyan-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-white mt-1 font-mono tracking-tight">
            {analytics.totals.avgLatencyMs}ms <span className="text-xs font-normal text-zinc-400 font-mono">({analytics.totals.p95LatencyMs}ms p95)</span>
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium font-mono">
            Target SLA &lt; 200ms
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-mono">
            <span>Active Keys</span>
            <Key className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-white mt-1 font-mono tracking-tight">
            {apiKeys.filter(k => k.status === 'active').length} <span className="text-xs font-normal text-zinc-400 font-mono">active</span>
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5 font-mono">
            {analytics.totals.blockedRequests} throttled reqs
          </div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Traffic Throughput & Error Trends */}
        <div className="lg:col-span-2 p-4 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wide">
                Throughput & Latency Distribution
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Hourly throughput (req/s) and p95 latency curve
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="w-2 h-2 rounded bg-emerald-500" />
                Requests
              </span>
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2 h-2 rounded bg-cyan-400" />
                p95 (ms)
              </span>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.timeSeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 2" stroke="#27272a" opacity={0.3} />
                <XAxis dataKey="time" stroke="#71717a" fontSize={10} fontVariant="tabular-nums" />
                <YAxis stroke="#71717a" fontSize={10} fontVariant="tabular-nums" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0c0c0e',
                    borderColor: '#27272a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                />
                <Area type="monotone" dataKey="requests" stroke="#10b981" strokeWidth={1.5} fillOpacity={1} fill="url(#colorRequests)" name="Requests" />
                <Area type="monotone" dataKey="p95LatencyMs" stroke="#06b6d4" strokeWidth={1.5} fillOpacity={1} fill="url(#colorLatency)" name="p95 Latency (ms)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Code Breakdown */}
        <div className="p-4 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div>
            <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wide">
              Response Code Distribution
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Aggregated HTTP responses over past 24h
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            {analytics.statusCodeDistribution.map(sc => (
              <div key={sc.status} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-zinc-700 dark:text-zinc-300 font-medium">{sc.status}</span>
                  <span className="text-zinc-500 dark:text-zinc-400">{sc.count.toLocaleString()} ({sc.percentage}%)</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${sc.percentage}%`, backgroundColor: sc.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
            <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 space-y-1">
              <div className="font-semibold flex items-center gap-1.5 text-zinc-900 dark:text-zinc-200 font-mono">
                <Server className="w-3 h-3 text-emerald-500" />
                <span>Edge Gateways (4 Regions)</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-tight font-mono">
                US-East, US-West, EU-Central, AP-South: 99.99% SLA availability.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Top Endpoints Table & Live Request Logs Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Endpoints Table */}
        <div className="lg:col-span-2 p-4 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wide">
                High-Throughput Endpoints
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Top APIs by volume, response times, and failure rates
              </p>
            </div>
            <button
              onClick={() => setActiveNavTab('endpoints')}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-mono flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 font-mono text-[10px]">
                  <th className="pb-1.5 font-medium">METHOD & PATH</th>
                  <th className="pb-1.5 font-medium text-right">REQUESTS</th>
                  <th className="pb-1.5 font-medium text-right">AVG LATENCY</th>
                  <th className="pb-1.5 font-medium text-right">ERROR %</th>
                  <th className="pb-1.5 font-medium text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
                {analytics.topEndpoints.map((ep, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getMethodBadgeClass(ep.method)}`}>
                          {ep.method}
                        </span>
                        <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-xs text-[11px]">{ep.path}</span>
                      </div>
                    </td>
                    <td className="py-2 text-right text-zinc-600 dark:text-zinc-300 text-[11px]">
                      {ep.requests.toLocaleString()}
                    </td>
                    <td className="py-2 text-right text-zinc-600 dark:text-zinc-300 text-[11px]">
                      {ep.avgLatency}ms
                    </td>
                    <td className="py-2 text-right text-[11px]">
                      <span className={ep.errorRate > 1 ? 'text-amber-500 font-semibold' : 'text-emerald-500'}>
                        {ep.errorRate}%
                      </span>
                    </td>
                    <td className="py-2 text-right font-sans">
                      <button
                        onClick={() => handleTestEndpoint(ep.path, ep.method)}
                        className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500/10 text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 text-[11px] font-mono font-medium transition border border-zinc-200 dark:border-zinc-700"
                      >
                        Test
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Traffic Stream Feed */}
        <div className="p-4 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wide">
                  Live Traffic Log
                </h2>
              </div>
              <button
                onClick={() => setActiveNavTab('logs')}
                className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-mono"
              >
                Inspect All
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Live ingress stream passing through gateway
            </p>

            <div className="mt-2.5 space-y-1.5 max-h-68 overflow-y-auto pr-0.5">
              {logs.slice(0, 5).map(log => (
                <div
                  key={log.id}
                  onClick={() => setActiveNavTab('logs')}
                  className="p-2 rounded-md bg-zinc-50 dark:bg-[#09090b] border border-zinc-200/60 dark:border-zinc-800 hover:border-emerald-500/40 transition cursor-pointer text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-mono">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`px-1 rounded text-[9px] font-bold border ${getMethodBadgeClass(log.method)}`}>
                        {log.method}
                      </span>
                      <span className="text-zinc-700 dark:text-zinc-300 truncate text-[11px]">{log.path}</span>
                    </div>
                    <span className={`text-[10px] ${getStatusBadgeClass(log.status)}`}>{log.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                    <span>{log.latencyMs}ms • {log.ip}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => setActiveNavTab('tester')}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold font-mono transition border border-emerald-500/30"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Launch Interactive Console</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
