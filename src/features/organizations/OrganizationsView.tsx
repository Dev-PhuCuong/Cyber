import React, { useState, useEffect } from 'react';
import { useAppState } from '../../store/StateContext';
import { Organization } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  Building2, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Shield, 
  Phone, 
  Mail, 
  MapPin,
  Eye,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function OrganizationsView() {
  const { 
    organizations, 
    addOrganization, 
    updateOrganization, 
    deleteOrganization,
    theme,
    globalSelectedDetailId,
    setGlobalSelectedDetailId
  } = useAppState();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrgId, setEditingOrgId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSelectedDetailId && globalSelectedDetailId.startsWith('ORG-')) {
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
  const [name, setName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  const filteredOrgs = organizations.filter(org => 
    org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (org.taxCode && org.taxCode.includes(searchTerm)) ||
    org.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedDetailId) {
    const selectedOrg = organizations.find(o => o.id === selectedDetailId);
    if (selectedOrg) {
      return (
        <OrganizationDetailPanel
          org={selectedOrg}
          onBack={handleBack}
          updateOrg={updateOrganization}
          theme={theme}
        />
      );
    }
  }

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrgs = filteredOrgs.slice(indexOfFirstItem, indexOfLastItem);

  const handleOpenCreate = () => {
    setEditingOrgId(null);
    setName('');
    setTaxCode('');
    setAddress('');
    setPhone('');
    setEmail('');
    setStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (org: Organization) => {
    setEditingOrgId(org.id);
    setName(org.name);
    setTaxCode(org.taxCode || '');
    setAddress(org.address);
    setPhone(org.phone);
    setEmail(org.email);
    setStatus(org.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name,
      taxCode: taxCode.trim() || undefined,
      address,
      phone,
      email,
      status
    };

    if (editingOrgId) {
      updateOrganization(editingOrgId, data);
    } else {
      addOrganization(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, orgName: string) => {
    if (window.confirm(`Bạn có chắc muốn xóa tổ chức "${orgName}"? Các hợp đồng và đại diện liên quan có thể bị ảnh hưởng.`)) {
      deleteOrganization(id);
      // Adjust page if empty
      const totalAfterDelete = filteredOrgs.length - 1;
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
  const cardBg = isLight ? 'bg-white border-slate-200/80 shadow-sm' : 'bg-slate-900/30 border-slate-800';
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
              <Building2 className="w-5 h-5" />
            </div>
            <span>Quản Lý Đơn Vị Thuê Hạ Tầng (Organizations)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Danh sách tổ chức, doanh nghiệp và đối tác liên kết ký kết thuê hệ thống máy chủ và giải pháp mạng.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Khai báo Đơn vị mới</span>
        </button>
      </div>

      {/* Statistics panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Tổng số tổ chức</div>
            <div className={`text-lg font-mono font-bold mt-0.5 ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>{organizations.length}</div>
          </div>
          <Building2 className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Hoạt động</div>
            <div className="text-lg font-mono font-bold text-emerald-500 mt-0.5">
              {organizations.filter(o => o.status === 'ACTIVE').length}
            </div>
          </div>
          <Shield className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Tạm khóa</div>
            <div className="text-lg font-mono font-bold text-purple-500 mt-0.5">
              {organizations.filter(o => o.status === 'INACTIVE').length}
            </div>
          </div>
          <X className="w-7 h-7 text-purple-500/40" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên tổ chức, mã số thuế, email..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1); // reset to first page on search
          }}
          className={`w-full bg-transparent border-none text-xs focus:outline-none ${
            isLight ? 'text-slate-800 placeholder-slate-400' : 'text-slate-200 placeholder-slate-500'
          }`}
        />
      </div>

      {/* Data Table */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        isLight ? 'bg-white border-slate-200/80' : 'bg-slate-950 border-slate-900'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono text-slate-400 uppercase tracking-wider ${
                isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
              }`}>
                <th className="py-3 px-4">Mã số (ID)</th>
                <th className="py-3 px-4">Tên Tổ Chức / MST</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentOrgs.map(org => (
                <tr key={org.id} className={`transition-colors ${
                  isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                }`}>
                  <td className="py-3.5 px-4 font-mono text-cyan-600 font-semibold">
                    <button 
                      onClick={() => setSelectedDetailId(org.id)}
                      className="hover:underline text-left cursor-pointer font-bold font-mono text-cyan-600"
                    >
                      {org.id}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => setSelectedDetailId(org.id)}
                      className={`font-semibold hover:underline text-left cursor-pointer ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
                    >
                      {org.name}
                    </button>
                    {org.taxCode && (
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">MST: {org.taxCode}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      org.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-purple-50 text-purple-700 border-purple-100'
                    }`}>
                      {org.status === 'ACTIVE' ? 'ĐANG HOẠT ĐỘNG' : 'TẠM KHÓA'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => setSelectedDetailId(org.id)}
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
                        onClick={() => handleOpenEdit(org)}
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
                        onClick={() => handleDelete(org.id, org.name)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                        }`}
                        title="Xóa tổ chức"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrgs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center font-mono text-slate-500">
                    Không tìm thấy dữ liệu tổ chức nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredOrgs.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredOrgs.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="tổ chức"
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
                {editingOrgId ? 'Cập Nhật Đơn Vị Thuê' : 'Khai Báo Tổ Chức Mới'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingOrgId ? `ĐANG CHỈNH SỬA: ${editingOrgId}` : 'KÝ HỢP ĐỒNG KHÁCH HÀNG MỚI'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên Tổ Chức / Doanh Nghiệp *</label>
                <input
                  type="text"
                  required
                  placeholder="Công ty Cổ phần công nghệ ABC"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Tax Code */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Mã số thuế</label>
                <input
                  type="text"
                  placeholder="0101234567"
                  value={taxCode}
                  onChange={(e) => setTaxCode(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Contact Info Group */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Điện thoại liên hệ *</label>
                  <input
                    type="text"
                    required
                    placeholder="024 xxxx xxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Email liên hệ *</label>
                  <input
                    type="email"
                    required
                    placeholder="support@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Địa chỉ Trụ sở / Đại diện *</label>
                <textarea
                  required
                  placeholder="Số nhà, Tên đường, Quận, Thành phố..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className={`w-full rounded px-3 py-2 focus:outline-none resize-none ${inputBg}`}
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái hạ tầng</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                >
                  <option value="ACTIVE">ACTIVE (Kích hoạt đầy đủ)</option>
                  <option value="INACTIVE">INACTIVE (Khóa / Tạm dừng dịch vụ)</option>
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
                  {editingOrgId ? 'Cập nhật' : 'Khởi tạo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function OrganizationDetailPanel({ 
  org, 
  onBack, 
  updateOrg, 
  theme 
}: { 
  org: Organization; 
  onBack: () => void; 
  updateOrg: (id: string, data: Partial<Organization>) => void;
  theme: 'light' | 'dark';
}) {
  const [name, setName] = useState(org.name);
  const [taxCode, setTaxCode] = useState(org.taxCode || '');
  const [phone, setPhone] = useState(org.phone);
  const [email, setEmail] = useState(org.email);
  const [address, setAddress] = useState(org.address);
  const [status, setStatus] = useState(org.status);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setName(org.name);
    setTaxCode(org.taxCode || '');
    setPhone(org.phone);
    setEmail(org.email);
    setAddress(org.address);
    setStatus(org.status);
    setSavedSuccess(false);
  }, [org]);

  const isChanged = 
    name !== org.name || 
    taxCode !== (org.taxCode || '') || 
    phone !== org.phone || 
    email !== org.email || 
    address !== org.address || 
    status !== org.status;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrg(org.id, {
      name,
      taxCode: taxCode.trim() || undefined,
      phone,
      email,
      address,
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
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">HỒ SƠ KHÁCH THUÊ</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>{org.name}</h3>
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
          <span>Hệ thống đã lưu cập nhật thành công! Dữ liệu của khách thuê được đồng bộ.</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Stats/Overview Card */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Thông Tin Chung</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Mã Tổ Chức:</span>
                <span className="font-bold text-cyan-600">{org.id}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Mã Số Thuế:</span>
                <span className="font-bold text-slate-500">{org.taxCode || '--'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Trạng Thái:</span>
                <span className={status === 'ACTIVE' ? 'text-emerald-500 font-bold' : 'text-purple-400 font-bold'}>{status}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">HƯỚNG DẪN VẬN HÀNH</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Tại đây, bạn có thể chỉnh sửa trực tiếp các trường thông tin của đơn vị thuê hạ tầng. 
              Nút <strong className="text-emerald-500 font-semibold">"Lưu thay đổi"</strong> chỉ hiển thị khi có sự thay đổi thực tế so với dữ liệu gốc của hệ thống nhằm đảm bảo kiểm soát tính thống nhất dữ liệu.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-5 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            BIỂU MẪU CẬP NHẬT CHI TIẾT
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tên Tổ Chức / Doanh Nghiệp *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-medium ${inputBg}`}
              />
            </div>

            {/* Tax Code */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Mã Số Thuế</label>
              <input
                type="text"
                value={taxCode}
                onChange={(e) => setTaxCode(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Trạng Thái Hạ Tầng</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                <option value="ACTIVE">ACTIVE (Hoạt động bình thường)</option>
                <option value="INACTIVE">INACTIVE (Khóa / Tạm dừng hệ thống)</option>
              </select>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Điện Thoại Đầu Mối *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Hộp Thư Liên Hệ *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Địa Chỉ Trụ Sở *</label>
              <textarea
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs resize-none leading-relaxed ${inputBg}`}
              />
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
