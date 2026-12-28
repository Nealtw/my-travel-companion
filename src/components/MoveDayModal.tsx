// 跨天數移動景點彈窗：可將景點移至其他天，或直接新增一天並移入
import { ArrowRightLeft, Plus, X } from 'lucide-react';
import type { Spot, TripDay } from '../types';

interface MoveDayModalProps {
  spot: Spot;
  currentDayNumber: number;
  days: TripDay[];
  onMoveToDay: (targetDayNumber: number) => void;
  onMoveToNewDay: () => void;
  onClose: () => void;
}

export function MoveDayModal({
  spot,
  currentDayNumber,
  days,
  onMoveToDay,
  onMoveToNewDay,
  onClose,
}: MoveDayModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="move-day-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-t-3xl border border-slate-200 bg-white p-5 pb-safe shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2
            id="move-day-title"
            className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50"
          >
            <ArrowRightLeft className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>跨天移動景點</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 truncate text-sm text-slate-600 dark:text-slate-400">
          選擇要將「<strong className="text-slate-900 dark:text-slate-100">{spot.name}</strong>」移至哪一天：
        </p>

        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
          {days.map((d) => {
            const isCurrent = d.dayNumber === currentDayNumber;
            return (
              <button
                key={d.dayNumber}
                type="button"
                disabled={isCurrent}
                onClick={() => onMoveToDay(d.dayNumber)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:bg-teal-50/50 disabled:opacity-45 disabled:pointer-events-none dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:bg-teal-500/10"
              >
                <span>Day {d.dayNumber}</span>
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  {isCurrent ? '目前所在天數' : `${d.spots.length} 個景點`}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onMoveToNewDay}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-teal-400 bg-teal-50/50 px-4 py-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 dark:border-teal-500/60 dark:bg-teal-500/10 dark:text-teal-300"
          >
            <Plus className="h-4 w-4" />
            <span>新增 Day {days.length + 1} 並移入</span>
          </button>
        </div>
      </div>
    </div>
  );
}
