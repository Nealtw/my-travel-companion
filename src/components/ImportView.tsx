// 快速批次匯入頁面：支援貼上 AI 生成的 JSON 或選取 .json 檔，可建立新旅程或併入目前旅程
import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileJson,
  FileUp,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { PortableTrip, Trip } from '../types';
import { parseAndValidateTripJson } from '../utils/shareUtils';

interface ImportViewProps {
  activeTrip: Trip | null;
  onImportNew: (portable: PortableTrip) => void;
  onMergeIntoCurrent: (portable: PortableTrip) => void;
  onGoToSettingsPrompt: () => void;
}

const EXAMPLE_JSON = `{
  "title": "2027 福岡二日快閃",
  "days": [
    {
      "dayNumber": 1,
      "date": "2/5（五）",
      "hotel": "博多都飯店",
      "spots": [
        {
          "name": "博多一雙 博多站東本店",
          "nameJa": "博多一双 博多駅東本店",
          "category": "餐廳",
          "time": "11:30",
          "duration": "60 分鐘",
          "summary": "必點：味玉拉麵（泡系豚骨）。\\n避雷提醒：建議開門前 15 分鐘抵達。",
          "budget": "¥1,000",
          "transportToNext": [
            {
              "label": "博多巴士總站直達旅人號巴士",
              "labelJa": "西鉄バス「旅人」博多バスターミナル→太宰府",
              "googleMapsLabel": "Nishitetsu Bus Tabito (Hakata Bus Terminal → Dazaifu)",
              "minutes": 45,
              "cost": "¥700"
            },
            {
              "label": "計程車直達太宰府",
              "labelJa": "",
              "googleMapsLabel": "",
              "minutes": 30,
              "cost": "約¥6,000"
            }
          ]
        },
        {
          "name": "太宰府天滿宮",
          "nameJa": "太宰府天満宮",
          "category": "景點",
          "time": "13:20",
          "duration": "150 分鐘",
          "summary": "表參道必吃梅枝餅與隈研吾設計星巴克。",
          "budget": "¥800",
          "transportToNext": [
            {
              "label": "直達巴士回博多站步行至飯店",
              "minutes": 45,
              "cost": "¥700"
            },
            {
              "label": "西鐵電車轉地下鐵",
              "minutes": 55,
              "cost": "¥630"
            }
          ]
        },
        {
          "name": "回飯店休息（博多都飯店）",
          "category": "住宿",
          "time": "16:40",
          "duration": "",
          "summary": "頂樓有天然溫泉可放鬆。"
        }
      ]
    },
    {
      "dayNumber": 2,
      "date": "2/6（六）",
      "hotel": "—（回程日）",
      "spots": [
        {
          "name": "飯店退房出發",
          "category": "住宿",
          "time": "09:30",
          "duration": "",
          "summary": "退房並寄放行李於博多站置物櫃。",
          "transportToNext": [
            {
              "label": "地下鐵機場線（博多 → 天神）",
              "minutes": 15,
              "cost": "¥210"
            },
            {
              "label": "計程車",
              "minutes": 10,
              "cost": "約¥1,200"
            }
          ]
        },
        {
          "name": "天神地下街",
          "category": "購物",
          "time": "10:00",
          "duration": "120 分鐘",
          "summary": "雨天備案首選，記得帶護照享免稅。",
          "budget": "¥5,000",
          "transportToNext": [
            {
              "label": "地下鐵至福岡機場＋免費接駁巴士",
              "minutes": 35,
              "cost": "¥260"
            },
            {
              "label": "計程車直達國際線航廈",
              "minutes": 20,
              "cost": "約¥2,500"
            }
          ]
        },
        {
          "name": "福岡機場 國際線航廈（返家）",
          "category": "交通",
          "time": "12:45",
          "duration": "120 分鐘",
          "summary": "返家日最後一站！預留時間辦理退稅與報到登機。"
        }
      ]
    }
  ]
}`;

