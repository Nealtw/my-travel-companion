// 設定頁面：深淺色模式切換、一鍵複製 AI 行程整理 Prompt（含展開預覽）、離線資料資訊
import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { ThemeMode } from '../types';
import { AI_ITINERARY_PROMPT } from '../utils/prompts';
import { copyToClipboard } from '../utils/shareUtils';

interface SettingsViewProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  isOnline: boolean;
  tripCount: number;
  spotCount: number;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onRestoreSampleTrip: () => void;
}

export function SettingsView({
  theme,
  onChangeTheme,
  isOnline,
  tripCount,
  spotCount,
  onShowToast,
  onRestoreSampleTrip,
}: SettingsViewProps) {
  const [showPromptPreview, setShowPromptPreview] = useState(false);

  const handleCopyPrompt = async () => {
    const ok = await copyToClipboard(AI_ITINERARY_PROMPT);
    if (ok) {
      onShowToast('已複製！請貼給 AI 使用', 'success');
    } else {
      onShowToast('複製失敗，請展開下方預覽手動複製', 'error');
      setShowPromptPreview(true);
    }
  };

  const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: '淺色模式', icon: Sun },
    { value: 'dark', label: '深色模式', icon: Moon },
    { value: 'system', label: '跟隨系統', icon: Monitor },
  ];

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          設定與 AI 工具
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          自訂顯示外觀、複製 AI 行程整理專用 Prompt，以及檢視離線儲存狀態。
        </p>
      </div>

      {/* 重點功能：複製 AI 行程整理 Prompt */}
      <div className="rounded-2xl border border-teal-200/90 bg-white p-5 shadow-xs dark:border-teal-500/30 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              AI 行程整理專用 Prompt
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              複製這段提示詞貼給 ChatGPT、Gemini 或 Claude，並附上你的旅遊想法，AI 會直接產出與本 App 格式 100% 相容的純 JSON 行程。
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-teal-700 active:scale-[0.99] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Copy className="h-4 w-4" />
            <span>複製 AI 行程整理 Prompt</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPromptPreview((v) => !v)}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>{showPromptPreview ? '收合預覽' : '展開預覽 Prompt'}</span>
            {showPromptPreview ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {showPromptPreview && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
            <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {AI_ITINERARY_PROMPT}
            </pre>
          </div>
        )}
      </div>

      {/* 外觀主題切換 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
          外觀主題
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          支援深色、淺色或自動跟隨手機／電腦系統設定。
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeTheme(opt.value)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:flex-row sm:text-sm ${
                  active
                    ? 'border-teal-500 bg-teal-50 text-teal-800 ring-2 ring-teal-500/15 dark:border-teal-400 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 離線資料庫狀態與範例旅程 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
            <Database className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>本機離線儲存（IndexedDB）</span>
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                <span>連線中（離線快取已就緒）</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                <span>離線模式運行中</span>
              </>
            )}
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          目前已於此裝置儲存 <strong className="text-slate-900 dark:text-slate-100">{tripCount}</strong> 趟旅程、共{' '}
          <strong className="text-slate-900 dark:text-slate-100">{spotCount}</strong> 個景點。資料完全保存在你的瀏覽器中，不會上傳至任何伺服器。
        </p>

        <div className="mt-4">
          <button
            type="button"
            onClick={onRestoreSampleTrip}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>新增一份「台北一日遊」範例旅程</span>
          </button>
        </div>
      </div>

      {/* 手機加入主畫面小提醒 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
          <Smartphone className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <span>安裝到手機主畫面（PWA）</span>
        </h2>
        <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          <li>
            <strong className="text-slate-800 dark:text-slate-200">iOS Safari：</strong>
            點擊底部「分享」按鈕 → 選擇「加入主畫面」→ 點擊「新增」。
          </li>
          <li>
            <strong className="text-slate-800 dark:text-slate-200">Android Chrome：</strong>
            點擊右上角「⋮」選單 → 選擇「安裝應用程式」或「加到主畫面」。
          </li>
        </ul>
      </div>
    </section>
  );
}
