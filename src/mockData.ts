import { Project, Environment, ApiGroup, Endpoint, ApiKey, RequestLog, Webhook, TeamMember, TestSuite, RateLimitRule, SecuritySettings, AnalyticsData } from './types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj_gateway_prod',
    name: 'Nexus Cloud API Gateway',
    slug: 'nexus-cloud-api',
    description: 'Enterprise API hub for billing, identity, authentication, and webhooks processing.',
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-08-25T03:30:00Z',
    environmentIds: ['env_dev', 'env_staging', 'env_prod'],
    activeEnvironmentId: 'env_dev',
  },
  {
    id: 'proj_ecommerce_core',
    name: 'Omni Commerce Platform',
    slug: 'omni-commerce',
    description: 'Core microservices for inventory, checkout, customer carts, and fulfillment.',
    createdAt: '2026-03-10T12:00:00Z',
    updatedAt: '2026-08-20T14:15:00Z',
    environmentIds: ['env_ecom_dev', 'env_ecom_prod'],
    activeEnvironmentId: 'env_ecom_dev',
  }
];

export const INITIAL_ENVIRONMENTS: Environment[] = [
  {
    id: 'env_dev',
    projectId: 'proj_gateway_prod',
    name: 'Development',
    slug: 'development',
    baseUrl: 'https://api-dev.nexus.internal',
    color: '#3b82f6',
    isDefault: true,
    variables: [
      { id: 'v1', key: 'baseUrl', value: 'https://api-dev.nexus.internal', isSecret: false, description: 'Base server URL' },
      { id: 'v2', key: 'apiVersion', value: 'v1', isSecret: false, description: 'Active API route prefix' },
      { id: 'v3', key: 'jwtSecretKey', value: 'dev_sec_9938a0fbc1829e', isSecret: true, description: 'Token signature secret' },
      { id: 'v4', key: 'merchantId', value: 'mch_sandbox_99214', isSecret: false, description: 'Sandbox merchant identifier' }
    ]
  },
  {
    id: 'env_staging',
    projectId: 'proj_gateway_prod',
    name: 'Staging',
    slug: 'staging',
    baseUrl: 'https://api-stage.nexus.internal',
    color: '#f59e0b',
    variables: [
      { id: 'v5', key: 'baseUrl', value: 'https://api-stage.nexus.internal', isSecret: false },
      { id: 'v6', key: 'apiVersion', value: 'v1', isSecret: false },
      { id: 'v7', key: 'jwtSecretKey', value: 'stg_sec_019488aefc', isSecret: true },
      { id: 'v8', key: 'merchantId', value: 'mch_stage_77210', isSecret: false }
    ]
  },
  {
    id: 'env_prod',
    projectId: 'proj_gateway_prod',
    name: 'Production',
    slug: 'production',
    baseUrl: 'https://api.nexus.io',
    color: '#10b981',
    variables: [
      { id: 'v9', key: 'baseUrl', value: 'https://api.nexus.io', isSecret: false },
      { id: 'v10', key: 'apiVersion', value: 'v1', isSecret: false },
      { id: 'v11', key: 'jwtSecretKey', value: 'prod_sec_88471bcca1e9', isSecret: true },
      { id: 'v12', key: 'merchantId', value: 'mch_live_55102', isSecret: false }
    ]
  }
];

export const INITIAL_API_GROUPS: ApiGroup[] = [
  {
    id: 'grp_auth',
    projectId: 'proj_gateway_prod',
    name: 'Authentication & Identity',
    description: 'OAuth2 token generation, user verification, MFA, and session controls.',
    basePath: '/v1/auth',
    version: '1.4.0',
    createdAt: '2026-01-20T10:00:00Z'
  },
  {
    id: 'grp_payments',
    projectId: 'proj_gateway_prod',
    name: 'Payments & Subscriptions',
    description: 'Payment intents, payment method tokenization, and recurring billing transactions.',
    basePath: '/v1/payments',
    version: '2.1.0',
    createdAt: '2026-02-01T11:00:00Z'
  },
  {
    id: 'grp_customers',
    projectId: 'proj_gateway_prod',
    name: 'Customers & CRM',
    description: 'Manage accounts, profile metadata, addresses, and balance ledger.',
    basePath: '/v1/customers',
    version: '1.2.0',
    createdAt: '2026-02-15T09:00:00Z'
  },
  {
    id: 'grp_webhooks',
    projectId: 'proj_gateway_prod',
    name: 'Events & Telemetry',
    description: 'Pub/Sub event stream dispatchers and webhook deliveries.',
    basePath: '/v1/events',
    version: '1.0.0',
    createdAt: '2026-03-01T14:30:00Z'
  }
];

