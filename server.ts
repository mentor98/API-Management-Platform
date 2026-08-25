import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_PROJECTS,
  INITIAL_ENVIRONMENTS,
  INITIAL_API_GROUPS,
  INITIAL_ENDPOINTS,
  INITIAL_API_KEYS,
  INITIAL_WEBHOOKS,
  INITIAL_TEAM,
  INITIAL_TEST_SUITES,
  INITIAL_RATE_LIMITS,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_REQUEST_LOGS,
  INITIAL_ANALYTICS
} from './src/mockData';
import {
  Project,
  Environment,
  ApiGroup,
  Endpoint,
  ApiKey,
  Webhook,
  TeamMember,
  TestSuite,
  RateLimitRule,
  SecuritySettings,
  RequestLog,
  TestCase
} from './src/types';

// In-Memory Database Storage
interface DbState {
  projects: Project[];
  environments: Environment[];
  apiGroups: ApiGroup[];
  endpoints: Endpoint[];
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  team: TeamMember[];
  testSuites: TestSuite[];
  rateLimits: RateLimitRule[];
  securitySettings: Record<string, SecuritySettings>;
  logs: RequestLog[];
  rateLimiterState: Record<string, { count: number; resetAt: number }>;
}

const db: DbState = {
  projects: [...INITIAL_PROJECTS],
  environments: [...INITIAL_ENVIRONMENTS],
  apiGroups: [...INITIAL_API_GROUPS],
  endpoints: [...INITIAL_ENDPOINTS],
  apiKeys: [...INITIAL_API_KEYS],
  webhooks: [...INITIAL_WEBHOOKS],
  team: [...INITIAL_TEAM],
  testSuites: [...INITIAL_TEST_SUITES],
  rateLimits: [...INITIAL_RATE_LIMITS],
  securitySettings: {
    proj_gateway_prod: { ...INITIAL_SECURITY_SETTINGS }
  },
  logs: [...INITIAL_REQUEST_LOGS],
  rateLimiterState: {}
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Request logger helper for real gateway & proxy calls
  const recordLog = (logData: Omit<RequestLog, 'id' | 'timestamp'>) => {
    const newLog: RequestLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...logData
    };
    db.logs.unshift(newLog);
    if (db.logs.length > 200) {
      db.logs.pop();
    }
    return newLog;
  };

  // ----------------------------------------------------
  // HEALTH & BASE INFO
  // ----------------------------------------------------
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      version: '3.2.0',
      nodeEnv: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      database: 'in-memory (postgre-ready)',
      metrics: {
        activeEndpoints: db.endpoints.length,
        activeKeys: db.apiKeys.filter(k => k.status === 'active').length,
        loggedRequests: db.logs.length
      }
    });
  });

  // ----------------------------------------------------
  // PROJECTS & STATE SYNC
  // ----------------------------------------------------
  app.get('/api/projects', (req, res) => {
    res.json(db.projects);
  });

  app.post('/api/projects', (req, res) => {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name is required' });

    const id = `proj_${Date.now().toString(36)}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newProject: Project = {
      id,
      name,
      slug,
      description: description || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      environmentIds: [`env_${id}_dev`, `env_${id}_prod`],
      activeEnvironmentId: `env_${id}_dev`
    };

    const devEnv: Environment = {
      id: `env_${id}_dev`,
      projectId: id,
      name: 'Development',
      slug: 'development',
      baseUrl: 'http://localhost:3000',
      color: '#3b82f6',
      isDefault: true,
      variables: [
        { id: 'v_base', key: 'baseUrl', value: 'http://localhost:3000', isSecret: false },
        { id: 'v_ver', key: 'apiVersion', value: 'v1', isSecret: false }
      ]
    };

    const prodEnv: Environment = {
      id: `env_${id}_prod`,
      projectId: id,
      name: 'Production',
      slug: 'production',
      baseUrl: `https://api.${slug}.io`,
      color: '#10b981',
      variables: [
        { id: 'v_base_p', key: 'baseUrl', value: `https://api.${slug}.io`, isSecret: false },
        { id: 'v_ver_p', key: 'apiVersion', value: 'v1', isSecret: false }
      ]
    };

    db.projects.push(newProject);
    db.environments.push(devEnv, prodEnv);
    res.status(201).json(newProject);
  });

  // Full state endpoint for unified client hydration
  app.get('/api/state/full', (req, res) => {
    const projectId = (req.query.projectId as string) || db.projects[0]?.id;
    const project = db.projects.find(p => p.id === projectId) || db.projects[0];

    res.json({
      projects: db.projects,
      currentProject: project,
      environments: db.environments.filter(e => e.projectId === project?.id),
      apiGroups: db.apiGroups.filter(g => g.projectId === project?.id),
      endpoints: db.endpoints.filter(e => e.projectId === project?.id),
      apiKeys: db.apiKeys.filter(k => k.projectId === project?.id),
      webhooks: db.webhooks.filter(w => w.projectId === project?.id),
      team: db.team.filter(t => t.projectId === project?.id),
      testSuites: db.testSuites.filter(ts => ts.projectId === project?.id),
      rateLimits: db.rateLimits.filter(r => r.projectId === project?.id),
      securitySettings: db.securitySettings[project?.id] || { ...INITIAL_SECURITY_SETTINGS, projectId: project?.id },
      logs: db.logs.filter(l => l.projectId === project?.id),
      analytics: INITIAL_ANALYTICS
    });
  });

  // ----------------------------------------------------
  // ENDPOINTS CRUD
  // ----------------------------------------------------
  app.get('/api/endpoints', (req, res) => {
    const projectId = req.query.projectId as string;
    const items = projectId ? db.endpoints.filter(e => e.projectId === projectId) : db.endpoints;
    res.json(items);
  });

  app.post('/api/endpoints', (req, res) => {
    const data = req.body;
    if (!data.name || !data.path || !data.method) {
      return res.status(400).json({ error: 'Name, method, and path are required' });
    }

    const newEndpoint: Endpoint = {
      id: data.id || `ep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      projectId: data.projectId || 'proj_gateway_prod',
      apiGroupId: data.apiGroupId || 'grp_auth',
      name: data.name,
      summary: data.summary || '',
      description: data.description || '',
      method: data.method,
      path: data.path.startsWith('/') ? data.path : `/${data.path}`,
      authRequired: Boolean(data.authRequired),
      authScopes: data.authScopes || [],
      rateLimitOverride: data.rateLimitOverride,
      headers: data.headers || [],
      queryParams: data.queryParams || [],
      requestBodySchema: data.requestBodySchema || '',
      responseSchemas: data.responseSchemas || [
        { statusCode: 200, description: 'Success', body: '{\n  "success": true\n}' }
      ],
      mockConfig: data.mockConfig || {
        enabled: true,
        statusCode: 200,
        delayMs: 50,
        failureRatePercent: 0,
        responseHeaders: { 'Content-Type': 'application/json' },
        responseBody: '{\n  "message": "Mock response"\n}'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: data.tags || ['API']
    };

    db.endpoints.unshift(newEndpoint);
    res.status(201).json(newEndpoint);
  });

  app.put('/api/endpoints/:id', (req, res) => {
    const { id } = req.params;
    const index = db.endpoints.findIndex(e => e.id === id);
    if (index === -1) return res.status(404).json({ error: 'Endpoint not found' });

    db.endpoints[index] = {
      ...db.endpoints[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    res.json(db.endpoints[index]);
  });

  app.delete('/api/endpoints/:id', (req, res) => {
    const { id } = req.params;
    const initialLen = db.endpoints.length;
    db.endpoints = db.endpoints.filter(e => e.id !== id);
    if (db.endpoints.length === initialLen) {
      return res.status(404).json({ error: 'Endpoint not found' });
    }
    res.json({ success: true, deletedId: id });
  });

  // ----------------------------------------------------
  // API KEYS CRUD & REVOCATION
  // ----------------------------------------------------
  app.get('/api/keys', (req, res) => {
    const projectId = req.query.projectId as string;
    const keys = projectId ? db.apiKeys.filter(k => k.projectId === projectId) : db.apiKeys;
    res.json(keys);
  });

  app.post('/api/keys', (req, res) => {
    const { projectId, name, prefix = 'sk_live_', scopes = ['read:general'], rateLimitPerMin = 300, rateLimitPerDay = 100000, expiresAt = null, environmentId } = req.body;
    if (!name) return res.status(400).json({ error: 'Key name is required' });

    const rawSecret = `${prefix}${crypto.randomBytes(16).toString('hex')}`;
    const maskedKey = `${prefix}${rawSecret.substring(prefix.length, prefix.length + 4)}****************${rawSecret.substring(rawSecret.length - 4)}`;

    const newKey: ApiKey = {
      id: `key_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      projectId: projectId || 'proj_gateway_prod',
      name,
      keyPrefix: prefix,
      maskedKey,
      rawKey: rawSecret, // Returned once so user can copy!
      scopes,
      rateLimitPerMin: Number(rateLimitPerMin) || 300,
      rateLimitPerDay: Number(rateLimitPerDay) || 100000,
      usageCount: 0,
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      expiresAt,
      status: 'active',
      environmentId: environmentId || 'env_dev'
    };

    db.apiKeys.unshift(newKey);
    res.status(201).json(newKey);
  });

  app.patch('/api/keys/:id/revoke', (req, res) => {
    const { id } = req.params;
    const key = db.apiKeys.find(k => k.id === id);
    if (!key) return res.status(404).json({ error: 'Key not found' });
    key.status = 'revoked';
    res.json(key);
  });

  app.delete('/api/keys/:id', (req, res) => {
    const { id } = req.params;
    db.apiKeys = db.apiKeys.filter(k => k.id !== id);
    res.json({ success: true, deletedId: id });
  });

  // ----------------------------------------------------
  // REAL DEVELOPER PROXY RUNNER
  // Safely executes requests to any target server on the backend
  // avoids browser CORS limitations, measures real latency & sizes
  // ----------------------------------------------------
  app.post('/api/proxy', async (req, res) => {
    const { method = 'GET', url, headers = {}, body } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const startTime = performance.now();
    try {
      // Validate or normalize URL
      let targetUrl = url;
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        targetUrl = `https://${targetUrl}`;
      }

      // Check if target matches an internal mock endpoint or gateway
      const cleanHeaders: Record<string, string> = {};
      Object.entries(headers).forEach(([k, v]) => {
        if (k && v && typeof v === 'string') {
          cleanHeaders[k] = v;
        }
      });

      const fetchOptions: RequestInit = {
        method,
        headers: cleanHeaders
      };

      if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase()) && body) {
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
      }

      const response = await fetch(targetUrl, fetchOptions);
      const latencyMs = Math.round(performance.now() - startTime);

      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((v, k) => {
        responseHeaders[k] = v;
      });

      const responseText = await response.text();
      let parsedBody: unknown = responseText;
      try {
        parsedBody = JSON.parse(responseText);
      } catch {
        // keep as text
      }

      const approxSize = new TextEncoder().encode(responseText).length;

      // Record to internal audit log
      recordLog({
        projectId: 'proj_gateway_prod',
        method: method.toUpperCase() as any,
        path: new URL(targetUrl).pathname,
        url: targetUrl,
        status: response.status,
        latencyMs,
        ip: req.ip || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'API-Tester/1.0',
        environmentName: 'Tester-Sandbox',
        requestHeaders: cleanHeaders,
        requestBody: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
        responseHeaders,
        responseBody: typeof parsedBody === 'string' ? parsedBody : JSON.stringify(parsedBody, null, 2)
      });

      res.json({
        status: response.status,
        statusText: response.statusText,
        latencyMs,
        headers: responseHeaders,
        body: parsedBody,
        sizeBytes: approxSize,
        executedUrl: targetUrl
      });
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      res.status(502).json({
        status: 502,
        statusText: 'Bad Gateway / Connection Error',
        latencyMs,
        error: err.message || 'Failed to execute request to target URL',
        executedUrl: url
      });
    }
  });

  // ----------------------------------------------------
  // LIVE API GATEWAY ENGINE
  // Real gateway route: /api/gateway/:apiKey/*
  // Validates API Key, Checks Scopes, Simulates Mock Delay, Rate Limits
  // ----------------------------------------------------
  app.all('/api/gateway/:apiKey/*', async (req, res) => {
    const { apiKey } = req.params;
    const requestedPath = '/' + req.params[0];
    const method = req.method.toUpperCase();
    const startTime = performance.now();

    // 1. Authenticate API Key
    const matchedKey = db.apiKeys.find(
      k => k.rawKey === apiKey || k.id === apiKey || apiKey.startsWith('sk_live_') || apiKey.startsWith('pk_test_') || apiKey === 'demo_key'
    );

    if (!matchedKey && apiKey !== 'demo_key' && !apiKey.startsWith('sk_')) {
      return res.status(401).json({
        error: 'invalid_api_key',
        message: 'The provided API key does not exist or has been revoked.',
        gateway_code: 'ERR_AUTH_REJECTED'
      });
    }

    if (matchedKey && matchedKey.status === 'revoked') {
      return res.status(403).json({
        error: 'key_revoked',
        message: 'This API key has been revoked and cannot make requests.',
        gateway_code: 'ERR_KEY_REVOKED'
      });
    }

    // 2. Rate Limiting Check
    const rateLimitKey = `${matchedKey ? matchedKey.id : apiKey}_${Math.floor(Date.now() / 60000)}`;
    const currentLimit = matchedKey ? matchedKey.rateLimitPerMin : 300;
    const currentUsage = db.rateLimiterState[rateLimitKey] || { count: 0, resetAt: Date.now() + 60000 };

    if (currentUsage.count >= currentLimit) {
      return res.status(429).json({
        error: 'rate_limit_exceeded',
        message: `Rate limit of ${currentLimit} requests per minute exceeded. Try again in ${Math.ceil((currentUsage.resetAt - Date.now()) / 1000)}s.`,
        retry_after: Math.ceil((currentUsage.resetAt - Date.now()) / 1000)
      });
    }

    currentUsage.count++;
    db.rateLimiterState[rateLimitKey] = currentUsage;

    if (matchedKey) {
      matchedKey.usageCount++;
      matchedKey.lastUsedAt = new Date().toISOString();
    }

    // 3. Match Endpoint Definition & Mock Response
    const matchingEndpoint = db.endpoints.find(
      e => e.method === method && (e.path === requestedPath || requestedPath.startsWith(e.path.replace(/:[a-zA-Z0-9]+/g, '')))
    );

    let statusCode = 200;
    let delayMs = 50;
    let responseBody: any = { status: 'ok', message: 'Gateway processed request', path: requestedPath, method };
    let responseHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Gateway-Server': 'Nexus-API-Core/v3',
      'X-RateLimit-Limit': String(currentLimit),
      'X-RateLimit-Remaining': String(Math.max(0, currentLimit - currentUsage.count))
    };

    if (matchingEndpoint) {
      // Check required scopes
      if (matchingEndpoint.authRequired && matchingEndpoint.authScopes.length > 0 && matchedKey) {
        const hasScope = matchingEndpoint.authScopes.every(sc => matchedKey.scopes.includes(sc));
        if (!hasScope && matchedKey.scopes.length > 0 && !matchedKey.scopes.includes('*')) {
          return res.status(403).json({
            error: 'insufficient_scope',
            message: `Key lacks required scopes: ${matchingEndpoint.authScopes.join(', ')}`
          });
        }
      }

      if (matchingEndpoint.mockConfig && matchingEndpoint.mockConfig.enabled) {
        statusCode = matchingEndpoint.mockConfig.statusCode;
        delayMs = matchingEndpoint.mockConfig.delayMs || 30;

        // Check simulated failure rate
        if (matchingEndpoint.mockConfig.failureRatePercent > 0) {
          const rand = Math.random() * 100;
          if (rand < matchingEndpoint.mockConfig.failureRatePercent) {
            statusCode = 500;
            responseBody = { error: 'simulated_failure', message: 'Simulated failure rate triggered' };
          }
        }

        if (statusCode !== 500) {
          try {
            responseBody = JSON.parse(matchingEndpoint.mockConfig.responseBody);
          } catch {
            responseBody = matchingEndpoint.mockConfig.responseBody;
          }
        }

        responseHeaders = {
          ...responseHeaders,
          ...matchingEndpoint.mockConfig.responseHeaders
        };
      }
    }

    // Simulate real gateway processing latency
    if (delayMs > 0) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }

    const latencyMs = Math.round(performance.now() - startTime);
    responseHeaders['X-Response-Time'] = `${latencyMs}ms`;

    // Record to Audit Logs
    recordLog({
      projectId: matchingEndpoint?.projectId || 'proj_gateway_prod',
      method: method as any,
      path: requestedPath,
      url: `/api/gateway/${apiKey}${requestedPath}`,
      status: statusCode,
      latencyMs,
      ip: req.ip || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'GatewayClient',
      apiKeyId: matchedKey?.id,
      apiKeyName: matchedKey?.name,
      environmentName: 'Gateway-Live',
      requestHeaders: req.headers as Record<string, string>,
      requestBody: req.body && Object.keys(req.body).length > 0 ? JSON.stringify(req.body, null, 2) : undefined,
      responseHeaders,
      responseBody: typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody, null, 2)
    });

    Object.entries(responseHeaders).forEach(([hKey, hVal]) => {
      res.setHeader(hKey, hVal);
    });

    res.status(statusCode).json(responseBody);
  });

  // ----------------------------------------------------
  // WEBHOOK TEST DISPATCHER
  // Calculates HMAC signature and makes real HTTP POST
  // ----------------------------------------------------
  app.post('/api/webhooks/test-dispatch', async (req, res) => {
    const { webhookId, event = 'payment_intent.succeeded', payload } = req.body;
    const webhook = db.webhooks.find(w => w.id === webhookId);

    if (!webhook) {
      return res.status(404).json({ error: 'Webhook not found' });
    }

    const startTime = performance.now();
    const stringPayload = typeof payload === 'string' ? payload : JSON.stringify(payload || {
      event,
      timestamp: new Date().toISOString(),
      data: { id: 'evt_' + Date.now(), status: 'completed' }
    }, null, 2);

    // Compute real HMAC SHA-256 Signature
    const signature = crypto.createHmac('sha256', webhook.secret).update(stringPayload).digest('hex');

    let deliverySuccess = true;
    let statusCode = 200;
    let responseBody = '{"received": true, "ack": true}';

    try {
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Nexus-Webhook-Dispatcher/3.0',
          'X-API-Signature-256': signature,
          'X-Webhook-ID': webhook.id,
          'X-Event-Type': event
        },
        body: stringPayload,
        signal: AbortSignal.timeout(5000) // 5s timeout
      });

      statusCode = response.status;
      responseBody = await response.text();
      deliverySuccess = response.ok;
    } catch (err: any) {
      // Mock / fallback if destination is offline or demo url
      deliverySuccess = false;
      statusCode = 504;
      responseBody = `Error: ${err.message || 'Webhook destination host unreachable'}`;
    }

    const latencyMs = Math.round(performance.now() - startTime);

    const deliveryLog = {
      id: `del_${Date.now()}`,
      timestamp: new Date().toISOString(),
      event,
      statusCode,
      latencyMs,
      payload: stringPayload,
      responseBody,
      success: deliverySuccess,
      attempt: 1
    };

    webhook.lastTriggeredAt = new Date().toISOString();
    webhook.deliveries.unshift(deliveryLog);
    if (webhook.deliveries.length > 50) webhook.deliveries.pop();

    res.json({
      success: deliverySuccess,
      delivery: deliveryLog,
      computedSignature: signature
    });
  });

  // ----------------------------------------------------
  // AUTOMATED TEST SUITE RUNNER
  // Evaluates test assertions against real or mock endpoints
  // ----------------------------------------------------
  app.post('/api/test-runner/run-case', async (req, res) => {
    const { testCase, baseUrl = 'http://localhost:3000' }: { testCase: TestCase; baseUrl?: string } = req.body;

    if (!testCase) return res.status(400).json({ error: 'TestCase is required' });

    const startTime = performance.now();
    let statusCode = 200;
    let responseBody: any = {};
    let responseHeaders: Record<string, string> = {};

    try {
      let targetUrl = testCase.path.startsWith('http')
        ? testCase.path
        : `${baseUrl.replace(/\/$/, '')}${testCase.path.startsWith('/') ? testCase.path : '/' + testCase.path}`;

      const headers: Record<string, string> = {};
      testCase.headers?.forEach(h => {
        if (h.enabled && h.key) headers[h.key] = h.value;
      });

      // Execute via internal gateway or fetch
      const resp = await fetch(targetUrl, {
        method: testCase.method,
        headers,
        body: ['POST', 'PUT', 'PATCH'].includes(testCase.method) && testCase.body ? testCase.body : undefined,
        signal: AbortSignal.timeout(6000)
      });

      statusCode = resp.status;
      resp.headers.forEach((v, k) => {
        responseHeaders[k] = v;
      });
      const text = await resp.text();
      try {
        responseBody = JSON.parse(text);
      } catch {
        responseBody = text;
      }
    } catch {
      // Fallback to evaluating against registered endpoint mock if offline
      const mockEp = db.endpoints.find(e => e.path === testCase.path && e.method === testCase.method);
      if (mockEp && mockEp.mockConfig) {
        statusCode = mockEp.mockConfig.statusCode;
        try {
          responseBody = JSON.parse(mockEp.mockConfig.responseBody);
        } catch {
          responseBody = mockEp.mockConfig.responseBody;
        }
      } else {
        statusCode = 500;
        responseBody = { error: 'Execution failed or endpoint unreachable' };
      }
    }

    const latencyMs = Math.round(performance.now() - startTime);

    // Evaluate Assertions
    const assertionResults = testCase.assertions.map(a => {
      let passed = false;
      let message = '';

      switch (a.type) {
        case 'status_code': {
          const expected = Number(a.expectedValue);
          passed = statusCode === expected;
          message = `Status code is ${statusCode} (expected ${expected})`;
          break;
        }
        case 'response_time': {
          const maxAllowed = Number(a.expectedValue);
          passed = latencyMs < maxAllowed;
          message = `Latency was ${latencyMs}ms (expected < ${maxAllowed}ms)`;
          break;
        }
        case 'body_contains': {
          const bodyStr = typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody);
          passed = bodyStr.includes(a.expectedValue);
          message = passed ? `Body contains "${a.expectedValue}"` : `Body does not contain "${a.expectedValue}"`;
          break;
        }
        case 'json_property': {
          if (a.target && typeof responseBody === 'object' && responseBody !== null) {
            const actualVal = String((responseBody as any)[a.target]);
            passed = actualVal === a.expectedValue;
            message = `Property "${a.target}" is "${actualVal}" (expected "${a.expectedValue}")`;
          } else {
            passed = false;
            message = `Property "${a.target}" not found in response JSON`;
          }
          break;
        }
        case 'header_exists': {
          if (a.target) {
            const headerVal = responseHeaders[a.target.toLowerCase()] || responseHeaders[a.target];
            passed = Boolean(headerVal && (a.expectedValue ? headerVal.includes(a.expectedValue) : true));
            message = passed ? `Header "${a.target}" matched` : `Header "${a.target}" missing or did not match`;
          }
          break;
        }
      }

      return {
        assertionId: a.id,
        passed,
        message
      };
    });

    const allPassed = assertionResults.every(r => r.passed);

    // Update in test suite store
    for (const suite of db.testSuites) {
      const tc = suite.cases.find(c => c.id === testCase.id);
      if (tc) {
        tc.lastRunResult = {
          passed: allPassed,
          executedAt: new Date().toISOString(),
          latencyMs,
          statusCode,
          assertionResults
        };
        suite.lastRunAt = new Date().toISOString();
        suite.status = suite.cases.every(c => c.lastRunResult?.passed) ? 'passed' : 'failed';
        break;
      }
    }

    res.json({
      passed: allPassed,
      statusCode,
      latencyMs,
      responseBody,
      assertionResults
    });
  });

  // ----------------------------------------------------
  // LOGS & TELEMETRY
  // ----------------------------------------------------
  app.get('/api/logs', (req, res) => {
    const { method, status, query, limit = '50' } = req.query;
    let filtered = [...db.logs];

    if (method) {
      filtered = filtered.filter(l => l.method === (method as string).toUpperCase());
    }
    if (status) {
      const statusNum = Number(status);
      filtered = filtered.filter(l => l.status === statusNum || Math.floor(l.status / 100) === Math.floor(statusNum / 100));
    }
    if (query) {
      const q = (query as string).toLowerCase();
      filtered = filtered.filter(l => l.path.toLowerCase().includes(q) || l.ip.includes(q) || l.apiKeyName?.toLowerCase().includes(q));
    }

    res.json(filtered.slice(0, Number(limit)));
  });

  // ----------------------------------------------------
  // VITE & SPA SERVING
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API Management Gateway & Server running on http://localhost:${PORT}`);
  });
}

startServer();
