import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  ServerNode, 
  Invoice, 
  LogEntry, 
  FirewallRule, 
  IPAddress, 
  UserProfile, 
  APIKey,
  Contract,
  Organization,
  Representative,
  VPNTunnel,
  Subnet,
  DomainZone,
  SystemUser
} from '../types';
import { infraService } from '../services/infraService';

interface StateContextType {
  currentView: string;
  selectedServerId: string;
  searchQuery: string;
  servers: ServerNode[];
  invoices: Invoice[];
  logs: LogEntry[];
  firewallRules: FirewallRule[];
  ipPool: IPAddress[];
  profile: UserProfile;
  apiKeys: APIKey[];

  contracts: Contract[];
  organizations: Organization[];
  representatives: Representative[];
  vpnTunnels: VPNTunnel[];
  subnets: Subnet[];
  domainZones: DomainZone[];
  systemUsers: SystemUser[];
  
  selectedLocationFilter: string;
  selectedServiceTypeFilter: string;
  selectedStatusFilter: string;

  changeView: (view: string) => void;
  setSelectedServerId: (id: string) => void;
  setSearchQuery: (query: string) => void;
  toggleAutoRenew: (serverId: string) => void;
  shutdownServer: (serverId: string) => void;
  restartServer: (serverId: string) => void;
  
  addServer: (server: Partial<ServerNode>) => void;
  updateServer: (id: string, srvData: Partial<ServerNode>) => void;
  deleteServer: (id: string) => void;

  addContract: (contract: Omit<Contract, 'id'>) => void;
  updateContract: (id: string, contractData: Partial<Contract>) => void;
  deleteContract: (id: string) => void;

  addOrganization: (organization: Omit<Organization, 'id'>) => void;
  updateOrganization: (id: string, organizationData: Partial<Organization>) => void;
  deleteOrganization: (id: string) => void;

  addRepresentative: (representative: Omit<Representative, 'id'>) => void;
  updateRepresentative: (id: string, representativeData: Partial<Representative>) => void;
  deleteRepresentative: (id: string) => void;

  addVPNTunnel: (tunnel: Omit<VPNTunnel, 'id'>) => void;
  updateVPNTunnel: (id: string, tunnelData: Partial<VPNTunnel>) => void;
  deleteVPNTunnel: (id: string) => void;

  addSubnet: (subnet: Omit<Subnet, 'id'>) => void;
  updateSubnet: (id: string, subnetData: Partial<Subnet>) => void;
  deleteSubnet: (id: string) => void;

  addDomainZone: (zone: Omit<DomainZone, 'id'>) => void;
  updateDomainZone: (id: string, zoneData: Partial<DomainZone>) => void;
  deleteDomainZone: (id: string) => void;

  addSystemUser: (user: Omit<SystemUser, 'id'>) => void;
  updateSystemUser: (id: string, userData: Partial<SystemUser>) => void;
  deleteSystemUser: (id: string) => void;

  updateProfile: (profileData: Partial<UserProfile>) => void;
  addApiKey: (name: string) => void;
  removeApiKey: (id: string) => void;
  addFirewallRule: (rule: Omit<FirewallRule, 'id'>) => void;
  removeFirewallRule: (id: string) => void;
  assignIPAddress: (ip: string, nodeName: string) => void;
  payInvoice: (id: string) => void;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  addLog: (title: string, message: string, type?: string) => void;
  
