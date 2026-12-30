// 景點卡片元件（視覺主角）：白底立體卡片＋左側主題色條＋醒目編號與時間，與縮排虛線的交通配角形成明確主從區分
import { useState } from 'react';
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Navigation,
  Pencil,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { Spot } from '../types';
import { CATEGORY_META } from '../utils/categoryStyles';
import { getMapsInfoUrl, getMapsNavUrl } from '../utils/mapsUtils';
import { copyToClipboard } from '../utils/shareUtils';

interface SpotCardProps {
  spot: Spot;
  index: number;
  total: number;
  hasMultipleDays: boolean;
  isEditing?: boolean;
  onEdit: (spot: Spot) => void;
  onDelete: (spot: Spot) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onMoveDay: (spot: Spot) => void;
}

export function SpotCard({
  spot,
  index,
  total,
  hasMultipleDays,
  isEditing = false,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  onMoveDay,
}: SpotCardProps) {
  const [copiedJa, setCopiedJa] = useState(false);

  const meta = CATEGORY_META[spot.category] || CATEGORY_META['景點'];
  const CategoryIcon = meta.icon;

  const infoUrl = getMapsInfoUrl(spot.name, spot.mapsUrl, spot.nameJa);
  const navUrl = getMapsNavUrl(spot.name, spot.nameJa);

  const handleCopyJa = async () => {
    if (!spot.nameJa) return;
    const ok = await copyToClipboard(spot.nameJa);
    if (ok) {
      setCopiedJa(true);
      window.setTimeout(() => setCopiedJa(false), 1800);
    }
  };

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-white p-4 sm:p-5 transition-all dark:bg-slate-900 ${
        isEditing
          ? 'border-teal-500 shadow-md ring-2 ring-teal-500/20 dark:border-teal-400'
          : 'border-slate-200/90 shadow-sm hover:border-slate-300 hover:shadow-md dark:border-slate-700/80 dark:hover:border-slate-600'
      }`}
    >
      {/* 左側主題識別色條（強化景點身為主角的視覺重量） */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1.5 bg-teal-600 dark:bg-teal-400"
      />

      <div className="pl-2">
        {/* 頂部資訊列：實心編號、醒目時間、停留時間、預算與分類標籤 */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-extrabold text-white shadow-xs dark:bg-teal-500 dark:text-slate-950">
              {index + 1}
            </span>
            {spot.time && (
              <span className="font-mono text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                {spot.time}
              </span>
            )}
            {spot.duration && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                停留 {spot.duration}
              </span>
            )}
            {spot.budget && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Wallet className="h-3 w-3 text-slate-400" />
                <span>{spot.budget}</span>
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
          >
            <CategoryIcon className="h-3.5 w-3.5" />
            {meta.label}
          </span>
        </div>

        {/* 景點名稱 */}
        <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {spot.name}
        </h3>

        {/* 日文／當地名稱對照（附一鍵複製，方便給司機看或搜尋） */}
        {spot.nameJa && (
          <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg bg-slate-50/90 px-2.5 py-1.5 text-xs border border-slate-100 dark:bg-slate-800/50 dark:border-slate-800">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                日文
              </span>
              <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                {spot.nameJa}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyJa}
              title="複製日文名稱"
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-teal-700 transition-colors hover:bg-white dark:text-teal-300 dark:hover:bg-slate-700"
            >
              {copiedJa ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    已複製
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>複製</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* 精華摘要 / 避雷重點（支援多行顯示） */}
        {spot.summary && (
          <div className="mt-3 rounded-xl bg-slate-50/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line border border-slate-100 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-800">
            {spot.summary}
          </div>
        )}

        {/* 核心功能：Google Maps 一鍵整合按鈕（免 API Key） */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <a
            href={infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>看評價 / 資訊</span>
          </a>
          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 active:scale-[0.99] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Navigation className="h-4 w-4 shrink-0" />
            <span>導航前往</span>
          </a>
        </div>

        {/* 卡片底部操作列：上下排序、跨天移動、編輯、刪除 */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onMoveUp(index)}
              disabled={index === 0}
              title="往上移動"
              aria-label="往上移動"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onMoveDown(index)}
              disabled={index === total - 1}
              title="往下移動"
              aria-label="往下移動"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onMoveDay(spot)}
              title={hasMultipleDays ? '移動到其他天' : '移至新的一天'}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>移至他日</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(spot)}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-teal-300"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>編輯</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(spot)}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>刪除</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
