import React, { useState } from 'react';
import { ApiProvider, useApi } from './context/ApiContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EndpointsView } from './components/EndpointsView';
import { ApiTesterView } from './components/ApiTesterView';
import { ApiKeysView } from './components/ApiKeysView';
import { EnvironmentsView } from './components/EnvironmentsView';
import { DocumentationView } from './components/DocumentationView';
import { LogsView } from './components/LogsView';
import { WebhooksView } from './components/WebhooksView';
import { TestSuitesView } from './components/TestSuitesView';
import { SecurityView } from './components/SecurityView';
import { TeamView } from './components/TeamView';
import { ArchitectureModal } from './components/ArchitectureModal';

const MainLayout: React.FC = () => {
  const { activeNavTab } = useApi();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeNavTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'endpoints':
        return <EndpointsView />;
      case 'tester':
        return <ApiTesterView />;
      case 'keys':
      case 'apikeys':
        return <ApiKeysView />;
      case 'environments':
        return <EnvironmentsView />;
      case 'docs':
        return <DocumentationView />;
      case 'logs':
        return <LogsView />;
      case 'webhooks':
        return <WebhooksView />;
      case 'tests':
      case 'test-suites':
        return <TestSuitesView />;
      case 'security':
        return <SecurityView />;
      case 'team':
        return <TeamView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100/70 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-200 flex flex-col font-sans transition-colors selection:bg-emerald-500/20 selection:text-emerald-400">
      {/* High-Density Top Navigation Header */}
      <Header
        onOpenArchitecture={() => setIsArchModalOpen(true)}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        isMobileSidebarOpen={isMobileSidebarOpen}
        setIsMobileSidebarOpen={setIsMobileSidebarOpen}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Dense Sidebar */}
        <Sidebar
          onOpenArchitecture={() => setIsArchModalOpen(true)}
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
        />

        {/* Main Content Workspace Container */}
        <main
          id="main-workspace-content"
          className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6 w-full"
        >
          <div className="max-w-[1600px] mx-auto w-full">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Backend Architecture Blueprint Modal */}
      {isArchModalOpen && (
        <ArchitectureModal onClose={() => setIsArchModalOpen(false)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ApiProvider>
      <MainLayout />
    </ApiProvider>
  );
}
