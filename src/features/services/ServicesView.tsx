import { useState, FormEvent } from 'react';
import { useAppState } from '../../store/StateContext';
import { ServerNode, ServerType } from '../../types';
import Pagination from '../../components/Pagination';
import { 
  MapPin, 
  Cpu, 
  Database, 
  HardDrive, 
  Layers, 
  Power, 
  Plus, 
  X, 
  ExternalLink,
  SlidersHorizontal,
  Pencil,
  Trash2
} from 'lucide-react';

export default function ServicesView() {
  const { 
    servers, 
    addServer,
    updateServer,
    deleteServer, 
    restartServer, 
    shutdownServer, 
    setSelectedServerId, 
    changeView,
    selectedLocationFilter,
    setSelectedLocationFilter,
    selectedServiceTypeFilter,
    setSelectedServiceTypeFilter,
    selectedStatusFilter,
    setSelectedStatusFilter,
    theme
  } = useAppState();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingServerId, setEditingServerId] = useState<string | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6); // 6 servers is perfect for 3 columns on desktop

  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvType, setNewSrvType] = useState<ServerType>('STANDARD NODE');
  const [newSrvLocation, setNewSrvLocation] = useState('Hà Nội, VN');
  const [newSrvOs, setNewSrvOs] = useState('Ubuntu 22.04 LTS');
  const [newSrvCpu, setNewSrvCpu] = useState(4);
  const [newSrvRam, setNewSrvRam] = useState(16);
  const [newSrvStorage, setNewSrvStorage] = useState(240);
  const [newSrvStorageUnit, setNewSrvStorageUnit] = useState<'GB' | 'TB'>('GB');
  const [newSrvRate, setNewSrvRate] = useState(45);

  const locationsList = ['Tất cả Location', 'Hà Nội, VN', 'TP. Hồ Chí Minh (VN)', 'Singapore (SG)'];
  const serviceTypeList = ['Tất cả', 'HIGH-PERFORMANCE', 'STORAGE UNIT', 'STANDARD NODE', 'STANDARD CLOUD'];
  const statusList = ['Tất cả trạng thái', 'ONLINE', 'OFFLINE'];

  // Handle Server Type Preset Change
  const handleTypeChange = (type: ServerType) => {
    setNewSrvType(type);
    if (type === 'HIGH-PERFORMANCE') {
      setNewSrvCpu(16);
      setNewSrvRam(64);
      setNewSrvStorage(1.2);
      setNewSrvStorageUnit('TB');
      setNewSrvRate(4500000);
    } else if (type === 'STORAGE UNIT') {
      setNewSrvCpu(4);
      setNewSrvRam(16);
      setNewSrvStorage(2);
      setNewSrvStorageUnit('TB');
      setNewSrvRate(1800000);
    } else if (type === 'STANDARD CLOUD') {
      setNewSrvCpu(2);
      setNewSrvRam(4);
      setNewSrvStorage(80);
      setNewSrvStorageUnit('GB');
      setNewSrvRate(250000);
    } else {
      setNewSrvCpu(4);
      setNewSrvRam(8);
      setNewSrvStorage(240);
      setNewSrvStorageUnit('GB');
      setNewSrvRate(450000);
    }
  };

  // Submit Rent Form
  const handleRentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newSrvName.trim()) return;

    if (editingServerId) {
      updateServer(editingServerId, {
        name: newSrvName,
        type: newSrvType,
        location: newSrvLocation,
        osImage: newSrvOs,
        cpuCores: newSrvCpu,
        ramSize: newSrvRam,
        storageSize: newSrvStorage,
        storageUnit: newSrvStorageUnit,
        monthlyRate: newSrvRate,
      });
    } else {
      addServer({
        name: newSrvName,
        type: newSrvType,
        location: newSrvLocation,
        osImage: newSrvOs,
        cpuCores: newSrvCpu,
        ramSize: newSrvRam,
        storageSize: newSrvStorage,
        storageUnit: newSrvStorageUnit,
        monthlyRate: newSrvRate,
      });
    }

    setIsModalOpen(false);
    setEditingServerId(null);
    setNewSrvName('');
  };

  const handleOpenCreateModal = () => {
    setEditingServerId(null);
    setNewSrvName('');
    setNewSrvType('STANDARD NODE');
    setNewSrvLocation('Hà Nội, VN');
    setNewSrvOs('Ubuntu 22.04 LTS');
    setNewSrvCpu(4);
    setNewSrvRam(16);
    setNewSrvStorage(240);
    setNewSrvStorageUnit('GB');
    setNewSrvRate(45);
    setIsModalOpen(true);
  };

  // Filter application logic
  const filteredServers = servers.filter(srv => {
    const matchesLoc = selectedLocationFilter === 'Tất cả Location' || srv.location === selectedLocationFilter;
    const matchesType = selectedServiceTypeFilter === 'Tất cả' || srv.type === selectedServiceTypeFilter;
    const matchesStatus = selectedStatusFilter === 'Tất cả trạng thái' || srv.status === selectedStatusFilter;
    return matchesLoc && matchesType && matchesStatus;
  });

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentServers = filteredServers.slice(indexOfFirstItem, indexOfLastItem);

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
      {/* Header and Add Action */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4 ${
        isLight ? 'border-slate-200' : 'border-slate-900'
      }`}>
        <div>
          <h3 className={`text-lg font-display font-bold tracking-wide flex items-center space-x-2.5 ${textPrimary}`}>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <Layers className="w-5 h-5" />
            </div>
            <span>Danh Sách VPS & Thiết Bị Mạng</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Tổng tài nguyên ảo hóa đang hoạt động phân bổ tại các Edge Regions toàn cầu.
          </p>
        </div>

        <button
          id="rent-server-btn"
          onClick={handleOpenCreateModal}
          className={`px-3.5 py-1.5 border hover:bg-cyan-500/10 text-cyan-600 hover:text-cyan-500 rounded-md text-xs font-semibold tracking-wide flex items-center space-x-2 transition-all cursor-pointer font-display ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-cyan-500/30'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Thuê thêm Máy chủ VPS</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className={`p-3 border rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
        isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-slate-900/20 border-slate-800/80'
      }`}>
        <div className="flex items-center space-x-2 text-slate-500 text-xs font-mono font-semibold">
          <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-500" />
          <span>BỘ LỌC QUẢN TRỊ:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
          {/* Location Filter */}
          <div className="relative">
            <select
              id="filter-location"
              value={selectedLocationFilter}
              onChange={(e) => {
                setSelectedLocationFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={`w-full md:w-48 border rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-cyan-500/50 font-mono cursor-pointer ${
                isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              {locationsList.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="relative">
            <select
              id="filter-service"
              value={selectedServiceTypeFilter}
              onChange={(e) => {
                setSelectedServiceTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={`w-full md:w-48 border rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-cyan-500/50 font-mono cursor-pointer ${
                isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              {serviceTypeList.map((type) => (
                <option key={type} value={type}>
                  {type === 'Tất cả' ? 'Tất cả Dịch vụ' : type}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              id="filter-status"
              value={selectedStatusFilter}
              onChange={(e) => {
                setSelectedStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={`w-full md:w-48 border rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-cyan-500/50 font-mono cursor-pointer ${
                isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              {statusList.map((stat) => (
                <option key={stat} value={stat}>
                  {stat === 'Tất cả trạng thái' ? 'Tất cả Trạng thái' : stat === 'ONLINE' ? 'Chỉ máy chủ Đang chạy' : 'Chỉ máy chủ Đang dừng'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Servers & Services Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {currentServers.map((srv) => {
          const isOnline = srv.status === 'ONLINE';
          return (
            <div 
              key={srv.id}
              className={`rounded-xl p-5 flex flex-col justify-between h-[280px] border transition-all duration-300 ${
                isLight
                  ? isOnline
                    ? 'bg-white border-cyan-200 shadow-sm shadow-cyan-100/50'
                    : 'bg-white border-slate-200 shadow-sm'
                  : isOnline 
                    ? 'bg-slate-950/80 border-cyan-500/20 shadow-cyan-950/10 shadow-lg' 
                    : 'bg-slate-950/50 border-slate-900'
              }`}
            >
              <div>
                {/* OS Image and Status Header */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-mono font-bold border px-2 py-0.5 rounded ${
                    isLight 
                      ? 'bg-slate-50 text-slate-600 border-slate-200' 
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}>
                    {srv.osImage}
                  </span>
                  
                  <span className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                    isOnline 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    <span>{srv.status}</span>
                  </span>
                </div>

                {/* Server Name and Core Info */}
                <h4 className={`font-display font-bold text-sm truncate ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  {srv.name}
                </h4>
                
                <div className="flex items-center space-x-2 mt-1 mb-4 text-[11px] text-slate-400 font-mono">
                  <span>{srv.ip}</span>
                  <span className="text-slate-300 font-normal">•</span>
                  <span className="flex items-center space-x-0.5 text-slate-400">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span>{srv.location}</span>
                  </span>
                </div>

                {/* Resource Sliders Displays */}
                <div className={`grid grid-cols-3 gap-2 border-t border-b py-3 mb-4 ${
                  isLight ? 'border-slate-100' : 'border-slate-900'
                }`}>
                  <div className={`text-center border-r ${isLight ? 'border-slate-100' : 'border-slate-900'}`}>
                    <div className="flex items-center justify-center space-x-0.5 text-slate-400 mb-0.5">
                      <Cpu className="w-3.5 h-3.5 text-cyan-500" />
                      <span className="text-[9px] font-mono uppercase tracking-wider">vCPU</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{srv.cpuCores} Cores</span>
                  </div>

                  <div className={`text-center border-r ${isLight ? 'border-slate-100' : 'border-slate-900'}`}>
                    <div className="flex items-center justify-center space-x-0.5 text-slate-400 mb-0.5">
                      <Database className="w-3.5 h-3.5 text-purple-500" />
                      <span className="text-[9px] font-mono uppercase tracking-wider">RAM</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{srv.ramSize} GB</span>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-0.5 text-slate-400 mb-0.5">
                      <HardDrive className="w-3.5 h-3.5 text-pink-500" />
                      <span className="text-[9px] font-mono uppercase tracking-wider">Disk</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{srv.storageSize} {srv.storageUnit}</span>
                  </div>
                </div>
              </div>

              {/* Cost & Controls Bottom row */}
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <div className="text-[9px] font-mono text-slate-400 uppercase">Giá hàng tháng</div>
                  <div className={`text-sm font-mono font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    {srv.monthlyRate.toLocaleString('vi-VN')} VNĐ<span className="text-[10px] text-slate-400 font-normal">/tháng</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5">
                  {/* Power Button */}
                  <button
                    id={`power-btn-${srv.id}`}
                    onClick={() => isOnline ? shutdownServer(srv.id) : restartServer(srv.id)}
                    title={isOnline ? "Tắt máy chủ" : "Bật máy chủ"}
                    className={`p-1.5 rounded border transition-all cursor-pointer ${
                      isOnline 
                        ? 'bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100/50' 
                        : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100/50'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>

                  {/* Edit Button */}
                  <button
                    id={`edit-btn-${srv.id}`}
                    onClick={() => {
                      setEditingServerId(srv.id);
                      setNewSrvName(srv.name);
                      setNewSrvType(srv.type);
                      setNewSrvLocation(srv.location);
                      setNewSrvOs(srv.osImage);
                      setNewSrvCpu(srv.cpuCores);
                      setNewSrvRam(srv.ramSize);
                      setNewSrvStorage(srv.storageSize);
                      setNewSrvStorageUnit(srv.storageUnit);
                      setNewSrvRate(srv.monthlyRate);
                      setIsModalOpen(true);
                    }}
                    title="Chỉnh sửa máy chủ"
                    className={`p-1.5 border rounded transition-colors cursor-pointer ${
                      isLight 
                        ? 'bg-white border-slate-200 hover:border-cyan-500 text-slate-400 hover:text-cyan-600 hover:bg-slate-50' 
                        : 'bg-slate-900 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-400'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete Button */}
                  <button
                    id={`delete-btn-${srv.id}`}
                    onClick={() => {
                      if (window.confirm(`Bạn có chắc chắn muốn xóa máy chủ ${srv.name}? Tất cả dữ liệu của máy chủ này sẽ bị gỡ bỏ hoàn toàn khỏi hệ thống!`)) {
                        deleteServer(srv.id);
                        const totalAfterDelete = filteredServers.length - 1;
                        const maxPages = Math.ceil(totalAfterDelete / itemsPerPage);
                        if (currentPage > maxPages && maxPages > 0) {
                          setCurrentPage(maxPages);
                        }
                      }
                    }}
                    title="Xóa máy chủ"
                    className={`p-1.5 border rounded transition-colors cursor-pointer ${
                      isLight 
                        ? 'bg-white border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-slate-50' 
                        : 'bg-slate-900 border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Detail Panel Trigger */}
                  <button
                    id={`detail-panel-${srv.id}`}
                    onClick={() => {
                      setSelectedServerId(srv.id);
                      changeView('server-detail');
                    }}
                    className={`px-2 py-1.5 border rounded text-[11px] font-semibold flex items-center space-x-1 transition-colors cursor-pointer ${
                      isLight 
                        ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800' 
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-cyan-400'
                    }`}
                  >
                    <span>Console</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredServers.length === 0 && (
          <div className={`col-span-full py-16 text-center border border-dashed rounded-lg ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}>
            <Layers className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-mono text-slate-500">
              Không có tài nguyên VPS nào khớp với tiêu chuẩn bộ lọc đã chọn.
            </p>
          </div>
        )}
      </div>

      {/* Pagination component for the grid items */}
      {filteredServers.length > 0 && (
        <div className={`p-4 border rounded-xl shadow-sm ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-950 border-slate-900'
        }`}>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredServers.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            itemName="máy chủ"
          />
        </div>
      )}

      {/* Rent New VM Overlay Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className={`border rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
          }`}>
            
            <button
              id="close-modal-btn"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className={`text-base font-display font-bold ${textPrimary}`}>
                THUÊ MÁY CHỦ ẢO VPS MỚI
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Thiết lập tức thì máy chủ đám mây hiệu suất cao tại trung tâm dữ liệu toàn cầu.
              </p>
            </div>

            <form onSubmit={handleRentSubmit} className="space-y-4 text-xs">
              
              {/* Server Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Tên Máy Chủ</label>
                <input
                  type="text"
                  placeholder="Ví dụ: App-Node-Hanoi"
                  required
                  value={newSrvName}
                  onChange={(e) => setNewSrvName(e.target.value)}
                  className={`w-full rounded-md px-3 py-2 text-xs focus:outline-none ${inputBg}`}
                />
              </div>

              {/* Service Type Preset */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-500 block">Cấu Hình Loại Máy Chủ (Type Preset)</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'STANDARD NODE', label: 'Standard Node (450.000đ/tháng)', desc: 'Development, staging, blogs' },
                    { id: 'HIGH-PERFORMANCE', label: 'High-Performance (4.500.000đ/tháng)', desc: 'Core APIs, large scale DBs' },
                    { id: 'STORAGE UNIT', label: 'Storage Unit (1.800.000đ/tháng)', desc: 'Backups, logs, archives' },
                    { id: 'STANDARD CLOUD', label: 'Standard Cloud (250.000đ/tháng)', desc: 'Microservices, simple routing' }
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.id}
                      onClick={() => handleTypeChange(preset.id as ServerType)}
                      className={`p-2.5 rounded border text-left transition-colors cursor-pointer ${
                        newSrvType === preset.id 
                          ? isLight
                            ? 'border-cyan-500 bg-cyan-50/50'
                            : 'border-cyan-500 bg-cyan-950/15'
                          : isLight
                            ? 'border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                            : 'border-slate-800 bg-slate-950/40 hover:bg-slate-950/70'
                      }`}
                    >
                      <span className={`text-[11px] font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{preset.label}</span>
                      <span className="text-[9px] text-slate-400 block leading-tight mt-0.5">{preset.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* OS & Location Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Hệ Điều Hành</label>
                  <select
                    value={newSrvOs}
                    onChange={(e) => setNewSrvOs(e.target.value)}
                    className={`w-full rounded-md px-3 py-2 text-xs focus:outline-none cursor-pointer ${inputBg}`}
                  >
                    <option value="Ubuntu 22.04 LTS">Ubuntu 22.04 LTS</option>
                    <option value="Ubuntu 24.04 LTS">Ubuntu 24.04 LTS</option>
                    <option value="Debian 12 Bookworm">Debian 12 Bookworm</option>
                    <option value="Rocky Linux 9">Rocky Linux 9</option>
                    <option value="CentOS Stream 9">CentOS Stream 9</option>
                    <option value="Windows Server 2022">Windows Server 2022</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500 block">Khu Vực Trung Tâm Dữ Liệu</label>
                  <select
                    value={newSrvLocation}
                    onChange={(e) => setNewSrvLocation(e.target.value)}
                    className={`w-full rounded-md px-3 py-2 text-xs focus:outline-none cursor-pointer ${inputBg}`}
                  >
                    <option value="Hà Nội, VN">Hà Nội (VN)</option>
                    <option value="TP. Hồ Chí Minh (VN)">TP. Hồ Chí Minh (VN)</option>
                    <option value="Singapore (SG)">Singapore (SG)</option>
                    <option value="Tokyo (JP)">Tokyo (JP)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Resource Meters Preview */}
              <div className={`p-3 rounded border space-y-2 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800/80'
              }`}>
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>THÔNG SỐ KỸ THUẬT PHÂN BỔ:</span>
                  <span className="text-cyan-600 font-bold">BẢO ĐẢM TÀI NGUYÊN RIÊNG BIỆT</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className={`p-2 rounded text-center ${isLight ? 'bg-white border border-slate-100' : 'bg-slate-900/60'}`}>
                    <span className="text-[9px] text-slate-400 block uppercase">PROCESSOR</span>
                    <span className={`font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{newSrvCpu} Core vCPU</span>
                  </div>
                  <div className={`p-2 rounded text-center ${isLight ? 'bg-white border border-slate-100' : 'bg-slate-900/60'}`}>
                    <span className="text-[9px] text-slate-400 block uppercase">MEMORY</span>
                    <span className={`font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{newSrvRam} GB RAM</span>
                  </div>
                  <div className={`p-2 rounded text-center ${isLight ? 'bg-white border border-slate-100' : 'bg-slate-900/60'}`}>
                    <span className="text-[9px] text-slate-400 block uppercase">SSD DRIVES</span>
                    <span className={`font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{newSrvStorage} {newSrvStorageUnit}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs text-slate-500 font-semibold font-mono">
                  <span>Giá cước hàng tháng:</span>
                  <span className="text-emerald-600 font-bold text-sm">{newSrvRate.toLocaleString('vi-VN')} VNĐ / tháng</span>
                </div>
              </div>

              {/* Submit triggers */}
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
                  id="confirm-rent-btn"
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded transition-all shadow cursor-pointer"
                >
                  Đặt mua & Khởi tạo
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
