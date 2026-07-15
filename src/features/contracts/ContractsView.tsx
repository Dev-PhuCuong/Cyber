import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../../store/StateContext';
import { Contract } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  FileText, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Building2, 
  UserSquare2, 
  Calendar, 
  DollarSign, 
  Server, 
  CheckCircle,
  Eye,
  ArrowLeft,
  Check,
  Printer,
  Mail,
  FileDown,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

interface ServicePackage {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  billingCycle: string;
}

const SERVICE_PACKAGES: ServicePackage[] = [
  { id: 'vps-standard-1y', name: 'Thuê Máy chủ ảo VPS Standard 1 năm', price: 10000000, durationMonths: 12, billingCycle: 'Trọn gói 1 năm' },
  { id: 'vps-standard-6m', name: 'Thuê Máy chủ ảo VPS Standard 6 tháng', price: 5000000, durationMonths: 6, billingCycle: 'Trọn gói 6 tháng' },
  { id: 'vps-standard-1m', name: 'Thuê Máy chủ ảo VPS Standard 1 tháng', price: 900000, durationMonths: 1, billingCycle: 'Hàng tháng' },
  { id: 'vps-high-1y', name: 'Thuê cụm Máy chủ High-Performance 1 năm', price: 54000000, durationMonths: 12, billingCycle: 'Trọn gói 1 năm' },
  { id: 'vps-high-6m', name: 'Thuê cụm Máy chủ High-Performance 6 tháng', price: 28000000, durationMonths: 6, billingCycle: 'Trọn gói 6 tháng' },
  { id: 'vps-high-1m', name: 'Thuê cụm Máy chủ High-Performance 1 tháng', price: 5000000, durationMonths: 1, billingCycle: 'Hàng tháng' },
  { id: 'vps-storage-1y', name: 'Thuê VPS Lưu Trữ chuyên dụng 1 năm', price: 20000000, durationMonths: 12, billingCycle: 'Trọn gói 1 năm' },
  { id: 'vps-storage-6m', name: 'Thuê VPS Lưu Trữ chuyên dụng 6 tháng', price: 10800000, durationMonths: 6, billingCycle: 'Trọn gói 6 tháng' },
  { id: 'vps-storage-1m', name: 'Thuê VPS Lưu Trữ chuyên dụng 1 tháng', price: 2000000, durationMonths: 1, billingCycle: 'Hàng tháng' },
  { id: 'custom', name: 'Tùy cấu hình (Nhập thủ công)', price: 0, durationMonths: 0, billingCycle: 'Tùy chọn' },
];

