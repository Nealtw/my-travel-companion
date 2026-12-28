// 網址分享偵測彈窗：當使用者點擊 #import=... 連結時自動跳出詢問是否匯入該旅程
import { CalendarDays, Download, MapPin, X } from 'lucide-react';
import type { PortableTrip } from '../types';

interface ShareImportModalProps {
  trip: PortableTrip;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ShareImportModal({
  trip,
  onConfirm,
  onCancel,
}: ShareImportModalProps) {
  const totalSpots = trip.days.reduce((sum, d) => sum + d.spots.length, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-import-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            <Download className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="關閉視窗"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="share-import-title"
          className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-50"
        >
          是否匯入「{trip.title}」？
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          偵測到旅伴分享的行程連結，確認後將直接存入您的本機離線資料庫。
        </p>

        <div className="mt-4 flex items-center gap-4 rounded-xl bg-slate-50 px-4 py-3 text-xs font-medium text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            共 {trip.days.length} 天
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            共 {totalSpots} 個景點
          </span>
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            暫不匯入
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] flex-1 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            確認匯入行程
          </button>
        </div>
      </div>
    </div>
  );
}
