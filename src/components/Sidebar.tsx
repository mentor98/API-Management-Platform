import React from 'react';
import { useApi } from '../context/ApiContext';
import {
  LayoutDashboard,
  FolderTree,
  PlaySquare,
  Key,
  Globe,
  BookOpen,
  Activity,
  Webhook as WebhookIcon,
  CheckSquare,
  ShieldAlert,
  Users,
  Code,
  X
} from 'lucide-react';

interface SidebarProps {
  onOpenArchitecture?: () => void;
  isCollapsed?: boolean;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (v: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenArchitecture,
  isCollapsed = false,
  isMobileOpen = false,
  setIsMobileOpen
}) => {
  const {
    activeNavTab,
    setActiveNavTab,
    endpoints,
    apiKeys,
    logs,
    testSuites,
    webhooks
  } = useApi();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard & Metrics',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'endpoints',
      label: 'API & Endpoints',
      icon: FolderTree,
      badge: endpoints.length
    },
    {
      id: 'tester',
      label: 'API Console / Tester',
      icon: PlaySquare,
      badge: 'Live',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
    },
    {
      id: 'keys',
      label: 'API Keys & Scopes',
      icon: Key,
      badge: apiKeys.filter(k => k.status === 'active').length
    },
    {
      id: 'environments',
      label: 'Environments & Vars',
      icon: Globe,
      badge: null
    },
    {
      id: 'docs',
      label: 'API Docs & OpenAPI',
      icon: BookOpen,
      badge: null
    },
    {
      id: 'logs',
      label: 'Traffic Logs & Traces',
      icon: Activity,
      badge: logs.length
    },
    {
      id: 'webhooks',
      label: 'Webhook Dispatcher',
      icon: WebhookIcon,
      badge: webhooks.length
    },
    {
      id: 'tests',
      label: 'Automated Tests',
      icon: CheckSquare,
      badge: testSuites.length
    },
    {
      id: 'security',
      label: 'Rate Limits & Security',
      icon: ShieldAlert,
      badge: null
    },
    {
      id: 'team',
      label: 'Team & RBAC Roles',
      icon: Users,
      badge: null
    }
  ];

  const handleTabClick = (tabId: string) => {
    setActiveNavTab(tabId);
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-2.5 space-y-4 select-none">
      <div className="space-y-4">
        {/* Mobile close bar */}
        {setIsMobileOpen && (
          <div className="md:hidden flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
            <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white">Navigation</span>
            <button
              onClick={() => setIsMobileOpen(false)}
              className="p-1 text-zinc-400 hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div>
          <div className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Platform Hub
          </div>
          <nav className="mt-1 space-y-0.5">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeNavTab === item.id || (item.id === 'keys' && activeNavTab === 'apikeys') || (item.id === 'tests' && activeNavTab === 'test-suites');
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                        isActive
                          ? 'text-emerald-500'
                          : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                      }`}
                    />
                    <span className="truncate text-[11px]">{item.label}</span>
                  </div>

                  {item.badge !== null && (
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded shrink-0 font-medium ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40'
                          : item.badgeColor || 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300/40 dark:border-zinc-700/50'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* High Density Edge Gateway Status Box */}
        <div className="px-2.5 py-2 rounded-lg bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800/80">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ingress Active</span>
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight font-mono">
            Route: <code className="text-emerald-500 dark:text-emerald-400">/api/gateway/:key/*</code>
          </p>
        </div>
      </div>

      {/* Footer Backend Specs Trigger */}
      {onOpenArchitecture && (
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
          <button
            id="btn-sidebar-arch"
            onClick={onOpenArchitecture}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 transition"
          >
            <Code className="w-3.5 h-3.5 text-emerald-400" />
            <span>Schema & Docs Spec</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        id="app-sidebar"
        className={`hidden md:block w-56 lg:w-60 border-r border-zinc-200 dark:border-zinc-800/80 bg-white/70 dark:bg-[#0c0c0e]/70 shrink-0 h-[calc(100vh-3.25rem)] sticky top-13 overflow-y-auto ${
          isCollapsed ? 'hidden' : ''
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex">
          <div className="w-64 bg-white dark:bg-[#0c0c0e] h-full shadow-2xl overflow-y-auto">
            {sidebarContent}
          </div>
          <div className="flex-1" onClick={() => setIsMobileOpen && setIsMobileOpen(false)} />
        </div>
      )}
    </>
  );
};
