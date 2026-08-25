import React, { createContext, useContext, useState, useEffect } from 'react';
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
  AnalyticsData,
  UserProfile,
  UserRole
} from '../types';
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
} from '../mockData';

interface ApiContextType {
  projects: Project[];
  currentProject: Project;
  setCurrentProject: (proj: Project) => void;
  environments: Environment[];
  activeEnvironment: Environment;
  setActiveEnvironment: (env: Environment) => void;
  apiGroups: ApiGroup[];
  endpoints: Endpoint[];
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  team: TeamMember[];
  testSuites: TestSuite[];
  rateLimits: RateLimitRule[];
  securitySettings: SecuritySettings;
  logs: RequestLog[];
  analytics: AnalyticsData;
  currentUser: UserProfile;
  setCurrentUserRole: (role: UserRole) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  
  // Actions
  addEndpoint: (ep: Partial<Endpoint>) => Promise<Endpoint>;
  updateEndpoint: (id: string, ep: Partial<Endpoint>) => Promise<Endpoint>;
  deleteEndpoint: (id: string) => Promise<void>;
  
  createApiKey: (data: { name: string; prefix: string; scopes: string[]; rateLimitPerMin: number; rateLimitPerDay: number; expiresAt: string | null; environmentId: string }) => Promise<ApiKey>;
  revokeApiKey: (id: string) => Promise<void>;
  deleteApiKey: (id: string) => Promise<void>;
  
  updateEnvironmentVariable: (envId: string, varId: string, key: string, value: string, isSecret: boolean) => void;
  addEnvironmentVariable: (envId: string, key: string, value: string, isSecret: boolean) => void;
  deleteEnvironmentVariable: (envId: string, varId: string) => void;
  
  triggerWebhookTest: (webhookId: string, event: string, payload?: any) => Promise<any>;
  toggleWebhook: (id: string) => void;
  addWebhook: (data: { name: string; url: string; events: string[] }) => void;
  deleteWebhook: (id: string) => void;
  
  addTeamMember: (data: { name: string; email: string; role: UserRole }) => void;
  updateMemberRole: (id: string, role: UserRole) => void;
  removeTeamMember: (id: string) => void;
  
  saveSecuritySettings: (settings: SecuritySettings) => void;
  addRateLimitRule: (rule: Omit<RateLimitRule, 'id' | 'projectId'>) => void;
  toggleRateLimitRule: (id: string) => void;
  deleteRateLimitRule: (id: string) => void;
  
  addLog: (log: Omit<RequestLog, 'id' | 'timestamp'>) => RequestLog;
  clearLogs: () => void;
  
  runTestCase: (testCaseId: string) => Promise<any>;
  runAllTestSuites: () => Promise<void>;
  isTestingSuiteRunning: boolean;

  // Selected endpoint for testing bridge
  selectedEndpointForTest: Endpoint | null;
  setSelectedEndpointForTest: (ep: Endpoint | null) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const ApiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [currentProject, setCurrentProject] = useState<Project>(INITIAL_PROJECTS[0]);
  const [environments, setEnvironments] = useState<Environment[]>(INITIAL_ENVIRONMENTS);
  const [activeEnvironment, setActiveEnvironment] = useState<Environment>(INITIAL_ENVIRONMENTS[0]);
  const [apiGroups, setApiGroups] = useState<ApiGroup[]>(INITIAL_API_GROUPS);
  const [endpoints, setEndpoints] = useState<Endpoint[]>(INITIAL_ENDPOINTS);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(INITIAL_API_KEYS);
  const [webhooks, setWebhooks] = useState<Webhook[]>(INITIAL_WEBHOOKS);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  const [testSuites, setTestSuites] = useState<TestSuite[]>(INITIAL_TEST_SUITES);
  const [rateLimits, setRateLimits] = useState<RateLimitRule[]>(INITIAL_RATE_LIMITS);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(INITIAL_SECURITY_SETTINGS);
  const [logs, setLogs] = useState<RequestLog[]>(INITIAL_REQUEST_LOGS);
  const [analytics, setAnalytics] = useState<AnalyticsData>(INITIAL_ANALYTICS);
  const [isTestingSuiteRunning, setIsTestingSuiteRunning] = useState(false);
  const [selectedEndpointForTest, setSelectedEndpointForTest] = useState<Endpoint | null>(null);
  const [activeNavTab, setActiveNavTab] = useState<string>('dashboard');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return true; // Default to sleek obsidian developer dark theme
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>({
    id: 'usr_01',
    name: 'Alex Vance',
    email: 'alex@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'owner',
    currentProjectId: 'proj_gateway_prod'
  });

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const setCurrentUserRole = (role: UserRole) => {
    setCurrentUser(prev => ({ ...prev, role }));
  };

