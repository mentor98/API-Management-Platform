import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import { Endpoint, HttpMethod } from '../types';
import {
  BookOpen,
  Search,
  Copy,
  Check,
  Download,
  PlaySquare,
  ChevronDown,
  ChevronRight,
  Shield,
  Layers,
  FileCode,
  Sparkles,
  Terminal
} from 'lucide-react';

export const DocumentationView: React.FC = () => {
  const {
    endpoints,
    apiGroups,
    activeEnvironment,
    currentProject,
    setSelectedEndpointForTest,
    setActiveNavTab
  } = useApi();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSnippetLang, setSelectedSnippetLang] = useState<'curl' | 'javascript' | 'python' | 'php' | 'go'>('curl');
  const [expandedEndpoints, setExpandedEndpoints] = useState<Record<string, boolean>>({
    [endpoints[0]?.id || '']: true
  });
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedEndpoints(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTestInConsole = (ep: Endpoint) => {
    setSelectedEndpointForTest(ep);
    setActiveNavTab('tester');
  };

  const generateCodeSnippet = (ep: Endpoint, lang: 'curl' | 'javascript' | 'python' | 'php' | 'go'): string => {
    const fullUrl = `${activeEnvironment.baseUrl}${ep.path}`;
    const sampleBody = ep.requestBodySchema || '{\n  "key": "value"\n}';

    switch (lang) {
      case 'curl':
        let curl = `curl -X ${ep.method} "${fullUrl}" \\\n  -H "Authorization: Bearer <YOUR_API_KEY>" \\\n  -H "Content-Type: application/json"`;
        if (['POST', 'PUT', 'PATCH'].includes(ep.method)) {
          curl += ` \\\n  -d '${sampleBody.replace(/\n/g, '').replace(/\s+/g, ' ')}'`;
        }
        return curl;

      case 'javascript':
        return `// JavaScript (Fetch)
const response = await fetch('${fullUrl}', {
  method: '${ep.method}',
  headers: {
    'Authorization': 'Bearer <YOUR_API_KEY>',
    'Content-Type': 'application/json'
  }${['POST', 'PUT', 'PATCH'].includes(ep.method) ? `,\n  body: JSON.stringify(${sampleBody})` : ''}
});

const data = await response.json();
console.log(data);`;

      case 'python':
        return `# Python (Requests)
import requests

url = "${fullUrl}"
headers = {
    "Authorization": "Bearer <YOUR_API_KEY>",
    "Content-Type": "application/json"
}
${['POST', 'PUT', 'PATCH'].includes(ep.method) ? `payload = ${sampleBody}\nresponse = requests.${ep.method.toLowerCase()}(url, json=payload, headers=headers)` : `response = requests.${ep.method.toLowerCase()}(url, headers=headers)`}

print(response.status_code)
print(response.json())`;

      case 'php':
        return `// PHP (Laravel Guzzle Client)
use Illuminate\\Support\\Facades\\Http;

$response = Http::withToken('<YOUR_API_KEY>')
    ->withHeaders(['Accept' => 'application/json'])
    ->${ep.method.toLowerCase()}('${fullUrl}'${['POST', 'PUT', 'PATCH'].includes(ep.method) ? `, ${sampleBody}` : ''});

$data = $response->json();`;

      case 'go':
        return `// Go (net/http)
package main

import (
    "fmt"
    "net/http"
    "io"
)

func main() {
    url := "${fullUrl}"
    req, _ := http.NewRequest("${ep.method}", url, nil)
    req.Header.Add("Authorization", "Bearer <YOUR_API_KEY>")
    req.Header.Add("Content-Type", "application/json")

    res, _ := http.DefaultClient.Do(req)
    defer res.Body.Close()
    body, _ := io.ReadAll(res.Body)
    fmt.Println(string(body))
}`;
    }
  };

  const handleCopySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippetId(id);
    setTimeout(() => setCopiedSnippetId(null), 2000);
  };

  const exportOpenApiJson = () => {
    const openApiSpec = {
      openapi: '3.0.3',
      info: {
        title: currentProject.name,
        description: currentProject.description,
        version: '1.0.0'
      },
      servers: [
        { url: activeEnvironment.baseUrl, description: activeEnvironment.name }
      ],
      paths: endpoints.reduce((acc: any, ep) => {
        if (!acc[ep.path]) acc[ep.path] = {};
        acc[ep.path][ep.method.toLowerCase()] = {
          summary: ep.name,
          description: ep.summary,
          tags: ep.tags,
          responses: {
            '200': { description: 'Successful response' }
          }
        };
        return acc;
      }, {})
    };

    const blob = new Blob([JSON.stringify(openApiSpec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject.slug}-openapi.json`;
    a.click();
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

  const filteredEndpoints = endpoints.filter(
    ep =>
      ep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div id="view-documentation" className="space-y-4 pb-8 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Interactive API Documentation & OpenAPI
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
            Auto-generated Swagger 3.0 specification, JSON schemas, and multi-language SDK code snippets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportOpenApiJson}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export OpenAPI 3.0</span>
          </button>
        </div>
      </div>

      {/* Search & Language Bar */}
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Filter documentation by route, parameter, or tag..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-transparent text-zinc-900 dark:text-white focus:outline-none font-mono"
          />
        </div>

        {/* Language Snippet Switcher */}
        <div className="flex items-center gap-1 text-xs font-mono shrink-0">
          <span className="text-zinc-400 font-sans text-[11px] mr-1">SDK:</span>
          {(['curl', 'javascript', 'python', 'php', 'go'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => setSelectedSnippetLang(lang)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium uppercase transition ${
                selectedSnippetLang === lang
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Groups & Endpoints Accordion */}
      <div className="space-y-3">
        {apiGroups.map(group => {
          const groupEndpoints = filteredEndpoints.filter(e => e.apiGroupId === group.id);
          if (groupEndpoints.length === 0) return null;

          return (
            <div key={group.id} className="space-y-2">
              <div className="flex items-center gap-2 pt-1">
                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                <h2 className="text-xs font-bold text-zinc-900 dark:text-white font-mono uppercase tracking-wide">{group.name}</h2>
                <span className="text-[11px] text-zinc-400 font-mono">({group.basePath})</span>
              </div>

              <div className="space-y-2">
                {groupEndpoints.map(ep => {
                  const isExpanded = Boolean(expandedEndpoints[ep.id]);
                  const snippet = generateCodeSnippet(ep, selectedSnippetLang);

                  return (
                    <div
                      key={ep.id}
                      className="rounded-lg bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800/80 shadow-xs overflow-hidden"
                    >
                      {/* Endpoint Header Bar */}
                      <button
                        onClick={() => toggleExpand(ep.id)}
                        className="w-full p-3 text-left flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${getMethodBadge(ep.method)}`}>
                            {ep.method}
                          </span>
                          <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-white">
                            {ep.path}
                          </span>
                          <span className="text-xs text-zinc-400 font-medium hidden md:inline font-sans">
                            — {ep.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                        </div>
                      </button>

                      {/* Expanded Details Body */}
                      {isExpanded && (
                        <div className="p-3.5 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3 bg-zinc-50/30 dark:bg-[#09090b]/50">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                            <p className="text-xs text-zinc-600 dark:text-zinc-300 font-sans">
                              {ep.description || ep.summary}
                            </p>

                            <button
                              onClick={() => handleTestInConsole(ep)}
                              className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition shrink-0 font-mono"
                            >
                              <PlaySquare className="w-3 h-3" />
                              <span>Try in Console</span>
                            </button>
                          </div>

                          {/* Security & Scopes */}
                          <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                            <Shield className="w-3 h-3 text-emerald-500" />
                            <span>
                              {ep.authRequired
                                ? `Requires Authorization: Bearer <API_KEY> (Scopes: ${ep.authScopes.join(', ') || 'general'})`
                                : 'Public endpoint (no auth required)'}
                            </span>
                          </div>

                          {/* Code Snippet Box */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                              <span className="uppercase font-semibold text-zinc-300">
                                {selectedSnippetLang} Request Snippet
                              </span>
                              <button
                                onClick={() => handleCopySnippet(ep.id, snippet)}
                                className="flex items-center gap-1 text-zinc-400 hover:text-white"
                              >
                                {copiedSnippetId === ep.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedSnippetId === ep.id ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                            <pre className="p-3 rounded-lg bg-[#09090b] text-cyan-300 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap border border-zinc-800">
                              {snippet}
                            </pre>
                          </div>

                          {/* Response Examples */}
                          {ep.responseSchemas?.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[11px] font-semibold text-zinc-300 font-mono">
                                Response Sample (Status {ep.responseSchemas[0].statusCode} {ep.responseSchemas[0].description})
                              </div>
                              <pre className="p-3 rounded-lg bg-[#09090b] text-emerald-400 text-[11px] font-mono overflow-x-auto border border-zinc-800">
                                {ep.responseSchemas[0].body}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
