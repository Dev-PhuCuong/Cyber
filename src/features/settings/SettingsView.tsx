import { useState, FormEvent } from 'react';
import { useAppState } from '../../store/StateContext';
import { 
  Settings, 
  User, 
  Key, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  ShieldCheck, 
  ShieldAlert, 
  Smartphone,
  CheckCircle2
} from 'lucide-react';

export default function SettingsView() {
  const { 
    profile, 
    updateProfile, 
    apiKeys, 
    addApiKey, 
    removeApiKey 
  } = useAppState();

  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState('');

  // Profile Form States
  const [adminName, setAdminName] = useState(profile.name);
  const [adminEmail, setAdminEmail] = useState(profile.email);
  const [adminTimezone, setAdminTimezone] = useState(profile.timezone);

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleCopyKey = (keyText: string, id: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: adminName,
      email: adminEmail,
      timezone: adminTimezone
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleCreateApiKey = (e: FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    addApiKey(newKeyName);
    setNewKeyName('');
  };

  return (
    <div className="space-y-6">
      
      {/* Intro Header */}
      <div className="border-b border-slate-900 pb-4">
        <h3 className="text-lg font-display font-bold text-slate-100 tracking-wide flex items-center space-x-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          <span>Cấu Hình Hệ Thống & Khóa API Bảo Mật</span>
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Thiết lập thông tin đại diện quản trị, SSH authorized keys, tạo lập khóa API tích hợp SDK bên thứ ba.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Profile Card & SSH Key Card */}
        <div className="space-y-6">
          
          {/* Profile Form Card */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4 flex items-center space-x-2">
              <User className="w-4 h-4 text-cyan-400" />
              <span>Thông tin tài khoản quản trị</span>
            </h4>

            {saveSuccess && (
              <div className="p-3 bg-emerald-950/20 border border-emerald-900 text-emerald-400 text-xs rounded mb-4 flex items-center space-x-2 font-mono">
                <CheckCircle2 className="w-4 h-4" />
                <span>Cập nhật cấu hình profile quản trị thành công!</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Tên đại diện (Admin Name)</label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Địa chỉ Email</label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Múi giờ hệ thống (Timezone)</label>
                <select
                  value={adminTimezone}
                  onChange={(e) => setAdminTimezone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                >
                  <option value="(UTC+07:00) Bangkok, Hanoi, Jakarta">(UTC+07:00) Bangkok, Hanoi, Jakarta</option>
                  <option value="(UTC+00:00) Greenwich Mean Time">(UTC+00:00) Greenwich Mean Time (GMT)</option>
                  <option value="(UTC+09:00) Seoul, Tokyo">(UTC+09:00) Seoul, Tokyo</option>
                  <option value="(UTC-05:00) Eastern Time (US & Canada)">(UTC-05:00) Eastern Time (US & Canada)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  id="save-profile-btn"
                  type="submit"
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-cyan-500/50 text-cyan-400 font-bold text-xs rounded transition-all cursor-pointer"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>

          {/* 2-Factor Authentication Status and SSH authorizations */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80 space-y-4">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Cơ chế bảo vệ đa lớp (2FA & SSH)</span>
            </h4>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-900 rounded">
              <div className="flex items-center space-x-2.5">
                <Smartphone className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Xác thực 2 yếu tố (2FA OTP)</span>
                  <span className="text-[10px] text-slate-500 font-mono">Bảo mật tài khoản bằng thiết bị di động</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">
                ENABLED
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Authorized SSH Keys</label>
              <div className="p-3 bg-slate-950/40 rounded border border-slate-900/80 text-[11px] font-mono text-slate-400 max-h-24 overflow-y-auto">
                {profile.sshKeys[0]}
              </div>
              <span className="text-[9px] text-slate-500 font-mono block">Khóa công khai dùng để kết nối Terminal từ xa qua cổng SSH 22.</span>
            </div>
          </div>

        </div>

        {/* Developer API Keys Management Card */}
        <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-3 mb-4 flex items-center space-x-2">
              <Key className="w-4 h-4 text-cyan-400" />
              <span>Quản Lý API Tokens (Tích hợp SDK)</span>
            </h4>

            {/* List of active api keys */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1 mb-6">
              {apiKeys.map((keyObj) => (
                <div 
                  key={keyObj.id}
                  className="p-3 bg-slate-950/80 border border-slate-900 rounded space-y-2 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 tracking-wide truncate max-w-[200px]">
                      {keyObj.name}
                    </span>
                    <button
                      id={`delete-api-key-${keyObj.id}`}
                      onClick={() => removeApiKey(keyObj.id)}
                      className="text-slate-600 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                      title="Thu hồi API Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1 rounded border border-slate-900 text-[11.5px] font-mono text-cyan-400">
                    <span className="truncate mr-2">{keyObj.key}</span>
                    <button
                      id={`copy-api-key-${keyObj.id}`}
                      type="button"
                      onClick={() => handleCopyKey(keyObj.key, keyObj.id)}
                      className="text-slate-500 hover:text-cyan-400 shrink-0 transition-colors cursor-pointer"
                      title="Copy Key"
                    >
                      {copiedKeyId === keyObj.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex justify-between text-[9px] font-mono text-slate-500">
                    <span>Created: {keyObj.created}</span>
                    <span>Last used: {keyObj.lastUsed}</span>
                  </div>
                </div>
              ))}
              {apiKeys.length === 0 && (
                <div className="py-8 text-center border border-dashed border-slate-900 rounded text-slate-500 font-mono text-xs">
                  Chưa có khóa API Access Token nào hoạt động.
                </div>
              )}
            </div>
          </div>

          {/* Create new API Key Form */}
          <div className="pt-4 border-t border-slate-900 mt-auto">
            <form onSubmit={handleCreateApiKey} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Tên API Token mới</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Dev_Integrator_04"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                  />
                  <button
                    id="generate-api-key-btn"
                    type="submit"
                    className="px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold text-xs rounded tracking-wide transition-all flex items-center space-x-1 cursor-pointer font-display"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tạo Key</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
