// 輕量浮動 Toast 提示元件
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const tone =
    toast.type === 'error'
      ? 'bg-rose-600 text-white'
      : toast.type === 'info'
        ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
        : 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950';

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0 pointer-events-none px-4 w-full max-w-sm lg:w-auto"
    >
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-sm transition-all ${tone}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