  // Endpoint CRUD
  const addEndpoint = async (ep: Partial<Endpoint>): Promise<Endpoint> => {
    try {
      const resp = await fetch('/api/endpoints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...ep, projectId: currentProject.id })
      });
      if (resp.ok) {
        const created = await resp.json();
        setEndpoints(prev => [created, ...prev]);
        return created;
      }
    } catch {
      // Fallback
    }

    const fallback: Endpoint = {
      id: `ep_${Date.now()}`,
      projectId: currentProject.id,
      apiGroupId: ep.apiGroupId || 'grp_auth',
      name: ep.name || 'New Endpoint',
      summary: ep.summary || '',
      description: ep.description || '',
      method: ep.method || 'GET',
      path: ep.path || '/v1/new-resource',
      authRequired: ep.authRequired ?? true,
      authScopes: ep.authScopes || [],
      headers: ep.headers || [],
      queryParams: ep.queryParams || [],
      responseSchemas: ep.responseSchemas || [{ statusCode: 200, description: 'Success', body: '{\n  "status": "ok"\n}' }],
      mockConfig: ep.mockConfig || {
        enabled: true,
        statusCode: 200,
        delayMs: 40,
        failureRatePercent: 0,
        responseHeaders: { 'Content-Type': 'application/json' },
        responseBody: '{\n  "status": "ok"\n}'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: ep.tags || ['API']
    };
    setEndpoints(prev => [fallback, ...prev]);
    return fallback;
  };

