// 景點間交通選擇器元件：顯示 AI 提供的多種交通方案（含中／日／英文對照、時間與費用），點選即時重算下一站時間
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Check,
  Clock,
  Pencil,
  Plus,
  Route,
  Timer,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type { Spot, TransportOption } from '../types';
import {
  analyzeLegTiming,
  formatMinutesToDuration,
  formatMinutesToTime,
} from '../utils/timeUtils';

interface TransitConnectorProps {
  prevSpot: Spot;
  nextSpot: Spot;
  onSelectTransport: (prevSpotId: string, optionIndex: number) => void;
  onUpdateTransportOptions: (
    prevSpotId: string,
    options: TransportOption[] | undefined
  ) => void;
  onDelayNextTime: (nextSpotId: string, newTime: string) => void;
  onShortenNextDuration: (
    nextSpotId: string,
    newTime: string,
    newDuration: string
  ) => void;
}

interface DraftOption {
  label: string;
  labelJa: string;
  googleMapsLabel: string;
  minutes: string;
  cost: string;
}

export function TransitConnector({
  prevSpot,
  nextSpot,
  onSelectTransport,
  onUpdateTransportOptions,
  onDelayNextTime,
  onShortenNextDuration,
}: TransitConnectorProps) {
  const options = prevSpot.transportToNext ?? [];
  const selectedIndex =
    prevSpot.selectedTransportIndex !== undefined &&
    prevSpot.selectedTransportIndex < options.length
      ? prevSpot.selectedTransportIndex
      : 0;

  const [isEditing, setIsEditing] = useState(false);
  const [drafts, setDrafts] = useState<DraftOption[]>([]);

  const timing = analyzeLegTiming(prevSpot, nextSpot);

  const openEditor = () => {
    if (options.length > 0) {
      setDrafts(
        options.map((o) => ({
          label: o.label,
          labelJa: o.labelJa ?? '',
          googleMapsLabel: o.googleMapsLabel ?? '',
          minutes: String(o.minutes),
          cost: o.cost ?? '',
        }))
      );
    } else {
      setDrafts([
        { label: '', labelJa: '', googleMapsLabel: '', minutes: '', cost: '' },
      ]);
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    const cleaned: TransportOption[] = [];
    for (const d of drafts) {
      const label = d.label.trim();
      const labelJa = d.labelJa.trim();
      const googleMapsLabel = d.googleMapsLabel.trim();
      const minutes = Math.max(0, Math.round(Number(d.minutes) || 0));
      const cost = d.cost.trim();
      if (label || minutes > 0) {
        cleaned.push({
          label: label || '未命名交通方案',
          ...(labelJa ? { labelJa } : {}),
          ...(googleMapsLabel ? { googleMapsLabel } : {}),
          minutes,
          ...(cost ? { cost } : {}),
        });
      }
    }
    onUpdateTransportOptions(
      prevSpot.id,
      cleaned.length > 0 ? cleaned : undefined
    );
    setIsEditing(false);
  };

  return (
    <div className="relative flex flex-col items-center py-1">
      {/* 上方連接線 */}
      <div className="h-3 w-0.5 bg-slate-200 dark:bg-slate-800" />

      <div
        className={`w-full rounded-2xl border px-3.5 py-3 transition-all ${
          timing.delayMinutes > 0
            ? 'border-amber-300 bg-amber-50/80 dark:border-amber-500/40 dark:bg-amber-500/10'
            : 'border-slate-200/90 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/70'
        }`}
      >
        {!isEditing ? (
          <div className="space-y-2.5">
            {/* 標題列 */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                <Route className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>
                  {options.length > 1
                    ? `前往下一站（點選切換 ${options.length} 種交通方案）`
                    : '前往下一站交通'}
                </span>
              </div>

              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-teal-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-teal-300"
              >
                <Pencil className="h-3 w-3" />
                <span>{options.length > 0 ? '編輯方案' : '新增交通'}</span>
              </button>
            </div>

            {/* 多組交通方案點選清單（含日文車次與 Google Maps 英文對照） */}
            {options.length > 0 ? (
              <div className="space-y-1.5">
                {options.map((opt, idx) => {
                  const active = idx === selectedIndex;
                  const hasBilingual = Boolean(
                    opt.labelJa || opt.googleMapsLabel
                  );
                  return (
                    <button
                      key={`${opt.label}-${idx}`}
                      type="button"
                      onClick={() => onSelectTransport(prevSpot.id, idx)}
                      aria-pressed={active}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left transition-all active:scale-[0.99] ${
                        active
                          ? 'border-teal-500 bg-white shadow-xs ring-1 ring-teal-500/20 dark:border-teal-400 dark:bg-slate-800'
                          : 'border-transparent bg-white/55 text-slate-600 hover:bg-white/90 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              active
                                ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950'
                                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                            }`}
                          >
                            {active && (
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            )}
                          </span>
                          <span
                            className={`text-xs sm:text-sm leading-snug ${
                              active
                                ? 'font-bold text-slate-900 dark:text-slate-50'
                                : 'font-medium text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {opt.label}
                          </span>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold ${
                              active
                                ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-700/70 dark:text-slate-300'
                            }`}
                          >
                            <Timer className="h-3 w-3" />
                            {formatMinutesToDuration(opt.minutes)}
                          </span>
                          {opt.cost && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-700/60 dark:text-slate-300">
                              <Wallet className="h-3 w-3 opacity-70" />
                              {opt.cost}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 日文車次看板對照 / Google Maps 英文對照 */}
                      {hasBilingual && (
                        <div className="mt-2 ml-6 space-y-1 border-t border-slate-100 pt-1.5 text-[11px] leading-snug dark:border-slate-700/70">
                          {opt.labelJa && (
                            <div className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                              <span className="mt-0.5 shrink-0 rounded bg-slate-100 px-1.5 py-0.2 font-bold text-[10px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                日文
                              </span>
                              <span className="break-words">{opt.labelJa}</span>
                            </div>
                          )}
                          {opt.googleMapsLabel && (
                            <div className="flex items-start gap-1.5 text-slate-500 dark:text-slate-400">
                              <span className="mt-0.5 shrink-0 rounded bg-sky-50 px-1.5 py-0.2 font-bold text-[10px] text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                                Maps
                              </span>
                              <span className="break-words">
                                {opt.googleMapsLabel}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                尚未設定交通方案（由 AI 規劃匯入，或點右上角手動新增）
              </p>
            )}

            {/* 提早或準時抵達提示（提早到不用改預定時間） */}
            {timing.delayMinutes === 0 &&
              timing.estimatedArrivalMinutes !== null && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    預估 {formatMinutesToTime(timing.estimatedArrivalMinutes)} 抵達
                    {timing.earlyMinutes > 0
                      ? `（提早 ${timing.earlyMinutes} 分鐘，維持原預定 ${
                          timing.scheduledArrivalMinutes !== null
                            ? formatMinutesToTime(timing.scheduledArrivalMinutes)
                            : ''
                        }）`
                      : '（準時抵達）'}
                  </span>
                </p>
              )}

            {/* 所選交通時間過長警示：提供一鍵「順延下一站時間」或「縮短停留時間」 */}
            {timing.delayMinutes > 0 &&
              timing.estimatedArrivalMinutes !== null &&
              timing.scheduledArrivalMinutes !== null && (
                <div className="space-y-2 rounded-xl border border-amber-300/80 bg-white/90 p-2.5 dark:border-amber-500/30 dark:bg-slate-900/85">
                  <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      選此方案預估{' '}
                      {formatMinutesToTime(timing.estimatedArrivalMinutes)}{' '}
                      抵達（比「{nextSpot.name}」預定{' '}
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
          /* 編輯多組交通方案（含日文與 Google Maps 英文備註） */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                編輯前往「{nextSpot.name}」的交通方案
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

            <div className="space-y-2">
              {drafts.map((d, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={d.label}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      placeholder="中文方案說明（例如：JR 特急飛驒號）"
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="刪除此方案"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={1440}
                      value={d.minutes}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, minutes: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="分鐘數（例如：55）"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={d.cost}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, cost: e.target.value } : item
                          )
                        )
                      }
                      placeholder="費用（例如：¥1,430、免費）"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <input
                    type="text"
                    value={d.labelJa}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, labelJa: e.target.value } : item
                        )
                      )
                    }
                    placeholder="日文車次／路線對照（選填，例如：JR特急「ひだ」）"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />

                  <input
                    type="text"
                    value={d.googleMapsLabel}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, googleMapsLabel: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="Google Maps 英文／站名對照（選填）"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setDrafts((prev) => [
                    ...prev,
                    {
                      label: '',
                      labelJa: '',
                      googleMapsLabel: '',
                      minutes: '',
                      cost: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-teal-400 px-2.5 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500/60 dark:text-teal-300 dark:hover:bg-teal-500/10"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>新增一個方案</span>
              </button>

              <div className="flex items-center gap-2">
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
                  <span>儲存方案</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 下方箭頭 */}
      <ArrowDown className="mt-0.5 h-3.5 w-3.5 text-slate-300 dark:text-slate-700" />
    </div>
  );
}
