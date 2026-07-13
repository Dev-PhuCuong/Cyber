import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppState } from '../store/StateContext';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (items: number) => void;
  itemName?: string;
}

export default function Pagination({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemName = 'mục'
}: PaginationProps) {
  const { theme } = useAppState();
  const isLight = theme === 'light';

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(totalItems, currentPage * itemsPerPage);

  const buttonClass = (disabled: boolean) => {
    return `p-1.5 rounded-md border transition-all text-xs flex items-center justify-center ${
      disabled 
        ? isLight
          ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
          : 'bg-slate-900/40 border-slate-800/40 text-slate-600 cursor-not-allowed'
        : isLight
          ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 hover:border-slate-300'
          : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 hover:border-slate-700'
    }`;
  };

  const selectClass = `text-xs px-2 py-1 rounded-md border focus:outline-none transition-all font-mono ${
    isLight 
      ? 'bg-white border-slate-200 text-slate-700 focus:border-cyan-500' 
      : 'bg-slate-900 border-slate-800 text-slate-300 focus:border-cyan-500/50'
  }`;

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-3 border-t font-sans mt-4 ${
      isLight ? 'border-slate-150 text-slate-600' : 'border-slate-900/60 text-slate-400'
    }`}>
      {/* Items Summary Text */}
      <div className="text-xs">
        {totalItems > 0 ? (
          <span>
            Hiển thị <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{startItem}-{endItem}</strong> trong số <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{totalItems}</strong> {itemName}
          </span>
        ) : (
          <span>Không có {itemName} nào để hiển thị</span>
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center space-x-4">
        {/* Items per Page Select */}
        {onItemsPerPageChange && totalItems > 5 && (
          <div className="flex items-center space-x-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Hiển thị:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                onItemsPerPageChange(Number(e.target.value));
                onPageChange(1); // Reset to first page
              }}
              className={selectClass}
            >
              {[5, 10, 20, 50].map((num) => (
                <option key={num} value={num}>
                  {num} / trang
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Page Navigators */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={buttonClass(currentPage === 1)}
            title="Trang trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono">
            Trang <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{currentPage}</strong> / <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>{totalPages}</strong>
          </span>

          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={buttonClass(currentPage === totalPages)}
            title="Trang sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
