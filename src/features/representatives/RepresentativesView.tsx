import React, { useState, useEffect } from 'react';
import { useAppState } from '../../store/StateContext';
import { Representative } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  UserSquare2, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Building2, 
  Phone, 
  Mail,
  Eye,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function RepresentativesView() {
  const { 
    representatives, 
    organizations, 
    addRepresentative, 
    updateRepresentative, 
    deleteRepresentative,
    theme,
    globalSelectedDetailId,
    setGlobalSelectedDetailId
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRepId, setEditingRepId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSelectedDetailId && globalSelectedDetailId.startsWith('REP-')) {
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
  const [orgId, setOrgId] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [idCard, setIdCard] = useState('');

  // Find org name for display
  const getOrgName = (id: string) => {
    const org = organizations.find(o => o.id === id);
    return org ? org.name : 'Không xác định';
  };

  const filteredReps = representatives.filter(rep => {
    const orgName = getOrgName(rep.orgId).toLowerCase();
    return rep.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rep.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rep.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orgName.includes(searchTerm.toLowerCase());
  });

  if (selectedDetailId) {
    const selectedRep = representatives.find(r => r.id === selectedDetailId);
    if (selectedRep) {
      return (
        <RepresentativeDetailPanel
          rep={selectedRep}
          organizations={organizations}
          onBack={handleBack}
          updateRep={updateRepresentative}
          theme={theme}
        />
      );
    }
  }

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReps = filteredReps.slice(indexOfFirstItem, indexOfLastItem);

  const handleOpenCreate = () => {
    setEditingRepId(null);
    setOrgId(organizations[0]?.id || '');
    setName('');
    setPosition('');
    setPhone('');
    setEmail('');
    setIdCard('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rep: Representative) => {
    setEditingRepId(rep.id);
    setOrgId(rep.orgId);
    setName(rep.name);
    setPosition(rep.position);
    setPhone(rep.phone);
    setEmail(rep.email);
    setIdCard(rep.idCard || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !orgId) return;

    const data = {
      orgId,
      name,
      position,
      phone,
      email,
      idCard: idCard.trim() || undefined
    };

    if (editingRepId) {
      updateRepresentative(editingRepId, data);
    } else {
      addRepresentative(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, repName: string) => {
    if (window.confirm(`Bạn có chắc muốn xóa người đại diện "${repName}"?`)) {
      deleteRepresentative(id);
      // Adjust page if empty
      const totalAfterDelete = filteredReps.length - 1;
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
              <UserSquare2 className="w-5 h-5" />
            </div>
            <span>Quản Lý Người Đại Diện (Representatives)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Danh sách nhân sự đại diện pháp lý hoặc quản trị viên đầu mối liên hệ kỹ thuật/tài chính của các doanh nghiệp thuê.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          disabled={organizations.length === 0}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Người đại diện</span>
        </button>
      </div>

      {/* Warnings when no organizations exist */}
      {organizations.length === 0 && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs">
          ⚠️ Chưa có tổ chức nào được khai báo trong hệ thống. Hãy tạo ít nhất một <strong>Tổ chức thuê</strong> trước khi bổ sung Người đại diện.
        </div>
      )}

      {/* Statistics panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Tổng số người đại diện</div>
            <div className={`text-lg font-mono font-bold mt-0.5 ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>{representatives.length}</div>
          </div>
          <UserSquare2 className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">Số tổ chức đã có đại diện</div>
            <div className={`text-lg font-mono font-bold mt-0.5 ${isLight ? 'text-slate-800' : 'text-emerald-400'}`}>
              {new Set(representatives.map(r => r.orgId)).size}/{organizations.length} đơn vị
            </div>
          </div>
          <Building2 className="w-7 h-7 text-emerald-500/40" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên người đại diện, chức danh, tổ chức..."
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
                <th className="py-3 px-4">Người Đại Diện</th>
                <th className="py-3 px-4">Tổ Chức Quản Lý</th>
                <th className="py-3 px-4">Liên Hệ</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentReps.map(rep => (
                <tr key={rep.id} className={`transition-colors ${
                  isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                }`}>
                  <td className="py-3.5 px-4 font-mono text-cyan-600 font-semibold">
                    <button
                      onClick={() => setSelectedDetailId(rep.id)}
                      className="hover:underline text-left cursor-pointer font-bold font-mono text-cyan-600"
                    >
                      {rep.id}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => setSelectedDetailId(rep.id)}
                      className={`font-semibold hover:underline text-left cursor-pointer ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
                    >
                      {rep.name}
                    </button>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{rep.position}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center text-slate-500">
                      <Building2 className="w-3.5 h-3.5 text-cyan-500 mr-1.5 shrink-0" />
                      <span className="font-medium text-cyan-600">{getOrgName(rep.orgId)}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 space-y-1">
                    <div className="flex items-center text-slate-500">
                      <Phone className="w-3 h-3 text-slate-400 mr-1.5 shrink-0" />
                      <span>{rep.phone}</span>
                    </div>
                    <div className="flex items-center text-slate-500">
                      <Mail className="w-3 h-3 text-slate-400 mr-1.5 shrink-0" />
                      <span>{rep.email}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => setSelectedDetailId(rep.id)}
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
                        onClick={() => handleOpenEdit(rep)}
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
                        onClick={() => handleDelete(rep.id, rep.name)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                        }`}
                        title="Xóa người đại diện"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredReps.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center font-mono text-slate-500">
                    Không tìm thấy dữ liệu người đại diện nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredReps.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredReps.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="người đại diện"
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
                {editingRepId ? 'Cập Nhật Người Đại Diện' : 'Khai Báo Người Đại Diện'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingRepId ? `ĐANG CHỈNH SỬA: ${editingRepId}` : 'THIẾT LẬP ĐẦU MỐI LIÊN HỆ'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Linked Organization Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Tổ chức trực thuộc *</label>
                <select
                  required
                  value={orgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="" disabled>-- Chọn doanh nghiệp ký kết --</option>
                  {organizations.map(org => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Họ và Tên người đại diện *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Position / Title */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Chức vụ / Phòng ban *</label>
                <input
                  type="text"
                  required
                  placeholder="Giám đốc công nghệ (CTO), Trưởng phòng hạ tầng..."
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Số điện thoại di động *</label>
                  <input
                    type="text"
                    required
                    placeholder="09xx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Email giao dịch *</label>
                  <input
                    type="email"
                    required
                    placeholder="cto@abc.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              {/* ID Card Passport */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Số CMND / CCCD / Hộ chiếu</label>
                <input
                  type="text"
                  placeholder="00109xxxxxxxx"
                  value={idCard}
                  onChange={(e) => setIdCard(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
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
                  {editingRepId ? 'Cập nhật' : 'Lưu thông tin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RepresentativeDetailPanel({
  rep,
  organizations,
  onBack,
  updateRep,
  theme
}: {
  rep: Representative;
  organizations: any[];
  onBack: () => void;
  updateRep: (id: string, data: Partial<Representative>) => void;
  theme: 'light' | 'dark';
}) {
  const [orgId, setOrgId] = useState(rep.orgId);
  const [name, setName] = useState(rep.name);
  const [position, setPosition] = useState(rep.position);
  const [phone, setPhone] = useState(rep.phone);
  const [email, setEmail] = useState(rep.email);
  const [idCard, setIdCard] = useState(rep.idCard || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setOrgId(rep.orgId);
    setName(rep.name);
    setPosition(rep.position);
    setPhone(rep.phone);
    setEmail(rep.email);
    setIdCard(rep.idCard || '');
    setSavedSuccess(false);
  }, [rep]);

  const isChanged =
    orgId !== rep.orgId ||
    name !== rep.name ||
    position !== rep.position ||
    phone !== rep.phone ||
    email !== rep.email ||
    idCard !== (rep.idCard || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRep(rep.id, {
      orgId,
      name,
      position,
      phone,
      email,
      idCard: idCard.trim() || undefined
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
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">HỒ SƠ NHÂN SỰ ĐẠI DIỆN</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>{rep.name}</h3>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${
          isLight ? 'bg-cyan-50 text-cyan-700 border-cyan-100' : 'bg-cyan-950/40 text-cyan-400 border-cyan-900/30'
        }`}>
          {rep.id}
        </span>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs rounded-lg flex items-center space-x-2.5 animate-fade-in font-medium">
          <Check className="w-4 h-4" />
          <span>Đã lưu thành công dữ liệu cập nhật của người đại diện!</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side Info Cards */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Tổng Quan Nhân Sự</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">ID Đầu Mối:</span>
                <span className="font-bold text-cyan-600">{rep.id}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Trực thuộc tổ chức:</span>
                <span className="font-bold text-slate-500 truncate max-w-[150px]" title={getOrgName(orgId)}>
                  {getOrgName(orgId)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vị trí ký kết:</span>
                <span className="text-cyan-500 font-bold">{position}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">QUY TRÌNH KIỂM SOÁT</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Các chỉnh sửa ở đầu mối nhân sự đại diện pháp lý / kỹ thuật có tính pháp lý cao. 
              Nút <strong className="text-emerald-500 font-semibold">"Lưu thay đổi"</strong> chỉ sáng khi bạn thực hiện bất kỳ thay đổi nào để tránh việc lưu đè dữ liệu rỗng.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-5 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            THÔNG TIN CHI TIẾT NGƯỜI ĐẠI DIỆN
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Organization Selection */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tổ Chức Trực Thuộc *</label>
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

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Họ và Tên Người Đại Diện *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-medium ${inputBg}`}
              />
            </div>

            {/* Position */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Chức Vụ *</label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs ${inputBg}`}
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Điện Thoại Di Động *</label>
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
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Hộp Thư Giao Dịch *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* ID Card */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">CMND / CCCD / Hộ Chiếu</label>
              <input
                type="text"
                placeholder="-- Chưa có thông tin --"
                value={idCard}
                onChange={(e) => setIdCard(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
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