export const INITIAL_ENDPOINTS: Endpoint[] = [
  {
    id: 'ep_auth_token',
    projectId: 'proj_gateway_prod',
    apiGroupId: 'grp_auth',
    name: 'Generate OAuth2 Token',
    summary: 'Exchanges credentials or refresh token for a signed JWT access token',
    description: 'Issues a scoped JSON Web Token valid for 3600 seconds. Requires client_id and client_secret.',
    method: 'POST',
    path: '/v1/auth/token',
    authRequired: false,
    authScopes: [],
    headers: [
      { id: 'h1', key: 'Content-Type', value: 'application/json', enabled: true, description: 'Media type format' }
    ],
    queryParams: [],
    requestBodySchema: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: 'client_app_prod_99',
      client_secret: 'sec_••••••••••••',
      scope: 'read:customers write:payments'
    }, null, 2),
    responseSchemas: [
      {
        statusCode: 200,
        description: 'Successfully authenticated',
        body: JSON.stringify({
          access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          token_type: 'Bearer',
          expires_in: 3600,
          scope: 'read:customers write:payments'
        }, null, 2)
      },
      {
        statusCode: 401,
        description: 'Invalid credentials or grant',
        body: JSON.stringify({
          error: 'invalid_client',
          error_description: 'Client authentication failed'
        }, null, 2)
      }
    ],
    mockConfig: {
      enabled: true,
      statusCode: 200,
      delayMs: 65,
      failureRatePercent: 0,
      responseHeaders: { 'Content-Type': 'application/json', 'X-Token-Lifetime': '3600' },
      responseBody: JSON.stringify({
        access_token: 'nexus_jwt_live_token_77a94f',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: 'read:customers write:payments',
        issued_at: '2026-08-25T04:00:00Z'
      }, null, 2)
    },
    createdAt: '2026-01-20T10:05:00Z',
    updatedAt: '2026-08-20T12:00:00Z',
    tags: ['Auth', 'JWT', 'Security']
  },
  {
    id: 'ep_list_customers',
    projectId: 'proj_gateway_prod',
    apiGroupId: 'grp_customers',
    name: 'List Customers',
    summary: 'Paginated query of registered customer accounts',
    description: 'Retrieves a list of up to 100 customer objects with cursor-based pagination.',
    method: 'GET',
    path: '/v1/customers',
    authRequired: true,
    authScopes: ['read:customers'],
    headers: [
      { id: 'h2', key: 'Authorization', value: 'Bearer {{token}}', enabled: true },
      { id: 'h3', key: 'Accept', value: 'application/json', enabled: true }
    ],
    queryParams: [
      { id: 'q1', key: 'limit', value: '20', enabled: true, required: false, type: 'number', description: 'Number of results (max 100)' },
      { id: 'q2', key: 'starting_after', value: 'cus_88912', enabled: false, required: false, type: 'string', description: 'Cursor ID for next page' },
      { id: 'q3', key: 'status', value: 'active', enabled: true, required: false, type: 'string', description: 'Filter by account status' }
    ],
    responseSchemas: [
      {
        statusCode: 200,
        description: 'Customer list retrieved successfully',
        body: JSON.stringify({
          object: 'list',
          data: [
            { id: 'cus_9901', name: 'Acme Corp', email: 'billing@acme.com', balance: 14500.00, currency: 'USD', status: 'active' },
            { id: 'cus_9902', name: 'Starlight Media', email: 'ops@starlight.io', balance: 3200.50, currency: 'USD', status: 'active' }
          ],
          has_more: true,
          total_count: 8420
        }, null, 2)
      }
    ],
    mockConfig: {
      enabled: true,
      statusCode: 200,
      delayMs: 95,
      failureRatePercent: 0,
      responseHeaders: { 'Content-Type': 'application/json', 'X-Total-Count': '8420' },
      responseBody: JSON.stringify({
        object: 'list',
        data: [
          { id: 'cus_9901', name: 'Acme Corp', email: 'billing@acme.com', balance: 14500.00, currency: 'USD', status: 'active', created: 1771928000 },
          { id: 'cus_9902', name: 'Starlight Media', email: 'ops@starlight.io', balance: 3200.50, currency: 'USD', status: 'active', created: 1771932000 },
          { id: 'cus_9903', name: 'Hyperion Labs', email: 'dev@hyperion.tech', balance: 890.00, currency: 'EUR', status: 'active', created: 1771941000 }
        ],
        has_more: true,
        total_count: 8420
      }, null, 2)
    },
    createdAt: '2026-02-15T09:15:00Z',
    updatedAt: '2026-08-22T08:30:00Z',
    tags: ['Customers', 'CRM', 'Read']
  },
  {
    id: 'ep_create_payment_intent',
    projectId: 'proj_gateway_prod',
    apiGroupId: 'grp_payments',
    name: 'Create Payment Intent',
    summary: 'Initiates a payment authorization transaction',
    description: 'Creates a PaymentIntent object representing a payment intent lifecycle.',
    method: 'POST',
    path: '/v1/payments/intents',
    authRequired: true,
    authScopes: ['write:payments'],
    rateLimitOverride: {
      requestsPerMin: 120
    },
    headers: [
      { id: 'h4', key: 'Authorization', value: 'Bearer {{token}}', enabled: true },
      { id: 'h5', key: 'Content-Type', value: 'application/json', enabled: true },
      { id: 'h6', key: 'Idempotency-Key', value: 'idem_9921_8471b0', enabled: true, description: 'Prevents duplicate charges' }
    ],
    queryParams: [],
    requestBodySchema: JSON.stringify({
      amount: 4999,
      currency: 'usd',
      customer_id: 'cus_9901',
      payment_method_types: ['card', 'bank_transfer'],
      description: 'Monthly Cloud Infrastructure Subscription Tier 3',
      metadata: {
        order_id: 'ord_2026_08912',
        tier: 'enterprise_pro'
      }
    }, null, 2),
    responseSchemas: [
      {
        statusCode: 201,
        description: 'Payment intent created',
        body: JSON.stringify({
          id: 'pi_3MtwLwLkdIwHu7ix28a3tqZ9',
          object: 'payment_intent',
          amount: 4999,
          currency: 'usd',
          status: 'requires_payment_method',
          client_secret: 'pi_3MtwLw_secret_998124',
          created: 1772100000
        }, null, 2)
      },
      {
        statusCode: 400,
        description: 'Invalid payment parameters',
        body: JSON.stringify({
          error: {
            code: 'parameter_invalid_empty',
            message: 'Amount must be an integer greater than 50 cents',
            param: 'amount'
          }
        }, null, 2)
      }
    ],
    mockConfig: {
      enabled: true,
      statusCode: 201,
      delayMs: 140,
      failureRatePercent: 0,
      responseHeaders: { 'Content-Type': 'application/json', 'X-Gateway-Latency': '140ms' },
      responseBody: JSON.stringify({
        id: 'pi_3MtwLwLkdIwHu7ix28a3tqZ9',
        object: 'payment_intent',
        amount: 4999,
        currency: 'usd',
        status: 'requires_confirmation',
        client_secret: 'pi_3MtwLw_secret_mock_7739',
        customer: 'cus_9901',
        next_action: null,
        created: 1772104800
      }, null, 2)
    },
    createdAt: '2026-02-01T11:20:00Z',
    updatedAt: '2026-08-24T16:00:00Z',
    tags: ['Payments', 'Billing', 'Idempotent']
  },
  {
    id: 'ep_capture_payment',
    projectId: 'proj_gateway_prod',
    apiGroupId: 'grp_payments',
    name: 'Capture Payment Intent',
    summary: 'Captures funds from an authorized payment intent',
    description: 'Captures the authorized amount on the specified PaymentIntent.',
    method: 'POST',
    path: '/v1/payments/intents/:id/capture',
    authRequired: true,
    authScopes: ['write:payments'],
    headers: [
      { id: 'h7', key: 'Authorization', value: 'Bearer {{token}}', enabled: true },
      { id: 'h8', key: 'Content-Type', value: 'application/json', enabled: true }
    ],
    queryParams: [],
    requestBodySchema: JSON.stringify({
      amount_to_capture: 4999,
      statement_descriptor: 'NEXUS CLOUD INC'
    }, null, 2),
    responseSchemas: [
      {
        statusCode: 200,
        description: 'Payment successfully captured',
        body: JSON.stringify({
          id: 'pi_3MtwLwLkdIwHu7ix28a3tqZ9',
          status: 'succeeded',
          amount_captured: 4999
        }, null, 2)
      }
    ],
    mockConfig: {
      enabled: true,
      statusCode: 200,
      delayMs: 180,
      failureRatePercent: 0,
      responseHeaders: { 'Content-Type': 'application/json' },
      responseBody: JSON.stringify({
        id: 'pi_3MtwLwLkdIwHu7ix28a3tqZ9',
        status: 'succeeded',
        amount_captured: 4999,
        receipt_url: 'https://nexus.io/receipts/rcpt_8891'
      }, null, 2)
    },
    createdAt: '2026-02-02T14:00:00Z',
    updatedAt: '2026-08-21T10:00:00Z',
    tags: ['Payments', 'Capture']
  },
  {
    id: 'ep_health_check',
    projectId: 'proj_gateway_prod',
    apiGroupId: 'grp_auth',
    name: 'System Health & Node Status',
    summary: 'Liveness and database connectivity health probe',
    description: 'Returns health status of microservices, PostgreSQL clusters, and Redis caches.',
    method: 'GET',
    path: '/v1/health',
    authRequired: false,
    authScopes: [],
    headers: [],
    queryParams: [],
    responseSchemas: [
      {
        statusCode: 200,
        description: 'System operational',
        body: JSON.stringify({
          status: 'healthy',
          version: 'v2.4.18',
          uptime_seconds: 482910,
          services: {
            database_postgres: 'connected',
            cache_redis: 'connected',
            queue_workers: 'running'
          }
        }, null, 2)
      }
    ],
    mockConfig: {
      enabled: true,
      statusCode: 200,
      delayMs: 12,
      failureRatePercent: 0,
      responseHeaders: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      responseBody: JSON.stringify({
        status: 'healthy',
        timestamp: '2026-08-25T04:12:00Z',
        region: 'us-east-1',
        services: {
          database_postgres: 'connected',
          redis_cache: 'connected',
          rate_limiter_cluster: 'connected'
        }
      }, null, 2)
    },
    createdAt: '2026-01-15T08:30:00Z',
    updatedAt: '2026-08-25T00:00:00Z',
    tags: ['Health', 'Monitoring']
  }
];

