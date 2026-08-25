import React, { useState, useEffect } from 'react';
import { useApi } from '../context/ApiContext';
import { HttpMethod, HeaderParam, QueryParam, TestAssertion } from '../types';
import {
  Send,
  Play,
  RotateCcw,
  Copy,
  Check,
  Plus,
  Trash2,
  Code,
  Shield,
  Layers,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  HelpCircle,
  FileJson
} from 'lucide-react';

export const ApiTesterView: React.FC = () => {
  const {
    endpoints,
    selectedEndpointForTest,
    activeEnvironment,
    apiKeys,
    addLog
  } = useApi();

  // Request Builder State
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState<string>('{{baseUrl}}/v1/customers');
  const [activeTab, setActiveTab] = useState<'params' | 'headers' | 'auth' | 'body' | 'assertions'>('params');
  const [authType, setAuthType] = useState<'none' | 'bearer' | 'apikey'>('bearer');
  const [authToken, setAuthToken] = useState<string>('sk_live_demo_token_8891');
  const [apiKeyHeader, setApiKeyHeader] = useState<{ key: string; value: string }>({
    key: 'X-API-Key',
    value: 'sk_live_demo_99214'
  });

  const [queryParams, setQueryParams] = useState<QueryParam[]>([
    { id: '1', key: 'limit', value: '20', enabled: true },
    { id: '2', key: 'status', value: 'active', enabled: true }
  ]);

  const [headers, setHeaders] = useState<HeaderParam[]>([
    { id: '1', key: 'Content-Type', value: 'application/json', enabled: true },
    { id: '2', key: 'Accept', value: 'application/json', enabled: true }
  ]);

  const [bodyContent, setBodyContent] = useState<string>(
    JSON.stringify({ amount: 4999, currency: 'usd', customer_id: 'cus_9901' }, null, 2)
  );

  const [assertions, setAssertions] = useState<TestAssertion[]>([
    { id: 'a1', type: 'status_code', operator: 'equals', expectedValue: '200' },
    { id: 'a2', type: 'response_time', operator: 'less_than', expectedValue: '500' }
  ]);

  // Execution & Response State
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<{
    status: number;
    statusText: string;
    latencyMs: number;
    sizeBytes: number;
    headers: Record<string, string>;
    body: any;
    executedUrl: string;
  } | null>(null);

  const [responseTab, setResponseTab] = useState<'body' | 'headers' | 'assertions' | 'curl'>('body');
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  // Sync when an endpoint was picked from the Endpoints list
  useEffect(() => {
    if (selectedEndpointForTest) {
      setMethod(selectedEndpointForTest.method);
      setUrl(`{{baseUrl}}${selectedEndpointForTest.path}`);
      if (selectedEndpointForTest.queryParams?.length) {
        setQueryParams(selectedEndpointForTest.queryParams);
      }
      if (selectedEndpointForTest.requestBodySchema) {
        setBodyContent(selectedEndpointForTest.requestBodySchema);
        setActiveTab('body');
      }
    }
  }, [selectedEndpointForTest]);

  // Interpolate environment variables
  const getResolvedUrl = (): string => {
    let resolved = url;
    resolved = resolved.replace('{{baseUrl}}', activeEnvironment.baseUrl || 'http://localhost:3000');
    activeEnvironment.variables.forEach(v => {
      resolved = resolved.replace(new RegExp(`{{${v.key}}}`, 'g'), v.value);
    });

    // Append active query params
    const activeParams = queryParams.filter(p => p.enabled && p.key);
    if (activeParams.length > 0) {
      const search = new URLSearchParams();
      activeParams.forEach(p => search.append(p.key, p.value));
      const separator = resolved.includes('?') ? '&' : '?';
      resolved = `${resolved}${separator}${search.toString()}`;
    }

    return resolved;
  };

  const handleSendRequest = async () => {
    setIsLoading(true);
    const resolvedUrl = getResolvedUrl();

    // Prepare headers
    const requestHeaders: Record<string, string> = {};
    headers.forEach(h => {
      if (h.enabled && h.key) {
        let val = h.value;
        val = val.replace('{{token}}', authToken);
        requestHeaders[h.key] = val;
      }
    });

    if (authType === 'bearer' && authToken) {
      requestHeaders['Authorization'] = `Bearer ${authToken}`;
    } else if (authType === 'apikey' && apiKeyHeader.key && apiKeyHeader.value) {
      requestHeaders[apiKeyHeader.key] = apiKeyHeader.value;
    }

    const startTime = performance.now();

    try {
      // Send via backend proxy runner
      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          url: resolvedUrl,
          headers: requestHeaders,
          body: ['POST', 'PUT', 'PATCH'].includes(method) ? bodyContent : undefined
        })
      });

      const data = await res.json();
      const latencyMs = data.latencyMs || Math.round(performance.now() - startTime);

      setResponse({
        status: data.status || res.status,
        statusText: data.statusText || 'OK',
        latencyMs,
        sizeBytes: data.sizeBytes || 840,
        headers: data.headers || { 'content-type': 'application/json' },
        body: data.body,
        executedUrl: resolvedUrl
      });

      // Add to traffic log
      addLog({
        projectId: 'proj_gateway_prod',
        method,
        path: new URL(resolvedUrl).pathname,
        url: resolvedUrl,
        status: data.status || res.status,
        latencyMs,
        ip: '127.0.0.1',
        userAgent: 'Nexus-Console-Client/3.2',
        environmentName: activeEnvironment.name,
        requestHeaders,
        requestBody: ['POST', 'PUT', 'PATCH'].includes(method) ? bodyContent : undefined,
        responseHeaders: data.headers || {},
        responseBody: typeof data.body === 'string' ? data.body : JSON.stringify(data.body, null, 2)
      });
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      setResponse({
        status: 502,
        statusText: 'Bad Gateway',
        latencyMs,
        sizeBytes: 0,
        headers: {},
        body: { error: 'Execution Error', message: err.message || 'Failed to reach host' },
        executedUrl: resolvedUrl
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateCurlCommand = (): string => {
    const resolvedUrl = getResolvedUrl();
    let curl = `curl -X ${method} "${resolvedUrl}"`;

    headers.forEach(h => {
      if (h.enabled && h.key) {
        curl += ` \\\n  -H "${h.key}: ${h.value}"`;
      }
    });

    if (authType === 'bearer' && authToken) {
      curl += ` \\\n  -H "Authorization: Bearer ${authToken}"`;
    } else if (authType === 'apikey') {
      curl += ` \\\n  -H "${apiKeyHeader.key}: ${apiKeyHeader.value}"`;
    }

    if (['POST', 'PUT', 'PATCH'].includes(method) && bodyContent) {
      curl += ` \\\n  -d '${bodyContent.replace(/'/g, "\\'")}'`;
    }

    return curl;
  };

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(generateCurlCommand());
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleCopyResponseBody = () => {
    if (response) {
      const text = typeof response.body === 'string' ? response.body : JSON.stringify(response.body, null, 2);
      navigator.clipboard.writeText(text);
      setCopiedResponse(true);
      setTimeout(() => setCopiedResponse(false), 2000);
    }
  };

  const formatJsonBody = () => {
    try {
      const parsed = JSON.parse(bodyContent);
      setBodyContent(JSON.stringify(parsed, null, 2));
    } catch {
      // ignore
    }
  };

  // Evaluate Test Assertions
  const evaluateAssertions = () => {
    if (!response) return [];
    return assertions.map(a => {
      let passed = false;
      let actual = '';

      switch (a.type) {
        case 'status_code':
          passed = response.status === Number(a.expectedValue);
          actual = String(response.status);
          break;
        case 'response_time':
          passed = response.latencyMs < Number(a.expectedValue);
          actual = `${response.latencyMs}ms`;
          break;
        case 'body_contains':
          const bodyStr = typeof response.body === 'string' ? response.body : JSON.stringify(response.body);
          passed = bodyStr.includes(a.expectedValue);
          actual = passed ? 'Contains match' : 'Missing substring';
          break;
        case 'json_property':
          if (a.target && typeof response.body === 'object' && response.body !== null) {
            const val = String((response.body as any)[a.target]);
            passed = val === a.expectedValue;
            actual = val;
          } else {
            actual = 'Not found';
          }
          break;
        default:
          passed = true;
          actual = 'OK';
      }

      return {
        ...a,
        passed,
        actual
      };
    });
  };

  const assertionResults = evaluateAssertions();

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
    if (status >= 300 && status < 400) return 'bg-blue-500/20 text-blue-400 border border-blue-500/40';
    if (status >= 400 && status < 500) return 'bg-amber-500/20 text-amber-400 border border-amber-500/40';
    return 'bg-rose-500/20 text-rose-400 border border-rose-500/40';
  };

  return (
    <div id="view-api-tester" className="space-y-4 pb-8 font-mono">
      {/* Title & Quick Preset Loader */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Interactive API Console
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Test and debug endpoints live with header assertions, variable substitution, and real response profiling.
          </p>
        </div>

        {/* Load Preset Endpoint Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-400 font-medium hidden sm:inline font-sans">Load Route:</span>
          <select
            id="select-load-endpoint"
            onChange={e => {
              const ep = endpoints.find(item => item.id === e.target.value);
              if (ep) {
                setMethod(ep.method);
                setUrl(`{{baseUrl}}${ep.path}`);
                if (ep.requestBodySchema) setBodyContent(ep.requestBodySchema);
              }
            }}
            className="px-2.5 py-1 text-xs rounded bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-mono text-[11px]"
          >
            <option value="">Select registered endpoint...</option>
            {endpoints.map(ep => (
              <option key={ep.id} value={ep.id}>
                [{ep.method}] {ep.path}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Request Builder & Response Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Request Configuration (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* URL & Method Bar */}
          <div className="p-2 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs flex items-center gap-1.5">
            <select
              id="input-request-method"
              value={method}
              onChange={e => setMethod(e.target.value as HttpMethod)}
              className="px-2.5 py-1.5 text-xs font-bold rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-0 focus:ring-1 focus:ring-emerald-500 font-mono"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>

            <div className="relative flex-1">
              <input
                id="input-request-url"
                type="text"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://api.example.com/v1/resource or {{baseUrl}}/v1/..."
                className="w-full px-2.5 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <button
              id="btn-send-request"
              onClick={handleSendRequest}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-xs disabled:opacity-50 shrink-0 font-mono"
            >
              <Send className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Sending...' : 'Send'}</span>
            </button>
          </div>

          {/* Interpolation Preview Bar */}
          <div className="px-2.5 py-1 rounded bg-zinc-100/70 dark:bg-[#0c0c0e] border border-zinc-200/60 dark:border-zinc-800/60 text-[10px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center justify-between truncate">
            <span className="truncate">Resolved: <strong className="text-zinc-700 dark:text-zinc-300 font-normal">{getResolvedUrl()}</strong></span>
            <span className="shrink-0 px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] border border-emerald-500/20">
              Env: {activeEnvironment.name}
            </span>
          </div>

          {/* Request Config Tabs */}
          <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden">
            <div className="flex items-center border-b border-zinc-200 dark:border-zinc-800/80 px-2 bg-zinc-50/50 dark:bg-[#0c0c0e]">
              {[
                { id: 'params', label: `Params (${queryParams.filter(p => p.enabled).length})` },
                { id: 'headers', label: `Headers (${headers.filter(h => h.enabled).length})` },
                { id: 'auth', label: 'Auth' },
                { id: 'body', label: 'Body' },
                { id: 'assertions', label: `Tests (${assertions.length})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-2.5 py-2 text-xs font-medium border-b-2 transition ${
                    activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-3">
              {/* Query Params Tab */}
              {activeTab === 'params' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 pb-0.5 font-mono">
                    <span>KEY</span>
                    <span>VALUE</span>
                    <span>ACTION</span>
                  </div>
                  {queryParams.map((param, index) => (
                    <div key={param.id} className="flex items-center gap-1.5 font-mono">
                      <input
                        type="checkbox"
                        checked={param.enabled}
                        onChange={e => {
                          const updated = [...queryParams];
                          updated[index].enabled = e.target.checked;
                          setQueryParams(updated);
                        }}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="key"
                        value={param.key}
                        onChange={e => {
                          const updated = [...queryParams];
                          updated[index].key = e.target.value;
                          setQueryParams(updated);
                        }}
                        className="flex-1 px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="value"
                        value={param.value}
                        onChange={e => {
                          const updated = [...queryParams];
                          updated[index].value = e.target.value;
                          setQueryParams(updated);
                        }}
                        className="flex-1 px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                      />
                      <button
                        onClick={() => setQueryParams(queryParams.filter(p => p.id !== param.id))}
                        className="p-1 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() =>
                      setQueryParams([
                        ...queryParams,
                        { id: Date.now().toString(), key: '', value: '', enabled: true }
                      ])
                    }
                    className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline pt-1 font-medium"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Parameter</span>
                  </button>
                </div>
              )}

              {/* Headers Tab */}
              {activeTab === 'headers' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 pb-0.5 font-mono">
                    <span>KEY</span>
                    <span>VALUE</span>
                    <span>ACTION</span>
                  </div>
                  {headers.map((hdr, index) => (
                    <div key={hdr.id} className="flex items-center gap-1.5 font-mono">
                      <input
                        type="checkbox"
                        checked={hdr.enabled}
                        onChange={e => {
                          const updated = [...headers];
                          updated[index].enabled = e.target.checked;
                          setHeaders(updated);
                        }}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Header Name"
                        value={hdr.key}
                        onChange={e => {
                          const updated = [...headers];
                          updated[index].key = e.target.value;
                          setHeaders(updated);
                        }}
                        className="flex-1 px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="Header Value"
                        value={hdr.value}
                        onChange={e => {
                          const updated = [...headers];
                          updated[index].value = e.target.value;
                          setHeaders(updated);
                        }}
                        className="flex-1 px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                      />
                      <button
                        onClick={() => setHeaders(headers.filter(h => h.id !== hdr.id))}
                        className="p-1 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() =>
                      setHeaders([...headers, { id: Date.now().toString(), key: '', value: '', enabled: true }])
                    }
                    className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline pt-1 font-medium"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Custom Header</span>
                  </button>
                </div>
              )}

              {/* Auth Tab */}
              {activeTab === 'auth' && (
                <div className="space-y-3 font-sans">
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    {['none', 'bearer', 'apikey'].map(type => (
                      <label key={type} className="flex items-center gap-1.5 cursor-pointer capitalize">
                        <input
                          type="radio"
                          name="authType"
                          checked={authType === type}
                          onChange={() => setAuthType(type as any)}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{type === 'apikey' ? 'API Key Header' : type}</span>
                      </label>
                    ))}
                  </div>

                  {authType === 'bearer' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-medium text-zinc-400">
                        Bearer Token
                      </label>
                      <input
                        type="text"
                        value={authToken}
                        onChange={e => setAuthToken(e.target.value)}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
                        className="w-full px-2.5 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-mono"
                      />
                    </div>
                  )}

                  {authType === 'apikey' && (
                    <div className="grid grid-cols-2 gap-2 font-mono">
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-0.5">Header Key</label>
                        <input
                          type="text"
                          value={apiKeyHeader.key}
                          onChange={e => setApiKeyHeader({ ...apiKeyHeader, key: e.target.value })}
                          className="w-full px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-0.5">Key Value</label>
                        <input
                          type="text"
                          value={apiKeyHeader.value}
                          onChange={e => setApiKeyHeader({ ...apiKeyHeader, value: e.target.value })}
                          className="w-full px-2 py-1 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Body Tab */}
              {activeTab === 'body' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400">
                      Request Payload (application/json)
                    </span>
                    <button
                      onClick={formatJsonBody}
                      className="flex items-center gap-1 text-[10px] text-emerald-500 hover:underline"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Prettify JSON</span>
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={bodyContent}
                    onChange={e => setBodyContent(e.target.value)}
                    className="w-full p-2 text-xs rounded bg-[#09090b] text-emerald-400 font-mono border border-zinc-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {/* Assertions Tab */}
              {activeTab === 'assertions' && (
                <div className="space-y-2">
                  <div className="text-[11px] text-zinc-400 font-sans">
                    Validate response codes, timing SLAs, and JSON properties automatically:
                  </div>

                  {assertions.map((ast, idx) => (
                    <div key={ast.id} className="p-2 rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 font-mono text-xs">
                      <select
                        value={ast.type}
                        onChange={e => {
                          const updated = [...assertions];
                          updated[idx].type = e.target.value as any;
                          setAssertions(updated);
                        }}
                        className="px-1.5 py-1 rounded bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 text-[11px]"
                      >
                        <option value="status_code">Status Code</option>
                        <option value="response_time">Response Time (ms)</option>
                        <option value="body_contains">Body Contains</option>
                        <option value="json_property">JSON Property</option>
                      </select>

                      {ast.type === 'json_property' && (
                        <input
                          type="text"
                          placeholder="target property"
                          value={ast.target || ''}
                          onChange={e => {
                            const updated = [...assertions];
                            updated[idx].target = e.target.value;
                            setAssertions(updated);
                          }}
                          className="px-1.5 py-1 rounded bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 text-[11px] w-28"
                        />
                      )}

                      <span className="text-zinc-500">{ast.type === 'response_time' ? '<' : '=='}</span>

                      <input
                        type="text"
                        placeholder="Expected"
                        value={ast.expectedValue}
                        onChange={e => {
                          const updated = [...assertions];
                          updated[idx].expectedValue = e.target.value;
                          setAssertions(updated);
                        }}
                        className="flex-1 px-1.5 py-1 rounded bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 text-[11px]"
                      />

                      <button
                        onClick={() => setAssertions(assertions.filter(a => a.id !== ast.id))}
                        className="p-1 text-zinc-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() =>
                      setAssertions([
                        ...assertions,
                        { id: Date.now().toString(), type: 'status_code', operator: 'equals', expectedValue: '200' }
                      ])
                    }
                    className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline pt-0.5 font-medium"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Assertion</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Response & Assertion Inspector (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden flex flex-col min-h-[420px]">
            {/* Response Top Bar */}
            <div className="p-2.5 border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-[#0c0c0e] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Response
                </span>
                {response && (
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${getStatusColor(response.status)}`}>
                    {response.status} {response.statusText}
                  </span>
                )}
              </div>

              {response && (
                <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                  <span>{response.latencyMs}ms</span>
                  <span>{Math.round(response.sizeBytes / 1024 * 10) / 10} KB</span>
                </div>
              )}
            </div>

            {/* Response Sub Tabs */}
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 px-2 bg-zinc-50/20 dark:bg-[#0c0c0e]/50">
              <div className="flex items-center">
                {[
                  { id: 'body', label: 'Body' },
                  { id: 'headers', label: 'Headers' },
                  { id: 'assertions', label: `Tests (${assertionResults.filter(a => a.passed).length}/${assertionResults.length})` },
                  { id: 'curl', label: 'cURL' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setResponseTab(t.id as any)}
                    className={`px-2.5 py-1.5 text-xs font-medium border-b-2 transition ${
                      responseTab === t.id
                        ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                        : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {response && responseTab === 'body' && (
                <button
                  onClick={handleCopyResponseBody}
                  className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
                >
                  {copiedResponse ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedResponse ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>

            {/* Response Content Body */}
            <div className="p-3 flex-1 bg-[#09090b] text-zinc-200 font-mono text-xs overflow-y-auto max-h-[420px]">
              {!response && !isLoading && (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-sans">
                  <Terminal className="w-6 h-6 mb-1 opacity-40" />
                  <p className="text-xs">Click "Send" to trigger a live request through the API Gateway.</p>
                </div>
              )}

              {isLoading && (
                <div className="h-full flex flex-col items-center justify-center p-6 text-zinc-400 space-y-1.5">
                  <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-[11px]">Dispatching request to gateway...</span>
                </div>
              )}

              {response && !isLoading && (
                <>
                  {responseTab === 'body' && (
                    <pre className="text-emerald-400 whitespace-pre-wrap leading-relaxed text-[11px]">
                      {typeof response.body === 'object'
                        ? JSON.stringify(response.body, null, 2)
                        : response.body}
                    </pre>
                  )}

                  {responseTab === 'headers' && (
                    <div className="space-y-1 text-zinc-300">
                      {Object.entries(response.headers).map(([k, v]) => (
                        <div key={k} className="flex items-start gap-1.5 text-[10px]">
                          <span className="text-emerald-400 font-semibold">{k}:</span>
                          <span className="text-zinc-400 break-all">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {responseTab === 'assertions' && (
                    <div className="space-y-1.5">
                      {assertionResults.map(res => (
                        <div
                          key={res.id}
                          className={`p-1.5 rounded border text-[11px] flex items-center justify-between ${
                            res.passed
                              ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                              : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            {res.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            )}
                            <span>
                              {res.type.replace('_', ' ')}: expected {res.expectedValue}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold">
                            Actual: {res.actual}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {responseTab === 'curl' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-end">
                        <button
                          onClick={handleCopyCurl}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 hover:text-white text-[10px]"
                        >
                          {copiedCurl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedCurl ? 'Copied cURL' : 'Copy cURL'}</span>
                        </button>
                      </div>
                      <pre className="text-cyan-300 whitespace-pre-wrap break-all text-[11px]">
                        {generateCurlCommand()}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
