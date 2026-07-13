import { useState, FormEvent } from 'react';
import { useAppState } from '../../store/StateContext';
import { 
  ShieldCheck, 
  Network, 
  Plus, 
  Trash2, 
  Globe, 
  Link, 
  Unlink, 
  AlertTriangle,
  Server
} from 'lucide-react';

export default function NetworkView() {
  const { 
    firewallRules, 
    addFirewallRule, 
    removeFirewallRule, 
    ipPool, 
    assignIPAddress, 
    servers 
  } = useAppState();

  // Firewall Form State
  const [fwName, setFwName] = useState('');
  const [fwAction, setFwAction] = useState<'ALLOW' | 'DENY'>('ALLOW');
  const [fwProtocol, setFwProtocol] = useState<'TCP' | 'UDP' | 'ALL'>('TCP');
  const [fwPort, setFwPort] = useState('');
  const [fwSource, setFwSource] = useState('Any');

  // IP Assignment Form State
  const [selectedIp, setSelectedIp] = useState('');
  const [selectedServerName, setSelectedServerName] = useState('');

  // Submit firewall rule
  const handleFwSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fwName.trim() || !fwPort.trim()) return;

    addFirewallRule({
      ruleName: fwName,
      action: fwAction,
      protocol: fwProtocol,
      port: fwPort,
      sourceDestination: fwSource,
      status: 'ACTIVE'
    });

    setFwName('');
    setFwPort('');
    setFwSource('Any');
  };

  // Submit IP Map
  const handleIpMapSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedIp || !selectedServerName) return;

    assignIPAddress(selectedIp, selectedServerName);
    setSelectedIp('');
    setSelectedServerName('');
  };

  const availableIps = ipPool.filter(ip => ip.status === 'AVAILABLE');
  const onlineServers = servers.filter(s => s.status === 'ONLINE');

  return (
    <div className="space-y-6">
      
      {/* Intro Description */}
      <div className="border-b border-slate-900 pb-4">
        <h3 className="text-lg font-display font-bold text-slate-100 tracking-wide flex items-center space-x-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <span>Quản Trị Hệ Thống Tường Lửa & Floating IPs</span>
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Thiết lập lọc cổng an ninh cho các cổng mạng máy chủ, quản lý gán địa chỉ IP ảo tĩnh linh hoạt.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Side: Firewall Rules Management */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Active rules list table */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4 flex items-center justify-between">
              <span>Chính Sách Lọc Cổng Bảo Vệ (Active Firewall Rules)</span>
              <span className="text-[10px] text-slate-500 font-mono font-normal">Security Level: Grade-3</span>
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-900 text-[10px] text-slate-500 uppercase tracking-wider pb-2">
                    <th className="py-2.5">Tên Luật</th>
                    <th className="py-2.5">Hành Động</th>
                    <th className="py-2.5">Giao Thức</th>
                    <th className="py-2.5">Cổng Mạng (Ports)</th>
                    <th className="py-2.5">Nguồn / Đích</th>
                    <th className="py-2.5">Trạng Thái</th>
                    <th className="py-2.5 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/50">
                  {firewallRules.map((rule) => {
                    const isAllow = rule.action === 'ALLOW';
                    return (
                      <tr key={rule.id} className="hover:bg-slate-900/30">
                        <td className="py-3 font-semibold text-slate-200">{rule.ruleName}</td>
                        <td className="py-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            isAllow ? 'bg-emerald-950/40 text-emerald-400' : 'bg-rose-950/40 text-rose-400'
                          }`}>
                            {rule.action}
                          </span>
                        </td>
                        <td className="py-3 text-slate-300">{rule.protocol}</td>
                        <td className="py-3 text-cyan-400 font-bold">{rule.port}</td>
                        <td className="py-3 text-slate-400">{rule.sourceDestination}</td>
                        <td className="py-3">
                          <span className="text-slate-500 uppercase tracking-wider text-[10px] flex items-center space-x-1">
                            <span className="w-1 h-1 bg-emerald-400 rounded-full inline-block" />
                            <span>{rule.status}</span>
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            id={`delete-rule-${rule.id}`}
                            onClick={() => removeFirewallRule(rule.id)}
                            className="text-slate-600 hover:text-rose-400 p-1 rounded hover:bg-rose-950/15 transition-colors cursor-pointer"
                            title="Xóa chính sách"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Create new firewall rule inline form */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4">
              Thêm Chính Sách Lọc Tường Lửa Mới
            </h4>

            <form onSubmit={handleFwSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              
              <div className="space-y-1 sm:col-span-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Tên Luật</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Allow-Postgres"
                  required
                  value={fwName}
                  onChange={(e) => setFwName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Hành Động</label>
                <select
                  value={fwAction}
                  onChange={(e) => setFwAction(e.target.value as 'ALLOW' | 'DENY')}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="ALLOW">ALLOW</option>
                  <option value="DENY">DENY</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Giao Thức</label>
                <select
                  value={fwProtocol}
                  onChange={(e) => setFwProtocol(e.target.value as 'TCP' | 'UDP' | 'ALL')}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="TCP">TCP</option>
                  <option value="UDP">UDP</option>
                  <option value="ALL">ALL</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Cổng Mạng</label>
                <input
                  type="text"
                  placeholder="5432, 8080, v.v."
                  required
                  value={fwPort}
                  onChange={(e) => setFwPort(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="space-y-1">
                <button
                  id="add-fw-rule-btn"
                  type="submit"
                  className="w-full py-1.5 bg-slate-950 hover:bg-slate-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-400 hover:text-cyan-300 text-xs font-bold rounded flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Kích hoạt</span>
                </button>
              </div>

            </form>
          </div>

        </div>

        {/* Right Side: IP Address Allocation & Mapping Panel */}
        <div className="space-y-6">
          
          {/* IP Pool list */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4 flex items-center justify-between">
              <span>Bể Địa Chỉ IP Floater Pool</span>
              <span className="text-[10px] text-emerald-400 font-mono">DHCP Pool ready</span>
            </h4>

            <div className="space-y-3">
              {ipPool.map((ipObj) => {
                let statusBadge = 'bg-slate-950 text-slate-500';
                if (ipObj.status === 'AVAILABLE') statusBadge = 'bg-emerald-950/40 text-emerald-400';
                if (ipObj.status === 'IN_USE') statusBadge = 'bg-cyan-950/40 text-cyan-400';
                if (ipObj.status === 'CHECK') statusBadge = 'bg-rose-950/20 text-rose-400';

                return (
                  <div 
                    key={ipObj.ip}
                    className="p-3 bg-slate-950/60 border border-slate-900 rounded flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-slate-200">{ipObj.ip}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {ipObj.type} • {ipObj.nodeName}
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${statusBadge}`}>
                      {ipObj.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map Floating IP Assignment form */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4">
              Gán địa chỉ IP cho Máy Chủ
            </h4>

            <form onSubmit={handleIpMapSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Địa chỉ IP Khả Dụng</label>
                <select
                  required
                  value={selectedIp}
                  onChange={(e) => setSelectedIp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="">-- Chọn IP tự do --</option>
                  {availableIps.map((ipObj) => (
                    <option key={ipObj.ip} value={ipObj.ip}>{ipObj.ip} (Floating IP)</option>
                  ))}
                </select>
                {availableIps.length === 0 && (
                  <span className="text-[9px] text-rose-400 font-mono">Bể IP hiện đã hết, các IP đều đã có thiết bị sử dụng.</span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Máy chủ VPS chỉ định nhận IP</label>
                <select
                  required
                  value={selectedServerName}
                  onChange={(e) => setSelectedServerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="">-- Chọn Node máy chủ --</option>
                  {servers.map((srv) => (
                    <option key={srv.id} value={srv.name}>{srv.name} ({srv.ip})</option>
                  ))}
                </select>
              </div>

              <button
                id="assign-ip-btn"
                type="submit"
                disabled={!selectedIp || !selectedServerName}
                className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold rounded text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <Link className="w-3.5 h-3.5" />
                <span>Gán IP tức thì</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