export const INITIAL_API_KEYS: ApiKey[] = [
  {
    id: 'key_live_root_01',
    projectId: 'proj_gateway_prod',
    name: 'Primary E-Commerce Integration',
    keyPrefix: 'sk_live_',
    maskedKey: 'sk_live_99a8****************3f21',
    scopes: ['read:customers', 'write:payments', 'read:payments', 'events:publish'],
    rateLimitPerMin: 600,
    rateLimitPerDay: 500000,
    usageCount: 248190,
    lastUsedAt: '2026-08-25T04:09:12Z',
    createdAt: '2026-01-18T10:00:00Z',
    expiresAt: '2027-01-18T10:00:00Z',
    status: 'active',
    environmentId: 'env_prod'
  },
  {
    id: 'key_test_sandbox_02',
    projectId: 'proj_gateway_prod',
    name: 'Frontend Web SDK (Public)',
    keyPrefix: 'pk_test_',
    maskedKey: 'pk_test_881b****************99ea',
    scopes: ['read:customers'],
    rateLimitPerMin: 120,
    rateLimitPerDay: 50000,
    usageCount: 42100,
    lastUsedAt: '2026-08-25T04:11:05Z',
    createdAt: '2026-02-05T14:30:00Z',
    expiresAt: null,
    status: 'active',
    environmentId: 'env_dev'
  },
  {
    id: 'key_ci_testing_03',
    projectId: 'proj_gateway_prod',
    name: 'GitHub Actions Automated Test Runner',
    keyPrefix: 'sk_test_',
    maskedKey: 'sk_test_7741****************88cd',
    scopes: ['read:customers', 'write:payments', 'admin:test'],
    rateLimitPerMin: 300,
    rateLimitPerDay: 100000,
    usageCount: 15400,
    lastUsedAt: '2026-08-24T22:15:00Z',
    createdAt: '2026-03-01T09:00:00Z',
    expiresAt: '2026-12-31T23:59:59Z',
    status: 'active',
    environmentId: 'env_staging'
  },
  {
    id: 'key_revoked_legacy_04',
    projectId: 'proj_gateway_prod',
    name: 'Legacy Mobile App v1 (Deprecated)',
    keyPrefix: 'sk_live_',
    maskedKey: 'sk_live_1120****************44aa',
    scopes: ['read:customers'],
    rateLimitPerMin: 60,
    rateLimitPerDay: 10000,
    usageCount: 8900,
    lastUsedAt: '2026-07-15T18:00:00Z',
    createdAt: '2026-01-16T12:00:00Z',
    expiresAt: '2026-07-15T00:00:00Z',
    status: 'revoked',
    environmentId: 'env_prod'
  }
];

