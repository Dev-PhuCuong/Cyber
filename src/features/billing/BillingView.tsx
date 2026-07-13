import React, { useState } from 'react';
import { useAppState } from '../../store/StateContext';
import Pagination from '../../components/Pagination';
import { 
  CreditCard, 
  CheckCircle, 
  DollarSign, 
  FileText,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

export default function BillingView() {
  const { invoices, payInvoice, theme } = useAppState();

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const totalDue = invoices
    .filter(i => i.status !== 'PAID')
    .reduce((acc, current) => acc + current.amount, 0);

  const totalPaid = invoices
    .filter(i => i.status === 'PAID')
    .reduce((acc, current) => acc + current.amount, 0);

  const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;

  // Slice for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentInvoices = invoices.slice(indexOfFirstItem, indexOfLastItem);

  const isLight = theme === 'light';

  // Theme helper classes
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/30 border-slate-800';

  return (
    <div className="space-y-6">
      
      {/* Intro Header */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-4 ${
        isLight ? 'border-slate-200' : 'border-slate-900'
      }`}>
        <div>
          <h3 className={`text-lg font-display font-bold tracking-wide flex items-center space-x-2.5 ${textPrimary}`}>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <CreditCard className="w-5 h-5" />
            </div>
            <span>Thông Tin Thanh Toán & Quản Lý Cước Phí</span>
          </h3>
          <p className={`text-xs mt-1 ${textSecondary}`}>
            Theo dõi chu kỳ, thực hiện thanh toán trực tiếp cho các dịch vụ máy chủ đám mây ảo hóa hoạt động.
          </p>
        </div>
      </div>

      {/* Grid boxes for summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total upcoming due */}
        <div className={`p-4 rounded-xl border ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Cước Chưa Thanh Toán</span>
            <DollarSign className="w-4 h-4 text-purple-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-mono font-bold text-purple-600 tracking-tight">{totalDue.toLocaleString('vi-VN')} VNĐ</span>
            <span className="text-[9px] font-mono text-slate-400">Cần Đóng</span>
          </div>
          <div className="text-[9px] font-mono text-slate-400 mt-2">
            Tổng cộng {invoices.filter(i => i.status !== 'PAID').length} hóa đơn chưa đóng.
          </div>
        </div>

        {/* Total paid */}
        <div className={`p-4 rounded-xl border ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Cước Đã Thanh Toán</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-mono font-bold text-emerald-600 tracking-tight">{totalPaid.toLocaleString('vi-VN')} VNĐ</span>
            <span className="text-[9px] font-mono text-slate-400">Đã Đóng</span>
          </div>
          <div className="text-[9px] font-mono text-slate-400 mt-2">
            Chu kỳ hóa đơn quý IV năm 2023.
          </div>
        </div>

        {/* Overdue alerts status */}
        <div className={`p-4 rounded-xl border ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Số Hóa Đơn Trễ Hạn</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-mono font-bold tracking-tight ${overdueCount > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-400'}`}>
              {overdueCount}
            </span>
            <span className="text-[9px] font-mono text-slate-400">Overdue</span>
          </div>
          <div className="text-[9px] font-mono text-rose-500 mt-2">
            {overdueCount > 0 ? 'Cần đóng gấp để tránh ngắt dịch vụ!' : 'Hệ thống an toàn, 0 cảnh báo trễ cước.'}
          </div>
        </div>

        {/* Pricing forecast prediction */}
        <div className={`p-4 rounded-xl border ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Ước Tính Chu Kỳ Tới</span>
            <TrendingUp className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-mono font-bold text-cyan-600 tracking-tight">7.200.000 VNĐ</span>
            <span className="text-[9px] font-mono text-slate-400">Dự Tính</span>
          </div>
          <div className="text-[9px] font-mono text-slate-400 mt-2">
            Dựa trên số lượng VM hoạt động hiện hữu.
          </div>
        </div>

      </div>

      {/* High Fidelity Invoices Listing Table */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        isLight ? 'bg-white border-slate-200/80' : 'bg-slate-950 border-slate-900'
      }`}>
        <div className={`p-4 border-b ${
          isLight ? 'bg-slate-50/50 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className={`font-display font-bold text-sm tracking-wide ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                Chi Tiết Hóa Đơn Chu Kỳ (Billing Invoices)
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Danh sách cước phí từng hạng mục dịch vụ đám mây, tường lửa, địa chỉ IP và lưu trữ.
              </p>
            </div>
            <span className={`text-[10px] font-mono px-2.5 py-1 rounded border ${
              isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}>
              Total {invoices.length} invoices
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className={`border-b text-[10px] text-slate-400 uppercase tracking-wider ${
                isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-900/40 border-slate-900'
              }`}>
                <th className="py-3 px-4">Mã Hóa Đơn</th>
                <th className="py-3 px-4">Dịch Vụ Liên Quan</th>
                <th className="py-3 px-4">Phân Loại Hạng Mục</th>
                <th className="py-3 px-4">Cước Phí Thanh Toán</th>
                <th className="py-3 px-4">Hạn Chót Đóng (Due)</th>
                <th className="py-3 px-4">Trạng Thái</th>
                <th className="py-3 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className={`divide-y text-xs ${
              isLight ? 'divide-slate-100' : 'divide-slate-900/50'
            }`}>
              {currentInvoices.map((inv) => {
                const isPaid = inv.status === 'PAID';
                const isOverdue = inv.status === 'OVERDUE';
                const isPending = inv.status === 'PENDING';

                let statusBadge = 'bg-slate-950 text-slate-500 border-slate-900';
                if (isLight) {
                  if (isPaid) statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                  if (isOverdue) statusBadge = 'bg-rose-50 text-rose-700 border-rose-100';
                  if (isPending) statusBadge = 'bg-purple-50 text-purple-700 border-purple-100';
                } else {
                  if (isPaid) statusBadge = 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30';
                  if (isOverdue) statusBadge = 'bg-rose-950/40 text-rose-400 border-rose-900/30 animate-pulse';
                  if (isPending) statusBadge = 'bg-purple-950/40 text-purple-400 border-purple-900/30';
                }

                return (
                  <tr key={inv.id} className={`transition-colors ${
                    isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/10'
                  }`}>
                    {/* Invoice ID */}
                    <td className="py-3.5 px-4 font-semibold text-slate-400">
                      <div className="flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span>{inv.id}</span>
                      </div>
                    </td>

                    {/* Relative Service & Line ID */}
                    <td className="py-3.5 px-4">
                      <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{inv.relativeService}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">LineID: {inv.lineId}</div>
                    </td>

                    {/* Service Type badge */}
                    <td className="py-3.5 px-4">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        isLight 
                          ? 'bg-slate-50 text-slate-600 border-slate-200' 
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      } uppercase`}>
                        {inv.serviceType}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className={`py-3.5 px-4 font-bold ${isLight ? 'text-slate-800' : 'text-slate-100'}`}>
                      {inv.amount.toLocaleString('vi-VN')} VNĐ
                    </td>

                    {/* Due Date */}
                    <td className="py-3.5 px-4 text-slate-400">
                      {inv.dueDate}
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold border ${statusBadge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500' : 'bg-purple-500'}`} />
                        <span>{inv.status}</span>
                      </span>
                    </td>

                    {/* Pay Button / Completed */}
                    <td className="py-3.5 px-4 text-right">
                      {isPaid ? (
                        <span className="text-[11px] text-slate-400 font-display flex items-center justify-end space-x-1 font-semibold">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>Đã thanh toán</span>
                        </span>
                      ) : (
                        <button
                          id={`pay-now-btn-${inv.id}`}
                          onClick={() => payInvoice(inv.id)}
                          className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] rounded transition-all cursor-pointer font-display"
                        >
                          Thanh toán
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {invoices.length > 0 && (
          <div className="px-4 pb-2 border-t border-transparent">
            <Pagination
              currentPage={currentPage}
              totalItems={invoices.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemName="hóa đơn"
            />
          </div>
        )}
      </div>

    </div>
  );
}
