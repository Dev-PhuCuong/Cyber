import { useEffect, useState } from 'react';

interface DriftingText {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
  opacity: number;
  size: number;
  driftX: number;
}

interface CyberParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  color: string;
  pulseSpeed: number;
}

export default function CyberBackgroundEffects() {
  const [texts, setTexts] = useState<DriftingText[]>([]);
  const [particles, setParticles] = useState<CyberParticle[]>([]);

  const scriptLines = [
    'SYSTEM_ONLINE: TRUE',
    'PORT 3000 -> REVERSE PROXY NGINX -> INGRESS SUCCESS',
    'INIT CONNECTION SECURE SHELL SUITE v4.2.1',
    'vCPU_CORE_0..15 STATE = STABLE [OK]',
    'PING HANOI-NODE_1: 0.82ms',
    'SHIELD_FIREWALL: BLOCK_MALICIOUS_TRAFFIC = ON',
    'VPN OFFICE-TO-CLOUD IPSEC: CONNECTED',
    'DNS_ZONE: phucuongtech.vn BIND RECORD ACTIVE',
    'SLA STATS: 99.98% STANDBY VERIFIED',
    'DB_BACKUP: SUCCESSFUL_DURABLE_STORE',
    'NEON_PROTOCOL_ENGAGED: AUTHENTICATED UNIT-01',
    'API_KEY: ci_live_verify_active_session',
    'REPRESENTATIVE KEY SIGNED: PC-CYBER-2026',
    'MEM_BUFFER_ALLOCATED: 64GB DDR5 REG ECC',
    'RAID_10_MD0_ACTIVE: HEALTHY',
    'VM_HYPERVISOR_KVM: RUNNING [100% HEALTHY]',
    'METRIC_INGRESS_RATE: 1.2 GB/s',
    'SUBNET_VLAN_102: BROADCAST_ROUTING = COMPLETE',
    'ACTIVE_SESSION: SECURE_AUTH_GRANTED',
    'VNĐ_CURRENCY_CONVERTER: ACTIVE',
  ];

  const colors = [
    'rgba(34, 211, 238, ',   // Cyan
    'rgba(168, 85, 247, ',   // Purple
    'rgba(236, 72, 153, ',   // Pink
    'rgba(16, 185, 129, ',   // Emerald
  ];

  useEffect(() => {
    // Generate initial set of drifting texts (increased density from 12 to 24)
    const initialTexts: DriftingText[] = Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      text: scriptLines[Math.floor(Math.random() * scriptLines.length)],
      x: Math.random() * 90, // percentage
      y: Math.random() * 100, // percentage
      speed: 0.2 + Math.random() * 0.4,
      opacity: 0.02 + Math.random() * 0.12,
      size: 8 + Math.floor(Math.random() * 4),
      driftX: -0.1 + Math.random() * 0.2, // horizontal sway
    }));
    setTexts(initialTexts);

    // Generate flying cyber-particles that float upwards
    const initialParticles: CyberParticle[] = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1.5 + Math.random() * 3,
      speedY: 0.15 + Math.random() * 0.35,
      speedX: -0.1 + Math.random() * 0.2,
      opacity: 0.05 + Math.random() * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulseSpeed: 1 + Math.random() * 2,
    }));
    setParticles(initialParticles);

    // Dynamic update frame loop
    const interval = setInterval(() => {
      // 1. Update text positions
      setTexts(prev =>
        prev.map(item => {
          let nextY = item.y - item.speed * 0.35;
          let nextX = item.x + item.driftX * 0.1;
          let nextText = item.text;
          let nextOpacity = item.opacity;

          // If drifts off top of screen, reset to bottom with a new script line
          if (nextY < -5) {
            nextY = 105;
            nextX = Math.random() * 90;
            nextText = scriptLines[Math.floor(Math.random() * scriptLines.length)];
            nextOpacity = 0.02 + Math.random() * 0.12;
          }

          // Bound x within screen edges
          if (nextX < 0 || nextX > 95) {
            nextX = Math.random() * 90;
          }

          return {
            ...item,
            y: nextY,
            x: nextX,
            text: nextText,
            opacity: nextOpacity,
          };
        })
      );

      // 2. Update particle positions (floating up)
      setParticles(prev =>
        prev.map(p => {
          let nextY = p.y - p.speedY * 0.6;
          let nextX = p.x + p.speedX * 0.4;
          let nextOpacity = p.opacity;

          if (nextY < -5) {
            nextY = 105;
            nextX = Math.random() * 100;
            nextOpacity = 0.05 + Math.random() * 0.25;
          }

          if (nextX < 0 || nextX > 100) {
            nextX = Math.random() * 100;
          }

          return {
            ...p,
            y: nextY,
            x: nextX,
            opacity: nextOpacity,
          };
        })
      );
    }, 80);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Moving Tech Orbs (Glowing Ambient Blobs with slow floating effect) */}
      <div 
        className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/8 blur-[130px] animate-pulse pointer-events-none transition-transform duration-[10000ms]" 
        style={{ animationDuration: '6s', transform: 'translate(10px, -20px)' }} 
      />
      <div 
        className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/8 blur-[160px] animate-pulse pointer-events-none transition-transform duration-[15000ms]" 
        style={{ animationDuration: '9s', transform: 'translate(-30px, 10px)' }} 
      />
      <div 
        className="absolute top-2/3 left-1/3 w-[350px] h-[350px] rounded-full bg-emerald-500/5 blur-[110px] animate-pulse pointer-events-none transition-transform duration-[12000ms]" 
        style={{ animationDuration: '11s', transform: 'translate(20px, 30px)' }} 
      />

      {/* Floating Cybernetic Code/Logs Strings */}
      {texts.map(item => (
        <div
          key={`txt-${item.id}`}
          className="absolute font-mono tracking-wider font-semibold pointer-events-none whitespace-nowrap transition-all duration-500 select-none"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            opacity: item.opacity,
            fontSize: `${item.size}px`,
            color: item.id % 4 === 0 
              ? '#22d3ee' 
              : item.id % 4 === 1 
              ? '#c084fc' 
              : item.id % 4 === 2 
              ? '#34d399' 
              : '#f472b6', // Cyan, Purple, Emerald, Pink alternating
            textShadow: '0 0 6px rgba(34, 211, 238, 0.15)',
          }}
        >
          {item.text}
        </div>
      ))}

      {/* Ascending Twinkling Cyber-Particles */}
      {particles.map(p => (
        <div
          key={`part-${p.id}`}
          className="absolute rounded-full pointer-events-none select-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: `${p.color}${p.opacity})`,
            boxShadow: `0 0 8px ${p.color}0.8)`,
            transition: 'top 0.4s linear, left 0.4s linear',
          }}
        />
      ))}
    </div>
  );
}