export const INITIAL_WEBHOOKS: Webhook[] = [
  {
    id: 'wh_billing_events',
    projectId: 'proj_gateway_prod',
    name: 'Stripe Billing & Invoicing Webhook',
    url: 'https://webhook.site/demo-endpoint-billing-receiver',
    secret: 'whsec_88491a0fcb48194e91823a',
    events: ['payment_intent.succeeded', 'payment_intent.failed', 'charge.refunded'],
    isActive: true,
    createdAt: '2026-02-10T15:00:00Z',
    lastTriggeredAt: '2026-08-25T04:05:22Z',
    successRate: 99.4,
    deliveries: [
      {
        id: 'del_01',
        timestamp: '2026-08-25T04:05:22Z',
        event: 'payment_intent.succeeded',
        statusCode: 200,
        latencyMs: 142,
        payload: JSON.stringify({ event: 'payment_intent.succeeded', id: 'pi_3MtwLw9912', amount: 4999 }, null, 2),
        responseBody: '{"received": true}',
        success: true,
        attempt: 1
      },
      {
        id: 'del_02',
        timestamp: '2026-08-25T03:52:10Z',
        event: 'payment_intent.failed',
        statusCode: 200,
        latencyMs: 110,
        payload: JSON.stringify({ event: 'payment_intent.failed', id: 'pi_88194', reason: 'insufficient_funds' }, null, 2),
        responseBody: '{"status": "handled"}',
        success: true,
        attempt: 1
      }
    ]
  },
  {
    id: 'wh_user_sync',
    projectId: 'proj_gateway_prod',
    name: 'Customer Sync to HubSpot CRM',
    url: 'https://api.crm-hubspot-connector.io/v1/webhook',
    secret: 'whsec_9931481aeeef90123847aa',
    events: ['customer.created', 'customer.updated'],
    isActive: true,
    createdAt: '2026-03-01T09:00:00Z',
    lastTriggeredAt: '2026-08-25T02:14:00Z',
    successRate: 98.1,
    deliveries: [
      {
        id: 'del_03',
        timestamp: '2026-08-25T02:14:00Z',
        event: 'customer.created',
        statusCode: 200,
        latencyMs: 230,
        payload: JSON.stringify({ event: 'customer.created', customer_id: 'cus_9903', email: 'dev@hyperion.tech' }, null, 2),
        responseBody: '{"synced": true, "hubspot_id": "hs_89912"}',
        success: true,
        attempt: 1
      }
    ]
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'usr_01',
    projectId: 'proj_gateway_prod',
    name: 'Alex Vance',
    email: 'alex@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'owner',
    status: 'active',
    joinedAt: '2026-01-15T08:00:00Z',
    lastActiveAt: '2026-08-25T04:10:00Z'
  },
  {
    id: 'usr_02',
    projectId: 'proj_gateway_prod',
    name: 'Devin Thorne',
    email: 'devin@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'admin',
    status: 'active',
    joinedAt: '2026-01-20T10:00:00Z',
    lastActiveAt: '2026-08-25T03:45:00Z'
  },
  {
    id: 'usr_03',
    projectId: 'proj_gateway_prod',
    name: 'Elena Rostova',
    email: 'elena.dev@external.io',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'developer',
    status: 'active',
    joinedAt: '2026-02-10T14:00:00Z',
    lastActiveAt: '2026-08-24T18:20:00Z'
  },
  {
    id: 'usr_04',
    projectId: 'proj_gateway_prod',
    name: 'Marcus Chen',
    email: 'marcus.qa@external.io',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'viewer',
    status: 'invited',
    joinedAt: '2026-08-20T11:00:00Z',
    lastActiveAt: '2026-08-20T11:00:00Z'
  }
];

