import React, { useState } from 'react';
import { useAppState } from '../../store/StateContext';
import { DomainZone } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  Globe, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Calendar, 
  ExternalLink, 
  AlertCircle,
  Eye,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function DomainsView() {
  const { 
    domainZones, 
    addDomainZone, 
    updateDomainZone, 
    deleteDomainZone,
    theme 
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDomId, setEditingDomId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Form Fields
  const [domainName, setDomainName] = useState('');
  const [provider, setProvider] = useState('Cloudflare');
  const [registrantName, setRegistrantName] = useState('');
  const [dnsRecordsCount, setDnsRecordsCount] = useState(3);
  const [expiryDate, setExpiryDate] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'EXPIRED'>('ACTIVE');

  const filteredDomains = domainZones.filter(dom => 
    dom.domainName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (dom.provider || dom.registrar || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (dom.registrantName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDomains = filteredDomains.slice(indexOfFirstItem, indexOfLastItem);

  if (selectedDetailId) {
    const selectedDom = domainZones.find(d => d.id === selectedDetailId);
    if (selectedDom) {
      return (
        <DomainDetailPanel
          dom={selectedDom}
          onBack={() => setSelectedDetailId(null)}
          updateDom={updateDomainZone}
          theme={theme}
        />
      );
    }
  }

  const handleOpenCreate = () => {
    setEditingDomId(null);
    setDomainName('');
    setProvider('Cloudflare');
    setRegistrantName('');
    setDnsRecordsCount(4);
    // Set expiry to 1 year from now
    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
    setExpiryDate(oneYearLater.toISOString().split('T')[0]);
    setStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dom: DomainZone) => {
    setEditingDomId(dom.id);
    setDomainName(dom.domainName);
    setProvider(dom.provider || dom.registrar || 'Cloudflare');
    setRegistrantName(dom.registrantName || '');
    setDnsRecordsCount(dom.dnsRecordsCount || 4);
    setExpiryDate(dom.expiryDate);
    setStatus(dom.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainName.trim() || !registrantName.trim()) return;

    const data = {
      domainName: domainName.trim().toLowerCase(),
      provider,
      registrantName,
      dnsRecordsCount: Number(dnsRecordsCount),
      expiryDate,
      status
    };

    if (editingDomId) {
      updateDomainZone(editingDomId, data);
    } else {
      addDomainZone(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa Zone đối tên miền "${name}"? Toàn bộ bản ghi DNS (A, CNAME, MX) sẽ ngừng phân giải ngay lập tức.`)) {
      deleteDomainZone(id);
      const totalAfterDelete = filteredDomains.length - 1;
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
              <Globe className="w-5 h-5" />
            </div>
            <span>Quản Lý Tên Miền & Zone Bản Ghi DNS (Domains)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Định nghĩa các zone tên miền ủy quyền, liên kết phân giải IP sang nhãn chữ phục vụ các dịch vụ API, CSDL hoặc Web App.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Khai báo Domain mới</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Zone Tên Miền Hoạt Động</span>
            <span className={`text-lg font-mono font-bold mt-1 block ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>
              {domainZones.filter(d => d.status === 'ACTIVE').length} / {domainZones.length} Zone
            </span>
          </div>
          <Globe className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Tổng số bản ghi DNS gán</span>
            <span className="text-lg font-mono font-bold text-emerald-500 mt-1 block">
              {domainZones.reduce((acc, d) => acc + (d.dnsRecordsCount || 0), 0)} Records
            </span>
          </div>
          <AlertCircle className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-mono">Hết hạn gia hạn</span>
            <span className="text-lg font-mono font-bold text-rose-500 mt-1 block">
              {domainZones.filter(d => d.status === 'EXPIRED').length} Domains
            </span>
          </div>
          <Calendar className="w-7 h-7 text-rose-500/40" />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên miền, nhà cung cấp, chủ sở hữu..."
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
                <th className="py-3 px-4">Tên Miền (Zone)</th>
                <th className="py-3 px-4">Số Bản Ghi DNS</th>
                <th className="py-3 px-4">Hạn Gia Hạn</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentDomains.map(dom => (
                <tr key={dom.id} className={`transition-colors ${
                  isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                }`}>
                  <td className="py-3.5 px-4 font-bold text-cyan-600">
                    <div className="flex items-center space-x-1">
                      <span>{dom.domainName}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] border ${
                      isLight 
                        ? 'bg-cyan-50 text-cyan-700 border-cyan-100' 
                        : 'bg-cyan-950/40 text-cyan-400 border-cyan-900/30'
                    }`}>
                      {dom.dnsRecordsCount || 0} DNS Records
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">{dom.expiryDate}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      dom.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-rose-50 text-rose-700 border-rose-100'
                    }`}>
                      {dom.status === 'ACTIVE' ? 'ĐANG HOẠT ĐỘNG' : 'HẾT HẠN'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => setSelectedDetailId(dom.id)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                        }`}
                        title="Xem Chi Tiết Domain"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(dom)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                        }`}
                        title="Chỉnh sửa Domain"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(dom.id, dom.domainName)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                        }`}
                        title="Xóa Domain"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDomains.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center font-mono text-slate-500">
                    Không tìm thấy dữ liệu tên miền nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredDomains.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredDomains.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="tên miền"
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
                {editingDomId ? 'Hiệu Chỉnh Zone Tên Miền' : 'Khai Báo Zone Tên Miền Mới'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingDomId ? `ĐANG CHỈNH SỬA: ${editingDomId}` : 'ĐĂNG KÝ BẢN GHI PHÂN GIẢI DNS'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Domain Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Địa chỉ Tên Miền (FQDN) *</label>
                <input
                  type="text"
                  required
                  placeholder="domain.com hoặc app.company.com"
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                />
              </div>

              {/* Provider & DNS Records Count */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Nhà đăng ký tên miền *</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                  >
                    <option value="Cloudflare">Cloudflare DNS</option>
                    <option value="GoDaddy">GoDaddy</option>
                    <option value="VinaHost">VinaHost (VN)</option>
                    <option value="Mắt Bão">Mắt Bão (VN)</option>
                    <option value="AWS Route 53">AWS Route 53</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Số bản ghi DNS gán sẵn</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={dnsRecordsCount}
                    onChange={(e) => setDnsRecordsCount(Number(e.target.value))}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
              </div>

              {/* Registrant Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Họ tên chủ sở hữu *</label>
                <input
                  type="text"
                  required
                  placeholder="Công ty ABC hoặc Nguyễn Văn A"
                  value={registrantName}
                  onChange={(e) => setRegistrantName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Expiry Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Ngày hết hạn gia hạn *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái phân giải</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'EXPIRED')}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="ACTIVE">ACTIVE (Mở cổng phân giải thông suốt)</option>
                  <option value="EXPIRED">EXPIRED (Khóa phân giải DNS, yêu cầu gia hạn)</option>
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
                  {editingDomId ? 'Cập nhật' : 'Đăng ký Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface DomainDetailPanelProps {
  dom: DomainZone;
  onBack: () => void;
  updateDom: (id: string, data: Partial<DomainZone>) => void;
  theme: string;
}

function DomainDetailPanel({ dom, onBack, updateDom, theme }: DomainDetailPanelProps) {
  const [domainName, setDomainName] = useState(dom.domainName);
  const [provider, setProvider] = useState(dom.provider || dom.registrar || 'Cloudflare');
  const [registrantName, setRegistrantName] = useState(dom.registrantName || '');
  const [dnsRecordsCount, setDnsRecordsCount] = useState(dom.dnsRecordsCount || 3);
  const [expiryDate, setExpiryDate] = useState(dom.expiryDate);
  const [status, setStatus] = useState(dom.status);
  const [savedSuccess, setSavedSuccess] = useState(false);

  React.useEffect(() => {
    setDomainName(dom.domainName);
    setProvider(dom.provider || dom.registrar || 'Cloudflare');
    setRegistrantName(dom.registrantName || '');
    setDnsRecordsCount(dom.dnsRecordsCount || 3);
    setExpiryDate(dom.expiryDate);
    setStatus(dom.status);
    setSavedSuccess(false);
  }, [dom]);

  const isChanged =
    domainName !== dom.domainName ||
    provider !== (dom.provider || dom.registrar || 'Cloudflare') ||
    registrantName !== (dom.registrantName || '') ||
    dnsRecordsCount !== (dom.dnsRecordsCount || 3) ||
    expiryDate !== dom.expiryDate ||
    status !== dom.status;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDom(dom.id, {
      domainName: domainName.trim().toLowerCase(),
      provider,
      registrantName,
      dnsRecordsCount: Number(dnsRecordsCount),
      expiryDate,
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
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">HỒ SƠ ZONE BẢN GHI TÊN MIỀN</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>{dom.domainName}</h3>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${
          status === 'ACTIVE'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
            : 'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          {status}
        </span>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs rounded-lg flex items-center space-x-2.5 animate-fade-in font-medium">
          <Check className="w-4 h-4" />
          <span>Thông số cấu hình Zone DNS của tên miền đã được cập nhật thành công!</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side overview card */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Thông Tin Gốc Zone</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Mã định danh ID:</span>
                <span className="font-bold text-cyan-600">{dom.id}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">DNS Records:</span>
                <span className="font-bold text-slate-500">{dom.dnsRecordsCount || 0} bản ghi</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hạn gia hạn:</span>
                <span className="text-amber-500 font-bold">{dom.expiryDate}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">QUY CHẾ PHÂN GIẢI DNS</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Các cập nhật cấu hình zone tên miền trực tiếp ảnh hưởng tới khả năng truy cập web / API từ xa của khách hàng.
              Nút <strong className="text-emerald-500 font-semibold">"Lưu thay đổi"</strong> chỉ sáng khi dữ liệu form biểu mẫu khác biệt với giá trị lưu trữ ban đầu.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-5 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            CẤU HÌNH ZONE CHI TIẾT
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Domain Name */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tên Miền (Domain Name Zone) *</label>
              <input
                type="text"
                required
                value={domainName}
                onChange={(e) => setDomainName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Provider / Registrar */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Nhà cung cấp / Registrar *</label>
              <input
                type="text"
                required
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs ${inputBg}`}
              />
            </div>

            {/* Registrant Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Họ Tên Chủ Sở Hữu (Registrant) *</label>
              <input
                type="text"
                required
                value={registrantName}
                onChange={(e) => setRegistrantName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-medium ${inputBg}`}
              />
            </div>

            {/* DNS Records Count & Expiry */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Số lượng bản ghi DNS</label>
              <input
                type="number"
                required
                min={0}
                value={dnsRecordsCount}
                onChange={(e) => setDnsRecordsCount(Number(e.target.value))}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Hạn Gia Hạn Tên Miền *</label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Trạng Thái Phân Giải</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'EXPIRED')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                <option value="ACTIVE">ACTIVE (Mở cổng phân giải thông suốt)</option>
                <option value="EXPIRED">EXPIRED (Khóa phân giải DNS, yêu cầu gia hạn)</option>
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
