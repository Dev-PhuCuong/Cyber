import React, { useState, FormEvent } from 'react';
import { useAppState } from '../../store/StateContext';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  ShieldCheck, 
  Key, 
  Plus, 
  Trash2, 
  Check, 
  Lock, 
  Copy, 
  Server, 
  Building2, 
  FileText,
  UserCheck
} from 'lucide-react';

export default function ProfileView() {
  const { 
    profile, 
    updateProfile, 
    servers, 
    organizations, 
    contracts,
    theme 
  } = useAppState();

  // Form States
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone || '0988 999 888');
  const [timezone, setTimezone] = useState(profile.timezone);
  const [active2FA, setActive2FA] = useState(profile.active2FA);
  const [newSshKey, setNewSshKey] = useState('');
  
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedKeyIndex, setCopiedKeyIndex] = useState<number | null>(null);

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      phone,
      timezone,
      active2FA
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddSshKey = (e: FormEvent) => {
    e.preventDefault();
    if (!newSshKey.trim()) return;
    
    const updatedKeys = [...(profile.sshKeys || []), newSshKey.trim()];
    updateProfile({ sshKeys: updatedKeys });
    setNewSshKey('');
  };

  const handleDeleteSshKey = (index: number) => {
    const updatedKeys = (profile.sshKeys || []).filter((_, i) => i !== index);
    updateProfile({ sshKeys: updatedKeys });
  };

  const handleCopyKey = (keyText: string, index: number) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKeyIndex(index);
    setTimeout(() => setCopiedKeyIndex(null), 2000);
  };

  // Helper theme classes
  const isLight = theme === 'light';
  
  const cardBg = isLight 
    ? 'bg-white border-slate-200/80 shadow-sm' 
    : 'bg-slate-900/40 border-slate-800/80';
    
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const borderCol = isLight ? 'border-slate-100' : 'border-slate-800/60';
  const inputBg = isLight 
    ? 'bg-slate-50 border-slate-200 focus:bg-white text-slate-900' 
    : 'bg-slate-900/60 border-slate-800 text-slate-200';

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`border-b pb-4 ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
        <h3 className={`text-lg font-display font-bold tracking-wide flex items-center space-x-2.5 ${textPrimary}`}>
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
            <User className="w-5 h-5" />
          </div>
          <span>Hồ Sơ & Tài Khoản Cá Nhân</span>
        </h3>
        <p className={`text-xs mt-1 ${textSecondary}`}>
          Quản lý thông tin quản trị viên, thiết lập xác thực 2 lớp bảo mật và quản lý các khóa SSH ủy quyền truy cập máy chủ.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Avatar Card & Stats */}
        <div className="space-y-6">
          <div className={`p-6 rounded-xl border ${cardBg} flex flex-col items-center text-center`}>
            {/* Avatar Group */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-500 p-1 shadow-md">
                <div className={`w-full h-full rounded-full flex items-center justify-center font-display font-bold text-2xl ${isLight ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-cyan-400'}`}>
                  {name.split(' ').pop()?.substring(0, 2).toUpperCase() || 'AD'}
                </div>
              </div>
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-white bg-emerald-500 flex items-center justify-center" title="Trạng thái trực tuyến">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping absolute opacity-75" />
                <span className="w-2 h-2 rounded-full bg-white relative" />
              </span>
            </div>

            <h4 className={`font-display font-bold text-base mt-4 ${textPrimary}`}>{name}</h4>
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-500 mt-1.5 border border-cyan-500/20">
              <UserCheck className="w-3 h-3" />
              <span>SUPER ADMIN</span>
            </span>

            {/* Account Details Minimal */}
            <div className={`w-full border-t my-5 pt-5 space-y-3 text-xs font-mono ${borderCol}`}>
              <div className="flex justify-between items-center">
                <span className={textSecondary}>UID</span>
                <span className={`${textPrimary} font-bold`}>{profile.uid}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={textSecondary}>Múi giờ</span>
                <span className={textPrimary}>{timezone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={textSecondary}>Bảo mật 2FA</span>
                <span className={active2FA ? 'text-emerald-500 font-bold' : 'text-rose-500'}>
                  {active2FA ? 'Đang kích hoạt' : 'Chưa kích hoạt'}
                </span>
              </div>
            </div>

            {/* Key Metrics */}
            <div className={`w-full grid grid-cols-3 gap-2 border-t pt-4 ${borderCol}`}>
              <div className="text-center p-2 rounded bg-slate-500/5">
                <Server className="w-4 h-4 mx-auto text-cyan-500 mb-1" />
                <span className={`block text-xs font-bold ${textPrimary}`}>{servers.length}</span>
                <span className="text-[9px] text-slate-500 uppercase">Server</span>
              </div>
              <div className="text-center p-2 rounded bg-slate-500/5">
                <Building2 className="w-4 h-4 mx-auto text-teal-500 mb-1" />
                <span className={`block text-xs font-bold ${textPrimary}`}>{organizations.length}</span>
                <span className="text-[9px] text-slate-500 uppercase">Tổ chức</span>
              </div>
              <div className="text-center p-2 rounded bg-slate-500/5">
                <FileText className="w-4 h-4 mx-auto text-indigo-500 mb-1" />
                <span className={`block text-xs font-bold ${textPrimary}`}>{contracts.length}</span>
                <span className="text-[9px] text-slate-500 uppercase">Hợp đồng</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle & Right column: Settings Form & SSH Keys */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Edit Form */}
          <div className={`p-5 rounded-xl border ${cardBg}`}>
            <h4 className={`font-display font-bold text-xs tracking-wider uppercase border-b pb-3 mb-4 flex items-center space-x-2 ${isLight ? 'border-slate-100 text-slate-800' : 'border-slate-800 text-slate-300'}`}>
              <User className="w-4 h-4 text-cyan-500" />
              <span>Chỉnh sửa thông tin tài khoản</span>
            </h4>

            {saveSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs rounded mb-4 flex items-center space-x-2 font-mono">
                <Check className="w-4 h-4" />
                <span>Cập nhật thông tin tài khoản thành công!</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Họ và tên</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Địa chỉ Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Số điện thoại</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Múi giờ hệ thống</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className={`w-full rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 ${inputBg}`}
                    >
                      <option value="Asia/Ho_Chi_Minh">UTC+07:00 (Asia/Ho_Chi_Minh)</option>
                      <option value="Asia/Tokyo">UTC+09:00 (Asia/Tokyo)</option>
                      <option value="America/New_York">UTC-05:00 (America/New_York)</option>
                      <option value="Europe/London">UTC+00:00 (Europe/London)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 2FA Toggle Banner */}
              <div className={`p-4 rounded-lg border flex items-center justify-between ${isLight ? 'bg-slate-50 border-slate-200/60' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="flex items-start space-x-3 pr-4">
                  <Lock className={`w-4 h-4 mt-0.5 ${active2FA ? 'text-emerald-500' : 'text-slate-400'}`} />
                  <div>
                    <h5 className={`text-xs font-bold ${textPrimary}`}>Bảo mật xác thực 2 lớp (2FA OTP)</h5>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                      Yêu cầu nhập mã xác nhận OTP từ ứng dụng Google Authenticator khi đăng nhập hệ thống quản lý.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActive2FA(!active2FA)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    active2FA ? 'bg-emerald-500' : 'bg-slate-400/30'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      active2FA ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-all cursor-pointer shadow-sm hover:shadow"
                >
                  Lưu thay đổi hồ sơ
                </button>
              </div>
            </form>
          </div>

          {/* SSH Keys Management */}
          <div className={`p-5 rounded-xl border ${cardBg}`}>
            <h4 className={`font-display font-bold text-xs tracking-wider uppercase border-b pb-3 mb-4 flex items-center space-x-2 ${isLight ? 'border-slate-100 text-slate-800' : 'border-slate-800 text-slate-300'}`}>
              <Key className="w-4 h-4 text-cyan-500" />
              <span>SSH Authorized Public Keys ({profile.sshKeys?.length || 0})</span>
            </h4>

            <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
              Các khóa công khai (Public SSH Keys) này được đồng bộ tự động lên tất cả máy chủ VPS, cho phép bạn đăng nhập SSH trực tiếp mà không cần mật khẩu.
            </p>

            {/* List of SSH Keys */}
            <div className="space-y-3 mb-4">
              {(!profile.sshKeys || profile.sshKeys.length === 0) ? (
                <div className={`text-center py-6 border border-dashed rounded-lg text-slate-500 text-xs ${isLight ? 'border-slate-200 bg-slate-50/50' : 'border-slate-800 bg-slate-900/10'}`}>
                  Chưa khai báo khóa SSH nào. Hãy thêm khóa công khai bên dưới để đồng bộ.
                </div>
              ) : (
                profile.sshKeys.map((key, index) => {
                  const shortKey = key.length > 50 ? `${key.substring(0, 30)}...${key.substring(key.length - 20)}` : key;
                  return (
                    <div key={index} className={`p-3 rounded-lg border flex items-center justify-between space-x-3 text-xs ${isLight ? 'bg-slate-50 border-slate-150' : 'bg-slate-900/30 border-slate-800/80'}`}>
                      <div className="flex items-center space-x-2.5 overflow-hidden">
                        <Key className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px] text-slate-500 truncate" title={key}>{shortKey}</span>
                      </div>
                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          onClick={() => handleCopyKey(key, index)}
                          title="Sao chép toàn bộ key"
                          className="p-1.5 text-slate-400 hover:text-cyan-500 hover:bg-slate-500/5 rounded transition-all"
                        >
                          {copiedKeyIndex === index ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteSshKey(index)}
                          title="Gỡ bỏ"
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-500/5 rounded transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Add SSH Key Form */}
            <form onSubmit={handleAddSshKey} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Thêm khóa công khai mới</label>
                <textarea
                  required
                  placeholder="Dán mã khóa công khai (ví dụ: ssh-rsa AAAAB3NzaC1yc2E... user@admin)"
                  value={newSshKey}
                  onChange={(e) => setNewSshKey(e.target.value)}
                  className={`w-full rounded-md px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-cyan-500/50 min-h-[60px] resize-y ${inputBg}`}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Cập nhật khóa SSH</span>
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