export const INITIAL_TEST_SUITES: TestSuite[] = [
  {
    id: 'ts_smoke_core',
    projectId: 'proj_gateway_prod',
    name: 'Core Gateway Smoke Suite',
    description: 'Verifies authorization, token generation, health probe, and customer listing performance.',
    status: 'passed',
    lastRunAt: '2026-08-25T03:30:00Z',
    cases: [
      {
        id: 'tc_1',
        suiteId: 'ts_smoke_core',
        name: 'System Health Check Returns 200 OK',
        method: 'GET',
        path: '/v1/health',
        headers: [],
        queryParams: [],
        body: '',
        assertions: [
          { id: 'a1', type: 'status_code', operator: 'equals', expectedValue: '200' },
          { id: 'a2', type: 'response_time', operator: 'less_than', expectedValue: '250' },
          { id: 'a3', type: 'json_property', target: 'status', operator: 'equals', expectedValue: 'healthy' }
        ],
        lastRunResult: {
          passed: true,
          executedAt: '2026-08-25T03:30:00Z',
          latencyMs: 14,
          statusCode: 200,
          assertionResults: [
            { assertionId: 'a1', passed: true, message: 'Status code 200 == 200' },
            { assertionId: 'a2', passed: true, message: 'Latency 14ms < 250ms' },
            { assertionId: 'a3', passed: true, message: 'Property "status" == "healthy"' }
          ]
        }
      },
      {
        id: 'tc_2',
        suiteId: 'ts_smoke_core',
        name: 'OAuth2 Token Grant Validates Successfully',
        method: 'POST',
        path: '/v1/auth/token',
        headers: [{ id: 'th1', key: 'Content-Type', value: 'application/json', enabled: true }],
        queryParams: [],
        body: JSON.stringify({ grant_type: 'client_credentials', client_id: 'ci_test' }, null, 2),
        assertions: [
          { id: 'a4', type: 'status_code', operator: 'equals', expectedValue: '200' },
          { id: 'a5', type: 'header_exists', target: 'Content-Type', operator: 'contains', expectedValue: 'application/json' },
          { id: 'a6', type: 'body_contains', operator: 'contains', expectedValue: 'access_token' }
        ],
        lastRunResult: {
          passed: true,
          executedAt: '2026-08-25T03:30:01Z',
          latencyMs: 72,
          statusCode: 200,
          assertionResults: [
            { assertionId: 'a4', passed: true, message: 'Status code 200 == 200' },
            { assertionId: 'a5', passed: true, message: 'Header Content-Type exists' },
            { assertionId: 'a6', passed: true, message: 'Body contains "access_token"' }
          ]
        }
      }
    ]
  },
  {
    id: 'ts_payments_lifecycle',
    projectId: 'proj_gateway_prod',
    name: 'Payment Intent Flow & Rate Limits',
    description: 'E2E test validating payment creation, idempotency validation, and capture steps.',
    status: 'passed',
    lastRunAt: '2026-08-24T20:10:00Z',
    cases: [
      {
        id: 'tc_3',
        suiteId: 'ts_payments_lifecycle',
        name: 'Create Payment Intent (Valid Payload)',
        method: 'POST',
        path: '/v1/payments/intents',
        headers: [
          { id: 'th2', key: 'Content-Type', value: 'application/json', enabled: true },
          { id: 'th3', key: 'Authorization', value: 'Bearer sk_test_mock', enabled: true }
        ],
        queryParams: [],
        body: JSON.stringify({ amount: 4999, currency: 'usd', customer_id: 'cus_9901' }, null, 2),
        assertions: [
          { id: 'a7', type: 'status_code', operator: 'equals', expectedValue: '201' },
          { id: 'a8', type: 'json_property', target: 'amount', operator: 'equals', expectedValue: '4999' }
        ],
        lastRunResult: {
          passed: true,
          executedAt: '2026-08-24T20:10:00Z',
          latencyMs: 145,
          statusCode: 201,
          assertionResults: [
            { assertionId: 'a7', passed: true, message: 'Status code 201 == 201' },
            { assertionId: 'a8', passed: true, message: 'Property "amount" == 4999' }
          ]
        }
      }
    ]
  }
];

