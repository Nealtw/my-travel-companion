// 多趟旅程管理頁面：新增、切換、重新命名、匯出 JSON、產生分享連結與刪除旅程
import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  Download,
  FolderPlus,
  MapPin,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import type { Trip } from '../types';

interface TripsManagerViewProps {
  trips: Trip[];
  activeTripId: string | null;
  onSelectTrip: (tripId: string) => void;
  onCreateTrip: (title: string, dayCount: number) => void;
  onRenameTrip: (tripId: string, newTitle: string) => void;
  onDeleteTrip: (trip: Trip) => void;
  onExportTrip: (trip: Trip) => void;
  onShareTrip: (trip: Trip) => void;
}

export function TripsManagerView({
  trips,
  activeTripId,
  onSelectTrip,
  onCreateTrip,
  onRenameTrip,
  onDeleteTrip,
  onExportTrip,
  onShareTrip,
}: TripsManagerViewProps) {
  const [newTitle, setNewTitle] = useState('');
  const [dayCount, setDayCount] = useState(3);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateTrip(newTitle.trim(), Math.max(1, Math.min(30, dayCount)));
    setNewTitle('');
    setDayCount(3);
  };

  const handleSaveRename = (tripId: string) => {
    if (renameText.trim()) {
      onRenameTrip(tripId, renameText.trim());
    }
    setRenamingId(null);
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          我的旅程管理
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          所有旅程皆儲存於本機 IndexedDB，無需帳號登入即可離線使用與分享。
        </p>
      </div>

      {/* 新增旅程卡片 */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <FolderPlus className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <span>建立新旅程</span>
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="輸入旅程名稱（例如：2027 福岡五日遊）"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="flex items-center gap-2">
            <label
              htmlFor="new-trip-days"
              className="whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              天數
            </label>
            <input
              id="new-trip-days"
              type="number"
              min={1}
              max={30}
              value={dayCount}
              onChange={(e) => setDayCount(Number(e.target.value) || 1)}
              className="w-20 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="min-h-[44px] whitespace-nowrap rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 disabled:opacity-40 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              新增旅程
            </button>
          </div>
        </div>
      </form>

      {/* 旅程清單 */}
      <div className="space-y-3">
        {trips.map((trip) => {
          const isActive = trip.id === activeTripId;
          const totalSpots = trip.days.reduce(
            (sum, d) => sum + d.spots.length,
            0
          );
          const isRenaming = renamingId === trip.id;

          return (
            <div
              key={trip.id}
              className={`rounded-2xl border bg-white p-4 sm:p-5 transition-all dark:bg-slate-900 ${
                isActive
                  ? 'border-teal-500 ring-2 ring-teal-500/15 dark:border-teal-400'
                  : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  {isRenaming ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename(trip.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        autoFocus
                        className="w-full rounded-lg border border-teal-500 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRename(trip.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectTrip(trip.id)}
                        className="truncate text-left text-base font-bold text-slate-900 hover:text-teal-700 dark:text-slate-50 dark:hover:text-teal-300"
                      >
                        {trip.title}
                      </button>
                      {isActive && (
                        <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
                          目前使用中
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {trip.days.length} 天
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {totalSpots} 個景點
                    </span>
                    <span>
                      更新於{' '}
                      {new Date(trip.updatedAt).toLocaleDateString('zh-TW')}
                    </span>
                  </div>
                </div>

                {/* 操作按鈕 */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => onSelectTrip(trip.id)}
                      className="rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950"
                    >
                      開啟行程
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onShareTrip(trip)}
                    title="產生分享連結"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Share2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                    <span>分享連結</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportTrip(trip)}
                    title="匯出 JSON 檔"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>匯出</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(trip.id);
                      setRenameText(trip.title);
                    }}
                    title="重新命名"
                    aria-label="重新命名"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTrip(trip)}
                    title="刪除旅程"
                    aria-label="刪除旅程"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
