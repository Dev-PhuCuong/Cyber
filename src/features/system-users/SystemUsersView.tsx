import React, { useState, useEffect } from 'react';
import { useAppState } from '../../store/StateContext';
import { SystemUser } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  Users, 
  Search, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  ShieldAlert, 
  KeyRound, 
  Mail,
  Eye,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function SystemUsersView() {
  const { 
    systemUsers, 
    addSystemUser, 
    updateSystemUser, 
    deleteSystemUser,
    theme,
    globalSelectedDetailId,
    setGlobalSelectedDetailId
  } = useAppState();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (globalSelectedDetailId && (globalSelectedDetailId.startsWith('USR-') || globalSelectedDetailId === 'user-1')) {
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
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'OPERATOR' | 'VIEWER'>('OPERATOR');
  const [status, setStatus] = useState<'ACTIVE' | 'SUSPENDED'>('ACTIVE');

  const filteredUsers = systemUsers.filter(usr => 
    usr.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usr.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usr.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = systemUsers.filter(usr => 
    usr.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usr.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usr.email.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(indexOfFirstItem, indexOfLastItem);

  if (selectedDetailId) {
    const selectedUser = systemUsers.find(u => u.id === selectedDetailId);
    if (selectedUser) {
      return (
        <SystemUserDetailPanel
          usr={selectedUser}
          onBack={handleBack}
          updateUser={updateSystemUser}
          theme={theme}
        />
      );
    }
  }

  const handleOpenCreate = () => {
    setEditingUserId(null);
    setUsername('');
    setFullName('');
    setEmail('');
    setRole('OPERATOR');
    setStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (usr: SystemUser) => {
    setEditingUserId(usr.id);
    setUsername(usr.username);
    setFullName(usr.fullName);
    setEmail(usr.email);
    setRole(usr.role);
    setStatus(usr.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim()) return;

    const data = {
      username: username.trim().toLowerCase(),
      fullName,
      email: email.trim(),
      role,
      status
    };

    if (editingUserId) {
      updateSystemUser(editingUserId, data);
    } else {
      addSystemUser(data);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, usrName: string) => {
    if (id === 'user-1') {
      alert('Không thể xóa tài khoản Quản trị viên hệ thống gốc (Root Admin)!');
      return;
    }
    if (window.confirm(`Bạn có chắc muốn thu hồi quyền truy cập và xóa tài khoản "${usrName}"?`)) {
      deleteSystemUser(id);
      const totalAfterDelete = filteredUsers.length - 1;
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
              <Users className="w-5 h-5" />
            </div>
            <span>Quản Trị Người Dùng & Phân Quyền (System Users)</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Thiết lập tài khoản quản trị cụm server, vận hành mạng ảo, giám sát hóa đơn hoặc chỉ đọc báo cáo telemetry.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Người Dùng Mới</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Super Admin</span>
            <span className={`text-lg font-mono font-bold mt-1 block ${isLight ? 'text-slate-800' : 'text-cyan-400'}`}>
              {systemUsers.filter(u => u.role === 'ADMIN').length} Accounts
            </span>
          </div>
          <ShieldAlert className="w-7 h-7 text-slate-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Operators (Vận hành)</span>
            <span className="text-lg font-mono font-bold text-emerald-500 mt-1 block">
              {systemUsers.filter(u => u.role === 'OPERATOR').length} Active
            </span>
          </div>
          <KeyRound className="w-7 h-7 text-emerald-500/40" />
        </div>
        <div className={`p-4 rounded-lg flex items-center justify-between border ${cardBg}`}>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Suspended (Đang Khóa)</span>
            <span className="text-lg font-mono font-bold text-rose-500 mt-1 block">
              {systemUsers.filter(u => u.status === 'SUSPENDED').length} Blocked
            </span>
          </div>
          <X className="w-7 h-7 text-rose-500/40" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={`flex items-center border rounded-lg px-3 py-1.5 max-w-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/30 border-slate-800'
      }`}>
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
        <input
          type="text"
          placeholder="Tìm tên đăng nhập, họ tên, email..."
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

      {/* User Accounts Table */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        isLight ? 'bg-white border-slate-200/80' : 'bg-slate-950 border-slate-900'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono text-slate-400 uppercase tracking-wider ${
                isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
              }`}>
                <th className="py-3 px-4">Mã UID</th>
                <th className="py-3 px-4">Tài khoản (Username)</th>
                <th className="py-3 px-4">Người Sử Dụng / Email</th>
                <th className="py-3 px-4">Vai Trò Quản Trị</th>
                <th className="py-3 px-4">Trạng Thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentUsers.map(usr => (
                <tr key={usr.id} className={`transition-colors ${
                  isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                }`}>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-500 select-all" title="Click đúp để sao chép UID">
                    {usr.id}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-cyan-600 font-bold">
                    <button
                      onClick={() => setSelectedDetailId(usr.id)}
                      className="hover:underline text-left cursor-pointer font-bold font-mono text-cyan-600"
                    >
                      @{usr.username}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => setSelectedDetailId(usr.id)}
                      className={`font-semibold hover:underline text-left cursor-pointer ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
                    >
                      {usr.fullName}
                    </button>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{usr.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      usr.role === 'ADMIN' 
                        ? 'bg-rose-50 text-rose-700 border-rose-100' 
                        : usr.role === 'OPERATOR'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : 'bg-cyan-50 text-cyan-700 border-cyan-100'
                    }`}>
                      {usr.role === 'ADMIN' ? 'SUPER ADMIN' : usr.role === 'OPERATOR' ? 'SYS OPERATOR' : 'SYS VIEWER'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      usr.status === 'ACTIVE' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-rose-50 text-rose-700 border-rose-100'
                    }`}>
                      <span className={`w-1 h-1 rounded-full ${usr.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <span>{usr.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => setSelectedDetailId(usr.id)}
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
                        onClick={() => handleOpenEdit(usr)}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                            : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                        }`}
                        title="Chỉnh sửa tài khoản"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(usr.id, usr.username)}
                        disabled={usr.id === 'user-1'}
                        className={`p-1.5 border rounded transition-colors cursor-pointer ${
                          isLight 
                            ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:hover:border-slate-200' 
                            : 'bg-slate-900 border-slate-800 hover:border-red-500/40 disabled:opacity-30 disabled:hover:border-slate-800 text-slate-400 hover:text-red-400'
                        }`}
                        title="Xóa tài khoản"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center font-mono text-slate-500">
                    Không tìm thấy tài khoản quản trị nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredUsers.length > 0 && (
          <div className="px-4 pb-2">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredUsers.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="tài khoản"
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
                {editingUserId ? 'Chỉnh Sửa Người Dùng' : 'Cập Tài Khoản Quản Trị'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                {editingUserId ? `ĐANG CHỈNH SỬA: ${editingUserId}` : 'TẠO MỚI ACCESS TOKEN / USER ACCOUNT'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                {/* Username */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên Đăng Nhập (Username) *</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingUserId}
                    placeholder="nguyen.van.a"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Hộp Thư Giao Dịch *</label>
                  <input
                    type="email"
                    required
                    placeholder="admin@cyber.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                  />
                </div>
              </div>

              {/* Full name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Họ và Tên chủ tài khoản *</label>
                <input
                  type="text"
                  required
                  placeholder="Họ và tên đầy đủ"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full rounded px-3 py-2 focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Roles */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Phân quyền vai trò</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'ADMIN' | 'OPERATOR' | 'VIEWER')}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="ADMIN">ADMIN (Toàn quyền cấu hình máy chủ, mạng, hóa đơn)</option>
                  <option value="OPERATOR">OPERATOR (Được tạo, sửa, tắt bật máy chủ & dải IP)</option>
                  <option value="VIEWER">VIEWER (Chỉ xem thống kê giám sát, không được chỉnh sửa)</option>
                </select>
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Trạng thái tài khoản</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'SUSPENDED')}
                  disabled={editingUserId === 'user-1'}
                  className={`w-full rounded px-3 py-2 focus:outline-none cursor-pointer ${inputBg}`}
                >
                  <option value="ACTIVE">ACTIVE (Mở khóa - Cho phép đăng nhập)</option>
                  <option value="SUSPENDED">SUSPENDED (Tạm khóa - Vô hiệu truy cập)</option>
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
                  {editingUserId ? 'Cập nhật' : 'Cấp phát Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SystemUserDetailPanel({
  usr,
  onBack,
  updateUser,
  theme
}: {
  usr: SystemUser;
  onBack: () => void;
  updateUser: (id: string, data: Partial<SystemUser>) => void;
  theme: 'light' | 'dark';
}) {
  const [username, setUsername] = useState(usr.username);
  const [fullName, setFullName] = useState(usr.fullName);
  const [email, setEmail] = useState(usr.email);
  const [role, setRole] = useState(usr.role);
  const [status, setStatus] = useState(usr.status);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setUsername(usr.username);
    setFullName(usr.fullName);
    setEmail(usr.email);
    setRole(usr.role);
    setStatus(usr.status);
    setSavedSuccess(false);
  }, [usr]);

  const isChanged =
    username !== usr.username ||
    fullName !== usr.fullName ||
    email !== usr.email ||
    role !== usr.role ||
    status !== usr.status;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser(usr.id, {
      username: username.trim().toLowerCase(),
      fullName,
      email: email.trim(),
      role,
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
            <span className="text-[10px] font-mono uppercase text-cyan-500 font-bold tracking-wider">HỒ SƠ THÀNH VIÊN VẬN HÀNH</span>
            <h3 className={`text-lg font-display font-bold tracking-wide ${textPrimary}`}>{usr.fullName}</h3>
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
          <span>Thông tin tài khoản và vai trò phân quyền đã được lưu thành công!</span>
        </div>
      )}

      {/* Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side overview card */}
        <div className={`p-6 rounded-xl border space-y-6 ${cardBg}`}>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">Thông Tin Tài Khoản</h4>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">Tên đăng nhập:</span>
                <span className="font-bold text-cyan-600">@{username}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5 border-slate-100 dark:border-slate-900">
                <span className="text-slate-400">ID Người dùng:</span>
                <span className="font-bold text-slate-500">{usr.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phân quyền gốc:</span>
                <span className="text-cyan-500 font-bold">{role}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">QUẢN LÝ ACCESS TOKEN</h4>
            <p className={`text-[11px] leading-relaxed ${textSecondary}`}>
              Tài khoản vận hành quản trị cụm server có tính bảo mật cao. 
              Mỗi thay đổi về vai trò (Role) hoặc chuyển đổi trạng thái (SUSPENDED / ACTIVE) sẽ lập tức thu hồi hoặc tái cấp phát phiên làm việc tương ứng.
            </p>
          </div>
        </div>

        {/* Right Form Fields */}
        <form onSubmit={handleSubmit} className={`lg:col-span-2 p-6 rounded-xl border space-y-5 ${cardBg}`}>
          <h4 className={`text-xs font-mono font-bold uppercase tracking-wider border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-900 text-slate-300'
          }`}>
            CẤU HÌNH PHÂN QUYỀN & THÔNG TIN
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Tên đăng nhập (Username) *</label>
              <input
                type="text"
                required
                disabled={usr.id === 'user-1'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg} disabled:opacity-50`}
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Địa chỉ Hộp Thư *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-mono ${inputBg}`}
              />
            </div>

            {/* Full Name */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Họ và Tên Đầy Đủ *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs font-medium ${inputBg}`}
              />
            </div>

            {/* Role select */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Vai Trò Hệ Thống</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'ADMIN' | 'OPERATOR' | 'VIEWER')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg}`}
              >
                <option value="ADMIN">ADMIN (Toàn quyền quản trị)</option>
                <option value="OPERATOR">OPERATOR (Cấu hình máy chủ & IP)</option>
                <option value="VIEWER">VIEWER (Chỉ xem Telemetry)</option>
              </select>
            </div>

            {/* Status select */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Trạng Thái Truy Cập</label>
              <select
                value={status}
                disabled={usr.id === 'user-1'}
                onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'SUSPENDED')}
                className={`w-full rounded px-3 py-2 focus:outline-none text-xs cursor-pointer ${inputBg} disabled:opacity-50`}
              >
                <option value="ACTIVE">ACTIVE (Mở khóa truy cập)</option>
                <option value="SUSPENDED">SUSPENDED (Tạm khóa tài khoản)</option>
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