export const INITIAL_RATE_LIMITS: RateLimitRule[] = [
  {
    id: 'rl_global_default',
    projectId: 'proj_gateway_prod',
    pathPattern: '/v1/*',
    maxRequests: 300,
    windowSeconds: 60,
    blockDurationSeconds: 120,
    enabled: true
  },
  {
    id: 'rl_auth_strict',
    projectId: 'proj_gateway_prod',
    pathPattern: '/v1/auth/*',
    maxRequests: 30,
    windowSeconds: 60,
    blockDurationSeconds: 600,
    enabled: true
  },
  {
    id: 'rl_payments_sensitive',
    projectId: 'proj_gateway_prod',
    pathPattern: '/v1/payments/*',
    maxRequests: 100,
    windowSeconds: 60,
    blockDurationSeconds: 300,
    enabled: true
  }
];

export const INITIAL_SECURITY_SETTINGS: SecuritySettings = {
  projectId: 'proj_gateway_prod',
  corsAllowedOrigins: ['https://app.nexus.io', 'https://staging.nexus.io', 'http://localhost:3000'],
  maxPayloadBytes: 10485760, // 10MB
  ipAllowlist: ['192.168.1.0/24', '10.0.0.0/16', '35.184.0.0/16'],
  ipBlocklist: ['198.51.100.44', '203.0.113.19'],
  requireHttps: true,
  enforceSignatureValidation: true,
  jwtSecret: 'prod_jwt_hmac256_super_secret_key'
};

