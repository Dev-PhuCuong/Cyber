import { 
  LayoutDashboard, 
  Server, 
  Network, 
  CreditCard, 
  Settings, 
  Terminal,
  Activity,
  Cpu,
  ShieldCheck,
  LogOut,
  FileText,
  Building2,
  Users,
  Globe,
  UserCog,
  Workflow
} from 'lucide-react';
import { useAppState } from '../store/StateContext';

export default function Sidebar() {
  const { 
    currentView, 
    changeView, 
    servers, 
    profile, 
    contracts, 
    organizations, 
    representatives, 
    vpnTunnels, 
    subnets, 
    domainZones, 
    systemUsers,
    theme,
    currentUser,
    setCurrentUser
  } = useAppState();

  const activeServersCount = servers.filter(s => s.status === 'ONLINE').length;
  const isLight = theme === 'light';

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .map(p => p[0])
      .join('')
      .toUpperCase()
      .slice(-3);
  };

  const userDisplayName = currentUser?.fullName || profile.name;
  const userRoleName = currentUser?.role || 'OPERATOR';
  const userInitials = getInitials(userDisplayName);
  const userSubtitle = currentUser ? `@${currentUser.username}` : profile.uid;

  const coreMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'services', label: 'Hệ Máy chủ (Server)', icon: Server, badge: servers.length },
    { id: 'network', label: 'Firewall & IP Pool', icon: Network, badge: null },
    { id: 'billing', label: 'Thanh toán & Cước', icon: CreditCard, badge: 'Due' },
  ];

  const tenantMenuItems = [
    { id: 'organizations', label: 'Tổ chức & Nơi thuê', icon: Building2, badge: organizations.length },
    { id: 'representatives', label: 'Người đại diện thuê', icon: Users, badge: representatives.length },
    { id: 'contracts', label: 'Hợp đồng thuê', icon: FileText, badge: contracts.length },
    { id: 'system-users', label: 'Quản lý người dùng', icon: UserCog, badge: systemUsers.length },
  ];

  const infraMenuItems = [
    { id: 'network-subnets', label: 'Mạng Network Subnet', icon: Network, badge: subnets.length },
    { id: 'vpn', label: 'Cấu hình VPN Tunnel', icon: Workflow, badge: vpnTunnels.length },
    { id: 'domains', label: 'Đăng ký Tên miền', icon: Globe, badge: domainZones.length },
  ];

  const renderNavGroup = (title: string, items: typeof coreMenuItems) => (
    <div className="mb-4">
      <div className={`text-[9px] font-mono uppercase tracking-widest px-3 mb-1.5 font-bold ${
        isLight ? 'text-slate-400' : 'text-slate-500'
      }`}>
        {title}
      </div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id || (item.id === 'services' && currentView === 'server-detail');
          return (
            <button
              key={item.id}
              id={`sidebar-tab-${item.id}`}
              onClick={() => changeView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 group text-left ${
                isActive 
                  ? isLight
                    ? 'bg-cyan-50 border-l-2 border-cyan-500 text-cyan-600 font-semibold'
                    : 'bg-cyan-950/40 border-l-2 border-cyan-400 text-cyan-400 font-medium' 
                  : isLight
                    ? 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <IconComponent className={`w-3.5 h-3.5 transition-transform group-hover:scale-110 ${
                  isActive 
                    ? 'text-cyan-500' 
                    : isLight ? 'text-slate-400 group-hover:text-slate-600' : 'text-slate-500 group-hover:text-slate-300'
                }`} />
                <span className="text-[11px] tracking-wide truncate max-w-[150px]">{item.label}</span>
              </div>
              {item.badge !== null && item.badge !== undefined && (
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.25 rounded ${
                  item.badge === 'Due' 
                    ? isLight
                      ? 'bg-purple-50 text-purple-600 border border-purple-100'
                      : 'bg-purple-950/80 text-purple-400 border border-purple-800/40' 
                    : isLight
                      ? 'bg-slate-100 text-slate-500 border border-slate-200/60'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className={`w-60 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none border-r transition-colors duration-200 ${
      isLight 
        ? 'border-slate-200 bg-[#f1f5f9]/95' 
        : 'border-slate-800 bg-[#0f172a]/95'
    }`}>
      <div className="flex flex-col h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
        {/* Brand Header */}
        <div className={`p-4 border-b flex items-center justify-between sticky top-0 backdrop-blur z-10 transition-colors duration-200 ${
          isLight ? 'border-slate-200 bg-[#f1f5f9]/95' : 'border-slate-900 bg-[#0f172a]/95'
        }`}>
          <div className="flex items-center space-x-2">
            <div className={`relative flex items-center justify-center w-7 h-7 rounded border ${
              isLight ? 'bg-cyan-50 border-cyan-200' : 'bg-cyan-950/50 border-cyan-500/30'
            }`}>
              <Cpu className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
              <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-bold tracking-wider text-xs bg-gradient-to-r from-cyan-500 via-teal-500 to-indigo-500 bg-clip-text text-transparent">
                CYBER-INFRA
              </h1>
              <p className={`text-[8px] font-mono tracking-widest uppercase ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                Neon Protocol v4.2
              </p>
            </div>
          </div>
        </div>

        {/* System Health Pulse */}
        <div className={`mx-3 mt-3 p-2 rounded border flex items-center justify-between ${
          isLight ? 'bg-slate-50 border-slate-200/60' : 'bg-slate-900/40 border-slate-800/50'
        }`}>
          <div className="flex items-center space-x-1.5">
            <div className="relative">
              <span className="flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
            </div>
            <span className={`text-[9px] font-mono uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Cluster Active
            </span>
          </div>
          <span className="text-[9px] font-mono text-emerald-500 font-bold">
            {activeServersCount}/{servers.length} NODE
          </span>
        </div>

        {/* Navigations Grouped */}
        <nav className="mt-4 px-2 space-y-3 pb-6">
          {renderNavGroup('Hệ thống Core', coreMenuItems)}
          {renderNavGroup('Khách thuê & Hợp đồng', tenantMenuItems)}
          {renderNavGroup('Mạng & Tên miền DNS', infraMenuItems)}
        </nav>
      </div>

      {/* Footer Profile */}
      <div className={`p-3 border-t transition-colors duration-200 ${
        isLight ? 'border-slate-200 bg-slate-200/20' : 'border-slate-800 bg-[#0f172a]/60'
      } sticky bottom-0`}>
        <div 
          onClick={() => changeView('profile')}
          title="Xem Hồ Sơ Cá Nhân"
          className={`flex items-center justify-between p-1.5 rounded cursor-pointer transition-colors ${
            isLight ? 'hover:bg-slate-200/40' : 'hover:bg-slate-900/30'
          }`}
        >
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 p-0.5">
              <div className={`w-full h-full rounded-full flex items-center justify-center ${isLight ? 'bg-[#f1f5f9]' : 'bg-[#0f172a]'}`}>
                <span className="text-[8px] font-mono text-cyan-500 font-bold">{userInitials}</span>
              </div>
            </div>
            <div>
              <div className={`text-[11px] font-semibold truncate max-w-[85px] ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                {userDisplayName}
              </div>
              <div className={`text-[8px] font-mono tracking-tight ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                {userSubtitle}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1 shrink-0">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                changeView('settings');
              }}
              title="Cấu hình hệ thống"
              className={`p-1 rounded hover:bg-slate-500/10 transition-colors ${isLight ? 'text-slate-400 hover:text-cyan-600' : 'text-slate-500 hover:text-cyan-400'}`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?')) {
                  setCurrentUser(null);
                }
              }}
              title="Đăng xuất khỏi hệ thống"
              className={`p-1 rounded hover:bg-rose-500/10 transition-colors ${isLight ? 'text-slate-400 hover:text-rose-600' : 'text-slate-500 hover:text-rose-400'}`}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className={`mt-2 flex items-center justify-between text-[7px] font-mono border-t pt-1.5 px-0.5 ${
          isLight ? 'text-slate-400 border-slate-100' : 'text-slate-600 border-slate-900'
        }`}>
          <span>ROLE: {userRoleName}</span>
          <span>HANOI-NODE</span>
        </div>
      </div>
    </aside>
  );
}
