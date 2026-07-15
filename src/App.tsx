import { StateProvider, useAppState } from './store/StateContext';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import CyberBackgroundEffects from './components/CyberBackgroundEffects';
import DashboardView from './features/dashboard/DashboardView';
import ServicesView from './features/services/ServicesView';
import ServerDetailView from './features/server-detail/ServerDetailView';
import NetworkView from './features/network/NetworkView';
import BillingView from './features/billing/BillingView';
import SettingsView from './features/settings/SettingsView';

// Newly implemented management screens
import OrganizationsView from './features/organizations/OrganizationsView';
import RepresentativesView from './features/representatives/RepresentativesView';
import ContractsView from './features/contracts/ContractsView';
import SystemUsersView from './features/system-users/SystemUsersView';
import NetworkSubnetsView from './features/network-subnets/NetworkSubnetsView';
import VpnView from './features/vpn/VpnView';
import DomainsView from './features/domains/DomainsView';
import ProfileView from './features/profile/ProfileView';
import LoginView from './features/auth/LoginView';

function AppContent() {
  const { currentView, theme, currentUser } = useAppState();

  if (!currentUser) {
    return <LoginView />;
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'services':
        return <ServicesView />;
      case 'server-detail':
        return <ServerDetailView />;
      case 'network':
        return <NetworkView />;
      case 'billing':
        return <BillingView />;
      case 'settings':
        return <SettingsView />;
      case 'organizations':
        return <OrganizationsView />;
      case 'representatives':
        return <RepresentativesView />;
      case 'contracts':
        return <ContractsView />;
      case 'system-users':
        return <SystemUsersView />;
      case 'network-subnets':
        return <NetworkSubnetsView />;
      case 'vpn':
        return <VpnView />;
      case 'domains':
        return <DomainsView />;
      case 'profile':
        return <ProfileView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className={`flex h-screen select-none overflow-hidden font-sans transition-colors duration-200 relative ${
      theme === 'light' 
        ? 'bg-[#f8fafc] text-slate-900' 
        : 'bg-cyber-dark text-slate-100 cyber-grid'
    }`}>
      {theme === 'dark' && <CyberBackgroundEffects />}

      {/* Sidebar Panel */}
      <Sidebar />

      {/* Main Core Container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Top Header */}
        <TopHeader />

        {/* Dynamic Route View Stage */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto animate-fade-in pb-12">
            {renderCurrentView()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StateProvider>
      <AppContent />
    </StateProvider>
  );
}
