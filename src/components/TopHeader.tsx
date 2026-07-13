import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  Clock, 
  Cpu, 
  ShieldAlert, 
  CheckCircle2, 
  Sun, 
  Moon,
  Building2,
  UserSquare2,
  FileText,
  Users,
  Server
} from 'lucide-react';
import { useAppState } from '../store/StateContext';

export default function TopHeader() {
  const { 
    currentView, 
    searchQuery, 
    setSearchQuery, 
    servers, 
    invoices, 
    changeView,
    theme,
    toggleTheme,
    organizations,
    representatives,
    contracts,
    systemUsers,
    setSelectedServerId,
    setGlobalSelectedDetailId
  } = useAppState();

  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;
  const offlineCount = servers.filter(s => s.status === 'OFFLINE').length;

  const isLight = theme === 'light';

  const getHeaderTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Bảng Điều Khiển Hệ Thống';
      case 'services':
        return 'Quản Lý Tài Nguyên & Dịch Vụ';
      case 'server-detail':
        return 'Chi Tiết Thiết Bị Node';
      case 'network':
        return 'Tường Lửa & IP Floater';
      case 'billing':
        return 'Hóa Đơn & Thanh Toán Cước';
      case 'settings':
        return 'Cấu Hình Bảo Mật & API';
      case 'organizations':
        return 'Quản Lý Nơi Thuê & Tổ Chức';
      case 'representatives':
        return 'Danh Sách Người Đại Diện';
      case 'contracts':
        return 'Quản Lý Hợp Đồng Thuê';
      case 'system-users':
        return 'Danh Sách Người Dùng Hệ Thống';
      case 'network-subnets':
        return 'Quản Lý Network Subnets';
      case 'vpn':
        return 'Quản Lý Cấu Hình VPN';
      case 'domains':
        return 'Bản Ghi Tên Miền & DNS';
      case 'profile':
        return 'Hồ Sơ & Tài Khoản Admin';
      default:
        return 'Cyber-Infra Portal';
    }
  };

  // Real-time multi-entity search logic
  const query = searchQuery.trim().toLowerCase();

  const matchedServers = query ? servers.filter(s => 
    s.name.toLowerCase().includes(query) || 
    s.ip.toLowerCase().includes(query) || 
    s.location.toLowerCase().includes(query) ||
    s.type.toLowerCase().includes(query)
  ).slice(0, 3) : [];

  const matchedOrgs = query ? organizations.filter(o => 
    o.name.toLowerCase().includes(query) || 
    (o.taxCode && o.taxCode.includes(query)) || 
    o.email.toLowerCase().includes(query) || 
    o.phone.includes(query)
  ).slice(0, 3) : [];

  const matchedReps = query ? representatives.filter(r => 
    r.name.toLowerCase().includes(query) || 
    r.email.toLowerCase().includes(query) || 
    r.phone.includes(query) || 
    r.position.toLowerCase().includes(query)
  ).slice(0, 3) : [];

  const matchedContracts = query ? contracts.filter(c => {
    const code = c.contractCode || c.contractNumber || '';
    return code.toLowerCase().includes(query) || c.status.toLowerCase().includes(query);
  }).slice(0, 3) : [];

  const matchedUsers = query ? systemUsers.filter(u => 
    u.username.toLowerCase().includes(query) || 
    u.fullName.toLowerCase().includes(query) || 
    u.email.toLowerCase().includes(query)
  ).slice(0, 3) : [];

  const hasResults = 
    matchedServers.length > 0 || 
    matchedOrgs.length > 0 || 
    matchedReps.length > 0 || 
    matchedContracts.length > 0 || 
    matchedUsers.length > 0;

  const handleSelectResult = (type: 'server' | 'org' | 'rep' | 'contract' | 'user', id: string) => {
    setSearchQuery(''); // clear query to hide results
    if (type === 'server') {
      setSelectedServerId(id);
      changeView('services');
    } else {
      setGlobalSelectedDetailId(id);
      if (type === 'org') {
        changeView('organizations');
      } else if (type === 'rep') {
        changeView('representatives');
      } else if (type === 'contract') {
        changeView('contracts');
      } else if (type === 'user') {
        changeView('system-users');
      }
    }
  };

  return (
    <header className={`h-16 border-b px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md transition-colors duration-200 ${
      isLight 
        ? 'border-slate-200 bg-[#f1f5f9]/90 text-slate-800 shadow-sm' 
        : 'border-slate-900 bg-[#0f172a]/80 text-slate-100'
    }`}>
      {/* Search Input / Title */}
      <div className="flex items-center space-x-6">
        <h2 className={`font-display font-bold text-sm tracking-wide hidden md:block ${
          isLight ? 'text-slate-800' : 'text-slate-100'
        }`}>
          {getHeaderTitle()}
        </h2>
        <div className="relative w-64 md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 z-10 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Tìm VPS, tổ chức, đại diện, hợp đồng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full border focus:outline-none rounded-md pl-10 pr-14 py-1.5 text-xs transition-all font-mono relative z-10 ${
              isLight 
                ? 'bg-slate-50 border-slate-200 focus:bg-white focus:border-cyan-500/50 text-slate-800 placeholder-slate-400' 
                : 'bg-slate-900/60 border-slate-800 focus:border-cyan-500/50 text-slate-200 placeholder-slate-500'
            }`}
          />
          <div className="absolute right-3 top-2.5 px-1.5 py-0.5 rounded text-[8px] font-mono border border-slate-700/30 text-slate-400 bg-slate-500/5 select-none pointer-events-none hidden sm:block z-20">
            Ctrl+K
          </div>

          {/* Floating Search Results Dropdown Overlay */}
          {query.length > 0 && (
            <div className="relative z-50">
              {/* Click-away backdrop scrim */}
              <div 
                className="fixed inset-0 bg-transparent z-40" 
                onClick={() => setSearchQuery('')}
              />
              
              {/* Results box */}
              <div className={`absolute left-0 mt-2 w-80 md:w-96 rounded-lg border shadow-xl max-h-[380px] overflow-y-auto p-3.5 custom-scrollbar z-50 animate-fade-in ${
                isLight 
                  ? 'bg-slate-50 border-slate-200/90 text-slate-800 shadow-slate-200/50' 
                  : 'bg-[#0f172a]/95 border-slate-800 text-slate-200 shadow-black/80'
              }`}>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pb-1.5 mb-2 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center">
                  <span>Kết quả tìm kiếm liên quan</span>
                  <span>Chung ({matchedServers.length + matchedOrgs.length + matchedReps.length + matchedContracts.length + matchedUsers.length})</span>
                </div>

                <div className="space-y-3">
                  {/* Category: Servers */}
                  {matchedServers.length > 0 && (
                    <div>
                      <div className="flex items-center space-x-1 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-widest mb-1">
                        <Server className="w-3 h-3" />
                        <span>Máy chủ & Thiết bị</span>
                      </div>
                      <div className="space-y-1">
                        {matchedServers.map(s => (
                          <div 
                            key={s.id}
                            onClick={() => handleSelectResult('server', s.id)}
                            className={`p-2 rounded cursor-pointer text-left transition-colors flex justify-between items-center ${
                              isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <div>
                              <p className="text-xs font-semibold">{s.name}</p>
                              <p className="text-[10px] font-mono text-slate-400">{s.ip} • {s.location}</p>
                            </div>
                            <span className="text-[9px] font-mono bg-cyan-500/10 text-cyan-600 px-1.5 py-0.5 rounded uppercase font-bold">VPS</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: Organizations */}
                  {matchedOrgs.length > 0 && (
                    <div>
                      <div className="flex items-center space-x-1 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-widest mb-1">
                        <Building2 className="w-3 h-3" />
                        <span>Đối tác & Tổ chức</span>
                      </div>
                      <div className="space-y-1">
                        {matchedOrgs.map(o => (
                          <div 
                            key={o.id}
                            onClick={() => handleSelectResult('org', o.id)}
                            className={`p-2 rounded cursor-pointer text-left transition-colors flex justify-between items-center ${
                              isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <div className="truncate pr-2">
                              <p className="text-xs font-semibold truncate">{o.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">{o.email || o.phone}</p>
                            </div>
                            <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">Org</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: Representatives */}
                  {matchedReps.length > 0 && (
                    <div>
                      <div className="flex items-center space-x-1 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-widest mb-1">
                        <UserSquare2 className="w-3 h-3" />
                        <span>Người đại diện</span>
                      </div>
                      <div className="space-y-1">
                        {matchedReps.map(r => (
                          <div 
                            key={r.id}
                            onClick={() => handleSelectResult('rep', r.id)}
                            className={`p-2 rounded cursor-pointer text-left transition-colors flex justify-between items-center ${
                              isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <div className="truncate pr-2">
                              <p className="text-xs font-semibold truncate">{r.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">{r.position} • {r.email}</p>
                            </div>
                            <span className="text-[9px] font-mono bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">Rep</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: Contracts */}
                  {matchedContracts.length > 0 && (
                    <div>
                      <div className="flex items-center space-x-1 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-widest mb-1">
                        <FileText className="w-3 h-3" />
                        <span>Hợp đồng liên kết</span>
                      </div>
                      <div className="space-y-1">
                        {matchedContracts.map(c => (
                          <div 
                            key={c.id}
                            onClick={() => handleSelectResult('contract', c.id)}
                            className={`p-2 rounded cursor-pointer text-left transition-colors flex justify-between items-center ${
                              isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <div>
                              <p className="text-xs font-semibold">{c.contractCode || c.contractNumber}</p>
                              <p className="text-[10px] font-mono text-slate-400">Giá trị: {c.value?.toLocaleString('vi-VN')} VNĐ/tháng</p>
                            </div>
                            <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-600 px-1.5 py-0.5 rounded uppercase font-bold">Contract</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category: Users */}
                  {matchedUsers.length > 0 && (
                    <div>
                      <div className="flex items-center space-x-1 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-widest mb-1">
                        <Users className="w-3 h-3" />
                        <span>Thành viên vận hành</span>
                      </div>
                      <div className="space-y-1">
                        {matchedUsers.map(u => (
                          <div 
                            key={u.id}
                            onClick={() => handleSelectResult('user', u.id)}
                            className={`p-2 rounded cursor-pointer text-left transition-colors flex justify-between items-center ${
                              isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <div className="truncate pr-2">
                              <p className="text-xs font-semibold truncate">{u.fullName}</p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">@{u.username} • {u.role}</p>
                            </div>
                            <span className="text-[9px] font-mono bg-rose-500/10 text-rose-600 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">User</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Empty state */}
                  {!hasResults && (
                    <div className="text-center py-6 font-mono text-xs text-slate-400">
                      ⚠️ Không tìm thấy đối tượng nào khớp với từ khóa "{query}"
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* System info triggers, Clock, & Alerts */}
      <div className="flex items-center space-x-3">
        {/* Real-time Digital Clock */}
        <div className={`hidden lg:flex items-center space-x-2.5 border px-3 py-1 rounded font-mono text-[11px] ${
          isLight 
            ? 'bg-slate-50 border-slate-200 text-slate-600' 
            : 'bg-slate-900/40 border-slate-800/80 text-slate-400'
        }`}>
          <Clock className="w-3.5 h-3.5 text-cyan-500" />
          <span>{dateStr}</span>
          <span className="text-cyan-500 font-bold tracking-wider">{timeStr}</span>
        </div>

        {/* Warning Indicator */}
        {offlineCount > 0 && (
          <button 
            onClick={() => changeView('services')}
            className={`flex items-center space-x-1.5 border px-2.5 py-1 rounded text-[10px] font-mono animate-pulse ${
              isLight 
                ? 'bg-rose-50 border-rose-200 text-rose-600' 
                : 'bg-rose-950/40 border-rose-800/30 text-rose-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{offlineCount} NODE OFFLINE</span>
          </button>
        )}

        {overdueCount > 0 && (
          <button 
            onClick={() => changeView('billing')}
            className={`flex items-center space-x-1.5 border px-2.5 py-1 rounded text-[10px] font-mono ${
              isLight 
                ? 'bg-purple-50 border-purple-200 text-purple-600' 
                : 'bg-purple-950/40 border-purple-800/30 text-purple-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{overdueCount} HÓA ĐƠN TRỄ</span>
          </button>
        )}

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={isLight ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng"}
          className={`p-2 rounded-md transition-all border shrink-0 ${
            isLight 
              ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-cyan-600 hover:bg-slate-100' 
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:bg-slate-800'
          }`}
        >
          {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Notifications Tray */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 border rounded-md transition-all relative ${
              isLight 
                ? 'bg-slate-50 border-slate-200 text-slate-500 hover:text-cyan-600 hover:bg-slate-100' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:bg-slate-800'
            }`}
          >
            <Bell className="w-4 h-4" />
            {(offlineCount > 0 || overdueCount > 0) && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className={`absolute right-0 mt-2 w-80 border rounded-lg shadow-xl p-4 z-50 ${
              isLight 
                ? 'bg-white border-slate-200 text-slate-800' 
                : 'bg-slate-950/95 border-slate-800 text-slate-100'
            }`}>
              <div className={`flex items-center justify-between border-b pb-2 mb-2 ${
                isLight ? 'border-slate-100' : 'border-slate-900'
              }`}>
                <span className="text-xs font-bold tracking-wider">THÔNG BÁO HỆ THỐNG</span>
                <span className="text-[10px] text-slate-400 font-mono">Real-time</span>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {offlineCount > 0 && (
                  <div className={`flex space-x-2.5 text-xs p-2 rounded border ${
                    isLight ? 'bg-rose-50 border-rose-100' : 'bg-rose-950/20 border-rose-950'
                  }`}>
                    <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-rose-600">Node Đang Ngoại Tuyến</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Một hoặc nhiều thiết bị ảo của bạn bị dừng kết nối đột ngột.</p>
                    </div>
                  </div>
                )}
                {overdueCount > 0 && (
                  <div className={`flex space-x-2.5 text-xs p-2 rounded border ${
                    isLight ? 'bg-purple-50 border-purple-100' : 'bg-purple-950/20 border-purple-950'
                  }`}>
                    <ShieldAlert className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-purple-600">Phát Hiện Quá Hạn Hóa Đơn</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Cần thanh toán hóa đơn để tránh dừng các VPS Cloud đang chạy.</p>
                    </div>
                  </div>
                )}
                {offlineCount === 0 && overdueCount === 0 && (
                  <div className={`flex space-x-2.5 text-xs p-2 rounded border ${
                    isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-900/40 border-slate-800'
                  }`}>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-emerald-600">Hệ Thống An Toàn</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Không có cảnh báo nghiêm trọng nào được ghi nhận hôm nay.</p>
                    </div>
                  </div>
                )}
                
                <div className={`text-[9px] text-center border-t pt-2 font-mono ${
                  isLight ? 'border-slate-100 text-slate-400' : 'border-slate-900 text-slate-500'
                }`}>
                  Sử dụng tab "Hóa đơn" và "Thiết bị" để quản lý.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
