import React, { useState } from 'react';
import {
  X,
  Database,
  Server,
  Layers,
  Shield,
  FileCode,
  CheckCircle2,
  Terminal,
  Cpu,
  Copy,
  Check
} from 'lucide-react';

interface ArchitectureModalProps {
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'laravel' | 'python' | 'schema' | 'security' | 'testing'>('schema');
  const [copied, setCopied] = useState(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const schemaSql = `-- PostgreSQL Enterprise Schema for API Management Platform
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organizations & Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Environments (Multi-Region / Tier)
CREATE TABLE environments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    base_url VARCHAR(500) NOT NULL,
    color VARCHAR(20) DEFAULT '#10b981',
    variables JSONB DEFAULT '[]'::jsonb,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. API Groups & Endpoints
CREATE TABLE api_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    base_path VARCHAR(255) DEFAULT '/v1'
);

CREATE TABLE endpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_group_id UUID REFERENCES api_groups(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    summary VARCHAR(500),
    description TEXT,
    method VARCHAR(10) NOT NULL, -- GET, POST, PUT, DELETE, etc.
    path VARCHAR(500) NOT NULL,
    auth_required BOOLEAN DEFAULT TRUE,
    auth_scopes TEXT[] DEFAULT ARRAY['read:general'],
    headers JSONB DEFAULT '[]'::jsonb,
    query_params JSONB DEFAULT '[]'::jsonb,
    request_body_schema JSONB,
    response_schemas JSONB DEFAULT '[]'::jsonb,
    mock_config JSONB DEFAULT '{"enabled": true, "statusCode": 200, "delayMs": 40}'::jsonb,
    tags TEXT[] DEFAULT ARRAY['v1'],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. API Keys & Rate Limiting Token Buckets
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key_prefix VARCHAR(16) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,
    environment VARCHAR(50) NOT NULL,
    scopes TEXT[] NOT NULL,
    rate_limit_rpm INT DEFAULT 1000,
    burst_limit INT DEFAULT 50,
    status VARCHAR(20) DEFAULT 'active',
    expires_at TIMESTAMP WITH TIME ZONE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. High-Throughput Request Logs (Partitioned by timestamp in production)
CREATE TABLE request_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES endpoints(id) ON DELETE SET NULL,
    api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
    method VARCHAR(10) NOT NULL,
    path VARCHAR(500) NOT NULL,
    url TEXT NOT NULL,
    status_code INT NOT NULL,
    latency_ms INT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    environment VARCHAR(50),
    request_headers JSONB,
    request_body TEXT,
    response_headers JSONB,
    response_body TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_request_logs_timestamp ON request_logs(timestamp DESC);
CREATE INDEX idx_request_logs_status ON request_logs(status_code);
CREATE INDEX idx_request_logs_project ON request_logs(project_id, timestamp DESC);`;

  const laravelCode = `<?php
// Laravel 11 / 12 API Management Gateway & Controller Architecture

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Services\\Gateway\\TrafficDispatcher;
use App\\Services\\RateLimiter\\SlidingWindowLimiter;
use App\\Models\\ApiKey;
use App\\Models\\Endpoint;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Redis;

class ApiGatewayController extends Controller
{
    protected TrafficDispatcher $dispatcher;
    protected SlidingWindowLimiter $limiter;

    public function __construct(TrafficDispatcher $dispatcher, SlidingWindowLimiter $limiter)
    {
        $this->dispatcher = $dispatcher;
        $this->limiter = $limiter;
    }

    /**
     * Ingress Gateway: Verifies token hash, rate limits, routes to upstream or mock engine.
     */
    public function handle(Request $request, string $keyPrefix, string $anyPath)
    {
        $bearerOrKey = $request->header('X-API-Key') ?? $request->bearerToken();
        
        // 1. Authenticate API Key
        $apiKey = ApiKey::where('key_prefix', $keyPrefix)
            ->where('status', 'active')
            ->first();

        if (!$apiKey || !hash_equals($apiKey->key_hash, hash('sha256', $bearerOrKey))) {
            return response()->json([
                'error' => 'Unauthorized',
                'message' => 'Invalid or expired API Key.'
            ], 401);
        }

        // 2. Sliding Window Rate Limiting (Redis-backed)
        $isAllowed = $this->limiter->check(
            key: "rate_limit:{$apiKey->id}",
            maxAttempts: $apiKey->rate_limit_rpm,
            windowSeconds: 60
        );

        if (!$isAllowed) {
            return response()->json([
                'error' => 'Too Many Requests',
                'message' => 'Rate limit exceeded (' . $apiKey->rate_limit_rpm . ' req/min).'
            ], 429);
        }

        // 3. Dispatch to Mock Engine or Reverse Proxy
        return $this->dispatcher->dispatch($request, $apiKey, $anyPath);
    }
}`;

  const pythonCode = `# Python 3.12 / FastAPI High-Concurrency Edge Gateway Daemon
from fastapi import FastAPI, Request, HTTPException, Depends, Header, status
from fastapi.responses import JSONResponse
import redis.asyncio as aioredis
import httpx
import time
import hashlib
import json

app = FastAPI(title="Nexus Edge Gateway Engine", version="3.2.0")
redis_client = aioredis.from_url("redis://localhost:6379/0", decode_responses=True)

async def verify_rate_limit(api_key: str, limit_rpm: int = 1000) -> bool:
    current_minute = int(time.time() // 60)
    key = f"rpm:{api_key}:{current_minute}"
    pipe = redis_client.pipeline()
    pipe.incr(key)
    pipe.expire(key, 90)
    results = await pipe.execute()
    return results[0] <= limit_rpm

@app.api_route("/api/gateway/{key_prefix}/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def gateway_ingress(
    key_prefix: str,
    path: str,
    request: Request,
    x_api_key: str = Header(None, alias="X-API-Key"),
    authorization: str = Header(None)
):
    token = x_api_key or (authorization.replace("Bearer ", "") if authorization else None)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication credentials missing.")

    # Validate Rate Limit
    if not await verify_rate_limit(token):
        return JSONResponse(
            status_code=429,
            content={"error": "Rate limit exceeded", "retry_after": 60}
        )

    # Route Execution Profiling
    start_time = time.perf_counter()
    body = await request.body()
    latency_ms = int((time.perf_counter() - start_time) * 1000)
    
    return {
        "status": 200,
        "message": "Gateway route executed successfully",
        "latency_ms": latency_ms,
        "path": f"/{path}"
    }`;

  const activeContent =
    activeTab === 'schema'
      ? schemaSql
      : activeTab === 'laravel'
      ? laravelCode
      : activeTab === 'python'
      ? pythonCode
      : activeTab === 'security'
      ? `# Enterprise Security & Rate Limiting Policy
- Token Bucket Algorithm: Burst limit allowance up to 50 tokens with 0.1s replenishment.
- IP CIDR Blacklisting: Automatic blocking on >10 consecutive 401/403 attempts.
- Scope-based Access Control: Enforces granular RBAC (e.g., read:customers, write:payments).
- SHA-256 Key Hashing: Keys stored as salt + SHA-256 hashes in PostgreSQL; plaintext only shown once on generation.`
      : `# Automated Test Execution Suite
- Unit Tests: PHPUnit / Pytest validating route resolvers & JWT parsing.
- Integration Tests: End-to-end load testing simulating 10,000 req/sec via Locust/K6.
- Chaos Engineering: Automated latency injection & failure rate testing.`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl bg-[#0c0c0e] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-[#121215]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <span>Backend Architecture & PostgreSQL Blueprint</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                  Laravel + Python + PostgreSQL
                </span>
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 bg-[#09090b]">
          <div className="flex items-center gap-1">
            {[
              { id: 'schema', label: 'PostgreSQL Schema', icon: Database },
              { id: 'laravel', label: 'Laravel Framework Controller', icon: Server },
              { id: 'python', label: 'Python / FastAPI Daemon', icon: Cpu },
              { id: 'security', label: 'Security & Rate Limits', icon: Shield },
              { id: 'testing', label: 'Automated Test Runner', icon: Terminal }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition ${
                    isActive
                      ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handleCopy(activeContent)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-[11px] font-mono transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy Spec'}</span>
          </button>
        </div>

        {/* Code View Body */}
        <div className="p-4 overflow-y-auto font-mono text-xs text-zinc-300 bg-[#09090b] flex-1 leading-relaxed">
          <pre className="whitespace-pre-wrap selection:bg-emerald-500/30 selection:text-emerald-300">
            {activeContent}
          </pre>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-zinc-800 bg-[#121215] flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-[11px]">Database Schema Synchronized & Ready for Production</span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
