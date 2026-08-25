import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { TestSuite, TestCase, HttpMethod } from '../types';
import {
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Plus,
  Clock,
  Trash2,
  Sparkles,
  Layers,
  Check,
  X,
  AlertCircle
} from 'lucide-react';

export const TestSuitesView: React.FC = () => {
  const {
    testSuites,
    runTestSuite,
    addTestCase,
    currentUser
  } = useApi();

  const [runningSuiteId, setRunningSuiteId] = useState<string | null>(null);
  const [selectedSuiteId, setSelectedSuiteId] = useState<string>(testSuites[0]?.id || 'suite_core');
  const [isAddCaseModalOpen, setIsAddCaseModalOpen] = useState(false);

  // New Case Form
  const [caseName, setCaseName] = useState('');
  const [caseMethod, setCaseMethod] = useState<HttpMethod>('GET');
  const [casePath, setCasePath] = useState('/v1/customers');
  const [expectedStatus, setExpectedStatus] = useState(200);
  const [maxLatency, setMaxLatency] = useState(500);

  const activeSuite = testSuites.find(s => s.id === selectedSuiteId) || testSuites[0];

  const handleRunSuite = async (suiteId: string) => {
    setRunningSuiteId(suiteId);
    try {
      await runTestSuite(suiteId);
    } finally {
      setRunningSuiteId(null);
    }
  };

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseName || !activeSuite) return;

    addTestCase(activeSuite.id, {
      name: caseName,
      method: caseMethod,
      path: casePath,
      headers: { 'Content-Type': 'application/json' },
      assertions: [
        { id: '1', type: 'status_code', operator: 'equals', expectedValue: String(expectedStatus) },
        { id: '2', type: 'response_time', operator: 'less_than', expectedValue: String(maxLatency) }
      ]
    });

    setIsAddCaseModalOpen(false);
    setCaseName('');
  };

  const getMethodBadge = (method: HttpMethod) => {
    switch (method) {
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

  const canEdit = currentUser.role !== 'viewer';

  return (
    <div id="view-test-suites" className="space-y-4 pb-8 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Automated Test Runner & Assertion Suites
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Continuous synthetic API testing, contract validation, and response SLA monitoring.
          </p>
        </div>

        {activeSuite && (
          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                onClick={() => setIsAddCaseModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Test Case</span>
              </button>
            )}

            <button
              id="btn-run-suite"
              onClick={() => handleRunSuite(activeSuite.id)}
              disabled={runningSuiteId === activeSuite.id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm disabled:opacity-50 font-mono"
            >
              <Play className={`w-3.5 h-3.5 ${runningSuiteId === activeSuite.id ? 'animate-spin' : ''}`} />
              <span>{runningSuiteId === activeSuite.id ? 'Executing...' : 'Run All Tests'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Suite Selector Tabs */}
      <div className="flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
        {testSuites.map(suite => {
          const isSelected = suite.id === selectedSuiteId;
          const passedCount = suite.cases.filter(c => c.lastRunResult?.status === 'passed').length;
          return (
            <button
              key={suite.id}
              onClick={() => setSelectedSuiteId(suite.id)}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-white dark:bg-[#111114] text-emerald-500 dark:text-emerald-400 shadow-xs border border-zinc-200 dark:border-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <span>{suite.name}</span>
              <span className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-[#09090b] text-[10px] font-mono border border-zinc-200 dark:border-zinc-800">
                {passedCount}/{suite.cases.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Suite Progress & Details Banner */}
      {activeSuite && (
        <div className="p-3 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wide">{activeSuite.name}</h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">{activeSuite.description}</p>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <div>
              <span className="text-zinc-400 text-[11px]">Total:</span>{' '}
              <strong className="text-zinc-200 text-[11px]">{activeSuite.cases.length}</strong>
            </div>
            <div>
              <span className="text-zinc-400 text-[11px]">Passed:</span>{' '}
              <strong className="text-emerald-500 text-[11px]">
                {activeSuite.cases.filter(c => c.lastRunResult?.status === 'passed').length}
              </strong>
            </div>
            <div>
              <span className="text-zinc-400 text-[11px]">Failed:</span>{' '}
              <strong className="text-rose-500 text-[11px]">
                {activeSuite.cases.filter(c => c.lastRunResult?.status === 'failed').length}
              </strong>
            </div>
            {activeSuite.lastRunAt && (
              <div className="text-zinc-400 text-[10px]">
                Last Run: {new Date(activeSuite.lastRunAt).toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Test Cases Table */}
      {activeSuite && (
        <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#0c0c0e] text-zinc-400 font-mono text-[10px]">
                  <th className="py-2 px-3 font-medium">TEST CASE</th>
                  <th className="py-2 px-3 font-medium">METHOD & PATH</th>
                  <th className="py-2 px-3 font-medium">ASSERTIONS</th>
                  <th className="py-2 px-3 font-medium">LAST RESULT</th>
                  <th className="py-2 px-3 font-medium">LATENCY</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
                {activeSuite.cases.map(tc => {
                  const result = tc.lastRunResult;
                  return (
                    <tr key={tc.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                      <td className="py-2 px-3">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 text-[11px]">{tc.name}</div>
                      </td>

                      <td className="py-2 px-3 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${getMethodBadge(tc.method)}`}>
                            {tc.method}
                          </span>
                          <span className="text-zinc-700 dark:text-zinc-300 truncate text-[11px]">{tc.path}</span>
                        </div>
                      </td>

                      <td className="py-2 px-3 font-mono text-zinc-500">
                        <div className="flex flex-wrap gap-1">
                          {tc.assertions.map(a => (
                            <span key={a.id} className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 text-[9px]">
                              {a.type.replace('_', ' ')} {a.operator === 'equals' ? '==' : '<'} {a.expectedValue}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-2 px-3 font-mono">
                        {result ? (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                              result.status === 'passed'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {result.status === 'passed' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            <span className="capitalize">{result.status}</span>
                          </span>
                        ) : (
                          <span className="text-zinc-500 text-[10px]">Pending</span>
                        )}
                      </td>

                      <td className="py-2 px-3 font-mono text-zinc-400 text-[11px]">
                        {result ? `${result.latencyMs}ms` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Test Case Modal */}
      {isAddCaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-zinc-100">
                  Add Test Case to Suite
                </h3>
                <p className="text-[10px] text-zinc-400">Define expected response code and max SLA latency.</p>
              </div>
              <button onClick={() => setIsAddCaseModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Test Case Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Verify Customer Search Response"
                  value={caseName}
                  onChange={e => setCaseName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Method
                  </label>
                  <select
                    value={caseMethod}
                    onChange={e => setCaseMethod(e.target.value as HttpMethod)}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200 font-mono"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Path
                  </label>
                  <input
                    type="text"
                    required
                    value={casePath}
                    onChange={e => setCasePath(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 font-mono text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Expected Status
                  </label>
                  <input
                    type="number"
                    value={expectedStatus}
                    onChange={e => setExpectedStatus(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 font-mono text-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Max Latency SLA (ms)
                  </label>
                  <input
                    type="number"
                    value={maxLatency}
                    onChange={e => setMaxLatency(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 font-mono text-zinc-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddCaseModalOpen(false)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                >
                  Save Test Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
