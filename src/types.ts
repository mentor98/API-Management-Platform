export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

export type UserRole = 'owner' | 'admin' | 'developer' | 'viewer';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  currentProjectId: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  environmentIds: string[];
  activeEnvironmentId: string;
}

export interface EnvironmentVariable {
  id: string;
  key: string;
  value: string;
  isSecret: boolean;
  description?: string;
}

export interface Environment {
  id: string;
  projectId: string;
  name: string;
  slug: 'development' | 'staging' | 'production' | string;
  baseUrl: string;
  color: string;
  variables: EnvironmentVariable[];
  isDefault?: boolean;
}

export interface HeaderParam {
  id: string;
  key: string;
  value: string;
  description?: string;
  enabled: boolean;
}

export interface QueryParam {
  id: string;
  key: string;
  value: string;
  description?: string;
  enabled: boolean;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'array';
}

export interface EndpointMockConfig {
  enabled: boolean;
  statusCode: number;
  delayMs: number;
  failureRatePercent: number; // 0 - 100%
  responseHeaders: Record<string, string>;
  responseBody: string; // JSON string
}

export interface Endpoint {
  id: string;
  projectId: string;
  apiGroupId: string;
  name: string;
  summary: string;
  description: string;
  method: HttpMethod;
  path: string; // e.g. /v1/payments
  authRequired: boolean;
  authScopes: string[];
  rateLimitOverride?: {
    requestsPerMin: number;
  };
  headers: HeaderParam[];
  queryParams: QueryParam[];
  requestBodySchema?: string; // JSON schema or sample
  responseSchemas: {
    statusCode: number;
    description: string;
    body: string;
  }[];
  mockConfig: EndpointMockConfig;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface ApiGroup {
  id: string;
  projectId: string;
  name: string;
  description: string;
  basePath: string;
  version: string;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  projectId: string;
  name: string;
  keyPrefix: string; // e.g. "sk_live_"
  maskedKey: string; // e.g. "sk_live_****...9a8f"
  rawKey?: string; // only visible right after creation
  scopes: string[];
  rateLimitPerMin: number;
  rateLimitPerDay: number;
  usageCount: number;
  lastUsedAt: string | null;
  createdAt: string;
  expiresAt: string | null;
  status: 'active' | 'revoked' | 'expired';
  environmentId: string;
}

export interface RequestLog {
  id: string;
  projectId: string;
  timestamp: string;
  method: HttpMethod;
  path: string;
  url: string;
  status: number;
  latencyMs: number;
  ip: string;
  userAgent: string;
  apiKeyId?: string;
  apiKeyName?: string;
  environmentName: string;
  requestHeaders: Record<string, string>;
  requestBody?: string;
  responseHeaders: Record<string, string>;
  responseBody?: string;
  errorMessage?: string;
}

export interface WebhookDeliveryLog {
  id: string;
  timestamp: string;
  event: string;
  statusCode: number;
  latencyMs: number;
  payload: string;
  responseBody?: string;
  success: boolean;
  attempt: number;
}

export interface Webhook {
  id: string;
  projectId: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  lastTriggeredAt: string | null;
  successRate: number;
  deliveries: WebhookDeliveryLog[];
}

export interface TeamMember {
  id: string;
  projectId: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  status: 'active' | 'invited' | 'suspended';
  joinedAt: string;
  lastActiveAt: string;
}

export interface TestAssertion {
  id: string;
  type: 'status_code' | 'response_time' | 'body_contains' | 'json_property' | 'header_exists';
  target?: string;
  operator: 'equals' | 'less_than' | 'greater_than' | 'contains' | 'exists';
  expectedValue: string;
}

export interface TestCase {
  id: string;
  suiteId: string;
  name: string;
  method: HttpMethod;
  path: string;
  headers: HeaderParam[];
  queryParams: QueryParam[];
  body: string;
  assertions: TestAssertion[];
  lastRunResult?: {
    passed: boolean;
    executedAt: string;
    latencyMs: number;
    statusCode: number;
    assertionResults: {
      assertionId: string;
      passed: boolean;
      message: string;
    }[];
  };
}

export interface TestSuite {
  id: string;
  projectId: string;
  name: string;
  description: string;
  cases: TestCase[];
  lastRunAt: string | null;
  status: 'idle' | 'running' | 'passed' | 'failed';
}

export interface RateLimitRule {
  id: string;
  projectId: string;
  pathPattern: string; // e.g. /v1/auth/*
  maxRequests: number;
  windowSeconds: number;
  blockDurationSeconds: number;
  enabled: boolean;
}

export interface SecuritySettings {
  projectId: string;
  corsAllowedOrigins: string[];
  maxPayloadBytes: number;
  ipAllowlist: string[];
  ipBlocklist: string[];
  requireHttps: boolean;
  enforceSignatureValidation: boolean;
  jwtSecret?: string;
}

export interface AnalyticsData {
  timeSeries: {
    time: string;
    requests: number;
    errors: number;
    avgLatencyMs: number;
    p95LatencyMs: number;
  }[];
  statusCodeDistribution: {
    status: string;
    count: number;
    percentage: number;
    color: string;
  }[];
  topEndpoints: {
    method: HttpMethod;
    path: string;
    requests: number;
    avgLatency: number;
    errorRate: number;
  }[];
  totals: {
    totalRequests: number;
    successRate: number;
    errorRate: number;
    avgLatencyMs: number;
    p95LatencyMs: number;
    activeKeys: number;
    blockedRequests: number;
  };
}
