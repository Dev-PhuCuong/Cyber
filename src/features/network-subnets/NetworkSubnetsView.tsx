import React, { useState } from 'react';
import { useAppState } from '../../store/StateContext';
import { Subnet } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  Network, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Settings2, 
  Globe2, 
  Info,
  Eye,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function NetworkSubnetsView() {
  const { 
    subnets, 
    addSubnet, 
    updateSubnet, 
    deleteSubnet,
    theme 
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Form Fields
  const [name, setName] = useState('');
  const [cidr, setCidr] = useState('');
  const [vlanId, setVlanId] = useState(10);
  const [gateway, setGateway] = useState('');
  const [dhcpRange, setDhcpRange] = useState('');
  const [dnsServers, setDnsServers] = useState<string>('8.8.8.8, 1.1.1.1');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  const filteredSubnets = subnets.filter(sub => 
    sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.cidr.includes(searchTerm) ||
    sub.gateway.includes(searchTerm)
  );

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSubnets = filteredSubnets.slice(indexOfFirstItem, indexOfLastItem);

  if (selectedDetailId) {
    const selectedSub = subnets.find(s => s.id === selectedDetailId);
    if (selectedSub) {
      return (
        <SubnetDetailPanel
          subnet={selectedSub}
          onBack={() => setSelectedDetailId(null)}
          updateSubnet={updateSubnet}
          theme={theme}
        />
      );
    }
  }

  const handleOpenCreate = () => {
    setEditingSubId(null);
    setName('');
    setCidr('10.0.1.0/24');
    setVlanId(subnets.length > 0 ? Math.max(...subnets.map(s => s.vlanId)) + 10 : 10);
    setGateway('10.0.1.1');
    setDhcpRange('10.0.1.10 - 10.0.1.250');
    setDnsServers('8.8.8.8, 1.1.1.1');
    setStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: Subnet) => {
    setEditingSubId(sub.id);
    setName(sub.name);
    setCidr(sub.cidr);
    setVlanId(sub.vlanId);
    setGateway(sub.gateway);
    setDhcpRange(sub.dhcpRange || '');
    setDnsServers((sub.dnsServers || []).join(', '));
    setStatus(sub.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !cidr.trim()) return;

    const formattedDns = dnsServers
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const data = {
      name,
      cidr,
      vlanId: Number(vlanId),
      gateway,
      dhcpRange,
      dnsServers: formattedDns,
      status
    };

    if (editingSubId) {
      updateSubnet(editingSubId, data);
    } else {
      addSubnet(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, subName: string) => {
    if (window.confirm(`Bạn có chắc muốn gỡ bỏ hoàn toàn mạng con "${subName}"? Thao tác này có thể cắt đứt kết nối internet của các VPS thuộc dải IP này.`)) {
      deleteSubnet(id);
      const totalAfterDelete = filteredSubnets.length - 1;
      const maxPages = Math.ceil(totalAfterDelete / itemsPerPage);
      if (currentPage > maxPages && maxPages > 0) {
        setCurrentPage(maxPages);
      }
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
              <Network className="w-5 h-5" />
            </div>
            <span>Phân Cụm Mạng & Dải IP Con (Subnets)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Quản trị dải địa chỉ IP LAN ảo (VLAN ID), cấu hình DNS trung tâm, DHCP Lease Gateways phục vụ cụm ảo hóa VPS.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Thiết lập Subnet mới</span>
        </button>
      </div>

      {/* Info panel explaining VLAN */}
      <div className={`p-3 border rounded-lg flex items-start space-x-2.5 font-mono text-[11px] ${
        isLight ? 'bg-cyan-50 border-cyan-100 text-cyan-700' : 'bg-cyan-950/20 border-cyan-900/30 text-cyan-400'
      }`}>
        <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold uppercase">Lưu ý phân nhóm VLAN:</span>
          <p className={`${isLight ? 'text-slate-600' : 'text-slate-400'} leading-relaxed`}>
            Mỗi mạng con được gán một VLAN ID riêng biệt để bảo đảm cô lập dữ liệu tầng Layer 2 giữa các tổ chức khác nhau. Doanh nghiệp không thể nghe lén gói tin IP thuộc VLAN của đơn vị khác.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Subnets đang chạy</span>
            <span className={`text-lg font-mono font-bold mt-1 block ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>
              {subnets.filter(s => s.status === 'ACTIVE').length} / {subnets.length}
            </span>
          </div>
          <Globe2 className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Tổng dải CIDR gán</span>
            <span className="text-lg font-mono font-bold text-emerald-500 mt-1 block">
              {subnets.map(s => s.cidr).join(', ').slice(0, 24)}...
            </span>
          </div>
          <Network className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">VLAN phân cực tối đa</span>
            <span className="text-lg font-mono font-bold text-purple-500 mt-1 block">
              VLAN #{subnets.length > 0 ? Math.max(...subnets.map(s => s.vlanId)) : 10}
            </span>
          </div>
          <Settings2 className="w-7 h-7 text-purple-500/40" />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên subnet, khối CIDR, Gateway..."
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

      {/* Main Table */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        isLight ? 'bg-white border-slate-200/80' : 'bg-slate-950 border-slate-900'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono text-slate-400 uppercase tracking-wider ${
                isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
              }`}>
                <th className="py-3 px-4">Tên Subnet & VLAN</th>
                <th className="py-3 px-4">Dải CIDR IP</th>
                <th className="py-3 px-4">Gateway IP</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentSubnets.map(sub => (
                <tr key={sub.id} className={`transition-colors ${
                  isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                }`}>
                  <td className="py-3.5 px-4">
                    <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{sub.name}</div>
                    <div className="text-[10px] font-mono text-cyan-600 mt-0.5">VLAN ID: #{sub.vlanId}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{sub.cidr}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">{sub.gateway}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      sub.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-purple-50 text-purple-700 border-purple-100'
                    }`}>
                      {sub.status === 'ACTIVE' ? 'ĐANG HOẠT ĐỘNG' : 'TẠM NGỪNG'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => setSelectedDetailId(sub.id)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                        }`}
                        title="Xem Chi Tiết Subnet"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(sub)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                        }`}
                        title="Chỉnh sửa Subnet"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(sub.id, sub.name)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                        }`}
                        title="Xóa Subnet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSubnets.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center font-mono text-slate-500">
                    Không có mạng ảo nào trùng khớp bộ tìm kiếm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredSubnets.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredSubnets.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="subnet"
            />
          </div>
        )}
      </div>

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
                {editingSubId ? 'Chỉnh Sửa Subnet Mạng' : 'Cấu Hình Mạng Con Mới'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingSubId ? `ĐANG HIỆU CHỈNH: ${editingSubId}` : 'XÂY DỰNG MÔI TRƯỜNG LAYER 3 LAN'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên hiển thị Subnet *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: LAN-Web-Frontend"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* CIDR Block & VLAN ID */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Khối CIDR mạng con *</label>
                  <input
                    type="text"
                    required
                    placeholder="10.0.1.0/24"
                    value={cidr}
                    onChange={(e) => setCidr(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">VLAN Tag ID (1-4096) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={4096}
                    value={vlanId}
                    onChange={(e) => setVlanId(Number(e.target.value))}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
              </div>

              {/* Gateway & DHCP Range */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Gateway Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="10.0.1.1"
                    value={gateway}
                    onChange={(e) => setGateway(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">DHCP Lease Pools *</label>
                  <input
                    type="text"
                    required
                    placeholder="10.0.1.10 - 10.0.1.250"
                    value={dhcpRange}
                    onChange={(e) => setDhcpRange(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
              </div>

              {/* DNS servers */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">DNS Upstreams *</label>
                <input
                  type="text"
                  required
                  placeholder="8.8.8.8, 1.1.1.1"
                  value={dnsServers}
                  onChange={(e) => setDnsServers(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái định tuyến</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="ACTIVE">ACTIVE (Đang dẫn tuyến thông suốt)</option>
                  <option value="INACTIVE">INACTIVE (Đóng cổng Gateway)</option>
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
                  {editingSubId ? 'Lưu thay đổi' : 'Cấu hình định tuyến'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface SubnetDetailPanelProps {
  subnet: Subnet;
  onBack: () => void;
  updateSubnet: (id: string, data: Partial<Subnet>) => void;
  theme: string;
}

function SubnetDetailPanel({ subnet, onBack, updateSubnet, theme }: SubnetDetailPanelProps) {
  const [name, setName] = useState(subnet.name);
  const [cidr, setCidr] = useState(subnet.cidr);
  const [vlanId, setVlanId] = useState(subnet.vlanId);
  const [gateway, setGateway] = useState(subnet.gateway);
  const [dhcpRange, setDhcpRange] = useState(subnet.dhcpRange || '');
  const [dnsServers, setDnsServers] = useState((subnet.dnsServers || []).join(', '));
  const [status, setStatus] = useState(subnet.status);
  const [savedSuccess, setSavedSuccess] = useState(false);

  React.useEffect(() => {
    setName(subnet.name);
    setCidr(subnet.cidr);
    setVlanId(subnet.vlanId);
    setGateway(subnet.gateway);
    setDhcpRange(subnet.dhcpRange || '');
    setDnsServers((subnet.dnsServers || []).join(', '));
    setStatus(subnet.status);
    setSavedSuccess(false);
  }, [subnet]);

  const isChanged =
    name !== subnet.name ||
    cidr !== subnet.cidr ||
    vlanId !== subnet.vlanId ||
    gateway !== subnet.gateway ||
    dhcpRange !== (subnet.dhcpRange || '') ||
    dnsServers !== (subnet.dnsServers || []).join(', ') ||
    status !== subnet.status;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedDns = dnsServers
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    updateSubnet(subnet.id, {
      name,
      cidr,
      vlanId: Number(vlanId),
      gateway,
      dhcpRange,
      dnsServers: formattedDns,
      status
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const isLight = theme === 'light';
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-900/30 border-slate-800';
  const inputBg = isLight
    ? 'bg-slate-50 border-slate-200 focus:bg-white text-slate-800 focus:border-cyan-500/50'
    : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-cyan-500/50';

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      {/* Back Button & Header */}
      <div className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-slate-900">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className={`p-2 border rounded-lg transition-all cursor-pointer flex items-center justify-center ${
              isLight
                ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">CẤU HÌNH MẠNG LƯỚI LAYER-3 LAN</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>{subnet.name}</h3>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${
          status === 'ACTIVE'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
            : 'bg-purple-50 text-purple-700 border-purple-100'
        }`}>
          {status}
        </span>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs rounded-lg flex items-center space-x-2.5 animate-fade-in font-medium">
          <Check className="w-4 h-4" />
          <span>Thông số subnet và định tuyến gateways đã được cập nhật thành công!</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side overview card */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Thông Số Mạng Gốc</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">ID Subnet:</span>
                <span className="font-bold text-cyan-600">{subnet.id}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">VLAN Tag:</span>
                <span className="font-bold text-slate-500">#{subnet.vlanId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dải CIDR:</span>
                <span className="text-emerald-500 font-bold">{subnet.cidr}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">QUẢN TRỊ ĐƯỜNG TRUYỀN LAN</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Các điều chỉnh mạng con (Subnet) ảnh hưởng trực tiếp tới khả năng định tuyến gói tin của các VPS máy chủ ảo đang gán.
              Nút <strong className="text-emerald-500 font-semibold">"Lưu thay đổi"</strong> chỉ khả dụng khi bạn nhập giá trị khác cấu hình hiện tại để ngăn lưu đè dữ liệu rác.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-5 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            CHI TIẾT ĐỊNH TUYẾN MẠNG CON
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tên Hiển Thị Subnet *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-medium ${inputBg}`}
              />
            </div>

            {/* CIDR Block & VLAN ID */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Khối CIDR Mạng Con *</label>
              <input
                type="text"
                required
                value={cidr}
                onChange={(e) => setCidr(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">VLAN Tag ID (1-4096) *</label>
              <input
                type="number"
                required
                min={1}
                max={4096}
                value={vlanId}
                onChange={(e) => setVlanId(Number(e.target.value))}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Gateway & DHCP Range */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Gateway Address *</label>
              <input
                type="text"
                required
                value={gateway}
                onChange={(e) => setGateway(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">DHCP Lease Pools *</label>
              <input
                type="text"
                required
                value={dhcpRange}
                onChange={(e) => setDhcpRange(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* DNS servers */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">DNS Upstreams (Phân tách bằng dấu phẩy) *</label>
              <input
                type="text"
                required
                value={dnsServers}
                onChange={(e) => setDnsServers(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Trạng Thái Định Tuyến</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                <option value="ACTIVE">ACTIVE (Đang dẫn tuyến thông suốt)</option>
                <option value="INACTIVE">INACTIVE (Đóng cổng Gateway)</option>
              </select>
            </div>
          </div>

          {/* Conditional Save Changes Button */}
          {isChanged ? (
            <div className="flex justify-end pt-3 animate-fade-in">
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold rounded-lg shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all cursor-pointer flex items-center space-x-2"
              >
                <Check className="w-4 h-4" />
                <span>Lưu thay đổi (Save Changes)</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-end pt-3 text-[10px] font-mono text-slate-400 italic">
              Chưa phát hiện thay đổi so với dữ liệu gốc
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
