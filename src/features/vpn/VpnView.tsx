import React, { useState } from 'react';
import { useAppState } from '../../store/StateContext';
import { VPNTunnel } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  Cable, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Key, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Wifi, 
  WifiOff 
} from 'lucide-react';

export default function VpnView() {
  const { 
    vpnTunnels, 
    addVpnTunnel, 
    updateVpnTunnel, 
    deleteVpnTunnel,
    theme 
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVpnId, setEditingVpnId] = useState<string | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4); // 4 cards per page is great for 2x2 grid

  // Form Fields
  const [name, setName] = useState('');
  const [type, setType] = useState<'IPsec' | 'WireGuard' | 'OpenVPN'>('WireGuard');
  const [remoteGateway, setRemoteGateway] = useState('');
  const [localIp, setLocalIp] = useState('');
  const [sharedKey, setSharedKey] = useState('');
  const [status, setStatus] = useState<'UP' | 'DOWN'>('UP');

  // Key Visibility toggler
  const [showKeyId, setShowKeyId] = useState<string | null>(null);
  const [showFormKey, setShowFormKey] = useState(false);

  const filteredTunnels = vpnTunnels.filter(vpn => 
    vpn.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vpn.remoteGateway.includes(searchTerm) ||
    vpn.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTunnels = filteredTunnels.slice(indexOfFirstItem, indexOfLastItem);

  const handleOpenCreate = () => {
    setEditingVpnId(null);
    setName('');
    setType('WireGuard');
    setRemoteGateway('203.162.0.50');
    setLocalIp('10.0.99.1');
    setSharedKey(`secret-wg-key-${Math.random().toString(36).slice(-8)}`);
    setStatus('UP');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (vpn: VPNTunnel) => {
    setEditingVpnId(vpn.id);
    setName(vpn.name);
    setType(vpn.type || vpn.vpnType || 'WireGuard');
    setRemoteGateway(vpn.remoteGateway || vpn.serverIp || '');
    setLocalIp(vpn.localIp || vpn.clientIp || '');
    setSharedKey(vpn.sharedKey || '');
    setStatus(vpn.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !remoteGateway.trim() || !sharedKey.trim()) return;

    const data = {
      name,
      type,
      remoteGateway,
      localIp,
      sharedKey,
      status
    };

    if (editingVpnId) {
      updateVpnTunnel(editingVpnId, data);
    } else {
      addVpnTunnel(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, tunnelName: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn ngắt kết nối và gỡ bỏ vĩnh viễn VPN Tunnel "${tunnelName}"?`)) {
      deleteVpnTunnel(id);
      const totalAfterDelete = filteredTunnels.length - 1;
      const maxPages = Math.ceil(totalAfterDelete / itemsPerPage);
      if (currentPage > maxPages && maxPages > 0) {
        setCurrentPage(maxPages);
      }
    }
  };

  const toggleKeyVisibility = (id: string) => {
    if (showKeyId === id) {
      setShowKeyId(null);
    } else {
      setShowKeyId(id);
    }
  };

  const isLight = theme === 'light';

  // Theme helper classes
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/30 border-slate-800';
  const inputBg = isLight 
    ? 'bg-slate-50 border-slate-200 focus:bg-white text-slate-800 focus:border-cyan-500/50' 
    : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-cyan-500/50';

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4 ${
        isLight ? 'border-slate-200' : 'border-slate-900'
      }`}>
        <div>
          <h3 className={`text-lg font-display font-bold tracking-wide flex items-center space-x-2.5 ${textPrimary}`}>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <Cable className="w-5 h-5" />
            </div>
            <span>Kênh Truyền Bảo Mật & VPN Tunnels (VPN)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Thiết lập kết nối VPN Site-to-Site giữa cụm Cloud VPS nội bộ với mạng văn phòng chi nhánh của doanh nghiệp.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Mở VPN Tunnel mới</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Tunnel Đang Thông (UP)</span>
            <span className={`text-lg font-mono font-bold mt-1 block ${isLight ? 'text-slate-800' : 'text-emerald-400'}`}>
              {vpnTunnels.filter(v => v.status === 'UP').length} / {vpnTunnels.length} Active
            </span>
          </div>
          <Wifi className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Công nghệ mã hóa</span>
            <span className="text-lg font-mono font-bold text-cyan-500 mt-1 block">
              {new Set(vpnTunnels.map(v => v.type || v.vpnType || 'WireGuard')).size} Protocols
            </span>
          </div>
          <ShieldCheck className="w-7 h-7 text-cyan-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Đường truyền Sự cố</span>
            <span className="text-lg font-mono font-bold text-rose-500 mt-1 block">
              {vpnTunnels.filter(v => v.status === 'DOWN').length} Offline
            </span>
          </div>
          <WifiOff className="w-7 h-7 text-rose-500/40" />
        </div>
      </div>

      {/* Search Bar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên kênh VPN, IP Gateway đối tác..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className={`w-full bg-transparent border-none text-xs focus:outline-none ${
            isLight ? 'text-slate-800 placeholder-slate-400' : 'text-slate-200 placeholder-slate-500'
          }`}
        />
      </div>

      {/* Grid List of Tunnels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {currentTunnels.map(vpn => {
          const isUp = vpn.status === 'UP';
          return (
            <div 
              key={vpn.id}
              className={`rounded-xl p-5 border flex flex-col justify-between h-[210px] transition-all duration-300 ${
                isLight
                  ? isUp
                    ? 'bg-white border-emerald-200 shadow-sm shadow-emerald-100/50'
                    : 'bg-white border-slate-200 shadow-sm'
                  : isUp 
                    ? 'bg-slate-950/80 border-emerald-500/20 shadow-emerald-950/10 shadow-lg' 
                    : 'bg-slate-950/50 border-slate-900'
              }`}
            >
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded ${
                    isLight 
                      ? 'bg-slate-50 text-slate-600 border-slate-200' 
                      : 'bg-cyan-950/30 text-cyan-400 border-cyan-900/30'
                  }`}>
                    {vpn.type || vpn.vpnType || 'WireGuard'} PROTOCOL
                  </span>
                  
                  <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                    isUp 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                      : 'bg-rose-50 text-rose-700 border-rose-100'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isUp ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                    <span>TUNNEL_{vpn.status}</span>
                  </span>
                </div>

                {/* Tunnel name */}
                <h4 className={`font-display font-bold text-sm truncate ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  {vpn.name}
                </h4>

                {/* Connection paths */}
                <div className={`mt-3 grid grid-cols-2 gap-4 border-t border-b py-3 mb-3 font-mono text-[11px] ${
                  isLight ? 'border-slate-100' : 'border-slate-900/60'
                }`}>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase">Local Tunnel IP</span>
                    <span className={`font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{vpn.localIp || vpn.clientIp || ''}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase">Remote Gateway</span>
                    <span className="text-cyan-600 font-bold">{vpn.remoteGateway || vpn.serverIp || ''}</span>
                  </div>
                </div>
              </div>

              {/* Shared Key and Controls Row */}
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center space-x-2 font-mono">
                  <Key className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-[10px] text-slate-500">
                    {showKeyId === vpn.id ? (vpn.sharedKey || '') : '••••••••••••••••'}
                  </span>
                  <button 
                    onClick={() => toggleKeyVisibility(vpn.id)}
                    className="text-slate-400 hover:text-cyan-600 transition-colors cursor-pointer"
                    title="Hiển thị khóa bí mật"
                  >
                    {showKeyId === vpn.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleOpenEdit(vpn)}
                    className={`p-1.5 border rounded transition-colors cursor-pointer ${
                      isLight 
                        ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                        : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                    }`}
                    title="Chỉnh sửa Tunnel"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(vpn.id, vpn.name)}
                    className={`p-1.5 border rounded transition-colors cursor-pointer ${
                      isLight 
                        ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-slate-50' 
                        : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                    }`}
                    title="Xóa Tunnel"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filteredTunnels.length === 0 && (
          <div className={`col-span-full py-16 text-center border border-dashed rounded-lg ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}>
            <Cable className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-mono text-slate-500">
              Không tìm thấy kênh kết nối VPN nào được định nghĩa.
            </p>
          </div>
        )}
      </div>

      {/* Pagination component for the grid items */}
      {filteredTunnels.length > 0 && (
        <div className={`p-4 border rounded-xl shadow-sm ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-900'
        }`}>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredTunnels.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            itemName="tunnel"
          />
        </div>
      )}

      {/* Add / Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className={`border rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
          }`}>
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className={`text-sm font-display font-bold uppercase tracking-wide ${textPrimary}`}>
                {editingVpnId ? 'Chỉnh Sửa VPN Tunnel' : 'Định Nghĩa VPN Tunnel Mới'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingVpnId ? `ĐANG CẬP NHẬT: ${editingVpnId}` : 'MỞ RỘNG MẠNG NỘI BỘ SITE-TO-SITE'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên VPN Tunnel *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: VPN-SiteToSite-OfficeHanoi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Protocol Type Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Công nghệ đường truyền VPN (Protocol)</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'IPsec' | 'WireGuard' | 'OpenVPN')}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="WireGuard">WireGuard (Tốc độ cao, Khóa tự sinh - Khuyên dùng)</option>
                  <option value="IPsec">IPsec ESP (Mã hóa mạnh mẽ, Cisco/Fortinet)</option>
                  <option value="OpenVPN">OpenVPN SSL (Vận hành linh hoạt TCP/UDP)</option>
                </select>
              </div>

              {/* Remote Gateway & Local IP */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">IP Gateway đầu xa *</label>
                  <input
                    type="text"
                    required
                    placeholder="203.162.0.50"
                    value={remoteGateway}
                    onChange={(e) => setRemoteGateway(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">IP LAN ảo tại chỗ *</label>
                  <input
                    type="text"
                    required
                    placeholder="10.0.99.1"
                    value={localIp}
                    onChange={(e) => setLocalIp(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
              </div>

              {/* Shared Secret Key with show/hide password layout */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Khóa bí mật dùng chung (Preshared Key) *</label>
                <div className="relative flex items-center">
                  <input
                    type={showFormKey ? 'text' : 'password'}
                    required
                    placeholder="shared-secret-encryption-token"
                    value={sharedKey}
                    onChange={(e) => setSharedKey(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none pr-10 font-mono ${inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowFormKey(!showFormKey)}
                    className="absolute right-3 text-slate-400 hover:text-cyan-600 transition-colors cursor-pointer"
                  >
                    {showFormKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Tunnel Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái định tuyến kênh</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'UP' | 'DOWN')}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="UP">UP (Kích hoạt bắt tay Handshake ngay)</option>
                  <option value="DOWN">DOWN (Đóng băng Tunnel, Tạm ngừng kết nối)</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`px-4 py-2 rounded text-xs transition-colors cursor-pointer border ${
                    isLight 
                      ? 'bg-white border-slate-200 text-slate-500 hover:text-slate-800' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded transition-all shadow cursor-pointer"
                >
                  {editingVpnId ? 'Lưu thay đổi' : 'Bắt tay kết nối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