export function ImportView({
  activeTrip,
  onImportNew,
  onMergeIntoCurrent,
  onGoToSettingsPrompt,
}: ImportViewProps) {
  const [rawJson, setRawJson] = useState('');
  const [mode, setMode] = useState<'new' | 'merge'>('new');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PortableTrip | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /** 驗證目前輸入框的 JSON 內容 */
  const validateInput = (text: string): PortableTrip | null => {
    const res = parseAndValidateTripJson(text);
    if (!res.ok || !res.data) {
      setError(res.error ?? 'JSON 格式不正確');
      setPreview(null);
      return null;
    }
    setError(null);
    setPreview(res.data);
    return res.data;
  };

  /** 處理匯入按鈕點擊 */
  const handleImport = () => {
    const valid = validateInput(rawJson);
    if (!valid) return;

    if (mode === 'merge' && activeTrip) {
      onMergeIntoCurrent(valid);
    } else {
      onImportNew(valid);
    }
    setRawJson('');
    setPreview(null);
    setError(null);
  };

  /** 讀取本地 .json 檔案 */
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRawJson(content);
      validateInput(content);
    };
    reader.onerror = () => {
      setError('讀取檔案失敗，請確認檔案未損毀。');
    };
    reader.readAsText(file, 'utf-8');
    // 重置 input，允許重複選取同一檔案
    e.target.value = '';
  };

  const totalSpots = preview
    ? preview.days.reduce((sum, d) => sum + d.spots.length, 0)
    : 0;

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            快速批次匯入行程
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            直接貼上 AI 生成的 JSON，或選取旅伴分享的 <code>.json</code> 檔案。
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToSettingsPrompt}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>前往複製 AI Prompt</span>
        </button>
      </div>

      {/* 匯入模式選擇 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <span className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
          匯入方式
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`rounded-xl border p-3.5 text-left transition-all ${
              mode === 'new'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/15 dark:border-teal-400 dark:bg-teal-500/10'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
            }`}
          >
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              建立新旅程
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              以 JSON 內的標題建立一趟全新的旅程並自動切換過去
            </p>
          </button>

          <button
            type="button"
            disabled={!activeTrip}
            onClick={() => setMode('merge')}
            className={`rounded-xl border p-3.5 text-left transition-all disabled:opacity-40 ${
              mode === 'merge'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/15 dark:border-teal-400 dark:bg-teal-500/10'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
            }`}
          >
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              併入目前旅程
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {activeTrip
                ? `依 Day 天數合併景點至「${activeTrip.title}」`
                : '目前尚無使用中的旅程'}
            </p>
          </button>
        </div>

        {/* 工具列：選取 .json 檔 / 載入範例 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="json-import-textarea"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            貼上 JSON 內容（支援自動去除 ```json 標記）
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileUp className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>選取 .json 檔案</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRawJson(EXAMPLE_JSON);
                validateInput(EXAMPLE_JSON);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>填入範例 JSON</span>
            </button>
          </div>
        </div>

        <textarea
          id="json-import-textarea"
          rows={11}
          value={rawJson}
          onChange={(e) => {
            setRawJson(e.target.value);
            if (error || preview) {
              setError(null);
              setPreview(null);
            }
          }}
          placeholder='{"title": "2027 福岡五日遊", "days": [{"dayNumber": 1, "spots": [...]}]}'
          className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200 dark:focus:bg-slate-900"
        />

        {/* 驗證錯誤訊息 */}
        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 驗證通過預覽 */}
        {preview && !error && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-sm text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
            <div>
              <p className="font-semibold">
                格式驗證通過：「{preview.title}」
              </p>
              <p className="text-xs opacity-90">
                共 {preview.days.length} 天、{totalSpots} 個景點，點擊下方按鈕即可完成匯入。
              </p>
            </div>
          </div>
        )}

        {/* 底部操作按鈕 */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => validateInput(rawJson)}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            先驗證格式
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 active:scale-[0.99] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Upload className="h-4 w-4" />
            <span>{mode === 'merge' ? '確認併入目前旅程' : '確認匯入新旅程'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