export default function ContractsView() {
  const { 
    contracts, 
    organizations, 
    representatives, 
    servers, 
    addContract, 
    updateContract, 
    deleteContract,
    theme,
    globalSelectedDetailId,
    setGlobalSelectedDetailId
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContractId, setEditingContractId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSelectedDetailId && globalSelectedDetailId.startsWith('CON-')) {
      setSelectedDetailId(globalSelectedDetailId);
    }
  }, [globalSelectedDetailId]);

  const handleBack = () => {
    setSelectedDetailId(null);
    setGlobalSelectedDetailId(null);
  };

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Form Fields
  const [contractCode, setContractCode] = useState('');
  const [orgId, setOrgId] = useState('');
  const [repId, setRepId] = useState('');
  const [selectedServerIds, setSelectedServerIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [value, setValue] = useState(1200);
  const [status, setStatus] = useState<'ACTIVE' | 'EXPIRED' | 'TERMINATED'>('ACTIVE');
  const [servicePackageId, setServicePackageId] = useState('custom');
  const [servicePackageName, setServicePackageName] = useState('');
  const [billingCycle, setBillingCycle] = useState('Tùy chọn');

  const calculateEndDate = (start: string, months: number) => {
    if (!start || months <= 0) return endDate;
    try {
      const date = new Date(start);
      date.setMonth(date.getMonth() + months);
      return date.toISOString().split('T')[0];
    } catch {
      return endDate;
    }
  };

  // Lookups
  const getOrgName = (id: string) => {
    const org = organizations.find(o => o.id === id);
    return org ? org.name : 'Không xác định';
  };

  const getRepName = (id: string) => {
    const rep = representatives.find(r => r.id === id);
    return rep ? `${rep.name} (${rep.position})` : 'Không xác định';
  };

  // Filter representatives by selected organization for form
  const availableRepsForForm = useMemo(() => {
    if (!orgId) return [];
    return representatives.filter(rep => rep.orgId === orgId);
  }, [orgId, representatives]);

  // Handle org change in form
  const handleOrgChange = (newOrgId: string) => {
    setOrgId(newOrgId);
    const firstRep = representatives.find(r => r.orgId === newOrgId);
    setRepId(firstRep ? firstRep.id : '');
  };

  // Filter contract list
  const filteredContracts = contracts.filter(con => {
    const orgName = getOrgName(con.orgId).toLowerCase();
    const repName = getRepName(con.repId).toLowerCase();
    const code = con.contractCode || con.contractNumber || '';
    return code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orgName.includes(searchTerm.toLowerCase()) ||
      repName.includes(searchTerm.toLowerCase());
  });

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentContracts = filteredContracts.slice(indexOfFirstItem, indexOfLastItem);

  if (selectedDetailId) {
    const selectedCon = contracts.find(c => c.id === selectedDetailId);
    if (selectedCon) {
      return (
        <ContractDetailPanel
          contract={selectedCon}
          organizations={organizations}
          representatives={representatives}
          servers={servers}
          onBack={handleBack}
          updateContract={updateContract}
          theme={theme}
        />
      );
    }
  }

  const handleOpenCreate = () => {
    setEditingContractId(null);
    setContractCode(`HD-${Date.now().toString().slice(-6)}`);
    const defaultOrg = organizations[0]?.id || '';
    setOrgId(defaultOrg);
    const defaultRep = representatives.find(r => r.orgId === defaultOrg)?.id || '';
    setRepId(defaultRep);
    setSelectedServerIds([]);
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);

    // Mặc định chọn gói VPS Standard 1 năm
    const defaultPkg = SERVICE_PACKAGES[0];
    setServicePackageId(defaultPkg.id);
    setServicePackageName(defaultPkg.name);
    setBillingCycle(defaultPkg.billingCycle);
    setValue(defaultPkg.price);
    
    // Tính ngày hết hạn tự động
    const end = today ? calculateEndDate(today, defaultPkg.durationMonths) : today;
    setEndDate(end);

    setStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (con: Contract) => {
    setEditingContractId(con.id);
    setContractCode(con.contractCode || con.contractNumber || '');
    setOrgId(con.orgId);
    setRepId(con.repId);
    setSelectedServerIds(con.serverIds || []);
    setStartDate(con.startDate);
    setEndDate(con.endDate);
    setValue(con.value);
    setStatus(con.status);

    const matchedPkg = SERVICE_PACKAGES.find(p => p.name === con.servicePackage);
    if (matchedPkg) {
      setServicePackageId(matchedPkg.id);
      setServicePackageName(matchedPkg.name);
      setBillingCycle(matchedPkg.billingCycle);
    } else {
      setServicePackageId('custom');
      setServicePackageName(con.servicePackage || 'Tùy cấu hình (Nhập thủ công)');
      setBillingCycle(con.billingCycle || 'Tùy chọn');
    }

    setIsModalOpen(true);
  };

  const toggleServerSelection = (srvId: string) => {
    setSelectedServerIds(prev => 
      prev.includes(srvId) ? prev.filter(id => id !== srvId) : [...prev, srvId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractCode.trim() || !orgId || !repId) return;

    const data = {
      contractCode,
      orgId,
      repId,
      serverIds: selectedServerIds,
      startDate,
      endDate,
      value: Number(value),
      status,
      servicePackage: servicePackageName,
      billingCycle
    };

    if (editingContractId) {
      updateContract(editingContractId, data);
    } else {
      addContract(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, code: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn hủy / xóa vĩnh viễn hợp đồng "${code}"?`)) {
      deleteContract(id);
      const totalAfterDelete = filteredContracts.length - 1;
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
              <FileText className="w-5 h-5" />
            </div>
            <span>Quản Lý Hợp Đồng Thuê Hạ Tầng (Contracts)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Gắn kết khách thuê (Organizations) với hạ tầng máy chủ ảo (Servers) thông qua cam kết thời hạn & giá trị hợp đồng.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          disabled={organizations.length === 0 || representatives.length === 0}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Ký kết Hợp đồng Mới</span>
        </button>
      </div>

      {/* Warnings */}
      {(organizations.length === 0 || representatives.length === 0) && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded text-xs space-y-1">
          <p>⚠️ Để thực hiện ký kết hợp đồng kỹ thuật số, hệ thống yêu cầu:</p>
          <ul className="list-disc pl-5 font-mono text-[11px] space-y-1 text-amber-700">
            {organizations.length === 0 && <li>Có ít nhất 1 Tổ chức/Nơi thuê</li>}
            {representatives.length === 0 && <li>Có ít nhất 1 Người đại diện pháp lý đại diện cho tổ chức</li>}
          </ul>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Tổng giá trị hợp đồng</span>
            <span className={`text-lg font-mono font-bold mt-1 block ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>
              {contracts.reduce((acc, c) => acc + c.value, 0).toLocaleString('vi-VN')} VNĐ
            </span>
          </div>
          <DollarSign className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Hợp đồng Hiệu lực</span>
            <span className="text-lg font-mono font-bold text-emerald-500 mt-1 block">
              {contracts.filter(c => c.status === 'ACTIVE').length} / {contracts.length}
            </span>
          </div>
          <CheckCircle className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Tổng máy chủ liên kết</span>
            <span className="text-lg font-mono font-bold text-purple-500 mt-1 block">
              {new Set(contracts.flatMap(c => c.serverIds || [])).size} Node
            </span>
          </div>
          <Server className="w-7 h-7 text-purple-500/40" />
        </div>
      </div>

      {/* Search Toolbar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm mã hợp đồng, tên khách hàng, người ký..."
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

      {/* Main Table Layout */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        isLight ? 'bg-white border-slate-200/80' : 'bg-slate-950 border-slate-900'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono text-slate-400 uppercase tracking-wider ${
                isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
              }`}>
                <th className="py-3 px-4">Số Hợp Đồng</th>
                <th className="py-3 px-4">Bên Thuê Hạ Tầng & Dịch Vụ</th>
                <th className="py-3 px-4">Thời Hạn Thuê</th>
                <th className="py-3 px-4">Tổng Giá Trị</th>
                <th className="py-3 px-4">Trạng Thái</th>
                <th className="py-3 px-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentContracts.map(con => {
                return (
                  <tr key={con.id} className={`transition-colors ${
                    isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                  }`}>
                    <td className="py-3.5 px-4 font-mono text-cyan-600 font-bold">
                      <button
                        onClick={() => setSelectedDetailId(con.id)}
                        className="hover:underline text-left cursor-pointer font-bold font-mono text-cyan-600"
                      >
                        {con.contractCode}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 space-y-1">
                      <button
                        onClick={() => setSelectedDetailId(con.id)}
                        className={`flex items-center space-x-1.5 font-semibold text-left cursor-pointer hover:underline ${
                          isLight ? 'text-slate-800' : 'text-slate-200'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{getOrgName(con.orgId)}</span>
                      </button>
                      {con.servicePackage && (
                        <div className="text-[10px] text-slate-400 flex items-center space-x-1 font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/5 text-cyan-500 border border-cyan-500/10">
                            {con.servicePackage}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 space-y-0.5">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Từ: {con.startDate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Đến: {con.endDate}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-600 font-bold">
                      <div>{con.value.toLocaleString('vi-VN')} VNĐ</div>
                      <div className="text-[10px] text-slate-400 font-normal font-sans">{con.billingCycle || 'Tùy chọn'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                        con.status === 'ACTIVE' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : con.status === 'EXPIRED'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        {con.status === 'ACTIVE' ? 'HIỆU LỰC' : con.status === 'EXPIRED' ? 'HẾT HẠN' : 'THANH LÝ'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => setSelectedDetailId(con.id)}
                          className={`p-1.5 border rounded transition-colors cursor-pointer ${
                            isLight 
                              ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                              : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                          }`}
                          title="Xem chi tiết"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(con)}
                          className={`p-1.5 border rounded transition-colors cursor-pointer ${
                            isLight 
                              ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                              : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                          }`}
                          title="Chỉnh sửa nhanh"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(con.id, con.contractCode)}
                          className={`p-1.5 border rounded transition-colors cursor-pointer ${
                            isLight 
                              ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50' 
                              : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                          }`}
                          title="Xóa hợp đồng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredContracts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center font-mono text-slate-500">
                    Chưa ký kết hợp đồng nào hoặc không có dữ liệu phù hợp với bộ lọc tìm kiếm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredContracts.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredContracts.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="hợp đồng"
            />
          </div>
        )}
      </div>

      {/* Add / Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className={`border rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative overflow-y-auto max-h-[90vh] custom-scrollbar ${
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
                {editingContractId ? 'Hiệu Chỉnh Hợp Đồng' : 'Soạn Thảo Hợp Đồng Mới'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingContractId ? `SỐ HỢP ĐỒNG: ${editingContractId}` : 'THIẾT LẬP BÀN GIAO TÀI NGUYÊN ĐÁM MÂY'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Lựa chọn gói dịch vụ */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Gói dịch vụ hoặc Dịch vụ liên kết *</label>
                <select
                  value={servicePackageId}
                  onChange={(e) => {
                    const pkgId = e.target.value;
                    setServicePackageId(pkgId);
                    const selectedPkg = SERVICE_PACKAGES.find(p => p.id === pkgId);
                    if (selectedPkg) {
                      if (selectedPkg.id === 'custom') {
                        setServicePackageName('');
                        setBillingCycle('Tùy chọn');
                        setValue(0);
                      } else {
                        setServicePackageName(selectedPkg.name);
                        setBillingCycle(selectedPkg.billingCycle);
                        setValue(selectedPkg.price);
                        if (startDate) {
                          const calculatedEnd = calculateEndDate(startDate, selectedPkg.durationMonths);
                          setEndDate(calculatedEnd);
                        }
                      }
                    }
                  }}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  {SERVICE_PACKAGES.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} {pkg.price > 0 ? `(${pkg.price.toLocaleString('vi-VN')} VNĐ)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nếu chọn Tùy cấu hình, cho nhập tên dịch vụ và chu kỳ */}
              {servicePackageId === 'custom' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên dịch vụ tùy chỉnh *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Thuê máy chủ riêng cao cấp..."
                      value={servicePackageName}
                      onChange={(e) => setServicePackageName(e.target.value)}
                      className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500 block">Hạn thanh toán / Chu kỳ *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Trọn gói 2 năm, Hàng tháng..."
                      value={billingCycle}
                      onChange={(e) => setBillingCycle(e.target.value)}
                      className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {/* Contract Code */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Mã Hợp Đồng *</label>
                  <input
                    type="text"
                    required
                    placeholder="HD-2026-X"
                    value={contractCode}
                    onChange={(e) => setContractCode(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>

                {/* Contract value */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Tổng giá trị hợp đồng (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    disabled={servicePackageId !== 'custom'}
                    className={`w-full rounded px-3 py-2 focus:outline-none disabled:opacity-60 ${inputBg}`}
                  />
                </div>
              </div>

              {/* Organization Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Doanh nghiệp Bên thuê (Bên B) *</label>
                <select
                  required
                  value={orgId}
                  onChange={(e) => handleOrgChange(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="" disabled>-- Chọn Đơn vị ký hợp đồng --</option>
                  {organizations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </select>
              </div>

              {/* Representative Selection (filtered!) */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Người ký đại diện Bên B *</label>
                <select
                  required
                  value={repId}
                  disabled={!orgId}
                  onChange={(e) => setRepId(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="" disabled>-- Chọn Đại diện ủy quyền --</option>
                  {availableRepsForForm.map(rep => (
                    <option key={rep.id} value={rep.id}>
                      {rep.name} ({rep.position})
                    </option>
                  ))}
                </select>
                {orgId && availableRepsForForm.length === 0 && (
                  <p className="text-[10px] text-amber-600 mt-1">
                    ⚠️ Tổ chức đã chọn chưa khai báo Người đại diện nào! Hãy tạo Người đại diện trước.
                  </p>
                )}
              </div>

              {/* Server List Multi-select Checkbox Grid */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Chọn máy chủ (VPS) liên kết sử dụng *</label>
                <div className={`border rounded p-3 max-h-[120px] overflow-y-auto space-y-1.5 custom-scrollbar ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}>
                  {servers.map(srv => (
                    <label 
                      key={srv.id} 
                      className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 cursor-pointer text-[11px]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedServerIds.includes(srv.id)}
                        onChange={() => toggleServerSelection(srv.id)}
                        className="rounded bg-slate-100 border-slate-300 text-cyan-600 focus:ring-0"
                      />
                      <span className="font-mono font-bold text-cyan-600">{srv.name}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500 text-[10px]">{srv.ip}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-[10px] text-slate-500">{srv.location}</span>
                    </label>
                  ))}
                  {servers.length === 0 && (
                    <p className="text-slate-400 text-[11px] font-mono">Chưa có máy chủ VPS nào hoạt động trong cụm vùng.</p>
                  )}
                </div>
              </div>

              {/* Start & End dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Ngày bắt đầu hiệu lực *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Ngày hết hạn cam kết *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái cam kết</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'EXPIRED' | 'TERMINATED')}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                >
                  <option value="ACTIVE">ACTIVE (Hợp đồng đang có hiệu lực)</option>
                  <option value="EXPIRED">EXPIRED (Đã hết hạn cam kết)</option>
                  <option value="TERMINATED">TERMINATED (Đã làm thủ tục thanh lý)</option>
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
                  {editingContractId ? 'Cập nhật' : 'Ký duyệt hợp đồng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ContractDetailPanel({
  contract,
  organizations,
  representatives,
  servers,
  onBack,
  updateContract,
  theme
}: {
  contract: Contract;
  organizations: any[];
  representatives: any[];
  servers: any[];
  onBack: () => void;
  updateContract: (id: string, data: Partial<Contract>) => void;
  theme: 'light' | 'dark';
}) {
  const [contractCode, setContractCode] = useState(contract.contractCode);
  const [orgId, setOrgId] = useState(contract.orgId);
  const [repId, setRepId] = useState(contract.repId);
  const [startDate, setStartDate] = useState(contract.startDate);
  const [endDate, setEndDate] = useState(contract.endDate);
  const [value, setValue] = useState(contract.value);
  const [status, setStatus] = useState(contract.status);
  const [selectedServerIds, setSelectedServerIds] = useState<string[]>(contract.serverIds || []);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [servicePackageId, setServicePackageId] = useState('');
  const [servicePackageName, setServicePackageName] = useState(contract.servicePackage || '');
  const [billingCycle, setBillingCycle] = useState(contract.billingCycle || '');

  // Advanced Billing, Mail, and Renewal Integration
  const { addInvoice, addLog } = useAppState();
  const [renewalStatus, setRenewalStatus] = useState<'RENEW' | 'RE_RENEW' | 'STOP_RENEW'>(contract.renewalStatus || 'RENEW');
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [renewalMonths, setRenewalMonths] = useState(1);
  const [showRenewalToast, setShowRenewalToast] = useState(false);
  const [renewalToastMessage, setRenewalToastMessage] = useState('');

  const calculateEndDate = (start: string, months: number) => {
    if (!start || months <= 0) return endDate;
    try {
      const date = new Date(start);
      date.setMonth(date.getMonth() + months);
      return date.toISOString().split('T')[0];
    } catch {
      return endDate;
    }
  };

  useEffect(() => {
    setContractCode(contract.contractCode);
    setOrgId(contract.orgId);
    setRepId(contract.repId);
    setStartDate(contract.startDate);
    setEndDate(contract.endDate);
    setValue(contract.value);
    setStatus(contract.status);
    setSelectedServerIds(contract.serverIds || []);
    setRenewalStatus(contract.renewalStatus || 'RENEW');

    const matchedPkg = SERVICE_PACKAGES.find(p => p.name === contract.servicePackage);
    if (matchedPkg) {
      setServicePackageId(matchedPkg.id);
      setServicePackageName(matchedPkg.name);
      setBillingCycle(matchedPkg.billingCycle);
    } else {
      setServicePackageId('custom');
      setServicePackageName(contract.servicePackage || 'Tùy cấu hình (Nhập thủ công)');
      setBillingCycle(contract.billingCycle || 'Tùy chọn');
    }

    setSavedSuccess(false);
  }, [contract]);

  // Utility to extend contract end date
  const addMonthsToDate = (dateStr: string, monthsToAdd: number) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const date = new Date(year, month, day);
    date.setMonth(date.getMonth() + monthsToAdd);
    
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleRenewContract = (months: number) => {
    const nextEndDate = addMonthsToDate(endDate, months);
    
    // Create actual payable renewal invoice
    addInvoice({
      relativeService: `Gia hạn HĐ ${contractCode} (${months} tháng)`,
      serviceType: 'vps',
      amount: value * months,
      dueDate: endDate,
      status: 'PENDING',
      lineId: contract.id
    });

    // Write audit log to core logs
    addLog(
      'Gia hạn hợp đồng',
      `Đã gia hạn thành công Hợp đồng ${contractCode} thêm ${months} tháng. Hạn mới: ${nextEndDate}. Trị giá hóa đơn gia hạn: ${(value * months).toLocaleString('vi-VN')} VNĐ.`,
      'BACKUP_COMPLETED'
    );

    // Update global state of contract
    updateContract(contract.id, {
      endDate: nextEndDate,
      status: 'ACTIVE',
      renewalStatus: 'RENEW'
    });

    setEndDate(nextEndDate);
    setStatus('ACTIVE');
    setRenewalStatus('RENEW');

    setRenewalToastMessage(`Gia hạn hợp đồng ${contractCode} thêm ${months} tháng thành công! Hạn mới: ${nextEndDate}`);
    setShowRenewalToast(true);
    setTimeout(() => setShowRenewalToast(false), 5000);
  };

  const handleSetRenewalStatus = (statusType: 'RE_RENEW' | 'STOP_RENEW') => {
    updateContract(contract.id, {
      renewalStatus: statusType
    });
    setRenewalStatus(statusType);

    if (statusType === 'RE_RENEW') {
      addLog(
        'Thiết lập tái gia hạn',
        `Cấu hình tự động TÁI GIA HẠN hàng tháng cho Hợp đồng ${contractCode}.`,
        'BACKUP_COMPLETED'
      );
      setRenewalToastMessage(`Đã thiết lập tự động tái gia hạn định kỳ cho hợp đồng ${contractCode}`);
    } else {
      addLog(
        'Ngưng gia hạn hợp đồng',
        `Đã NGƯNG GIA HẠN chu kỳ tiếp theo đối với Hợp đồng ${contractCode}. Dịch vụ sẽ tự động ngắt khi hết hạn.`,
        'BACKUP_COMPLETED'
      );
      setRenewalToastMessage(`Đã ngưng gia hạn chu kỳ tiếp theo cho hợp đồng ${contractCode}`);
    }

    setShowRenewalToast(true);
    setTimeout(() => setShowRenewalToast(false), 5000);
  };

  const handleSendEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailSending(true);
    
    // Simulate SMTP handshake
    setTimeout(() => {
      setEmailSending(false);
      setEmailSuccess(true);
      const rep = representatives.find(r => r.id === repId);
      const repEmail = rep ? rep.email : 'contact@phucuong.vn';
      
      addLog(
        'Gửi email hóa đơn',
        `Hệ thống gửi thành công email yêu cầu thanh toán gia hạn hợp đồng ${contractCode} tới đại diện ${rep ? rep.name : ''} (${repEmail}).`,
        'BACKUP_COMPLETED'
      );
    }, 1500);
  };

  // Sync representative selection on organization change in details
  const availableReps = useMemo(() => {
    return representatives.filter(rep => rep.orgId === orgId);
  }, [orgId, representatives]);

  useEffect(() => {
    if (availableReps.length > 0 && !availableReps.find(r => r.id === repId)) {
      setRepId(availableReps[0].id);
    }
  }, [orgId, availableReps, repId]);

  const isChanged =
    contractCode !== contract.contractCode ||
    orgId !== contract.orgId ||
    repId !== contract.repId ||
    startDate !== contract.startDate ||
    endDate !== contract.endDate ||
    value !== contract.value ||
    status !== contract.status ||
    servicePackageName !== contract.servicePackage ||
    billingCycle !== contract.billingCycle ||
    JSON.stringify(selectedServerIds.slice().sort()) !== JSON.stringify((contract.serverIds || []).slice().sort());

  const handleServerToggle = (serverId: string) => {
    if (selectedServerIds.includes(serverId)) {
      setSelectedServerIds(selectedServerIds.filter(id => id !== serverId));
    } else {
      setSelectedServerIds([...selectedServerIds, serverId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateContract(contract.id, {
      contractCode,
      orgId,
      repId,
      startDate,
      endDate,
      value: Number(value),
      status,
      serverIds: selectedServerIds,
      servicePackage: servicePackageName,
      billingCycle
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

  const getOrgName = (id: string) => {
    const org = organizations.find(o => o.id === id);
    return org ? org.name : 'Không xác định';
  };

  const getRepName = (id: string) => {
    const rep = representatives.find(r => r.id === id);
    return rep ? `${rep.name} (${rep.position})` : 'Không xác định';
  };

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
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">HỒ SƠ HỢP ĐỒNG KHÁCH HÀNG</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>Hợp đồng: {contractCode}</h3>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${
          status === 'ACTIVE'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
            : status === 'EXPIRED'
            ? 'bg-amber-50 text-amber-700 border-amber-100'
            : 'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          {status === 'ACTIVE' ? 'HIỆU LỰC' : status === 'EXPIRED' ? 'HẾT HẠN' : 'THANH LÝ'}
        </span>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs rounded-lg flex items-center space-x-2.5 animate-fade-in font-medium">
          <Check className="w-4 h-4" />
          <span>Đã cập nhật hợp đồng và đồng bộ danh sách máy chủ hạ tầng thành công!</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side overview card */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Tổng Quan Điều Khoản</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Bên thuê (Bên B):</span>
                <span className="font-bold text-slate-500 truncate max-w-[150px]" title={getOrgName(orgId)}>
                  {getOrgName(orgId)}
                </span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Đại Diện Pháp Lý:</span>
                <span className="font-bold text-slate-500 truncate max-w-[150px]" title={getRepName(repId)}>
                  {getRepName(repId)}
                </span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Giá trị thuê:</span>
                <span className="font-bold text-emerald-600">{(value || 0).toLocaleString('vi-VN')} VNĐ/tháng</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Số máy chủ gán:</span>
                <span className="text-cyan-500 font-bold">{selectedServerIds.length} máy chủ</span>
              </div>
            </div>
          </div>

          {/* CÔNG CỤ THANH TOÁN & GIA HẠN */}
          <div className="border-t pt-5 border-slate-100 dark:border-slate-900/60 space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Giao dịch & Gia hạn</h4>
            
            {/* Current Renewal Status Indicators */}
            <div className={`p-3 rounded-lg border text-xs space-y-1.5 ${
              renewalStatus === 'RE_RENEW' 
                ? 'bg-emerald-500/5 border-emerald-500/20' 
                : renewalStatus === 'STOP_RENEW'
                ? 'bg-rose-500/5 border-rose-500/20'
                : 'bg-slate-500/5 border-slate-500/10'
            }`}>
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">Phương thức tái ký:</span>
                <span className={`font-bold uppercase tracking-wide text-[10px] px-1.5 py-0.5 rounded ${
                  renewalStatus === 'RE_RENEW' 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                    : renewalStatus === 'STOP_RENEW'
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}>
                  {renewalStatus === 'RE_RENEW' ? 'TÁI GIA HẠN (TỰ ĐỘNG)' : renewalStatus === 'STOP_RENEW' ? 'NGƯNG GIA HẠN' : 'GIA HẠN THỦ CÔNG'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                {renewalStatus === 'RE_RENEW' 
                  ? 'Hệ thống tự động gia hạn thêm 01 tháng và gửi email hóa đơn khi chạm hạn chót.' 
                  : renewalStatus === 'STOP_RENEW'
                  ? 'Hợp đồng sẽ tạm ngắt dịch vụ và thanh lý khi chạm thời điểm hết hiệu lực.'
                  : 'Người quản trị thực hiện gia hạn chủ động bằng nút công cụ bên dưới.'}
              </p>
            </div>

            {/* Actions list */}
            <div className="space-y-2">
              
              {/* Renew Extension Trigger */}
              <div className="space-y-1 bg-slate-500/5 p-2 rounded border border-transparent">
                <label className="text-[9px] font-mono uppercase text-slate-400 block font-semibold">Gia hạn thủ công (Sửa hạn chót)</label>
                <div className="flex space-x-1">
                  <select
                    value={renewalMonths}
                    onChange={(e) => setRenewalMonths(Number(e.target.value))}
                    className="bg-transparent border rounded text-[11px] px-1 py-1 text-slate-400 focus:outline-none flex-1 font-mono cursor-pointer border-slate-300 dark:border-slate-800"
                  >
                    <option value={1}>Gia hạn +1 tháng</option>
                    <option value={3}>Gia hạn +3 tháng</option>
                    <option value={6}>Gia hạn +6 tháng</option>
                    <option value={12}>Gia hạn +12 tháng</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRenewContract(renewalMonths)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-3 py-1.5 rounded cursor-pointer shrink-0 transition-all flex items-center space-x-1"
                    title="Tiến hành gia hạn hợp đồng ngay lập tức"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Thực hiện</span>
                  </button>
                </div>
              </div>

              {/* Status toggles */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetRenewalStatus('RE_RENEW')}
                  className={`py-2 px-2 border rounded text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1 cursor-pointer ${
                    renewalStatus === 'RE_RENEW'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : isLight
                      ? 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Tái gia hạn</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => handleSetRenewalStatus('STOP_RENEW')}
                  className={`py-2 px-2 border rounded text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1 cursor-pointer ${
                    renewalStatus === 'STOP_RENEW'
                      ? 'bg-rose-600 border-rose-600 text-white font-bold'
                      : isLight
                      ? 'bg-white border-slate-200 hover:bg-slate-50 hover:border-rose-400 text-slate-600'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Ngưng gia hạn</span>
                </button>
              </div>

              {/* Email send button */}
              <button
                type="button"
                onClick={() => {
                  setEmailSuccess(false);
                  setIsEmailModalOpen(true);
                }}
                className={`w-full py-2.5 px-3 border rounded text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  isLight
                    ? 'bg-white border-slate-200 hover:bg-slate-50 hover:border-cyan-500 text-cyan-700'
                    : 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-cyan-500/30 text-cyan-400'
                }`}
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Gửi Mail Thanh Toán</span>
              </button>

              {/* Invoice print button */}
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(true)}
                className={`w-full py-2.5 px-3 border rounded text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  isLight
                    ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800 shadow-sm'
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-transparent'
                }`}
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>In & Xuất Hóa Đơn VAT</span>
              </button>

            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">ĐIỀU PHỐI HẠ TẦNG</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Chỉnh sửa hợp đồng cho phép thay đổi dải máy chủ gán quyền khai thác ảo hóa cho tổ chức. 
              Nút <strong className="text-emerald-500 font-semibold">"Lưu thay đổi"</strong> tự động xuất hiện khi các trường dữ liệu hoặc dải máy chủ được tích chọn có sự sai khác.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            CHI TIẾT HỢP ĐỒNG & THUÊ MÁY CHỦ
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Code */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Mã / Số Hợp Đồng *</label>
              <input
                type="text"
                required
                value={contractCode}
                onChange={(e) => setContractCode(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Trạng Thái Hợp Đồng</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'EXPIRED' | 'TERMINATED')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                <option value="ACTIVE">ACTIVE (Hiệu Lực)</option>
                <option value="EXPIRED">EXPIRED (Hết hạn hạn thuê)</option>
                <option value="TERMINATED">TERMINATED (Thanh lý hợp đồng)</option>
              </select>
            </div>

            {/* Organization Selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Bên Thuê (Bên B) *</label>
              <select
                required
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                {organizations.map(org => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>

            {/* Representative Selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Người Đại Diện Trực Thuộc *</label>
              <select
                required
                value={repId}
                onChange={(e) => setRepId(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                {availableReps.map(rep => (
                  <option key={rep.id} value={rep.id}>{rep.name} ({rep.position})</option>
                ))}
                {availableReps.length === 0 && (
                  <option value="">-- Không có đại diện trực thuộc, vui lòng tạo bên nhân sự trước --</option>
                )}
              </select>
            </div>

            {/* Start Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Ngày bắt đầu hiệu lực *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* End Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Ngày hết hạn dự kiến *</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Lựa chọn gói dịch vụ */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Gói Dịch Vụ Hệ Thống *</label>
              <select
                value={servicePackageId}
                onChange={(e) => {
                  const pkgId = e.target.value;
                  setServicePackageId(pkgId);
                  const selectedPkg = SERVICE_PACKAGES.find(p => p.id === pkgId);
                  if (selectedPkg) {
                    if (selectedPkg.id === 'custom') {
                      setServicePackageName('');
                      setBillingCycle('Tùy chọn');
                      setValue(0);
                    } else {
                      setServicePackageName(selectedPkg.name);
                      setBillingCycle(selectedPkg.billingCycle);
                      setValue(selectedPkg.price);
                      if (startDate) {
                        const calculatedEnd = calculateEndDate(startDate, selectedPkg.durationMonths);
                        setEndDate(calculatedEnd);
                      }
                    }
                  }
                }}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                {SERVICE_PACKAGES.map(pkg => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} {pkg.price > 0 ? `(${pkg.price.toLocaleString('vi-VN')} VNĐ)` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Nếu chọn Tùy cấu hình, cho nhập tên dịch vụ và chu kỳ */}
            {servicePackageId === 'custom' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tên dịch vụ tùy chỉnh *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Thuê máy chủ riêng cao cấp..."
                    value={servicePackageName}
                    onChange={(e) => setServicePackageName(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none text-xs ${inputBg}`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Hạn thanh toán / Chu kỳ *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Trọn gói 2 năm, Hàng tháng..."
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none text-xs ${inputBg}`}
                  />
                </div>
              </>
            )}

            {/* Contract Value */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tổng Giá Trị Hợp Đồng (VNĐ) *</label>
              <input
                type="number"
                required
                min={0}
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                disabled={servicePackageId !== 'custom'}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono disabled:opacity-60 ${inputBg}`}
              />
            </div>

            {/* Servers Gán checklist */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Danh Sách Máy Chủ Ủy Quyền ({selectedServerIds.length} gán)</label>
              <div className={`p-3 rounded-lg border max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
              }`}>
                {servers.map(srv => {
                  const isChecked = selectedServerIds.includes(srv.id);
                  return (
                    <label key={srv.id} className="flex items-start space-x-2 p-1.5 rounded hover:bg-cyan-500/5 cursor-pointer text-xs transition-colors">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleServerToggle(srv.id)}
                        className="mt-0.5 rounded text-cyan-600 focus:ring-cyan-500 border-slate-300 dark:border-slate-700 bg-transparent shrink-0"
                      />
                      <div className="font-mono">
                        <span className={`font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{srv.name}</span>
                        <span className="text-[10px] text-slate-400 block">{srv.ipAddress || srv.ip || ''} | {srv.cpu || 2} vCPU, {srv.ram || 4}GB</span>
                      </div>
                    </label>
                  );
                })}
                {servers.length === 0 && (
                  <span className="text-slate-500 italic p-2 block col-span-2 text-center">Chưa có máy chủ vật lý nào trong hệ thống.</span>
                )}
              </div>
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

      {/* RENEWAL FEEDBACK TOAST */}
      {showRenewalToast && (
        <div className="fixed bottom-6 right-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-white shadow-2xl z-50 flex items-center space-x-3.5 max-w-md animate-fade-in">
          <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="text-xs font-bold text-emerald-400 font-mono">ĐỒNG BỘ GIAO DỊCH</h5>
            <p className="text-[11px] text-slate-300 leading-tight mt-0.5">{renewalToastMessage}</p>
          </div>
          <button onClick={() => setShowRenewalToast(false)} className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* EMAIL MODAL */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-xl rounded-xl border p-6 shadow-2xl ${
            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-100'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 mb-4 border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-cyan-500 animate-pulse" />
                <h4 className="text-sm font-display font-bold uppercase tracking-wider">Hộp thư yêu cầu thanh toán</h4>
              </div>
              <button 
                onClick={() => setIsEmailModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {emailSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <h5 className="font-bold text-sm text-emerald-500">Gửi Email Thành Công!</h5>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    Hóa đơn thanh toán của hợp đồng <span className="font-mono font-bold text-slate-300">{contractCode}</span> đã được gửi thành công tới hòm thư của đại diện khách hàng.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-lg text-[11px] font-mono text-slate-400 text-left max-w-sm mx-auto space-y-1">
                  <div>• Người nhận: {getRepName(repId)}</div>
                  <div>• Email: {representatives.find(r => r.id === repId)?.email || 'contact@phucuong.vn'}</div>
                  <div>• Giao dịch: Gia hạn {contractCode}</div>
                  <div>• Trị giá hóa đơn: {value.toLocaleString('vi-VN')} VNĐ</div>
                </div>
                <button
                  onClick={() => setIsEmailModalOpen(false)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Hoàn tất
                </button>
              </div>
            ) : emailSending ? (
              <div className="text-center py-12 space-y-4">
                <div className="mx-auto w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-xs font-mono text-slate-400">Đang khởi tạo kết nối SMTP & mã hóa nội dung...</div>
              </div>
            ) : (
              <form onSubmit={handleSendEmailSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 bg-slate-500/5 p-3 rounded-lg text-slate-400 font-mono">
                  <div>
                    <span className="block text-[9px] text-slate-500">Khách thuê (Bên B):</span>
                    <span className="font-bold text-slate-300">{getOrgName(orgId)}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500">Người đại diện:</span>
                    <span className="font-bold text-slate-300">{getRepName(repId)} ({representatives.find(r => r.id === repId)?.email || 'phucuong@gmail.com'})</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[10px] text-slate-400 block font-semibold uppercase">Tiêu đề thư (Subject)</label>
                  <input
                    type="text"
                    required
                    defaultValue={`[CYBERINFRA] Thông báo và Yêu cầu thanh toán gia hạn hợp đồng ${contractCode}`}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-mono ${inputBg}`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[10px] text-slate-400 block font-semibold uppercase">Nội dung thư (Body Mail Template)</label>
                  <textarea
                    rows={8}
                    required
                    defaultValue={`Kính gửi Ông/Bà ${getRepName(repId)},\n\nCyber-Infra Cloud Portal xin trân trọng thông báo hợp đồng thuê hạ tầng máy chủ ảo ${contractCode} của Quý công ty sắp đến chu kỳ gia hạn cước phí.\n\nThông tin chi tiết yêu cầu thanh toán:\n- Số hợp đồng: ${contractCode}\n- Bên thuê (Bên B): ${getOrgName(orgId)}\n- Trị giá chu kỳ: ${value.toLocaleString('vi-VN')} VNĐ\n- Hạn thanh toán: ${endDate}\n\nQuý khách vui lòng chuyển khoản thanh toán tới tài khoản thụ hưởng của Cyber-Infra:\n- Ngân hàng thụ hưởng: VIETCOMBANK (Ngân hàng TMCP Ngoại thương Việt Nam)\n- Tên người thụ hưởng: CONG TY CO PHAN CONG NGHE CYBERINFRA VIET NAM\n- Số tài khoản: 103252119042\n- Nội dung chuyển khoản: THANH TOAN GIA HAN ${contractCode}\n\nTrân trọng cảm ơn sự tín nhiệm của Quý đối tác!\nBộ phận Kế toán - Cyber-Infra Việt Nam.`}
                    className={`w-full rounded px-3 py-2 focus:outline-none font-sans leading-relaxed resize-none ${inputBg}`}
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEmailModalOpen(false)}
                    className="px-4 py-2 border rounded text-slate-400 hover:text-slate-200 cursor-pointer text-xs"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded cursor-pointer transition-colors text-xs flex items-center space-x-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Gửi Mail Thanh Toán</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* PRINT VAT INVOICE MODAL */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white text-slate-800 rounded-xl p-8 shadow-2xl relative border border-slate-300 my-8 overflow-y-auto max-h-[90vh]">
            
            {/* Header toolbar for print/export (invisible during real print) */}
            <div className="flex justify-between items-center pb-4 mb-6 border-b border-slate-200 no-print flex-wrap gap-2">
              <span className="text-xs font-mono text-slate-500">HỆ THỐNG XUẤT HÓA ĐƠN VAT CHÍNH THỨC</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    window.print();
                    addLog(
                      'In hóa đơn',
                      `Người dùng kích hoạt lệnh in Hóa đơn GTGT của Hợp đồng ${contractCode} trong trình duyệt.`,
                      'BACKUP_COMPLETED'
                    );
                  }}
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Hóa Đơn</span>
                </button>
                <button
                  onClick={() => {
                    const invoiceContent = `
=========================================
      HÓA ĐƠN GIÁ TRỊ GIA TĂNG (VAT)
=========================================
Mã Hóa đơn: #VAT-${contractCode}-${Math.floor(Math.random() * 900000) + 100000}
Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}

ĐƠN VỊ BÁN HÀNG:
Công ty Cổ phần Công nghệ Cyber-Infra Việt Nam
Mã số thuế: 0109988421
Địa chỉ: Tòa nhà CMC, 11 Duy Tân, Cầu Giấy, Hà Nội

ĐƠN VỊ MUA HÀNG:
Tên công ty: ${getOrgName(orgId)}
Địa chỉ: ${organizations.find(o => o.id === orgId)?.address || 'Chưa cập nhật'}
Mã số thuế: ${organizations.find(o => o.id === orgId)?.taxCode || '---'}
Đại diện: ${getRepName(repId)}

CHI TIẾT THANH TOÁN:
1. Phí thuê hạ tầng ảo hóa máy chủ định kỳ theo hợp đồng ${contractCode}
   - Đơn giá chu kỳ: ${value.toLocaleString('vi-VN')} VNĐ
   - Số lượng: 1 chu kỳ
   - Thành tiền: ${value.toLocaleString('vi-VN')} VNĐ

Cộng tiền hàng: ${value.toLocaleString('vi-VN')} VNĐ
Thuế suất GTGT (10%): ${(value * 0.1).toLocaleString('vi-VN')} VNĐ
Tổng cộng tiền thanh toán: ${(value * 1.1).toLocaleString('vi-VN')} VNĐ

-----------------------------------------
Cảm ơn Quý khách đã sử dụng dịch vụ!
                    `;
                    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `HOA_DON_VAT_${contractCode}.txt`;
                    link.click();
                    URL.revokeObjectURL(url);

                    addLog(
                      'Xuất hóa đơn',
                      `Đã tải xuống file bản kê Hóa đơn GTGT điện tử dạng TXT cho Hợp đồng ${contractCode}.`,
                      'BACKUP_COMPLETED'
                    );
                  }}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Tải Bản Kê .txt</span>
                </button>
                <button
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-4 py-1.5 border border-slate-300 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>

            {/* INVOICE CONTENT STYLED FOR REALISTIC VAT PRINTING */}
            <div className="font-sans text-slate-800 space-y-6">
              {/* VAT Invoice Header */}
              <div className="flex justify-between items-start border-b-2 border-red-700 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-red-700 uppercase tracking-wide">Hóa Đơn Giá Trị Gia Tăng</h2>
                  <p className="text-[11px] text-slate-500 italic mt-0.5">(Hóa đơn điện tử chuyển đổi từ hệ thống gốc)</p>
                  <p className="text-xs text-slate-600 font-semibold mt-1">Ngày xuất hóa đơn: {new Date().toLocaleDateString('vi-VN')}</p>
                </div>
                <div className="text-right text-xs font-mono space-y-0.5 text-slate-600">
                  <div>Mẫu số: 01GTKT0/001</div>
                  <div>Ký hiệu: AA/26E</div>
                  <div>Số: <span className="text-red-600 font-bold">00{Math.floor(Math.random() * 90000) + 10000}</span></div>
                </div>
              </div>

              {/* Seller details */}
              <div className="text-xs border-b border-slate-200 pb-3">
                <h3 className="font-bold text-slate-900 uppercase">ĐƠN VỊ BÁN HÀNG: CÔNG TY CỔ PHẦN CÔNG NGHỆ CYBERINFRA VIỆT NAM</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-1 text-slate-600">
                  <div>• Mã số thuế: <span className="font-bold text-slate-800">0109988421</span></div>
                  <div>• Điện thoại: 1900 6000 | Email: billing@cyberinfra.vn</div>
                  <div className="md:col-span-2">• Địa chỉ trụ sở chính: Tòa nhà CMC, số 11 phố Duy Tân, phường Dịch Vọng Hậu, quận Cầu Giấy, thành phố Hà Nội</div>
                </div>
              </div>

              {/* Buyer details */}
              <div className="text-xs border-b border-slate-200 pb-3">
                <h3 className="font-bold text-slate-900 uppercase">ĐƠN VỊ MUA HÀNG (KHÁCH HÀNG THUÊ HẠ TẦNG)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-1 text-slate-600">
                  <div className="md:col-span-2">• Tên đơn vị / Tổ chức: <span className="font-bold text-slate-800">{getOrgName(orgId)}</span></div>
                  <div>• Mã số thuế: <span className="font-bold text-slate-800">{organizations.find(o => o.id === orgId)?.taxCode || '---'}</span></div>
                  <div>• Người mua hàng đại diện: <span className="font-semibold text-slate-800">{getRepName(repId)}</span></div>
                  <div className="md:col-span-2">• Địa chỉ liên hệ: {organizations.find(o => o.id === orgId)?.address || 'Chưa cập nhật'}</div>
                </div>
              </div>

              {/* Invoice line items table */}
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                      <th className="border border-slate-300 p-2 text-center w-10">STT</th>
                      <th className="border border-slate-300 p-2">Tên hàng hóa, dịch vụ</th>
                      <th className="border border-slate-300 p-2 text-center w-16">ĐVT</th>
                      <th className="border border-slate-300 p-2 text-center w-12">SL</th>
                      <th className="border border-slate-300 p-2 text-right">Đơn giá (VNĐ)</th>
                      <th className="border border-slate-300 p-2 text-right">Thành tiền (VNĐ)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Render servers list as specific line items, or fallback if none assigned */}
                    {servers.filter(srv => selectedServerIds.includes(srv.id)).length > 0 ? (
                      servers.filter(srv => selectedServerIds.includes(srv.id)).map((srv, idx) => (
                        <tr key={srv.id} className="text-slate-700">
                          <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                          <td className="border border-slate-300 p-2 font-medium">
                            Phí thuê hạ tầng máy chủ ảo Cloud Server {srv.name} ({srv.cpu} vCPU, {srv.ram}GB RAM, {srv.ipAddress || srv.ip || ''})
                          </td>
                          <td className="border border-slate-300 p-2 text-center">Tháng</td>
                          <td className="border border-slate-300 p-2 text-center">1</td>
                          <td className="border border-slate-300 p-2 text-right font-mono">{(srv.monthlyRate || 0).toLocaleString('vi-VN')}</td>
                          <td className="border border-slate-300 p-2 text-right font-mono font-semibold">{(srv.monthlyRate || 0).toLocaleString('vi-VN')}</td>
                        </tr>
                      ))
                    ) : (
                      <tr className="text-slate-700">
                        <td className="border border-slate-300 p-2 text-center">1</td>
                        <td className="border border-slate-300 p-2 font-medium">
                          Phí ủy quyền khai thác tài nguyên ảo hóa theo thỏa thuận hợp đồng {contractCode}
                        </td>
                        <td className="border border-slate-300 p-2 text-center">Tháng</td>
                        <td className="border border-slate-300 p-2 text-center">1</td>
                        <td className="border border-slate-300 p-2 text-right font-mono">{(value || 0).toLocaleString('vi-VN')}</td>
                        <td className="border border-slate-300 p-2 text-right font-mono font-semibold">{(value || 0).toLocaleString('vi-VN')}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* VAT calculations */}
              <div className="text-xs space-y-1.5 pl-24 md:pl-48">
                <div className="flex justify-between border-b border-dashed pb-1 border-slate-200">
                  <span className="text-slate-500">• Cộng tiền hàng (Subtotal):</span>
                  <span className="font-bold text-slate-800 font-mono">{value.toLocaleString('vi-VN')} VNĐ</span>
                </div>
                <div className="flex justify-between border-b border-dashed pb-1 border-slate-200">
                  <span className="text-slate-500">• Thuế suất thuế GTGT (VAT Rate):</span>
                  <span className="font-bold text-slate-800 font-mono">10%</span>
                </div>
                <div className="flex justify-between border-b border-dashed pb-1 border-slate-200">
                  <span className="text-slate-500">• Tiền thuế giá trị gia tăng (VAT Amount):</span>
                  <span className="font-bold text-slate-800 font-mono">{(value * 0.1).toLocaleString('vi-VN')} VNĐ</span>
                </div>
                <div className="flex justify-between bg-slate-50 p-2 rounded border border-slate-100">
                  <span className="font-bold text-slate-700">• Tổng cộng tiền thanh toán:</span>
                  <span className="font-bold text-red-600 font-mono text-sm">{(value * 1.1).toLocaleString('vi-VN')} VNĐ</span>
                </div>
              </div>

              {/* Stamp and signature placeholders */}
              <div className="grid grid-cols-2 gap-4 text-center text-xs pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <p className="font-bold uppercase text-slate-600">Người Mua Hàng</p>
                  <p className="text-[10px] text-slate-400 italic">(Ký, ghi rõ họ tên)</p>
                  <div className="h-16"></div>
                  <p className="font-semibold text-slate-700">{getRepName(repId)}</p>
                </div>
                <div className="space-y-1 flex flex-col items-center">
                  <p className="font-bold uppercase text-slate-600">Người Bán Hàng (Kế toán)</p>
                  <p className="text-[10px] text-slate-400 italic">(Được số hóa, ký điện tử)</p>
                  <div className="h-16 flex items-center justify-center relative">
                    {/* Glowing Digitized Stamp mock */}
                    <div className="border-2 border-red-500/40 rounded px-2.5 py-1 text-[9px] text-red-500 font-bold tracking-tight uppercase font-mono rotate-[-3deg]">
                      <span className="block text-[7px]">ĐÃ KÝ SỐ (SIGNED)</span>
                      CYBERINFRA CORP
                    </div>
                  </div>
                  <p className="font-semibold text-slate-700">Cyber-Infra Billing Dept</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
