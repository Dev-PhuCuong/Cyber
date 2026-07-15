import React, { useState } from 'react';
import { useAppState } from '../../store/StateContext';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  Server, 
  HelpCircle, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function LoginView() {
  const { systemUsers, setCurrentUser, theme, toggleTheme } = useAppState();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLight = theme === 'light';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Vui lòng nhập tên tài khoản!');
      return;
    }

    setLoading(true);
    setError('');

    // Simulate standard system authentication
    setTimeout(() => {
      // Find user (ignoring case and leading @ symbols user might type)
      const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
      const matchedUser = systemUsers.find(u => u.username.toLowerCase() === cleanUsername);

      if (matchedUser) {
        if (matchedUser.status === 'BLOCKED' || matchedUser.status === 'SUSPENDED') {
          setError('Tài khoản này hiện đang tạm thời bị khóa hoặc vô hiệu hóa truy cập!');
          setLoading(false);
          return;
        }

        // Successfully logged in
        setCurrentUser(matchedUser);
      } else {
        // If they enter something else, allow standard demo user
        if (cleanUsername === 'admin' || cleanUsername === 'root') {
          setCurrentUser({
            id: 'USR-ROOT',
            username: 'root_admin',
            fullName: 'Quản Trị Hệ Thống Trực Tiếp',
            email: 'root@cyber-infra.io',
            role: 'SUPERADMIN',
            status: 'ACTIVE',
            lastLogin: 'Vừa xong'
          });
        } else {
          setError('Tài khoản không tồn tại trên hệ thống! Vui lòng thử dùng "Quick Access Profile" phía dưới.');
        }
      }
      setLoading(false);
    }, 600);
  };

  const handleQuickAccess = (userUsername: string) => {
    const matchedUser = systemUsers.find(u => u.username === userUsername);
    if (matchedUser) {
      setLoading(true);
      setTimeout(() => {
        setCurrentUser(matchedUser);
        setLoading(false);
      }, 350);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 select-none transition-colors duration-200 relative ${
      isLight 
        ? 'bg-slate-50 text-slate-800' 
        : 'bg-cyber-dark text-slate-100 cyber-grid'
    }`}>
      
      {/* Absolute Header with Theme Toggle */}
      <div className="absolute top-6 right-6 flex items-center space-x-3 z-20">
        <button
          onClick={toggleTheme}
          className={`px-3 py-1.5 border rounded-lg text-xs font-mono font-bold tracking-wide flex items-center space-x-1.5 transition-all cursor-pointer ${
            isLight 
              ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100' 
              : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900'
          }`}
        >
          <span>THEME: {theme.toUpperCase()}</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Core Logo Branding */}
        <div className="flex justify-center mb-4">
          <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl border-2 border-cyan-500 bg-cyan-500/10 text-cyan-500 shadow-lg shadow-cyan-500/10 animate-pulse">
            <Server className="w-8 h-8" />
            <div className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
          </div>
        </div>

        <h2 className={`text-center text-2xl font-display font-black tracking-tight ${
          isLight ? 'text-slate-800' : 'text-slate-100'
        }`}>
          CỔNG THÔNG TIN CYBERINFRA
        </h2>
        <p className={`mt-1 text-center text-xs font-mono uppercase tracking-wider ${
          isLight ? 'text-slate-500' : 'text-slate-400'
        }`}>
          Hệ Thống Quản Trị Cụm Máy Chủ & Mạng Ảo
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className={`border rounded-xl px-6 py-8 shadow-xl ${
          isLight 
            ? 'bg-white border-slate-200/80 shadow-slate-200/50' 
            : 'bg-slate-950/80 border-slate-900 shadow-black/50'
        }`}>
          
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-start space-x-2 animate-fade-in font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            {/* Username Input */}
            <div className="space-y-1">
              <label htmlFor="username" className="text-[10px] font-mono uppercase text-slate-500 block font-semibold tracking-wider">
                Tài khoản đăng nhập (Username)
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="username"
                  type="text"
                  required
                  autoFocus
                  placeholder="admin_super hoặc operator_hanoi"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`block w-full pl-9 pr-3 py-2 text-xs rounded-lg border focus:outline-none transition-all ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 focus:bg-white text-slate-800 focus:border-cyan-500'
                      : 'bg-slate-900 border-slate-800 focus:bg-slate-950 text-slate-100 focus:border-cyan-500/50'
                  }`}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[10px] font-mono uppercase text-slate-500 block font-semibold tracking-wider">
                  Mật khẩu hệ thống (Password)
                </label>
                <span className="text-[10px] font-mono text-cyan-600 hover:underline cursor-pointer">
                  Quên mật khẩu?
                </span>
              </div>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full pl-9 pr-10 py-2 text-xs rounded-lg border focus:outline-none transition-all ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 focus:bg-white text-slate-800 focus:border-cyan-500'
                      : 'bg-slate-900 border-slate-800 focus:bg-slate-950 text-slate-100 focus:border-cyan-500/50'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember & Terms */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-3.5 w-3.5 text-cyan-600 focus:ring-cyan-500 border-slate-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-[11px] text-slate-500 cursor-pointer">
                  Ghi nhớ phiên đăng nhập
                </label>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center space-x-1">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>Mật khẩu demo: tự do</span>
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg hover:shadow-cyan-500/10 transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Đang chứng thực tài khoản...</span>
                  </>
                ) : (
                  <>
                    <span>Đăng nhập hệ thống</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className={`w-full border-t ${isLight ? 'border-slate-100' : 'border-slate-800'}`} />
              </div>
              <div className="relative flex justify-center text-[9px] font-mono uppercase tracking-widest">
                <span className={`px-2 ${isLight ? 'bg-white text-slate-400' : 'bg-slate-950 text-slate-500'}`}>
                  Truy cập nhanh không cần gõ mật khẩu
                </span>
              </div>
            </div>

            {/* Quick Access Profiles */}
            <div className="mt-4 space-y-2">
              <div className="text-[10px] text-slate-400 text-center flex items-center justify-center space-x-1 mb-2 font-mono">
                <Sparkles className="w-3 h-3 text-cyan-500" />
                <span>CHỌN TÀI KHOẢN VẬN HÀNH DEMO</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {systemUsers.map((usr) => (
                  <button
                    key={usr.id}
                    type="button"
                    onClick={() => handleQuickAccess(usr.username)}
                    disabled={usr.status === 'BLOCKED' || usr.status === 'SUSPENDED'}
                    className={`p-2.5 border rounded-lg text-left transition-all duration-150 flex flex-col justify-between cursor-pointer group disabled:opacity-30 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 hover:border-cyan-500 hover:bg-white'
                        : 'bg-slate-900/40 border-slate-850 hover:border-cyan-500/40 hover:bg-slate-900'
                    }`}
                  >
                    <div>
                      <span className={`block font-mono font-bold text-[10px] tracking-wide transition-colors ${
                        isLight ? 'text-cyan-700 group-hover:text-cyan-600' : 'text-cyan-400 group-hover:text-cyan-300'
                      }`}>
                        @{usr.username}
                      </span>
                      <span className={`block text-[9px] mt-0.5 truncate font-semibold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                        {usr.fullName}
                      </span>
                    </div>
                    <span className="inline-block mt-1.5 self-start text-[8px] font-mono px-1 py-0.2 rounded border uppercase font-bold tracking-widest text-slate-400 border-slate-300 dark:border-slate-800">
                      {usr.role === 'SUPERADMIN' || usr.role === 'ADMIN' ? 'ADMIN' : usr.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Aesthetic Footer */}
      <div className="mt-8 text-center text-[10px] font-mono text-slate-500 tracking-wider relative z-10">
        <p>© 2026 CYBERINFRA INC. PORTAL SECURE ACCESS.</p>
        <p className="mt-1 text-slate-400">Trình quản lý cụm Máy chủ thông minh v1.9.5-rev2</p>
      </div>

    </div>
  );
}