export const INITIAL_REQUEST_LOGS: RequestLog[] = [
  {
    id: 'log_01',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:11:15Z',
    method: 'POST',
    path: '/v1/payments/intents',
    url: 'https://api.nexus.io/v1/payments/intents',
    status: 201,
    latencyMs: 142,
    ip: '35.201.88.12',
    userAgent: 'NexusClient/2.4 (Python 3.11; Requests 2.31)',
    apiKeyId: 'key_live_root_01',
    apiKeyName: 'Primary E-Commerce Integration',
    environmentName: 'Production',
    requestHeaders: { 'Content-Type': 'application/json', 'Authorization': 'Bearer sk_live_***', 'Idempotency-Key': 'idem_991823' },
    requestBody: JSON.stringify({ amount: 4999, currency: 'usd', customer_id: 'cus_9901' }, null, 2),
    responseHeaders: { 'Content-Type': 'application/json', 'X-Gateway-Latency': '142ms' },
    responseBody: JSON.stringify({ id: 'pi_3MtwLw9912', status: 'requires_confirmation', amount: 4999 }, null, 2)
  },
  {
    id: 'log_02',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:10:48Z',
    method: 'GET',
    path: '/v1/customers',
    url: 'https://api.nexus.io/v1/customers?limit=20&status=active',
    status: 200,
    latencyMs: 88,
    ip: '104.28.19.45',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    apiKeyId: 'key_test_sandbox_02',
    apiKeyName: 'Frontend Web SDK (Public)',
    environmentName: 'Development',
    requestHeaders: { 'Accept': 'application/json', 'Authorization': 'Bearer pk_test_***' },
    responseHeaders: { 'Content-Type': 'application/json', 'X-Total-Count': '8420' },
    responseBody: JSON.stringify({ object: 'list', total_count: 8420 }, null, 2)
  },
  {
    id: 'log_03',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:09:50Z',
    method: 'POST',
    path: '/v1/auth/token',
    url: 'https://api.nexus.io/v1/auth/token',
    status: 200,
    latencyMs: 64,
    ip: '52.14.88.204',
    userAgent: 'Go-http-client/1.1',
    environmentName: 'Production',
    requestHeaders: { 'Content-Type': 'application/json' },
    requestBody: JSON.stringify({ grant_type: 'client_credentials', client_id: 'client_app_prod_99' }, null, 2),
    responseHeaders: { 'Content-Type': 'application/json', 'X-Token-Lifetime': '3600' },
    responseBody: JSON.stringify({ access_token: 'nexus_jwt_live_token_77a94f', token_type: 'Bearer', expires_in: 3600 }, null, 2)
  },
  {
    id: 'log_04',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:08:12Z',
    method: 'GET',
    path: '/v1/health',
    url: 'https://api.nexus.io/v1/health',
    status: 200,
    latencyMs: 12,
    ip: '172.56.21.90',
    userAgent: 'Datadog-Agent/7.45',
    environmentName: 'Production',
    requestHeaders: { 'Accept': '*/*' },
    responseHeaders: { 'Content-Type': 'application/json' },
    responseBody: JSON.stringify({ status: 'healthy', version: 'v2.4.18' }, null, 2)
  },
  {
    id: 'log_05',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:07:01Z',
    method: 'POST',
    path: '/v1/payments/intents',
    url: 'https://api.nexus.io/v1/payments/intents',
    status: 400,
    latencyMs: 45,
    ip: '198.51.100.12',
    userAgent: 'PostmanRuntime/7.32.3',
    apiKeyId: 'key_test_sandbox_02',
    apiKeyName: 'Frontend Web SDK (Public)',
    environmentName: 'Development',
    requestHeaders: { 'Content-Type': 'application/json' },
    requestBody: JSON.stringify({ amount: -100, currency: 'usd' }, null, 2),
    responseHeaders: { 'Content-Type': 'application/json' },
    responseBody: JSON.stringify({ error: { code: 'parameter_invalid_empty', message: 'Amount must be positive integer' } }, null, 2),
    errorMessage: 'ParameterValidationException: Amount must be an integer greater than 50 cents'
  },
  {
    id: 'log_06',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:05:30Z',
    method: 'GET',
    path: '/v1/customers/cus_non_existent',
    url: 'https://api.nexus.io/v1/customers/cus_non_existent',
    status: 404,
    latencyMs: 32,
    ip: '34.210.99.14',
    userAgent: 'curl/7.88.1',
    environmentName: 'Staging',
    requestHeaders: { 'Authorization': 'Bearer sk_test_***' },
    responseHeaders: { 'Content-Type': 'application/json' },
    responseBody: JSON.stringify({ error: 'resource_not_found', message: 'No customer found matching identifier' }, null, 2),
    errorMessage: 'ResourceNotFound: Customer cus_non_existent does not exist'
  },
  {
    id: 'log_07',
    projectId: 'proj_gateway_prod',
    timestamp: '2026-08-25T04:02:18Z',
    method: 'POST',
    path: '/v1/payments/intents/pi_3MtwLw9912/capture',
    url: 'https://api.nexus.io/v1/payments/intents/pi_3MtwLw9912/capture',
    status: 200,
    latencyMs: 178,
    ip: '35.201.88.12',
    userAgent: 'NexusClient/2.4 (Python 3.11; Requests 2.31)',
    apiKeyId: 'key_live_root_01',
    apiKeyName: 'Primary E-Commerce Integration',
    environmentName: 'Production',
    requestHeaders: { 'Content-Type': 'application/json', 'Authorization': 'Bearer sk_live_***' },
    requestBody: JSON.stringify({ amount_to_capture: 4999 }, null, 2),
    responseHeaders: { 'Content-Type': 'application/json' },
    responseBody: JSON.stringify({ id: 'pi_3MtwLw9912', status: 'succeeded', amount_captured: 4999 }, null, 2)
  }
];

