import { useState, useRef, useEffect, FormEvent } from 'react';
import { useAppState } from '../../store/StateContext';
import { 
  ArrowLeft, 
  Cpu, 
  Database, 
  HardDrive, 
  RefreshCw, 
  Power, 
  Terminal, 
  Play, 
  ShieldCheck, 
  Clock, 
  Activity, 
  Globe,
  Settings,
  HelpCircle,
  Hash
} from 'lucide-react';

interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'ascii';
}

export default function ServerDetailView() {
  const { 
    selectedServerId, 
    servers, 
    changeView, 
    toggleAutoRenew, 
    restartServer, 
    shutdownServer,
    theme
  } = useAppState();

  const isLight = theme === 'light';
  const server = servers.find(s => s.id === selectedServerId) || servers[0];
  const isOnline = server.status === 'ONLINE';

  const [consoleCommand, setConsoleCommand] = useState('');
  const [consoleHistory, setConsoleHistory] = useState<TerminalLine[]>([
    { text: `System Shell v1.0.8 initialized for Node ${server.name}.`, type: 'success' },
    { text: 'Type "help" to view the available commands.', type: 'output' },
  ]);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleHistory]);

  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cmd = consoleCommand.trim().toLowerCase();
    if (!cmd) return;

    const newLines: TerminalLine[] = [
      { text: `root@${server.name.toLowerCase()}:~# ${consoleCommand}`, type: 'input' }
    ];

    if (!isOnline && cmd !== 'clear' && cmd !== 'help') {
      newLines.push({ text: `Connection Error: Server '${server.name}' is currently offline. Please power it on first.`, type: 'error' });
      setConsoleHistory(prev => [...prev, ...newLines]);
      setConsoleCommand('');
      return;
    }

    switch (cmd) {
      case 'help':
        newLines.push(
          { text: 'Available commands on this hypervisor:', type: 'output' },
          { text: '  status    - Show active node metrics, uptime, load', type: 'output' },
          { text: '  neofetch  - Output system information and custom ASCII graphic', type: 'ascii' },
          { text: '  ping      - Check latency connections to DNS server (8.8.8.8)', type: 'output' },
          { text: '  ip addr   - Display system network interface address list', type: 'output' },
          { text: '  top       - List active system processes and resource loads', type: 'output' },
          { text: '  clear     - Wipe out system terminal screen history', type: 'output' }
        );
        break;

      case 'status':
        newLines.push(
          { text: `NODE INSTANCE STATUS: ${server.status}`, type: isOnline ? 'success' : 'error' },
          { text: `  OS Image:      ${server.osImage}`, type: 'output' },
          { text: `  Kernel:        ${server.kernelVersion}`, type: 'output' },
          { text: `  Hypervisor IP: ${server.ip}`, type: 'output' },
          { text: `  CPU Usage:     ${server.cpuUsage}% (${server.cpuCores} vCPUs active)`, type: 'output' },
          { text: `  RAM Usage:     ${server.ramUsage}% (${(server.ramSize * server.ramUsage / 100).toFixed(1)}GB / ${server.ramSize}GB)`, type: 'output' },
          { text: `  Storage:       ${server.storageUsage}% used of ${server.storageSize}${server.storageUnit}`, type: 'output' },
          { text: '  System Load:   0.42, 0.38, 0.21 (stable)', type: 'success' }
        );
        break;

      case 'neofetch':
        newLines.push(
          { text: '      .---.       ', type: 'ascii' },
          { text: '     /     \\      Host: Hyper-Node cluster server unit', type: 'ascii' },
          { text: '     \\_.._./      Kernel: ' + server.kernelVersion, type: 'ascii' },
          { text: '     /  _  \\      OS: ' + server.osImage, type: 'ascii' },
          { text: '    /  / \\  \\     Uptime: 24 days, 15 hours, 42 minutes', type: 'ascii' },
          { text: '   /  /   \\  \\    Shell: bash 5.1-cyber', type: 'ascii' },
          { text: '  /  /_____\\  \\   Resolution: Virtual-TTY Console', type: 'ascii' },
          { text: ' /_____________\\  Memory: ' + (server.ramSize * server.ramUsage / 100).toFixed(1) + 'GB / ' + server.ramSize + 'GB (' + server.ramUsage + '%)', type: 'ascii' }
        );
        break;

      case 'ping':
        newLines.push(
          { text: 'PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.', type: 'output' },
          { text: `64 bytes from 8.8.8.8: icmp_seq=1 ttl=118 time=4.22 ms`, type: 'output' },
          { text: `64 bytes from 8.8.8.8: icmp_seq=2 ttl=118 time=3.91 ms`, type: 'output' },
          { text: `64 bytes from 8.8.8.8: icmp_seq=3 ttl=118 time=4.08 ms`, type: 'output' },
          { text: '--- 8.8.8.8 ping statistics ---', type: 'output' },
          { text: '3 packets transmitted, 3 received, 0% packet loss, time 2003ms', type: 'success' },
          { text: 'rtt min/avg/max/mdev = 3.91/4.07/4.22/0.12 ms', type: 'success' }
        );
        break;

      case 'ip addr':
        newLines.push(
          { text: '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000', type: 'output' },
          { text: '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00', type: 'output' },
          { text: '    inet 127.0.0.1/8 scope host lo', type: 'output' },
          { text: `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 1000`, type: 'output' },
          { text: `    link/ether 52:54:00:8e:b3:f1 brd ff:ff:ff:ff:ff:ff`, type: 'output' },
          { text: `    inet ${server.ip}/24 brd 103.252.119.255 scope global dynamic eth0`, type: 'success' },
          { text: '    inet6 fe80::5054:ff:fe8e:b3f1/64 scope link', type: 'output' }
        );
        break;

      case 'top':
        newLines.push(
          { text: 'Tasks:  82 total,   2 running,  80 sleeping,   0 stopped,   0 zombie', type: 'output' },
          { text: `%Cpu(s): ${server.cpuUsage} us,  1.1 sy,  0.0 ni, 95.8 id,  0.0 wa,  0.0 hi`, type: 'output' },
          { text: `MiB Mem :  ${server.ramSize * 1024} total,  ${Math.round(server.ramSize * 1024 * (100 - server.ramUsage) / 100)} free,  ${Math.round(server.ramSize * 1024 * server.ramUsage / 100)} used`, type: 'output' },
          { text: '', type: 'output' },
          { text: '  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND', type: 'ascii' },
          { text: ` 9821 root      20   0  352110  22144   8192 R  12.4   1.2   0:04.12 node_exporter`, type: 'output' },
          { text: ` 9110 root      20   0  882190  45110  12140 S   4.2   2.8   0:15.82 hypervisor-agent`, type: 'output' },
          { text: ' 1210 postgres  20   0 1205310 182104  45120 S   1.8  11.2   1:12.44 postgresql-15', type: 'output' },
          { text: ' 9912 daemon    20   0   45100   2210   1100 S   0.5   0.1   0:00.82 chronyd', type: 'output' }
        );
        break;

      case 'clear':
        setConsoleHistory([]);
        setConsoleCommand('');
        return;

      default:
        newLines.push({ text: `bash: ${cmd}: command not found. Enter "help" to view possible queries.`, type: 'error' });
    }

    setConsoleHistory(prev => [...prev, ...newLines]);
    setConsoleCommand('');
  };

  return (
    <div className="space-y-6">
      {/* Return Link Header */}
      <div className="flex items-center space-x-3">
        <button
          id="back-to-services"
          onClick={() => changeView('services')}
          className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Hypervisor Node / Detail</span>
          <h3 className="text-lg font-display font-bold text-slate-100 flex items-center space-x-2">
            <span>{server.name}</span>
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-600'} inline-block animate-pulse ml-2`} />
          </h3>
        </div>
      </div>

      {/* Grid of details & interactive metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Resource Load Sliders Panels */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* General Information Card */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-2.5 mb-3 flex items-center space-x-2">
              <Settings className="w-4 h-4 text-cyan-400" />
              <span>Thông Số Máy Chủ</span>
            </h4>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Node ID</span>
                <span className="text-slate-300 text-right">{server.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Địa chỉ IP</span>
                <span className="text-slate-200 text-right font-semibold">{server.ip}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vị trí IDC</span>
                <span className="text-slate-300 text-right">{server.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cấu hình</span>
                <span className="text-slate-300 text-right">{server.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hệ điều hành</span>
                <span className="text-cyan-400 text-right font-bold">{server.osImage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nhân Kernel</span>
                <span className="text-slate-400 text-right">{server.kernelVersion}</span>
              </div>
            </div>
          </div>

          {/* Quick Admin Toggles & Power actions */}
          <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80">
            <h4 className="font-display font-bold text-xs tracking-wider text-slate-300 uppercase border-b border-slate-800 pb-2.5 mb-4">
              Hành Động Khẩn Cấp
            </h4>

            <div className="space-y-4">
              {/* Auto Renew Panel Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Tự động gia hạn</span>
                  <span className="text-[10px] text-slate-500 font-mono">Bật/tắt trừ cước hóa đơn tháng</span>
                </div>
                <button
                  id="detail-renew-toggle"
                  onClick={() => toggleAutoRenew(server.id)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    server.autoRenew ? 'bg-cyan-500' : 'bg-slate-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                      server.autoRenew ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Power Panel Actions */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-900/80">
                {isOnline ? (
                  <button
                    id="action-power-off"
                    onClick={() => shutdownServer(server.id)}
                    className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-rose-950/20 border border-rose-900/50 hover:bg-rose-900/40 text-rose-400 rounded text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>Tắt VPS</span>
                  </button>
                ) : (
                  <button
                    id="action-power-on"
                    onClick={() => restartServer(server.id)}
                    className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-emerald-950/20 border border-emerald-900/50 hover:bg-emerald-900/40 text-emerald-400 rounded text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Mở VPS</span>
                  </button>
                )}

                <button
                  id="action-reboot"
                  onClick={() => {
                    if (isOnline) {
                      shutdownServer(server.id);
                      setTimeout(() => restartServer(server.id), 1200);
                    } else {
                      restartServer(server.id);
                    }
                  }}
                  className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-cyan-950/20 border border-cyan-900/50 hover:bg-cyan-900/40 text-cyan-400 rounded text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reboot Node</span>
                </button>
              </div>
              
              <div className="text-[10px] font-mono text-slate-500 text-center">
                Mức cước chu kỳ: <span className={`${isLight ? 'text-slate-700' : 'text-slate-300'} font-bold`}>{server.monthlyRate.toLocaleString('vi-VN')} VNĐ / tháng</span>
              </div>
            </div>
          </div>

        </div>

        {/* Console and Interactive terminal section */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Graphical Resource Monitors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* CPU usage load slider widget */}
            <div className="p-4 rounded-lg bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <div className="flex items-center space-x-1">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <span>vCPU Core Load</span>
                </div>
                <span className="text-cyan-400 font-bold">{server.cpuUsage}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-1">
                <div 
                  className="bg-cyan-500 h-full transition-all duration-300" 
                  style={{ width: `${server.cpuUsage}%` }} 
                />
              </div>
              <span className="text-[9px] font-mono text-slate-500 uppercase">Allocated {server.cpuCores} Threads</span>
            </div>

            {/* RAM usage Load Widget */}
            <div className="p-4 rounded-lg bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <div className="flex items-center space-x-1">
                  <Database className="w-4 h-4 text-purple-400" />
                  <span>Memory load</span>
                </div>
                <span className="text-purple-400 font-bold">{server.ramUsage}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-1">
                <div 
                  className="bg-purple-500 h-full transition-all duration-300" 
                  style={{ width: `${server.ramUsage}%` }} 
                />
              </div>
              <span className="text-[9px] font-mono text-slate-500 uppercase">Used {(server.ramSize * server.ramUsage / 100).toFixed(1)}GB / {server.ramSize}GB</span>
            </div>

            {/* Disk space Load widget */}
            <div className="p-4 rounded-lg bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <div className="flex items-center space-x-1">
                  <HardDrive className="w-4 h-4 text-pink-400" />
                  <span>Disk Storage Space</span>
                </div>
                <span className="text-pink-400 font-bold">{server.storageUsage}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-1">
                <div 
                  className="bg-pink-500 h-full transition-all duration-300" 
                  style={{ width: `${server.storageUsage}%` }} 
                />
              </div>
              <span className="text-[9px] font-mono text-slate-500 uppercase">Utilized of {server.storageSize} {server.storageUnit}</span>
            </div>

          </div>

          {/* Web Command Terminal */}
          <div className="rounded-lg bg-slate-950 border border-slate-800 overflow-hidden flex flex-col h-[320px] shadow-2xl relative scanline">
            
            {/* Terminal Header */}
            <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-950">
              <div className="flex items-center space-x-2">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-mono text-xs text-slate-300 tracking-wide uppercase">Web Console Shell - root@{server.name.toLowerCase()}</span>
              </div>
              
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              </div>
            </div>

            {/* Terminal History output */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-1.5 select-text selection:bg-slate-800 selection:text-cyan-400">
              {consoleHistory.map((line, idx) => {
                let colorClass = 'text-slate-300';
                if (line.type === 'input') colorClass = 'text-cyan-400 font-bold';
                if (line.type === 'error') colorClass = 'text-rose-400 font-semibold';
                if (line.type === 'success') colorClass = 'text-emerald-400';
                if (line.type === 'ascii') colorClass = 'text-slate-400 whitespace-pre';

                return (
                  <p key={idx} className={colorClass}>
                    {line.text}
                  </p>
                );
              })}
              <div ref={consoleEndRef} />
            </div>

            {/* Terminal Input Form */}
            <form onSubmit={handleCommandSubmit} className="bg-slate-900/60 border-t border-slate-950 flex items-center px-3 py-2">
              <span className="text-xs font-mono text-cyan-400 font-bold shrink-0 mr-1.5">
                root@{server.name.toLowerCase()}:~#
              </span>
              <input
                type="text"
                value={consoleCommand}
                onChange={(e) => setConsoleCommand(e.target.value)}
                placeholder="Nhập lệnh (ví dụ: help, status, neofetch, ping, ip addr, top, clear)..."
                className="flex-1 bg-transparent border-none text-xs text-slate-200 font-mono focus:outline-none placeholder-slate-600 focus:ring-0 p-0"
                autoFocus
              />
              <button
                type="submit"
                className="p-1 text-slate-500 hover:text-cyan-400"
                title="Execute Command"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </form>

          </div>

        </div>

      </div>
    </div>
  );
}