  setSelectedLocationFilter: (filter: string) => void;
  setSelectedServiceTypeFilter: (filter: string) => void;
  setSelectedStatusFilter: (filter: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  globalSelectedDetailId: string | null;
  setGlobalSelectedDetailId: (id: string | null) => void;
  currentUser: SystemUser | null;
  setCurrentUser: (user: SystemUser | null) => void;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

export function StateProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('cyber-infra-theme') as 'light' | 'dark') || 'light';
  });

  const [currentUser, setCurrentUserInternal] = useState<SystemUser | null>(() => {
    try {
      const saved = localStorage.getItem('cyber-infra-user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const setCurrentUser = (user: SystemUser | null) => {
    setCurrentUserInternal(user);
    if (user) {
      localStorage.setItem('cyber-infra-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cyber-infra-user');
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('cyber-infra-theme', nextTheme);
  };

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedServerId, setSelectedServerIdState] = useState<string>('SRV-PRO-X92');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [globalSelectedDetailId, setGlobalSelectedDetailId] = useState<string | null>(null);
  
  const [servers, setServers] = useState<ServerNode[]>(() => infraService.getInitialServers());
  const [invoices, setInvoices] = useState<Invoice[]>(() => infraService.getInitialInvoices());
  const [logs, setLogs] = useState<LogEntry[]>(() => infraService.getInitialLogs());
  const [firewallRules, setFirewallRules] = useState<FirewallRule[]>(() => infraService.getInitialFirewallRules());
  const [ipPool, setIpPool] = useState<IPAddress[]>(() => infraService.getInitialIPPooled());
  const [profile, setProfile] = useState<UserProfile>(() => infraService.getInitialProfile());
  const [apiKeys, setApiKeys] = useState<APIKey[]>(() => infraService.getInitialApiKeys());

  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('Tất cả Location');
  const [selectedServiceTypeFilter, setSelectedServiceTypeFilter] = useState<string>('Tất cả');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('Tất cả trạng thái');

  // Multi-entity new states
  const [contracts, setContracts] = useState<Contract[]>(() => [
    { id: 'CON-001', contractCode: 'PC-CYBER-2026-001', contractNumber: 'PC-CYBER-2026-001', orgId: 'ORG-001', repId: 'REP-001', serverId: 'SRV-PRO-X92', serverIds: ['SRV-PRO-X92', 'SRV-CLD-W11'], startDate: '2026-01-01', endDate: '2027-01-01', value: 54000000, status: 'ACTIVE', signedDate: '2025-12-25', renewalStatus: 'RE_RENEW', servicePackage: 'Thuê cụm Máy chủ High-Performance 1 năm', billingCycle: 'Trọn gói 1 năm' },
    { id: 'CON-002', contractCode: 'AC-CYBER-2026-002', contractNumber: 'AC-CYBER-2026-002', orgId: 'ORG-002', repId: 'REP-002', serverId: 'SRV-STO-S88', serverIds: ['SRV-STO-S88'], startDate: '2026-02-15', endDate: '2026-08-15', value: 10800000, status: 'ACTIVE', signedDate: '2026-02-10', renewalStatus: 'RENEW', servicePackage: 'Thuê VPS Lưu Trữ chuyên dụng 6 tháng', billingCycle: 'Trọn gói 6 tháng' },
    { id: 'CON-003', contractCode: 'VA-CYBER-2025-099', contractNumber: 'VA-CYBER-2025-099', orgId: 'ORG-003', repId: 'REP-003', serverId: 'SRV-CLD-W11', serverIds: ['SRV-CLD-W11'], startDate: '2025-12-01', endDate: '2026-12-01', value: 10000000, status: 'ACTIVE', signedDate: '2025-11-28', renewalStatus: 'RE_RENEW', servicePackage: 'Thuê Máy chủ ảo VPS Standard 1 năm', billingCycle: 'Trọn gói 1 năm' },
    { id: 'CON-004', contractCode: 'ED-CYBER-2024-042', contractNumber: 'ED-CYBER-2024-042', orgId: 'ORG-004', repId: 'REP-004', serverId: 'SRV-STD-D04', serverIds: ['SRV-STD-D04'], startDate: '2024-05-10', endDate: '2025-05-10', value: 2400000, status: 'EXPIRED', signedDate: '2024-05-08', renewalStatus: 'STOP_RENEW', servicePackage: 'Thuê Cloud Standard Node 1 tháng', billingCycle: 'Hàng tháng' }
  ]);

  const [organizations, setOrganizations] = useState<Organization[]>(() => [
    { id: 'ORG-001', name: 'Công ty Cổ phần Công nghệ Phú Cường', taxCode: '0102345678', address: 'Tòa nhà Phú Cường, Cầu Giấy, Hà Nội', phone: '024 3999 8888', email: 'contact@phucuong.vn', status: 'ACTIVE' },
    { id: 'ORG-002', name: 'Tổng Công ty Truyền thông và Giải trí Á Châu', taxCode: '0304567890', address: '120 Cách Mạng Tháng Tám, Quận 3, TP. Hồ Chí Minh', phone: '028 6222 5555', email: 'media@asia-entertainment.com', status: 'ACTIVE' },
    { id: 'ORG-003', name: 'Ngân hàng Thương mại Cổ phần Việt Á', taxCode: '0101122334', address: '88 Láng Hạ, Đống Đa, Hà Nội', phone: '1900 555 590', email: 'support@vieta-bank.com.vn', status: 'ACTIVE' },
    { id: 'ORG-004', name: 'Học viện Đào tạo Trực tuyến Edutech VN', taxCode: '0109988776', address: 'Số 5 Chùa Bộc, Đống Đa, Hà Nội', phone: '0988 123 456', email: 'info@edutech.edu.vn', status: 'INACTIVE' }
  ]);

  const [representatives, setRepresentatives] = useState<Representative[]>(() => [
    { id: 'REP-001', name: 'Nguyễn Văn Phú', orgId: 'ORG-001', phone: '0912 345 678', email: 'phunv@phucuong.vn', idCard: '001085001234', position: 'Giám đốc Điều hành', status: 'ACTIVE' },
    { id: 'REP-002', name: 'Trần Thị Mai', orgId: 'ORG-002', phone: '0903 888 999', email: 'maitt@asia-entertainment.com', idCard: '079189004567', position: 'Trưởng phòng IT', status: 'ACTIVE' },
    { id: 'REP-003', name: 'Lê Hoàng Nam', orgId: 'ORG-003', phone: '0987 654 321', email: 'namlh@vieta-bank.com.vn', idCard: '001090008888', position: 'Giám đốc Khối Hạ tầng', status: 'ACTIVE' },
    { id: 'REP-004', name: 'Phạm Minh Đức', orgId: 'ORG-004', phone: '0945 111 222', email: 'ducpm@edutech.edu.vn', idCard: '001077009999', position: 'Sáng lập viên', status: 'ACTIVE' }
  ]);

  const [vpnTunnels, setVpnTunnels] = useState<VPNTunnel[]>(() => [
    { id: 'VPN-001', name: 'Office-to-Cloud IPsec', serverId: 'SRV-PRO-X92', vpnType: 'IPsec', clientIp: '192.168.10.1', serverIp: '103.252.119.42', sharedKey: 'psk_prod_core_secure_99182', status: 'CONNECTED' },
    { id: 'VPN-002', name: 'Remote-Dev-WireGuard', serverId: 'SRV-PRO-X92', vpnType: 'WireGuard', clientIp: '10.8.0.10', serverIp: '103.252.119.42', sharedKey: 'wg_key_dev_x882', status: 'CONNECTED' },
    { id: 'VPN-003', name: 'Backup-Sync OpenVPN', serverId: 'SRV-STO-S88', vpnType: 'OpenVPN', clientIp: '172.16.50.2', serverIp: '45.117.160.10', sharedKey: 'ovpn_backup_tunnel', status: 'DISCONNECTED' }
  ]);

  const [subnets, setSubnets] = useState<Subnet[]>(() => [
    { id: 'SUB-001', name: 'Web-Tier-Network', cidr: '10.0.1.0/24', gateway: '10.0.1.1', vlanId: 10, serverId: 'SRV-PRO-X92', status: 'ACTIVE' },
    { id: 'SUB-002', name: 'Database-Internal-Sec', cidr: '10.0.2.0/24', gateway: '10.0.2.1', vlanId: 20, serverId: 'SRV-PRO-X92', status: 'ACTIVE' },
    { id: 'SUB-003', name: 'Storage-Backup-LAN', cidr: '172.16.80.0/24', gateway: '172.16.80.1', vlanId: 80, serverId: 'SRV-STO-S88', status: 'ACTIVE' }
  ]);

  const [domainZones, setDomainZones] = useState<DomainZone[]>(() => [
    { id: 'DOM-001', domainName: 'phucuongtech.vn', orgId: 'ORG-001', dnsServers: ['ns1.cyberinfra.io', 'ns2.cyberinfra.io'], status: 'ACTIVE', registrar: 'VNNIC (Phú Cường)', expiryDate: '2028-05-12' },
    { id: 'DOM-002', domainName: 'asia-entertainment.com', orgId: 'ORG-002', dnsServers: ['ns1.cyberinfra.io', 'ns2.cyberinfra.io'], status: 'ACTIVE', registrar: 'GoDaddy', expiryDate: '2027-09-30' },
    { id: 'DOM-003', domainName: 'vieta-secure.com.vn', orgId: 'ORG-003', dnsServers: ['ns1.cyberinfra.io', 'ns2.cyberinfra.io'], status: 'ACTIVE', registrar: 'VNNIC (Mắt Bão)', expiryDate: '2027-11-20' }
  ]);

  const [systemUsers, setSystemUsers] = useState<SystemUser[]>(() => [
    { id: 'USR-001', username: 'admin_super', fullName: 'Phan Minh Hoàng', email: 'hoangpm@cyber-infra.io', role: 'SUPERADMIN', status: 'ACTIVE', lastLogin: '10 phút trước' },
    { id: 'USR-002', username: 'operator_hanoi', fullName: 'Trần Minh Chiến', email: 'chientm@cyber-infra.io', role: 'OPERATOR', status: 'ACTIVE', lastLogin: '2 giờ trước' },
    { id: 'USR-003', username: 'auditor_01', fullName: 'Lê Thu Trang', email: 'tranglt@cyber-infra.io', role: 'VIEWER', status: 'ACTIVE', lastLogin: 'Hôm qua' },
    { id: 'USR-004', username: 'blocked_temp', fullName: 'Nguyễn Văn Hải', email: 'hainv@cyber-infra.io', role: 'ADMIN', status: 'BLOCKED', lastLogin: '15 ngày trước' }
  ]);

  const changeView = (view: string) => {
    setCurrentView(view);
  };

  const setSelectedServerId = (id: string) => {
    setSelectedServerIdState(id);
  };

  const toggleAutoRenew = (serverId: string) => {
    setServers(prev => prev.map(srv => {
      if (srv.id === serverId) {
        return { ...srv, autoRenew: !srv.autoRenew };
      }
      return srv;
    }));
  };

  const shutdownServer = (serverId: string) => {
    setServers(prev => prev.map(srv => {
      if (srv.id === serverId) {
        const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newLog: LogEntry = {
          id: `log-${Date.now()}`,
          type: 'SECURITY_ALERT',
          title: 'Server Shutdown',
          message: `Server '${srv.name}' (${srv.ip}) was manually shut down.`,
          timestamp
        };
        setLogs(logsPrev => [newLog, ...logsPrev]);
        return { ...srv, status: 'OFFLINE', cpuUsage: 0, ramUsage: 0 };
      }
      return srv;
    }));
  };

  const restartServer = (serverId: string) => {
    setServers(prev => prev.map(srv => {
      if (srv.id === serverId) {
        const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newLog: LogEntry = {
          id: `log-${Date.now()}`,
          type: 'BACKUP_COMPLETED',
          title: 'Server Restarted',
          message: `Server '${srv.name}' (${srv.ip}) successfully reloaded kernel and restarted.`,
          timestamp
        };
        setLogs(logsPrev => [newLog, ...logsPrev]);
        return { 
          ...srv, 
          status: 'ONLINE', 
          cpuUsage: Math.floor(Math.random() * 30) + 15,
          ramUsage: Math.floor(Math.random() * 40) + 20
        };
      }
      return srv;
    }));
  };

  // Servers CRUD
  const addServer = (newSrv: Partial<ServerNode>) => {
    const id = `SRV-NEW-${Math.floor(Math.random() * 1000)}`;
    const fullSrv: ServerNode = {
      id,
      name: newSrv.name || 'New-Server-Node',
      ip: newSrv.ip || `103.252.${Math.floor(Math.random() * 254)}.${Math.floor(Math.random() * 254)}`,
      location: newSrv.location || 'Hà Nội, VN',
      type: newSrv.type || 'STANDARD NODE',
      status: 'ONLINE',
      cpuCores: newSrv.cpuCores || 4,
      cpuUsage: 15,
      ramSize: newSrv.ramSize || 16,
      ramUsage: 22,
      storageSize: newSrv.storageSize || 500,
      storageUnit: newSrv.storageUnit || 'GB',
      storageUsage: 5,
      bandwidthLimit: newSrv.bandwidthLimit || 10,
      bandwidthUsed: 0,
      osImage: newSrv.osImage || 'Ubuntu 22.04 LTS',
      kernelVersion: '5.15.0-generic',
      monthlyRate: newSrv.monthlyRate || 45.00,
      nextBillingDate: '30 ngày nữa',
      autoRenew: true,
      contractPeriod: 'Monthly'
    };

    setServers(prev => [...prev, fullSrv]);

    const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      type: 'BACKUP_COMPLETED',
      title: 'Dịch vụ được thuê mới',
      message: `Thiết lập thành công dịch vụ '${fullSrv.name}' (${fullSrv.ip}) tại vị trí ${fullSrv.location}.`,
      timestamp
    };
    setLogs(logsPrev => [newLog, ...logsPrev]);
  };

  const updateServer = (id: string, srvData: Partial<ServerNode>) => {
    setServers(prev => prev.map(s => s.id === id ? { ...s, ...srvData } : s));
  };

  const deleteServer = (id: string) => {
    setServers(prev => prev.filter(s => s.id !== id));
    const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      type: 'SECURITY_ALERT',
      title: 'Máy chủ đã bị xóa',
      message: `Hạ tầng máy chủ ID ${id} đã bị gỡ cài đặt hoàn toàn khỏi cổng thông tin quản trị.`,
      timestamp
    };
    setLogs(logsPrev => [newLog, ...logsPrev]);
  };

  // Contracts CRUD
  const addContract = (newCon: Omit<Contract, 'id'>) => {
    const id = `CON-${Math.floor(Math.random() * 900) + 100}`;
    setContracts(prev => [...prev, { ...newCon, id }]);
  };
  const updateContract = (id: string, data: Partial<Contract>) => {
    setContracts(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };
  const deleteContract = (id: string) => {
    setContracts(prev => prev.filter(c => c.id !== id));
  };

  // Organizations CRUD
  const addOrganization = (newOrg: Omit<Organization, 'id'>) => {
    const id = `ORG-${Math.floor(Math.random() * 900) + 100}`;
    setOrganizations(prev => [...prev, { ...newOrg, id }]);
  };
  const updateOrganization = (id: string, data: Partial<Organization>) => {
    setOrganizations(prev => prev.map(o => o.id === id ? { ...o, ...data } : o));
  };
  const deleteOrganization = (id: string) => {
    setOrganizations(prev => prev.filter(o => o.id !== id));
  };

  // Representatives CRUD
  const addRepresentative = (newRep: Omit<Representative, 'id'>) => {
    const id = `REP-${Math.floor(Math.random() * 900) + 100}`;
    setRepresentatives(prev => [...prev, { ...newRep, id }]);
  };
  const updateRepresentative = (id: string, data: Partial<Representative>) => {
    setRepresentatives(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  };
  const deleteRepresentative = (id: string) => {
    setRepresentatives(prev => prev.filter(r => r.id !== id));
  };

  // VPN Tunnels CRUD
  const addVPNTunnel = (newVpn: Omit<VPNTunnel, 'id'>) => {
    const id = `VPN-${Math.floor(Math.random() * 900) + 100}`;
    setVpnTunnels(prev => [...prev, { ...newVpn, id }]);
  };
  const updateVPNTunnel = (id: string, data: Partial<VPNTunnel>) => {
    setVpnTunnels(prev => prev.map(v => v.id === id ? { ...v, ...data } : v));
  };
  const deleteVPNTunnel = (id: string) => {
    setVpnTunnels(prev => prev.filter(v => v.id !== id));
  };

  // Subnets CRUD
  const addSubnet = (newSub: Omit<Subnet, 'id'>) => {
    const id = `SUB-${Math.floor(Math.random() * 900) + 100}`;
    setSubnets(prev => [...prev, { ...newSub, id }]);
  };
  const updateSubnet = (id: string, data: Partial<Subnet>) => {
    setSubnets(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  };
  const deleteSubnet = (id: string) => {
    setSubnets(prev => prev.filter(s => s.id !== id));
  };

  // Domains CRUD
  const addDomainZone = (newZone: Omit<DomainZone, 'id'>) => {
    const id = `DOM-${Math.floor(Math.random() * 900) + 100}`;
    setDomainZones(prev => [...prev, { ...newZone, id }]);
  };
  const updateDomainZone = (id: string, data: Partial<DomainZone>) => {
    setDomainZones(prev => prev.map(z => z.id === id ? { ...z, ...data } : z));
  };
  const deleteDomainZone = (id: string) => {
    setDomainZones(prev => prev.filter(z => z.id !== id));
  };

  // System Users CRUD
  const addSystemUser = (newUser: Omit<SystemUser, 'id'>) => {
    const id = `USR-${Math.floor(Math.random() * 900) + 100}`;
    setSystemUsers(prev => [...prev, { ...newUser, id }]);
  };
  const updateSystemUser = (id: string, data: Partial<SystemUser>) => {
    setSystemUsers(prev => prev.map(u => u.id === id ? { ...u, ...data } : u));
  };
  const deleteSystemUser = (id: string) => {
    setSystemUsers(prev => prev.filter(u => u.id !== id));
  };

  const updateProfile = (profileData: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...profileData }));
  };

  const addApiKey = (name: string) => {
    const timestamp = new Date().toISOString().split('T')[0];
    const keyStr = `ci_live_${Math.floor(Math.random() * 8999) + 1000}_${Math.random().toString(36).substring(2, 6)}_${Math.random().toString(36).substring(2, 6)}`;
    const newKey: APIKey = {
      id: `key-${Date.now()}`,
      name,
      key: keyStr,
      created: timestamp,
      lastUsed: 'Never'
    };
    setApiKeys(prev => [...prev, newKey]);

    const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      type: 'API_KEY_CREATED',
      title: 'API Key Created',
      message: `New API Access Key '${name}' was generated.`,
      timestamp: timeStr
    };
    setLogs(logsPrev => [newLog, ...logsPrev]);
  };

  const removeApiKey = (id: string) => {
    setApiKeys(prev => prev.filter(k => k.id !== id));
  };

  const addFirewallRule = (rule: Omit<FirewallRule, 'id'>) => {
    const newRule: FirewallRule = {
      ...rule,
      id: `fw-${Date.now()}`
    };
    setFirewallRules(prev => [...prev, newRule]);
  };

  const removeFirewallRule = (id: string) => {
    setFirewallRules(prev => prev.filter(r => r.id !== id));
  };

  const assignIPAddress = (ip: string, nodeName: string) => {
    setIpPool(prev => prev.map(item => {
      if (item.ip === ip) {
        return { ...item, type: 'STATIC', nodeName, status: 'IN_USE' };
      }
      return item;
    }));
  };

  const payInvoice = (id: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        return { ...inv, status: 'PAID' };
      }
      return inv;
    }));

    const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      type: 'BACKUP_COMPLETED',
      title: 'Thanh toán thành công',
      message: `Hóa đơn ${id} đã được thanh toán hoàn tất hệ thống.`,
      timestamp: timeStr
    };
    setLogs(logsPrev => [newLog, ...logsPrev]);
  };

  const addInvoice = (newInv: Omit<Invoice, 'id'>) => {
    const id = `#INV-${Math.floor(Math.random() * 9000) + 1000}-${Math.random().toString(36).substring(2, 3).toUpperCase()}`;
    setInvoices(prev => [
      {
        ...newInv,
        id
      },
      ...prev
    ]);
  };

  const addLog = (title: string, message: string, type: string = 'BACKUP_COMPLETED') => {
    const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      type: type as any,
      title,
      message,
      timestamp: timeStr
    };
    setLogs(prev => [newLog, ...prev]);
  };

  return (
    <StateContext.Provider value={{
      currentView,
      selectedServerId,
      searchQuery,
      servers,
      invoices,
      logs,
      firewallRules,
      ipPool,
      profile,
      apiKeys,

      contracts,
      organizations,
      representatives,
      vpnTunnels,
      subnets,
      domainZones,
      systemUsers,
      
      selectedLocationFilter,
      selectedServiceTypeFilter,
      selectedStatusFilter,
      
      changeView,
      setSelectedServerId,
      setSearchQuery,
      toggleAutoRenew,
      shutdownServer,
      restartServer,
      addServer,
      updateServer,
      deleteServer,

      addContract,
      updateContract,
      deleteContract,

      addOrganization,
      updateOrganization,
      deleteOrganization,

      addRepresentative,
      updateRepresentative,
      deleteRepresentative,

      addVPNTunnel,
      updateVPNTunnel,
      deleteVPNTunnel,

      addSubnet,
      updateSubnet,
      deleteSubnet,

      addDomainZone,
      updateDomainZone,
      deleteDomainZone,

      addSystemUser,
      updateSystemUser,
      deleteSystemUser,

      updateProfile,
      addApiKey,
      removeApiKey,
      addFirewallRule,
      removeFirewallRule,
      assignIPAddress,
      payInvoice,
      addInvoice,
      addLog,
      setSelectedLocationFilter,
      setSelectedServiceTypeFilter,
      setSelectedStatusFilter,
      theme,
      toggleTheme,
      globalSelectedDetailId,
      setGlobalSelectedDetailId,
      currentUser,
      setCurrentUser
    }}>
      {children}
    </StateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(StateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within a StateProvider');
  }
  return context;
}
