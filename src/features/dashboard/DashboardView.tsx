import { ServerNode } from '../../types';
import { useAppState } from '../../store/StateContext';
import { 
  Cpu, 
  Database, 
  HardDrive, 
  MapPin, 
  CheckCircle, 
  Terminal, 
  Play, 
  Square, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function DashboardView() {
  const { 
    servers, 
    searchQuery, 
    logs, 
    toggleAutoRenew, 
    restartServer, 
    shutdownServer, 
    setSelectedServerId, 
    changeView,
    theme
  } = useAppState();

  // Filter servers
  const filteredServers = servers.filter(srv => 
    srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.ip.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Compute stats
  const totalServers = servers.length;
  const onlineServers = servers.filter(s => s.status === 'ONLINE');
  const onlineCount = onlineServers.length;

  const averageCpu = onlineCount > 0 
    ? Math.round(onlineServers.reduce((acc, s) => acc + s.cpuUsage, 0) / onlineCount) 
    : 0;

  // Compute total RAM
  const totalRam = servers.reduce((acc, s) => acc + s.ramSize, 0);
  const activeRam = Math.round(
    servers.reduce((acc, s) => acc + (s.status === 'ONLINE' ? (s.ramSize * s.ramUsage) / 100 : 0), 0)
  );
  const ramPercent = totalRam > 0 ? Math.round((activeRam / totalRam) * 100) : 0;

  // Compute total storage
  const getGb = (val: number, unit: 'GB' | 'TB') => unit === 'TB' ? val * 1024 : val;
  const totalStorageGb = servers.reduce((acc, s) => acc + getGb(s.storageSize, s.storageUnit), 0);
  const usedStorageGb = servers.reduce((acc, s) => acc + getGb((s.storageSize * s.storageUsage) / 100, s.storageUnit), 0);
  const storagePercent = totalStorageGb > 0 ? Math.round((usedStorageGb / totalStorageGb) * 100) : 0;

  const isLight = theme === 'light';

  // Theme helper classes
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-900/40 border-slate-800/80';
  const subText = isLight ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className={`p-6 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
        isLight 
          ? 'bg-gradient-to-r from-slate-50 to-cyan-50/30 border-slate-200' 
          : 'bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-cyan-950/20 border-slate-800'
      }`}>
        <div>
          <div className="flex items-center space-x-2 text-cyan-600 text-xs font-mono tracking-wider uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Cybernetic Security Node Verified</span>
          </div>
          <h3 className={`text-xl font-display font-bold tracking-tight ${textPrimary}`}>
            Xin chào, Admin Unit-01
          </h3>
          <p className={`text-xs mt-1 max-w-xl ${textSecondary}`}>
            Cụm máy chủ đám mây của bạn đang hoạt động an toàn. Tải xử lý trung tâm ổn định ở mức <span className="text-cyan-600 font-bold font-mono">{averageCpu}% CPU</span>. Không phát hiện xâm nhập trái phép.
          </p>
        </div>
        <button 
          onClick={() => changeView('services')}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-md text-xs tracking-wide flex items-center space-x-1.5 transition-all shadow cursor-pointer font-display"
        >
          <span>Thuê Máy Chủ Mới</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid Indicators (CPU, RAM, STORAGE, NODE STATUS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU Stats */}
        <div className={`p-4 rounded-xl border transition-all ${cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono tracking-wider text-slate-400 uppercase">CPU Cluster Load</span>
            <Cpu className="w-4.5 h-4.5 text-cyan-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-bold text-cyan-600 tracking-tight">{averageCpu}%</span>
            <span className="text-[10px] font-mono text-slate-400">Active</span>
          </div>
          <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-slate-950'}`}>
            <div 
              className="bg-cyan-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${averageCpu}%` }} 
            />
          </div>
          <div className="mt-2 flex justify-between text-[9px] font-mono text-slate-400">
            <span>0% Idle</span>
            <span>Max 100% Limit</span>
          </div>
        </div>

        {/* RAM Stats */}
        <div className={`p-4 rounded-xl border transition-all ${cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono tracking-wider text-slate-400 uppercase">RAM Active usage</span>
            <Database className="w-4.5 h-4.5 text-purple-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-bold text-purple-600 tracking-tight">{ramPercent}%</span>
            <span className="text-[10px] font-mono text-slate-400">({activeRam}GB / {totalRam}GB)</span>
          </div>
          <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-slate-950'}`}>
            <div 
              className="bg-purple-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${ramPercent}%` }} 
            />
          </div>
          <div className="mt-2 flex justify-between text-[9px] font-mono text-slate-400">
            <span>Free {(totalRam - activeRam)} GB</span>
            <span>Allocated Cache</span>
          </div>
        </div>

        {/* STORAGE Stats */}
        <div className={`p-4 rounded-xl border transition-all ${cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono tracking-wider text-slate-400 uppercase">Disk Allocation</span>
            <HardDrive className="w-4.5 h-4.5 text-pink-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-bold text-pink-600 tracking-tight">{storagePercent}%</span>
            <span className="text-[10px] font-mono text-slate-400">({(usedStorageGb/1024).toFixed(1)}TB Used)</span>
          </div>
          <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-slate-950'}`}>
            <div 
              className="bg-pink-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${storagePercent}%` }} 
            />
          </div>
          <div className="mt-2 flex justify-between text-[9px] font-mono text-slate-400">
            <span>Available {((totalStorageGb - usedStorageGb)/1024).toFixed(1)} TB</span>
            <span>RAID-10 Cluster</span>
          </div>
        </div>

        {/* NODE STATUS */}
        <div className={`p-4 rounded-xl border transition-all ${cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono tracking-wider text-slate-400 uppercase">Active VM Instances</span>
            <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-bold text-emerald-600 tracking-tight">{onlineCount}</span>
            <span className="text-[10px] font-mono text-slate-400">/ {totalServers} Nodes Online</span>
          </div>
          <div className="mt-3 flex gap-1">
            {servers.map((srv, idx) => (
              <div 
                key={srv.id || idx}
                className={`h-2 flex-1 rounded ${srv.status === 'ONLINE' ? 'bg-emerald-500' : isLight ? 'bg-slate-100' : 'bg-slate-800'}`}
                title={`${srv.name}: ${srv.status}`}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[9px] font-mono text-slate-400">
            <span>Uptime: 99.98%</span>
            <span>SLA Standard Verified</span>
          </div>
        </div>
      </div>

      {/* Main Core Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Servers Listing Table Section */}
        <div className={`xl:col-span-2 p-5 rounded-xl border flex flex-col justify-between ${cardBg}`}>
          <div>
            <div className={`flex items-center justify-between mb-4 border-b pb-3 ${
              isLight ? 'border-slate-100' : 'border-slate-800'
            }`}>
              <div>
                <h4 className={`font-display font-bold text-sm tracking-wide ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  Danh Sách Máy Chủ Ảo Đang Quản Trị
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Quản lý hoạt động, kích hoạt và xem chi tiết cấu hình tài nguyên của từng máy chủ.
                </p>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-1 rounded border ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}>
                Found {filteredServers.length} Nodes
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className={`border-b text-[10px] text-slate-400 uppercase tracking-wider ${
                    isLight ? 'border-slate-100' : 'border-slate-900'
                  }`}>
                    <th className="py-2.5 font-semibold">Tên & IP Máy Chủ</th>
                    <th className="py-2.5 font-semibold">Cấu Hình Tài Nguyên</th>
                    <th className="py-2.5 font-semibold">Lưu Trữ</th>
                    <th className="py-2.5 font-semibold">Chi Phí / Mo</th>
                    <th className="py-2.5 font-semibold text-center">Tự Động Gia Hạn</th>
                    <th className="py-2.5 font-semibold text-right">Trạng Thế</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${
                  isLight ? 'divide-slate-100' : 'divide-slate-900/50'
                }`}>
                  {filteredServers.map((srv) => {
                    const isOnline = srv.status === 'ONLINE';
                    return (
                      <tr 
                        key={srv.id}
                        className={`group transition-colors ${isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'}`}
                      >
                        {/* Server Name & IP */}
                        <td className="py-3 pr-2">
                          <button 
                            onClick={() => {
                              setSelectedServerId(srv.id);
                              changeView('server-detail');
                            }}
                            className={`text-left font-display font-bold text-xs hover:text-cyan-600 transition-colors cursor-pointer ${
                              isLight ? 'text-slate-800' : 'text-slate-300'
                            }`}
                          >
                            {srv.name}
                          </button>
                          <div className="flex items-center space-x-1.5 mt-1">
                            <span className="text-[10px] font-mono text-slate-400">{srv.ip}</span>
                            <span className="text-[10px] font-mono text-slate-300">•</span>
                            <span className="text-[10px] font-mono text-slate-400 flex items-center space-x-0.5">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{srv.location}</span>
                            </span>
                          </div>
                        </td>

                        {/* CPU / RAM */}
                        <td className="py-3 text-xs font-mono text-slate-400 pr-2">
                          <div>{srv.cpuCores} vCPUs</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            RAM: {srv.ramSize}GB ({isOnline ? `${srv.ramUsage}%` : '0%'} usage)
                          </div>
                        </td>

                        {/* Storage */}
                        <td className="py-3 text-xs font-mono text-slate-400 pr-2">
                          <div>{srv.storageSize} {srv.storageUnit}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Disk: {srv.storageUsage}% bận
                          </div>
                        </td>

                        {/* Cost */}
                        <td className="py-3 text-xs font-mono pr-2">
                          <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{srv.monthlyRate.toLocaleString('vi-VN')} VNĐ</span>
                          <span className="text-[10px] text-slate-400 block">{srv.contractPeriod}</span>
                        </td>

                        {/* Auto Renew Switch */}
                        <td className="py-3 text-center">
                          <button
                            id={`renew-switch-${srv.id}`}
                            onClick={() => toggleAutoRenew(srv.id)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                              srv.autoRenew ? 'bg-cyan-500' : isLight ? 'bg-slate-200' : 'bg-slate-800'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                                srv.autoRenew ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>

                        {/* Status Light & Manage Link */}
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end space-x-3">
                            <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                              isLight
                                ? isOnline
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                  : 'bg-slate-50 text-slate-500 border-slate-200'
                                : isOnline 
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' 
                                  : 'bg-slate-950/80 text-slate-500 border-slate-900'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                              <span>{srv.status}</span>
                            </span>

                            {/* Power Quick Actions */}
                            <div className="flex items-center space-x-1">
                              {isOnline ? (
                                <button
                                  id={`power-off-quick-${srv.id}`}
                                  onClick={() => shutdownServer(srv.id)}
                                  title="Shutdown Server"
                                  className={`p-1 rounded border transition-colors cursor-pointer ${
                                    isLight 
                                      ? 'bg-slate-50 hover:bg-rose-50 border-slate-200 text-slate-400 hover:text-rose-600' 
                                      : 'bg-slate-900 hover:bg-rose-950/50 text-slate-500 hover:text-rose-400 border-slate-800'
                                  }`}
                                >
                                  <Square className="w-3 h-3 fill-current" />
                                </button>
                              ) : (
                                <button
                                  id={`power-on-quick-${srv.id}`}
                                  onClick={() => restartServer(srv.id)}
                                  title="Boot Server"
                                  className={`p-1 rounded border transition-colors cursor-pointer ${
                                    isLight 
                                      ? 'bg-slate-50 hover:bg-emerald-50 border-slate-200 text-slate-400 hover:text-emerald-600' 
                                      : 'bg-slate-900 hover:bg-emerald-950/50 text-slate-500 hover:text-emerald-400 border-slate-800'
                                  }`}
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                </button>
                              )}
                              
                              <button
                                id={`manage-detail-${srv.id}`}
                                onClick={() => {
                                  setSelectedServerId(srv.id);
                                  changeView('server-detail');
                                }}
                                className={`px-2 py-1 text-[10px] font-display font-semibold border rounded transition-colors cursor-pointer ${
                                  isLight 
                                    ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800' 
                                    : 'bg-cyan-950/40 text-cyan-400 border-cyan-900/50 hover:bg-cyan-900/40'
                                }`}
                              >
                                Quản trị
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredServers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs font-mono text-slate-400">
                        Không tìm thấy máy chủ ảo nào khớp với bộ lọc tìm kiếm.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`mt-4 pt-3 text-right border-t ${
            isLight ? 'border-slate-100' : 'border-slate-900'
          }`}>
            <button 
              onClick={() => changeView('services')}
              className="text-xs font-display font-semibold text-cyan-600 hover:text-cyan-500 flex items-center space-x-1 justify-end ml-auto cursor-pointer"
            >
              <span>Xem toàn bộ tài nguyên</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Real-time Command Log Stream */}
        <div className={`p-5 rounded-xl border flex flex-col justify-between h-[420px] xl:h-auto ${
          isLight ? 'bg-slate-900 text-slate-200 border-slate-900 shadow-sm' : 'bg-slate-950 border-slate-800/80'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h4 className="font-mono font-bold text-xs tracking-wider text-slate-200">
                  SYSTEM EVENTS STREAM
                </h4>
              </div>
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
            </div>

            {/* Terminal Feed lines */}
            <div className="space-y-3 font-mono text-[10.5px] leading-relaxed max-h-[320px] xl:max-h-[350px] overflow-y-auto pr-1">
              {logs.map((log) => {
                let badgeColor = 'text-cyan-400';
                if (log.type === 'SECURITY_ALERT') badgeColor = 'text-rose-400';
                if (log.type === 'BACKUP_COMPLETED') badgeColor = 'text-emerald-400';
                if (log.type === 'API_KEY_CREATED') badgeColor = 'text-purple-400';

                return (
                  <div key={log.id} className="border-b border-slate-950/20 pb-2">
                    <div className="flex items-center justify-between text-[9px] text-slate-500">
                      <span>[{log.timestamp}] UNIT_STREAM</span>
                      <span className={badgeColor}>{log.type}</span>
                    </div>
                    <p className="text-slate-200 font-semibold mt-0.5">
                      {log.title}
                    </p>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      {log.message}
                    </p>
                    {log.ipAddress && (
                      <div className="text-[9px] text-slate-500 mt-0.5">
                        SRC: {log.ipAddress} {log.location ? `(${log.location})` : ''}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-2.5 border-t border-slate-950/40 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>SECURE LINK: ACTIVE</span>
            <span>STATUS: HEALTHY</span>
          </div>
        </div>

      </div>
    </div>
  );
}
