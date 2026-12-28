// 各景點分類的視覺樣式與圖示設定
import {
  BedDouble,
  Camera,
  ShoppingBag,
  TrainFront,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { SpotCategory } from '../types';

export interface CategoryMeta {
  label: SpotCategory;
  icon: LucideIcon;
  badgeClass: string;
  activeClass: string;
}

export const CATEGORY_META: Record<SpotCategory, CategoryMeta> = {
  餐廳: {
    label: '餐廳',
    icon: Utensils,
    badgeClass:
      'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    activeClass:
      'bg-amber-600 text-white shadow-sm dark:bg-amber-500 dark:text-slate-950',
  },
  景點: {
    label: '景點',
    icon: Camera,
    badgeClass:
      'bg-teal-50 text-teal-700 ring-1 ring-teal-200/80 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30',
    activeClass:
      'bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-slate-950',
  },
  購物: {
    label: '購物',
    icon: ShoppingBag,
    badgeClass:
      'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
    activeClass:
      'bg-rose-600 text-white shadow-sm dark:bg-rose-500 dark:text-slate-950',
  },
  住宿: {
    label: '住宿',
    icon: BedDouble,
    badgeClass:
      'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
    activeClass:
      'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950',
  },
  交通: {
    label: '交通',
    icon: TrainFront,
    badgeClass:
      'bg-slate-100 text-slate-700 ring-1 ring-slate-300/80 dark:bg-slate-700/60 dark:text-slate-200 dark:ring-slate-600',
    activeClass:
      'bg-slate-700 text-white shadow-sm dark:bg-slate-200 dark:text-slate-950',
  },
};
