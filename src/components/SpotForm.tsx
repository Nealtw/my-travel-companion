// 新增／編輯景點表單元件（手機端以彈窗呈現，電腦端可直接常駐於右側編輯欄）
import { useEffect, useState, type FormEvent } from 'react';
import { X, Save, Plus, Route } from 'lucide-react';
import {
  SPOT_CATEGORIES,
  TRANSIT_MODES,
  type Spot,
  type SpotCategory,
  type TransitMode,
} from '../types';
import { CATEGORY_META } from '../utils/categoryStyles';

export type SpotFormValues = Omit<Spot, 'id'>;

interface SpotFormProps {
  initialSpot: Spot | null;
  dayNumber: number;
  onSubmit: (values: SpotFormValues) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

const EMPTY_VALUES: SpotFormValues = {
  name: '',
  category: '景點',
  time: '',
  duration: '',
  mapsUrl: '',
  summary: '',
  budget: '',
  transitFromPrev: undefined,
};

export function SpotForm({
  initialSpot,
  dayNumber,
  onSubmit,
  onCancel,
  isModal = false,
}: SpotFormProps) {
  const [values, setValues] = useState<SpotFormValues>(EMPTY_VALUES);
  const [transitModes, setTransitModes] = useState<TransitMode[]>([]);
  const [transitMins, setTransitMins] = useState('');
  const [transitNote, setTransitNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSpot) {
      setValues({
        name: initialSpot.name,
        category: initialSpot.category,
        time: initialSpot.time,
        duration: initialSpot.duration,
        mapsUrl: initialSpot.mapsUrl ?? '',
        summary: initialSpot.summary,
        budget: initialSpot.budget ?? '',
        transitFromPrev: initialSpot.transitFromPrev,
      });
      setTransitModes(initialSpot.transitFromPrev?.modes ?? []);
      setTransitMins(
        initialSpot.transitFromPrev?.durationMinutes
          ? String(initialSpot.transitFromPrev.durationMinutes)
          : ''
      );
      setTransitNote(initialSpot.transitFromPrev?.note ?? '');
    } else {
      setValues(EMPTY_VALUES);
      setTransitModes([]);
      setTransitMins('');
      setTransitNote('');
    }
    setError('');
  }, [initialSpot, dayNumber]);

  const toggleTransitMode = (mode: TransitMode) => {
    setTransitModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!values.name.trim()) {
      setError('請輸入景點名稱');
      return;
    }

    const mins = Math.max(0, Math.round(Number(transitMins) || 0));
    const trimmedNote = transitNote.trim();
    const transitFromPrev =
      transitModes.length > 0 || mins > 0 || trimmedNote
        ? {
            modes: transitModes,
            durationMinutes: mins,
            ...(trimmedNote ? { note: trimmedNote } : {}),
          }
        : undefined;

    onSubmit({
      ...values,
      name: values.name.trim(),
      time: values.time.trim(),
      duration: values.duration.trim(),
      mapsUrl: values.mapsUrl?.trim() ?? '',
      summary: values.summary.trim(),
      budget: values.budget?.trim() ?? '',
      ...(transitFromPrev ? { transitFromPrev } : { transitFromPrev: undefined }),
    });

    if (!initialSpot) {
      setValues(EMPTY_VALUES);
      setTransitModes([]);
      setTransitMins('');
      setTransitNote('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            {initialSpot ? '編輯景點' : `新增 Day ${dayNumber} 景點`}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            所有變更會立即自動儲存至本機離線資料庫
          </p>
        </div>
        {(isModal || initialSpot) && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="關閉表單"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* 景點名稱 */}
      <div>
        <label
          htmlFor="spot-name"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          景點名稱 <span className="text-rose-500">*</span>
        </label>
        <input
          id="spot-name"
          type="text"
          value={values.name}
          onChange={(e) => {
            setValues((v) => ({ ...v, name: e.target.value }));
            if (error) setError('');
          }}
          placeholder="例如：一蘭拉麵 總本店、博多運河城"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
      </div>

      {/* 分類標籤 */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          分類標籤
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {SPOT_CATEGORIES.map((cat: SpotCategory) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.icon;
            const active = values.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setValues((v) => ({ ...v, category: cat }))}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-semibold transition-all ${
                  active
                    ? meta.activeClass
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 預計時間 & 停留時間 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="spot-time"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            預計時間
          </label>
          <input
            id="spot-time"
            type="text"
            value={values.time}
            onChange={(e) => setValues((v) => ({ ...v, time: e.target.value }))}
            placeholder="例如：09:30"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
        <div>
          <label
            htmlFor="spot-duration"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            停留時間
          </label>
          <input
            id="spot-duration"
            type="text"
            value={values.duration}
            onChange={(e) =>
              setValues((v) => ({ ...v, duration: e.target.value }))
            }
            placeholder="例如：1.5 小時"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* 從上一站前往本站的交通方式（多選勾選）與預估分鐘數 */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Route className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>從上一站前往交通（選填，可多選勾選）</span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {TRANSIT_MODES.map((mode) => {
            const checked = transitModes.includes(mode);
            return (
              <label
                key={mode}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-xs font-semibold transition-colors select-none ${
                  checked
                    ? 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-500/20 dark:text-teal-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTransitMode(mode)}
                  className="h-3.5 w-3.5 accent-teal-600"
                />
                <span>{mode}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-[110px_1fr] gap-2">
          <input
            type="number"
            min={0}
            max={1440}
            value={transitMins}
            onChange={(e) => setTransitMins(e.target.value)}
            placeholder="分鐘數"
            aria-label="預估交通分鐘數"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="text"
            value={transitNote}
            onChange={(e) => setTransitNote(e.target.value)}
            placeholder="轉乘備註（選填）"
            aria-label="轉乘備註"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* 預算 / 花費備註 */}
      <div>
        <label
          htmlFor="spot-budget"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          預算 / 花費備註（選填）
        </label>
        <input
          id="spot-budget"
          type="text"
          value={values.budget ?? ''}
          onChange={(e) => setValues((v) => ({ ...v, budget: e.target.value }))}
          placeholder="例如：¥2,000 / 人、門票 NT$ 300"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      {/* Google Maps 專屬連結 */}
      <div>
        <label
          htmlFor="spot-maps-url"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Google Maps 連結（選填）
        </label>
        <input
          id="spot-maps-url"
          type="url"
          value={values.mapsUrl ?? ''}
          onChange={(e) =>
            setValues((v) => ({ ...v, mapsUrl: e.target.value }))
          }
          placeholder="https://maps.app.goo.gl/..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          未填寫時，點擊「看評價 / 資訊」將自動以景點名稱組合 Google Maps 搜尋連結。
        </p>
      </div>

      {/* 精華摘要 / 避雷重點 */}
      <div>
        <label
          htmlFor="spot-summary"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          精華摘要 / 避雷重點
        </label>
        <textarea
          id="spot-summary"
          rows={4}
          value={values.summary}
          onChange={(e) =>
            setValues((v) => ({ ...v, summary: e.target.value }))
          }
          placeholder="貼上必點菜色、停車資訊、預約方式、公休日或避雷提醒（支援多行文字）"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      {/* 提交按鈕 */}
      <div className="flex items-center gap-2 pt-1">
        {initialSpot && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            取消編輯
          </button>
        )}
        <button
          type="submit"
          className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 active:scale-[0.99] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
        >
          {initialSpot ? (
            <>
              <Save className="h-4 w-4" />
              <span>儲存變更</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>加入 Day {dayNumber}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
