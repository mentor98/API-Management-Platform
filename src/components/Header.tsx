import React, { useState } from 'react';
import { useApi } from '../context/ApiContext';
import {
  Layers,
  Moon,
  Sun,
  Shield,
  Activity,
  ChevronDown,
  Code2,
  CheckCircle2,
  Menu,
  Server,
  Zap
} from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  onOpenArchitecture?: () => void;
  isSidebarCollapsed?: boolean;
  setIsSidebarCollapsed?: (v: boolean) => void;
  isMobileSidebarOpen?: boolean;
  setIsMobileSidebarOpen?: (v: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenArchitecture,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen
}) => {
  const {
    projects,
    currentProject,
    setCurrentProject,
    environments,
    activeEnvironment,
    setActiveEnvironment,
    currentUser,
    setCurrentUserRole,
    darkMode,
    setDarkMode,
    setActiveNavTab
  } = useApi();

  const [isEnvDropdownOpen, setIsEnvDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [pingStatus, setPingStatus] = useState<{ active: boolean; ms?: number }>({ active: true, ms: 12 });

  const handlePingTest = async () => {
    try {
      const start = performance.now();
      const res = await fetch('/api/health');
      const ms = Math.round(performance.now() - start);
      if (res.ok) {
        setPingStatus({ active: true, ms });
      }
    } catch {
      setPingStatus({ active: false });
    }
  };

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'owner', label: 'Owner', desc: 'Full administration & billing' },
    { role: 'admin', label: 'Admin', desc: 'Manage APIs, keys & members' },
    { role: 'developer', label: 'Developer', desc: 'Create, test & document APIs' },
    { role: 'viewer', label: 'Viewer', desc: 'Read-only dashboard & docs' }
  ];

  return (
    <header
      id="app-header"
      className="h-13 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-[#0c0c0e]/95 backdrop-blur sticky top-0 z-30 px-3 sm:px-4 flex items-center justify-between transition-colors select-none"
    >
      {/* Left: Mobile menu toggle, Branding & Project Selector */}
      <div className="flex items-center gap-3">
        {setIsMobileSidebarOpen && (
          <button
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="md:hidden p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Branding */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-mono font-bold text-sm shadow-sm">
            λ
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-zinc-900 dark:text-zinc-100 tracking-tight text-xs sm:text-sm font-mono">
              Nexus<span className="text-emerald-500 font-semibold">API</span>
            </span>
            <span className="hidden sm:inline-flex px-1.5 py-0.2 text-[10px] font-mono font-medium rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
              v3.2
            </span>
          </div>
        </div>

        <div className="h-4 w-[1px] bg-zinc-200 dark:bg-zinc-800 hidden md:block mx-0.5" />

        {/* Project Switcher */}
        <div className="relative hidden md:block">
          <button
            id="btn-project-dropdown"
            onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 transition"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            <span className="truncate max-w-[130px] font-mono text-[11px]">{currentProject.name}</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isProjectDropdownOpen && (
            <div className="absolute left-0 mt-1 w-60 rounded-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 text-[10px] font-mono font-semibold text-zinc-400 uppercase tracking-wider">
                Select Workspace Project
              </div>
              {projects.map(proj => (
                <button
                  key={proj.id}
                  onClick={() => {
                    setCurrentProject(proj);
                    setIsProjectDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                    proj.id === currentProject.id
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="truncate">
                    <div className="font-medium text-[11px]">{proj.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono truncate">{proj.slug}</div>
                  </div>
                  {proj.id === currentProject.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center/Right Controls: Gateway Health, Environment, Role Switcher, Backend Arch, Theme */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Gateway Health Indicator */}
        <button
          id="btn-gateway-health-ping"
          onClick={handlePingTest}
          title="Click to ping Gateway Health"
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/80 hover:border-emerald-500/50 transition"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="hidden sm:inline text-zinc-500 dark:text-zinc-400">Gateway:</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {pingStatus.active ? `${pingStatus.ms || 12}ms` : 'Offline'}
          </span>
        </button>

        {/* Environment Picker */}
        <div className="relative">
          <button
            id="btn-env-dropdown"
            onClick={() => setIsEnvDropdownOpen(!isEnvDropdownOpen)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono font-medium border transition"
            style={{
              borderColor: `${activeEnvironment.color}40`,
              backgroundColor: `${activeEnvironment.color}10`,
              color: activeEnvironment.color
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeEnvironment.color }} />
            <span>{activeEnvironment.name}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {isEnvDropdownOpen && (
            <div className="absolute right-0 mt-1 w-56 rounded-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 shadow-xl py-1 z-50">
              <div className="px-3 py-1.5 text-[10px] font-mono font-semibold text-zinc-400 uppercase tracking-wider">
                Target Environment
              </div>
              {environments.map(env => (
                <button
                  key={env.id}
                  onClick={() => {
                    setActiveEnvironment(env);
                    setIsEnvDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-200"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: env.color }} />
                    <div>
                      <div className="font-medium text-[11px]">{env.name}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">{env.baseUrl}</div>
                    </div>
                  </div>
                  {env.id === activeEnvironment.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </button>
              ))}
              <div className="border-t border-zinc-100 dark:border-zinc-800 mt-1 pt-1 px-2">
                <button
                  onClick={() => {
                    setIsEnvDropdownOpen(false);
                    setActiveNavTab('environments');
                  }}
                  className="w-full text-left px-2 py-1 text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-mono"
                >
                  + Manage Environments
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RBAC Role Switcher */}
        <div className="relative">
          <button
            id="btn-role-switcher"
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition"
            title="Switch Simulated Role to test RBAC"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline text-zinc-500 dark:text-zinc-400 text-[11px]">Role:</span>
            <span className="capitalize font-semibold text-zinc-900 dark:text-zinc-100 text-[11px]">{currentUser.role}</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isRoleDropdownOpen && (
            <div className="absolute right-0 mt-1 w-56 rounded-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 shadow-xl py-1 z-50">
              <div className="px-3 py-1.5 text-[10px] font-mono font-semibold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                <span>Simulate Role (RBAC)</span>
                <span className="text-[9px] px-1 bg-amber-500/10 text-amber-500 rounded border border-amber-500/20">Active</span>
              </div>
              {roles.map(item => (
                <button
                  key={item.role}
                  onClick={() => {
                    setCurrentUserRole(item.role);
                    setIsRoleDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                    currentUser.role === item.role ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div>
                    <div className="font-medium capitalize text-[11px]">{item.label}</div>
                    <div className="text-[10px] text-zinc-400">{item.desc}</div>
                  </div>
                  {currentUser.role === item.role && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Backend Blueprint Architecture Button */}
        {onOpenArchitecture && (
          <button
            id="btn-open-arch-blueprint"
            onClick={onOpenArchitecture}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800/70 hover:bg-zinc-200 dark:hover:bg-zinc-700/80 transition border border-zinc-200 dark:border-zinc-700"
            title="Inspect PostgreSQL & Laravel/Python Backend Architecture"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px]">Backend Spec</span>
          </button>
        )}

        {/* Dark/Light Mode Toggle */}
        <button
          id="btn-theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
          className="p-1.5 rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          aria-label="Toggle Theme"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-zinc-600" />}
        </button>
      </div>
    </header>
  );
};