  const updateEndpoint = async (id: string, ep: Partial<Endpoint>): Promise<Endpoint> => {
    try {
      await fetch(`/api/endpoints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ep)
      });
    } catch {
      // Local fallback
    }

    let updatedResult: Endpoint | null = null;
    setEndpoints(prev =>
      prev.map(item => {
        if (item.id === id) {
          updatedResult = { ...item, ...ep, updatedAt: new Date().toISOString() };
          return updatedResult;
        }
        return item;
      })
    );
    return updatedResult!;
  };

  const deleteEndpoint = async (id: string) => {
    try {
      await fetch(`/api/endpoints/${id}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
    setEndpoints(prev => prev.filter(e => e.id !== id));
  };

  // API Key Management
  const createApiKey = async (data: {
    name: string;
    prefix: string;
    scopes: string[];
    rateLimitPerMin: number;
    rateLimitPerDay: number;
    expiresAt: string | null;
    environmentId: string;
  }): Promise<ApiKey> => {
    try {
      const resp = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, projectId: currentProject.id })
      });
      if (resp.ok) {
        const created = await resp.json();
        setApiKeys(prev => [created, ...prev]);
        return created;
      }
    } catch {
      // ignore
    }

    const rawKey = `${data.prefix}${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;
    const maskedKey = `${data.prefix}••••••••••••••••${rawKey.substring(rawKey.length - 4)}`;
    const fallback: ApiKey = {
      id: `key_${Date.now()}`,
      projectId: currentProject.id,
      name: data.name,
      keyPrefix: data.prefix,
      maskedKey,
      rawKey,
      scopes: data.scopes,
      rateLimitPerMin: data.rateLimitPerMin,
      rateLimitPerDay: data.rateLimitPerDay,
      usageCount: 0,
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      expiresAt: data.expiresAt,
      status: 'active',
      environmentId: data.environmentId
    };
    setApiKeys(prev => [fallback, ...prev]);
    return fallback;
  };

  const revokeApiKey = async (id: string) => {
    try {
      await fetch(`/api/keys/${id}/revoke`, { method: 'PATCH' });
    } catch {
      // ignore
    }
    setApiKeys(prev => prev.map(k => (k.id === id ? { ...k, status: 'revoked' } : k)));
  };

  const deleteApiKey = async (id: string) => {
    try {
      await fetch(`/api/keys/${id}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
    setApiKeys(prev => prev.filter(k => k.id !== id));
  };

  // Environment variables
  const updateEnvironmentVariable = (envId: string, varId: string, key: string, value: string, isSecret: boolean) => {
    setEnvironments(prev =>
      prev.map(env => {
        if (env.id === envId) {
          return {
            ...env,
            variables: env.variables.map(v => (v.id === varId ? { ...v, key, value, isSecret } : v))
          };
        }
        return env;
      })
    );
  };

  const addEnvironmentVariable = (envId: string, key: string, value: string, isSecret: boolean) => {
    setEnvironments(prev =>
      prev.map(env => {
        if (env.id === envId) {
          return {
            ...env,
            variables: [...env.variables, { id: `v_${Date.now()}`, key, value, isSecret }]
          };
        }
        return env;
      })
    );
  };

  const deleteEnvironmentVariable = (envId: string, varId: string) => {
    setEnvironments(prev =>
      prev.map(env => {
        if (env.id === envId) {
          return {
            ...env,
            variables: env.variables.filter(v => v.id !== varId)
          };
        }
        return env;
      })
    );
  };

  // Webhooks
  const triggerWebhookTest = async (webhookId: string, event: string, payload?: any) => {
    try {
      const resp = await fetch('/api/webhooks/test-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookId, event, payload })
      });
      const data = await resp.json();
      if (data.delivery) {
        setWebhooks(prev =>
          prev.map(w => (w.id === webhookId ? { ...w, lastTriggeredAt: new Date().toISOString(), deliveries: [data.delivery, ...w.deliveries.slice(0, 30)] } : w))
        );
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const toggleWebhook = (id: string) => {
    setWebhooks(prev => prev.map(w => (w.id === id ? { ...w, isActive: !w.isActive } : w)));
  };

  const addWebhook = (data: { name: string; url: string; events: string[] }) => {
    const newWh: Webhook = {
      id: `wh_${Date.now()}`,
      projectId: currentProject.id,
      name: data.name,
      url: data.url,
      secret: `whsec_${Math.random().toString(36).substring(2, 12)}${Math.random().toString(36).substring(2, 12)}`,
      events: data.events,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastTriggeredAt: null,
      successRate: 100,
      deliveries: []
    };
    setWebhooks(prev => [newWh, ...prev]);
  };

  const deleteWebhook = (id: string) => {
    setWebhooks(prev => prev.filter(w => w.id !== id));
  };

  // Team & RBAC
  const addTeamMember = (data: { name: string; email: string; role: UserRole }) => {
    const newMember: TeamMember = {
      id: `usr_${Date.now()}`,
      projectId: currentProject.id,
      name: data.name,
      email: data.email,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(data.name)}`,
      role: data.role,
      status: 'invited',
      joinedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString()
    };
    setTeam(prev => [...prev, newMember]);
  };

  const updateMemberRole = (id: string, role: UserRole) => {
    setTeam(prev => prev.map(m => (m.id === id ? { ...m, role } : m)));
  };

  const removeTeamMember = (id: string) => {
    setTeam(prev => prev.filter(m => m.id !== id));
  };

  // Security & Rate Limits
  const saveSecuritySettings = (settings: SecuritySettings) => {
    setSecuritySettings(settings);
  };

  const addRateLimitRule = (rule: Omit<RateLimitRule, 'id' | 'projectId'>) => {
    const newRule: RateLimitRule = {
      id: `rl_${Date.now()}`,
      projectId: currentProject.id,
      ...rule
    };
    setRateLimits(prev => [...prev, newRule]);
  };

  const toggleRateLimitRule = (id: string) => {
    setRateLimits(prev => prev.map(r => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteRateLimitRule = (id: string) => {
    setRateLimits(prev => prev.filter(r => r.id !== id));
  };

  // Logs
  const addLog = (logData: Omit<RequestLog, 'id' | 'timestamp'>) => {
    const newLog: RequestLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...logData
    };
    setLogs(prev => [newLog, ...prev.slice(0, 150)]);
    return newLog;
  };

  const clearLogs = () => {
    setLogs([]);
  };

  // Test Suite Execution
  const runTestCase = async (testCaseId: string) => {
    let targetCase: any = null;
    for (const s of testSuites) {
      const found = s.cases.find(c => c.id === testCaseId);
      if (found) {
        targetCase = found;
        break;
      }
    }
    if (!targetCase) return null;

    try {
      const resp = await fetch('/api/test-runner/run-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testCase: targetCase, baseUrl: activeEnvironment.baseUrl })
      });
      const data = await resp.json();

      setTestSuites(prev =>
        prev.map(s => {
          const hasCase = s.cases.some(c => c.id === testCaseId);
          if (!hasCase) return s;

          const updatedCases = s.cases.map(c => {
            if (c.id === testCaseId) {
              return {
                ...c,
                lastRunResult: {
                  passed: data.passed,
                  executedAt: new Date().toISOString(),
                  latencyMs: data.latencyMs,
                  statusCode: data.statusCode,
                  assertionResults: data.assertionResults
                }
              };
            }
            return c;
          });

          const allPassed = updatedCases.every(c => c.lastRunResult?.passed);
          return {
            ...s,
            lastRunAt: new Date().toISOString(),
            status: allPassed ? 'passed' : 'failed',
            cases: updatedCases
          };
        })
      );

      return data;
    } catch (err: any) {
      return { passed: false, error: err.message };
    }
  };

  const runAllTestSuites = async () => {
    setIsTestingSuiteRunning(true);
    for (const suite of testSuites) {
      for (const tc of suite.cases) {
        await runTestCase(tc.id);
        await new Promise(r => setTimeout(r, 120));
      }
    }
    setIsTestingSuiteRunning(false);
  };

  return (
    <ApiContext.Provider
      value={{
        projects,
        currentProject,
        setCurrentProject,
        environments,
        activeEnvironment,
        setActiveEnvironment,
        apiGroups,
        endpoints,
        apiKeys,
        webhooks,
        team,
        testSuites,
        rateLimits,
        securitySettings,
        logs,
        analytics,
        currentUser,
        setCurrentUserRole,
        darkMode,
        setDarkMode,
        addEndpoint,
        updateEndpoint,
        deleteEndpoint,
        createApiKey,
        revokeApiKey,
        deleteApiKey,
        updateEnvironmentVariable,
        addEnvironmentVariable,
        deleteEnvironmentVariable,
        triggerWebhookTest,
        toggleWebhook,
        addWebhook,
        deleteWebhook,
        addTeamMember,
        updateMemberRole,
        removeTeamMember,
        saveSecuritySettings,
        addRateLimitRule,
        toggleRateLimitRule,
        deleteRateLimitRule,
        addLog,
        clearLogs,
        runTestCase,
        runAllTestSuites,
        isTestingSuiteRunning,
        selectedEndpointForTest,
        setSelectedEndpointForTest,
        activeNavTab,
        setActiveNavTab
      }}
    >
      {children}
    </ApiContext.Provider>
  );
};

export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};
