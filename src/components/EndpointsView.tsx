import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { Endpoint, HttpMethod } from '../types';
import {
  Plus,
  Search,
  Filter,
  Layers,
  Edit2,
  Trash2,
  PlaySquare,
  Copy,
  Check,
  Sparkles,
  Shield,
  Clock,
  Server,
  X,
  ExternalLink,
  Code
} from 'lucide-react';

export const EndpointsView: React.FC = () => {
  const {
    endpoints,
    apiGroups,
    addEndpoint,
    updateEndpoint,
    deleteEndpoint,
    setSelectedEndpointForTest,
    setActiveNavTab,
    currentUser
  } = useApi();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<Endpoint | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State for Create/Edit Modal
  const [formData, setFormData] = useState<{
    name: string;
    summary: string;
    description: string;
    apiGroupId: string;
    method: HttpMethod;
    path: string;
    authRequired: boolean;
    authScopes: string[];
    requestBodySchema: string;
    responseBody: string;
    mockStatusCode: number;
    mockDelayMs: number;
    mockFailureRate: number;
    tags: string[];
  }>({
    name: '',
    summary: '',
    description: '',
    apiGroupId: apiGroups[0]?.id || 'grp_auth',
    method: 'GET',
    path: '/v1/resource',
    authRequired: true,
    authScopes: ['read:general'],
    requestBodySchema: '{\n  "title": "Example",\n  "status": "active"\n}',
    responseBody: '{\n  "id": "res_9921",\n  "status": "success",\n  "created_at": "2026-08-25T04:00:00Z"\n}',
    mockStatusCode: 200,
    mockDelayMs: 45,
    mockFailureRate: 0,
    tags: ['Core']
  });

  const handleOpenCreate = () => {
    setEditingEndpoint(null);
    setFormData({
      name: '',
      summary: '',
      description: '',
      apiGroupId: apiGroups[0]?.id || 'grp_auth',
      method: 'GET',
      path: '/v1/new-service',
      authRequired: true,
      authScopes: ['read:general'],
      requestBodySchema: '{\n  "key": "value"\n}',
      responseBody: '{\n  "success": true,\n  "data": {}\n}',
      mockStatusCode: 200,
      mockDelayMs: 45,
      mockFailureRate: 0,
      tags: ['API']
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (ep: Endpoint) => {
    setEditingEndpoint(ep);
    setFormData({
      name: ep.name,
      summary: ep.summary,
      description: ep.description,
      apiGroupId: ep.apiGroupId,
      method: ep.method,
      path: ep.path,
      authRequired: ep.authRequired,
      authScopes: ep.authScopes || [],
      requestBodySchema: ep.requestBodySchema || '',
      responseBody: ep.mockConfig?.responseBody || ep.responseSchemas[0]?.body || '{\n  "status": "ok"\n}',
      mockStatusCode: ep.mockConfig?.statusCode || 200,
      mockDelayMs: ep.mockConfig?.delayMs || 40,
      mockFailureRate: ep.mockConfig?.failureRatePercent || 0,
      tags: ep.tags || ['API']
    });
    setIsCreateModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.path) return;

    const payload: Partial<Endpoint> = {
      name: formData.name,
      summary: formData.summary,
      description: formData.description,
      apiGroupId: formData.apiGroupId,
      method: formData.method,
      path: formData.path.startsWith('/') ? formData.path : `/${formData.path}`,
      authRequired: formData.authRequired,
      authScopes: formData.authScopes,
      requestBodySchema: formData.requestBodySchema,
      responseSchemas: [
        {
          statusCode: formData.mockStatusCode,
          description: 'Standard Response',
          body: formData.responseBody
        }
      ],
      mockConfig: {
        enabled: true,
        statusCode: formData.mockStatusCode,
        delayMs: Number(formData.mockDelayMs) || 0,
        failureRatePercent: Number(formData.mockFailureRate) || 0,
        responseHeaders: { 'Content-Type': 'application/json' },
        responseBody: formData.responseBody
      },
      tags: formData.tags
    };

    if (editingEndpoint) {
      await updateEndpoint(editingEndpoint.id, payload);
    } else {
      await addEndpoint(payload);
    }
    setIsCreateModalOpen(false);
  };

  const handleLaunchTester = (ep: Endpoint) => {
    setSelectedEndpointForTest(ep);
    setActiveNavTab('tester');
  };

  const handleCopyPath = (id: string, path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter logic
  const filteredEndpoints = endpoints.filter(ep => {
    const matchesSearch =
      ep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesGroup = selectedGroup === 'all' || ep.apiGroupId === selectedGroup;
    const matchesMethod = selectedMethod === 'all' || ep.method === selectedMethod;

    return matchesSearch && matchesGroup && matchesMethod;
  });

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

  const canEdit = currentUser.role !== 'viewer';

  return (
    <div id="view-endpoints" className="space-y-4 pb-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-mono">
            API & Endpoint Registry
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure REST routes, authentication scopes, request schemas, and mock server engines.
          </p>
        </div>

        {canEdit && (
          <button
            id="btn-register-new-ep"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm font-mono"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Endpoint</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs flex flex-col md:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-endpoint-search"
            type="text"
            placeholder="Search endpoints by path, name, summary, or tag..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Method Filter */}
          <select
            id="select-method-filter"
            value={selectedMethod}
            onChange={e => setSelectedMethod(e.target.value)}
            className="px-2 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none font-mono"
          >
            <option value="all">All Methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>

          {/* Group Filter */}
          <select
            id="select-group-filter"
            value={selectedGroup}
            onChange={e => setSelectedGroup(e.target.value)}
            className="px-2 py-1.5 text-xs rounded bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none font-mono"
          >
            <option value="all">All Groups</option>
            {apiGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Endpoints List */}
      <div className="space-y-2">
        {filteredEndpoints.length === 0 ? (
          <div className="p-8 text-center rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800">
            <Server className="w-8 h-8 text-zinc-500 mx-auto mb-2 opacity-40" />
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-white font-mono">No endpoints match your filters</h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">Try clearing your search query or create a new endpoint.</p>
          </div>
        ) : (
          filteredEndpoints.map(ep => {
            const group = apiGroups.find(g => g.id === ep.apiGroupId);
            return (
              <div
                key={ep.id}
                id={`endpoint-card-${ep.id}`}
                className="p-3 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition space-y-2"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  {/* Left: Method, Path, Name */}
                  <div className="flex items-start md:items-center gap-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 ${getMethodBadgeClass(ep.method)}`}>
                      {ep.method}
                    </span>

                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-white">
                          {ep.path}
                        </span>
                        <button
                          onClick={() => handleCopyPath(ep.id, ep.path)}
                          title="Copy path"
                          className="text-zinc-400 hover:text-zinc-200 p-0.5"
                        >
                          {copiedId === ep.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                        {group && (
                          <span className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-mono">
                            {group.name}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-0.5 font-medium">
                        {ep.name} — <span className="text-zinc-400 font-normal">{ep.summary}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      id={`btn-test-ep-${ep.id}`}
                      onClick={() => handleLaunchTester(ep)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition"
                    >
                      <PlaySquare className="w-3 h-3" />
                      <span>Console</span>
                    </button>

                    {canEdit && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(ep)}
                          className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                          title="Edit Endpoint"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => deleteEndpoint(ep.id)}
                          className="p-1 rounded text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                          title="Delete Endpoint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Sub Metadata Row */}
                <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-3 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-emerald-500" />
                    <span>Auth: {ep.authRequired ? `Required (${ep.authScopes?.join(', ') || 'Bearer'})` : 'Public'}</span>
                  </div>

                  {ep.mockConfig?.enabled && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-cyan-500" />
                      <span>Mock: {ep.mockConfig.statusCode} • {ep.mockConfig.delayMs}ms</span>
                    </div>
                  )}

                  {ep.tags?.length > 0 && (
                    <div className="flex items-center gap-1">
                      {ep.tags.map(t => (
                        <span key={t} className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[9px]">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Endpoint Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-xl bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-[#121215]">
              <div>
                <h2 className="text-xs font-bold text-zinc-100 font-mono">
                  {editingEndpoint ? 'Edit Endpoint Configuration' : 'Register New API Route'}
                </h2>
                <p className="text-[10px] text-zinc-400">
                  Define path, method, mock response schemas, and authorization requirements.
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 space-y-3 overflow-y-auto font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    HTTP Method
                  </label>
                  <select
                    value={formData.method}
                    onChange={e => setFormData({ ...formData, method: e.target.value as HttpMethod })}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200 font-bold"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Endpoint Path
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="/v1/orders/:id"
                    value={formData.path}
                    onChange={e => setFormData({ ...formData, path: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    Endpoint Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Create Payment Intent"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                    API Group
                  </label>
                  <select
                    value={formData.apiGroupId}
                    onChange={e => setFormData({ ...formData, apiGroupId: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                  >
                    {apiGroups.map(g => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                  Summary & Description
                </label>
                <input
                  type="text"
                  placeholder="Short description for Swagger & documentation"
                  value={formData.summary}
                  onChange={e => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                />
              </div>

              {/* Security & Auth Scopes */}
              <div className="p-2.5 rounded-lg bg-[#121215] border border-zinc-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-emerald-500" />
                    <span>Authentication & Permissions</span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-zinc-300">
                    <input
                      type="checkbox"
                      checked={formData.authRequired}
                      onChange={e => setFormData({ ...formData, authRequired: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Require API Key / Token</span>
                  </label>
                </div>

                {formData.authRequired && (
                  <div>
                    <label className="block text-[10px] text-zinc-500 mb-0.5">
                      Required Scopes (comma separated)
                    </label>
                    <input
                      type="text"
                      placeholder="read:customers, write:payments"
                      value={formData.authScopes.join(', ')}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          authScopes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        })
                      }
                      className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                    />
                  </div>
                )}
              </div>

              {/* Mock Engine & Response Simulator */}
              <div className="p-2.5 rounded-lg bg-[#121215] border border-zinc-800 space-y-2">
                <div className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  <span>Gateway Mock Server Simulation</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">Status Code</label>
                    <input
                      type="number"
                      value={formData.mockStatusCode}
                      onChange={e => setFormData({ ...formData, mockStatusCode: Number(e.target.value) })}
                      className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">Latency (ms)</label>
                    <input
                      type="number"
                      value={formData.mockDelayMs}
                      onChange={e => setFormData({ ...formData, mockDelayMs: Number(e.target.value) })}
                      className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">Error %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.mockFailureRate}
                      onChange={e => setFormData({ ...formData, mockFailureRate: Number(e.target.value) })}
                      className="w-full px-2 py-1 text-xs rounded bg-[#09090b] border border-zinc-800 text-zinc-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-400 mb-0.5">
                    Mock Response JSON Body
                  </label>
                  <textarea
                    rows={3}
                    value={formData.responseBody}
                    onChange={e => setFormData({ ...formData, responseBody: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs rounded bg-[#09090b] border border-zinc-800 text-emerald-400"
                  />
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
                  {editingEndpoint ? 'Update Route' : 'Save Endpoint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
