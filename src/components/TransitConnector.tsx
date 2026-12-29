// 景點間交通連接器元件：顯示預估交通工具（多選勾選）、預估交通時間，並自動檢查是否影響下一站時間
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Check,
  Clock,
  Pencil,
  Route,
  Timer,
  X,
} from 'lucide-react';
import {
  TRANSIT_MODES,
  type Spot,
  type TransitInfo,
  type TransitMode,
} from '../types';
import {
  analyzeLegTiming,
  formatMinutesToDuration,
  formatMinutesToTime,
} from '../utils/timeUtils';

interface TransitConnectorProps {
  prevSpot: Spot;
  nextSpot: Spot;
  onUpdateTransit: (spotId: string, transit: TransitInfo | undefined) => void;
  onDelayNextTime: (spotId: string, newTime: string) => void;
  onShortenNextDuration: (
    spotId: string,
    newTime: string,
    newDuration: string
  ) => void;
}

export function TransitConnector({
  prevSpot,
  nextSpot,
  onUpdateTransit,
  onDelayNextTime,
  onShortenNextDuration,
}: TransitConnectorProps) {
  const transit = nextSpot.transitFromPrev;
  const [isEditing, setIsEditing] = useState(false);
  const [modes, setModes] = useState<TransitMode[]>(transit?.modes ?? []);
  const [durationMinutes, setDurationMinutes] = useState<string>(
    transit?.durationMinutes ? String(transit.durationMinutes) : ''
  );
  const [note, setNote] = useState<string>(transit?.note ?? '');

  const timing = analyzeLegTiming(prevSpot, nextSpot);

  const openEditor = () => {
    setModes(transit?.modes ?? []);
    setDurationMinutes(
      transit?.durationMinutes ? String(transit.durationMinutes) : ''
    );
    setNote(transit?.note ?? '');
    setIsEditing(true);
  };

  const toggleMode = (mode: TransitMode) => {
    setModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const handleSave = () => {
    const mins = Math.max(0, Math.round(Number(durationMinutes) || 0));
    const trimmedNote = note.trim();
    if (modes.length === 0 && mins === 0 && !trimmedNote) {
      onUpdateTransit(nextSpot.id, undefined);
    } else {
      onUpdateTransit(nextSpot.id, {
        modes,
        durationMinutes: mins,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      });
    }
    setIsEditing(false);
  };

  const hasTransit =
    transit &&
    (transit.modes.length > 0 || transit.durationMinutes > 0 || transit.note);

  return (
    <div className="relative flex flex-col items-center py-1">
      {/* 上方連接線 */}
      <div className="h-3 w-0.5 bg-slate-200 dark:bg-slate-800" />

      <div
        className={`w-full rounded-2xl border px-3.5 py-2.5 transition-all ${
          timing.delayMinutes > 0
            ? 'border-amber-300 bg-amber-50/80 dark:border-amber-500/40 dark:bg-amber-500/10'
            : 'border-slate-200/80 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/70'
        }`}
      >
        {!isEditing ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400">
                  <Route className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span>前往下一站</span>
                </span>

                {hasTransit ? (
                  <>
                    {transit.modes.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-white px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                      >
                        {m}
                      </span>
                    ))}
                    {transit.durationMinutes > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                        <Timer className="h-3 w-3" />
                        約 {transit.durationMinutes} 分鐘
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">
                    尚未設定交通方式與時間
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-white hover:text-teal-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-teal-300"
              >
                <Pencil className="h-3 w-3" />
                <span>{hasTransit ? '編輯交通' : '設定交通'}</span>
              </button>
            </div>

            {/* 路線備註 */}
            {transit?.note && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {transit.note}
              </p>
            )}

            {/* 提早或準時抵達提示（不更動預定時間） */}
            {timing.delayMinutes === 0 &&
              timing.estimatedArrivalMinutes !== null && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>
                    預估 {formatMinutesToTime(timing.estimatedArrivalMinutes)} 抵達
                    {timing.earlyMinutes > 0
                      ? `（提早 ${timing.earlyMinutes} 分鐘，維持原預定時間）`
                      : '（準時抵達）'}
                  </span>
                </p>
              )}

            {/* 交通時間過長警示：提供一鍵「順延預定時間」或「縮短停留時間」 */}
            {timing.delayMinutes > 0 &&
              timing.estimatedArrivalMinutes !== null &&
              timing.scheduledArrivalMinutes !== null && (
                <div className="space-y-2 rounded-xl border border-amber-300/80 bg-white/80 p-2.5 dark:border-amber-500/30 dark:bg-slate-900/80">
                  <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      交通時間較長，預估{' '}
                      {formatMinutesToTime(timing.estimatedArrivalMinutes)}{' '}
                      抵達（比下一站預定{' '}
                      {formatMinutesToTime(timing.scheduledArrivalMinutes)} 晚{' '}
                      {timing.delayMinutes} 分鐘）
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onDelayNextTime(
                          nextSpot.id,
                          formatMinutesToTime(timing.estimatedArrivalMinutes!)
                        )
                      }
                      className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700 dark:bg-amber-500 dark:text-slate-950"
                    >
                      順延下一站時間為{' '}
                      {formatMinutesToTime(timing.estimatedArrivalMinutes)}
                    </button>

                    {timing.shortenedDurationMinutes !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          onShortenNextDuration(
                            nextSpot.id,
                            formatMinutesToTime(timing.estimatedArrivalMinutes!),
                            formatMinutesToDuration(
                              timing.shortenedDurationMinutes!
                            )
                          )
                        }
                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                      >
                        改為{' '}
                        {formatMinutesToTime(timing.estimatedArrivalMinutes)}{' '}
                        抵達並縮短停留至{' '}
                        {formatMinutesToDuration(timing.shortenedDurationMinutes)}
                      </button>
                    )}
                  </div>
                </div>
              )}
          </div>
        ) : (
          /* 快速編輯交通工具（多選勾選）與預估分鐘數 */
          <div className="space-y-3 py-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                編輯前往「{nextSpot.name}」的預估交通
              </span>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                aria-label="取消"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 交通工具多選勾選框 */}
            <div>
              <span className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                交通工具（可多選勾選）
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {TRANSIT_MODES.map((mode) => {
                  const checked = modes.includes(mode);
                  return (
                    <label
                      key={mode}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors select-none ${
                        checked
                          ? 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-500/20 dark:text-teal-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMode(mode)}
                        className="h-3.5 w-3.5 accent-teal-600"
                      />
                      <span>{mode}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 預估交通時間（分鐘）與備註 */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[130px_1fr]">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  預估時間（分鐘）
                </label>
                <input
                  type="number"
                  min={0}
                  max={1440}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  placeholder="例如：25"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  轉乘／路線備註（選填）
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="例如：搭紅線至象山站 2 號出口"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950"
              >
                <Check className="h-3.5 w-3.5" />
                <span>儲存交通</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 下方箭頭 */}
      <ArrowDown className="mt-0.5 h-3.5 w-3.5 text-slate-300 dark:text-slate-700" />
    </div>
  );
}
