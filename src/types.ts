export type ServerType = 'HIGH-PERFORMANCE' | 'STORAGE UNIT' | 'STANDARD NODE' | 'STANDARD CLOUD';
export type ServerStatus = 'ONLINE' | 'OFFLINE';

export interface ServerNode {
  id: string;
  name: string;
  ip: string;
  location: string;
  type: ServerType;
  status: ServerStatus;
  cpuCores: number;
  cpuUsage: number;
  ramSize: number;
  ramUsage: number;
  storageSize: number; // in GB or TB
  storageUnit: 'GB' | 'TB';
  storageUsage: number;
  bandwidthLimit: number; // in TB
  bandwidthUsed: number; // in TB
  osImage: string;
  kernelVersion: string;
  monthlyRate: number;
  nextBillingDate: string;
  autoRenew: boolean;
  contractPeriod: string;
}

export type InvoiceStatus = 'PAID' | 'PENDING' | 'OVERDUE';

export interface Invoice {
  id: string;
  relativeService: string;
  serviceType: 'vps' | 'network' | 'storage' | 'security';
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
  lineId: string;
}

export type LogType = 'LOGIN_SUCCESS' | 'API_KEY_CREATED' | 'SECURITY_ALERT' | 'BACKUP_COMPLETED' | 'MAINTENANCE';

export interface LogEntry {
  id: string;
  type: LogType;
  title: string;
  message: string;
  timestamp: string;
  ipAddress?: string;
  location?: string;
}

export interface FirewallRule {
  id: string;
  ruleName: string;
  action: 'ALLOW' | 'DENY';
  protocol: 'TCP' | 'UDP' | 'ALL';
  port: string;
  sourceDestination: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface IPAddress {
  ip: string;
  type: 'STATIC' | 'FLOATING' | 'UNASSIGNED';
  nodeName: string;
  status: 'IN_USE' | 'AVAILABLE' | 'ACTIVE' | 'CHECK';
}

export interface UserProfile {
  name: string;
  email: string;
  timezone: string;
  phone: string;
  uid: string;
  active2FA: boolean;
  sshKeys: string[];
}

export interface APIKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
}

export interface Contract {
  id: string;
  contractNumber?: string;
  contractCode?: string; // advanced support
  orgId: string;
  repId: string;
  serverId?: string;
  serverIds?: string[]; // advanced multi-vps support
  startDate: string;
  endDate: string;
  value: number;
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING' | 'TERMINATED';
  signedDate?: string;
  renewalStatus?: 'RENEW' | 'RE_RENEW' | 'STOP_RENEW';
  servicePackage?: string;
  billingCycle?: string;
}

export interface Organization {
  id: string;
  name: string;
  taxCode?: string;
  address: string;
  phone: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Representative {
  id: string;
  name: string;
  orgId: string;
  phone: string;
  email: string;
  idCard?: string;
  position: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface VPNTunnel {
  id: string;
  name: string;
  serverId?: string;
  vpnType?: 'IPsec' | 'WireGuard' | 'OpenVPN' | 'L2TP';
  type?: 'IPsec' | 'WireGuard' | 'OpenVPN'; // advanced support
  clientIp?: string;
  localIp?: string; // advanced support
  serverIp?: string;
  remoteGateway?: string; // advanced support
  sharedKey?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'MAINTENANCE' | 'UP' | 'DOWN'; // added UP/DOWN support
}

export interface Subnet {
  id: string;
  name: string;
  cidr: string;
  gateway: string;
  vlanId: number;
  serverId?: string;
  dhcpRange?: string; // advanced DHCP pools
  dnsServers?: string[]; // advanced DNS forwarders
  status: 'ACTIVE' | 'INACTIVE';
}

export interface DomainZone {
  id: string;
  domainName: string;
  orgId?: string;
  dnsServers?: string[];
  status: 'ACTIVE' | 'SUSPENDED' | 'EXPIRED'; // added EXPIRED
  registrar?: string;
  provider?: string; // advanced support
  registrantName?: string; // advanced support
  dnsRecordsCount?: number; // advanced support
  expiryDate: string;
}

export interface SystemUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: 'SUPERADMIN' | 'ADMIN' | 'OPERATOR' | 'VIEWER';
  status: 'ACTIVE' | 'BLOCKED' | 'SUSPENDED'; // added SUSPENDED
  lastLogin?: string;
}