export const INITIAL_ANALYTICS: AnalyticsData = {
  timeSeries: [
    { time: '00:00', requests: 4200, errors: 42, avgLatencyMs: 78, p95LatencyMs: 145 },
    { time: '02:00', requests: 3100, errors: 28, avgLatencyMs: 65, p95LatencyMs: 120 },
    { time: '04:00', requests: 2800, errors: 19, avgLatencyMs: 62, p95LatencyMs: 115 },
    { time: '06:00', requests: 5900, errors: 61, avgLatencyMs: 84, p95LatencyMs: 160 },
    { time: '08:00', requests: 12400, errors: 148, avgLatencyMs: 102, p95LatencyMs: 210 },
    { time: '10:00', requests: 18900, errors: 210, avgLatencyMs: 118, p95LatencyMs: 240 },
    { time: '12:00', requests: 21500, errors: 240, avgLatencyMs: 125, p95LatencyMs: 260 },
    { time: '14:00', requests: 19800, errors: 185, avgLatencyMs: 110, p95LatencyMs: 230 },
    { time: '16:00', requests: 16200, errors: 130, avgLatencyMs: 95, p95LatencyMs: 195 },
    { time: '18:00', requests: 14100, errors: 112, avgLatencyMs: 89, p95LatencyMs: 180 },
    { time: '20:00', requests: 11200, errors: 84, avgLatencyMs: 82, p95LatencyMs: 165 },
    { time: '22:00', requests: 7400, errors: 52, avgLatencyMs: 74, p95LatencyMs: 140 }
  ],
  statusCodeDistribution: [
    { status: '2xx Success', count: 132400, percentage: 96.3, color: '#10b981' },
    { status: '3xx Redirection', count: 1200, percentage: 0.9, color: '#3b82f6' },
    { status: '4xx Client Error', count: 3410, percentage: 2.5, color: '#f59e0b' },
    { status: '5xx Server Error', count: 420, percentage: 0.3, color: '#ef4444' }
  ],
  topEndpoints: [
    { method: 'POST', path: '/v1/payments/intents', requests: 58200, avgLatency: 142, errorRate: 1.2 },
    { method: 'GET', path: '/v1/customers', requests: 44100, avgLatency: 85, errorRate: 0.6 },
    { method: 'POST', path: '/v1/auth/token', requests: 21900, avgLatency: 64, errorRate: 0.8 },
    { method: 'GET', path: '/v1/health', requests: 8400, avgLatency: 12, errorRate: 0.0 },
    { method: 'POST', path: '/v1/payments/intents/:id/capture', requests: 4800, avgLatency: 178, errorRate: 1.9 }
  ],
  totals: {
    totalRequests: 137430,
    successRate: 97.2,
    errorRate: 2.8,
    avgLatencyMs: 88,
    p95LatencyMs: 185,
    activeKeys: 3,
    blockedRequests: 142
  }
};
