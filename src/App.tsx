// MyTravel Companion 主應用程式元件
// 整合 IndexedDB 離線儲存、多趟旅程與天數管理、RWD 雙欄／行動端介面、網址分享與主題切換
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  CalendarPlus,
  Compass,
  Download,
  FolderKanban,
  Map as MapIcon,
  Plus,
  Settings,
  Share2,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import type {
  ActiveTab,
  PortableTrip,
  Spot,
  ThemeMode,
  TransportOption,
  Trip,
} from './types';
import {
  deleteTripById,
  getAllTrips,
  getMeta,
  loadThemeMode,
  saveThemeMode,
  saveTrip,
  setMeta,
} from './db/indexedDb';
import { createSampleTrip, generateId } from './data/sampleTrip';
import {
  copyToClipboard,
  createBestShareLink,
  downloadTripAsJson,
  fetchSharedTripById,
  parseShareHash,
  parseShortShareId,
  portableToTrip,
} from './utils/shareUtils';
import { SpotCard } from './components/SpotCard';
import { SpotForm, type SpotFormValues } from './components/SpotForm';
import { TransitConnector } from './components/TransitConnector';
import { ImportView } from './components/ImportView';
import { TripsManagerView } from './components/TripsManagerView';
import { SettingsView } from './components/SettingsView';
import { ShareImportModal } from './components/ShareImportModal';
import { MoveDayModal } from './components/MoveDayModal';
import { Toast, type ToastMessage } from './components/Toast';

export default function App() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [activeDayNumber, setActiveDayNumber] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<ActiveTab>('itinerary');
  const [isLoaded, setIsLoaded] = useState(false);

  // 主題與網路狀態
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // 編輯景點狀態（PC 右側欄與手機彈窗共用）
  const [editingSpot, setEditingSpot] = useState<Spot | null>(null);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  // 跨天移動景點彈窗狀態
  const [movingSpot, setMovingSpot] = useState<Spot | null>(null);

  // 網址分享 #import=... 偵測結果
  const [pendingShareTrip, setPendingShareTrip] = useState<PortableTrip | null>(
    null
  );

  // Toast 提示
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, type: 'success' | 'error' | 'info' = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, type });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  // 1. 初始化：讀取 IndexedDB 旅程與主題設定，若無資料則自動載入「台北一日遊」範例
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const [storedTrips, savedActiveId, savedTheme] = await Promise.all([
          getAllTrips(),
          getMeta<string>('activeTripId'),
          loadThemeMode(),
        ]);

        if (cancelled) return;
        setTheme(savedTheme);

        if (storedTrips.length === 0) {
          const sample = createSampleTrip();
          await saveTrip(sample);
          await setMeta('activeTripId', sample.id);
          if (cancelled) return;
          setTrips([sample]);
          setActiveTripId(sample.id);
          setActiveDayNumber(1);
        } else {
          setTrips(storedTrips);
          const matched = storedTrips.find((t) => t.id === savedActiveId);
          const initial = matched ?? storedTrips[0];
          setActiveTripId(initial.id);
          setActiveDayNumber(initial.days[0]?.dayNumber ?? 1);
        }
      } catch {
        // 若 IndexedDB 發生異常，至少提供記憶體內的範例旅程
        const fallback = createSampleTrip();
        if (!cancelled) {
          setTrips([fallback]);
          setActiveTripId(fallback.id);
          showToast('本機資料庫初始化異常，已切換為暫存模式', 'error');
        }
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  // 2. 套用深淺色主題並監聽系統深色模式變更
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  // 3. 監聽線上／離線狀態
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('已恢復網路連線', 'info');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('目前已離線，行程資料仍可正常瀏覽與編輯', 'info');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // 4. 偵測 URL Hash 中的短網址（#s=...）或離線壓縮連結（#import=...）
  useEffect(() => {
    const clearHash = () => {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    };

    const checkHash = async () => {
      const hash = window.location.hash;

      // 優先檢查短網址 #s=xxxxxx
      const shortId = parseShortShareId(hash);
      if (shortId) {
        showToast('正在讀取分享的行程...', 'info');
        const result = await fetchSharedTripById(shortId);
        if (result.ok && result.data) {
          setPendingShareTrip(result.data);
        } else if (result.error) {
          showToast(result.error, 'error');
          clearHash();
        }
        return;
      }

      // 否則檢查離線壓縮連結 #import=...
      const result = parseShareHash(hash);
      if (!result) return;
      if (result.ok && result.data) {
        setPendingShareTrip(result.data);
      } else if (result.error) {
        showToast(result.error, 'error');
        clearHash();
      }
    };

    void checkHash();
    const onHashChange = () => {
      void checkHash();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [showToast]);

  // 取得目前使用中的旅程與當天行程
  const activeTrip = useMemo(
    () => trips.find((t) => t.id === activeTripId) ?? trips[0] ?? null,
    [trips, activeTripId]
  );

  const activeDay = useMemo(() => {
    if (!activeTrip) return null;
    return (
      activeTrip.days.find((d) => d.dayNumber === activeDayNumber) ??
      activeTrip.days[0] ??
      null
    );
  }, [activeTrip, activeDayNumber]);

  const totalSpotCount = useMemo(
    () =>
      trips.reduce(
        (acc, t) => acc + t.days.reduce((dAcc, d) => dAcc + d.spots.length, 0),
        0
      ),
    [trips]
  );

  /** 更新並持久化單一旅程 */
  const persistTrip = useCallback(async (updated: Trip) => {
    const withTimestamp: Trip = { ...updated, updatedAt: Date.now() };
    setTrips((prev) => {
      const exists = prev.some((t) => t.id === withTimestamp.id);
      const next = exists
        ? prev.map((t) => (t.id === withTimestamp.id ? withTimestamp : t))
        : [withTimestamp, ...prev];
      return next.sort((a, b) => b.updatedAt - a.updatedAt);
    });
    await saveTrip(withTimestamp);
  }, []);

  /** 切換目前旅程 */
  const handleSelectTrip = useCallback(
    async (tripId: string) => {
      const target = trips.find((t) => t.id === tripId);
      if (!target) return;
      setActiveTripId(target.id);
      setActiveDayNumber(target.days[0]?.dayNumber ?? 1);
      setEditingSpot(null);
      setMobileFormOpen(false);
      setActiveTab('itinerary');
      await setMeta('activeTripId', target.id);
    },
    [trips]
  );

  /** 建立新旅程 */
  const handleCreateTrip = useCallback(
    async (title: string, dayCount: number) => {
      const now = Date.now();
      const newTrip: Trip = {
        id: generateId(),
        title,
        days: Array.from({ length: dayCount }, (_, i) => ({
          dayNumber: i + 1,
          spots: [],
        })),
        createdAt: now,
        updatedAt: now,
      };
      await persistTrip(newTrip);
      setActiveTripId(newTrip.id);
      setActiveDayNumber(1);
      setActiveTab('itinerary');
      await setMeta('activeTripId', newTrip.id);
      showToast(`已建立旅程「${title}」`);
    },
    [persistTrip, showToast]
  );

  /** 重新命名旅程 */
  const handleRenameTrip = useCallback(
    async (tripId: string, newTitle: string) => {
      const target = trips.find((t) => t.id === tripId);
      if (!target) return;
      await persistTrip({ ...target, title: newTitle });
      showToast('已更新旅程名稱');
    },
    [trips, persistTrip, showToast]
  );

  /** 刪除旅程 */
  const handleDeleteTrip = useCallback(
    async (trip: Trip) => {
      const confirmed = window.confirm(
        `確定要刪除旅程「${trip.title}」嗎？此動作無法復原。`
      );
      if (!confirmed) return;

      await deleteTripById(trip.id);
      const remaining = trips.filter((t) => t.id !== trip.id);
      setTrips(remaining);

      if (remaining.length === 0) {
        const sample = createSampleTrip();
        await saveTrip(sample);
        setTrips([sample]);
        setActiveTripId(sample.id);
        setActiveDayNumber(1);
        await setMeta('activeTripId', sample.id);
        showToast('已刪除旅程，並重新載入範例旅程', 'info');
      } else if (trip.id === activeTripId) {
        const next = remaining[0];
        setActiveTripId(next.id);
        setActiveDayNumber(next.days[0]?.dayNumber ?? 1);
        await setMeta('activeTripId', next.id);
        showToast(`已刪除「${trip.title}」`);
      } else {
        showToast(`已刪除「${trip.title}」`);
      }
    },
    [trips, activeTripId, showToast]
  );

  /** 新增一天 */
  const handleAddDay = useCallback(async () => {
    if (!activeTrip) return;
    const nextDayNum =
      activeTrip.days.reduce((max, d) => Math.max(max, d.dayNumber), 0) + 1;
    const updated: Trip = {
      ...activeTrip,
      days: [...activeTrip.days, { dayNumber: nextDayNum, spots: [] }],
    };
    await persistTrip(updated);
    setActiveDayNumber(nextDayNum);
    showToast(`已新增 Day ${nextDayNum}`);
  }, [activeTrip, persistTrip, showToast]);

  /** 刪除目前天數（至少保留一天） */
  const handleDeleteCurrentDay = useCallback(async () => {
    if (!activeTrip || !activeDay || activeTrip.days.length <= 1) return;
    if (activeDay.spots.length > 0) {
      const ok = window.confirm(
        `Day ${activeDay.dayNumber} 還有 ${activeDay.spots.length} 個景點，確定要整天刪除嗎？`
      );
      if (!ok) return;
    }
    const filtered = activeTrip.days
      .filter((d) => d.dayNumber !== activeDay.dayNumber)
      .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));

    await persistTrip({ ...activeTrip, days: filtered });
    setActiveDayNumber(Math.min(activeDay.dayNumber, filtered.length));
    setEditingSpot(null);
    showToast('已刪除該天行程並重新編號');
  }, [activeTrip, activeDay, persistTrip, showToast]);

  /** 新增或儲存編輯後的景點 */
  const handleSubmitSpot = useCallback(
    async (values: SpotFormValues) => {
      if (!activeTrip || !activeDay) return;

      const updatedDays = activeTrip.days.map((d) => {
        if (d.dayNumber !== activeDay.dayNumber) return d;
        if (editingSpot) {
          return {
            ...d,
            spots: d.spots.map((s) =>
              s.id === editingSpot.id ? { ...values, id: editingSpot.id } : s
            ),
          };
        }
        return {
          ...d,
          spots: [...d.spots, { ...values, id: generateId() }],
        };
      });

      await persistTrip({ ...activeTrip, days: updatedDays });
      showToast(editingSpot ? '已更新景點資訊' : `已加入「${values.name}」`);
      setEditingSpot(null);
      setMobileFormOpen(false);
    },
    [activeTrip, activeDay, editingSpot, persistTrip, showToast]
  );

  /** 刪除景點 */
  const handleDeleteSpot = useCallback(
    async (spot: Spot) => {
      if (!activeTrip || !activeDay) return;
      const ok = window.confirm(`確定要刪除景點「${spot.name}」嗎？`);
      if (!ok) return;

      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber
          ? { ...d, spots: d.spots.filter((s) => s.id !== spot.id) }
          : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
      if (editingSpot?.id === spot.id) {
        setEditingSpot(null);
      }
      showToast(`已刪除「${spot.name}」`);
    },
    [activeTrip, activeDay, editingSpot, persistTrip, showToast]
  );

  /** 同日內上下移動排序 */
  const handleMoveSpot = useCallback(
    async (index: number, direction: -1 | 1) => {
      if (!activeTrip || !activeDay) return;
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= activeDay.spots.length) return;

      const nextSpots = [...activeDay.spots];
      const [moved] = nextSpots.splice(index, 1);
      nextSpots.splice(targetIndex, 0, moved);

      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber ? { ...d, spots: nextSpots } : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
    },
    [activeTrip, activeDay, persistTrip]
  );

  /** 跨天數移動景點 */
  const handleMoveSpotToDay = useCallback(
    async (targetDayNumber: number, createNewDay = false) => {
      if (!activeTrip || !activeDay || !movingSpot) return;

      let nextDays = activeTrip.days.map((d) => {
        if (d.dayNumber === activeDay.dayNumber) {
          return {
            ...d,
            spots: d.spots.filter((s) => s.id !== movingSpot.id),
          };
        }
        if (!createNewDay && d.dayNumber === targetDayNumber) {
          return {
            ...d,
            spots: [...d.spots, movingSpot],
          };
        }
        return d;
      });

      if (createNewDay) {
        nextDays = [
          ...nextDays,
          { dayNumber: targetDayNumber, spots: [movingSpot] },
        ];
      }

      await persistTrip({ ...activeTrip, days: nextDays });
      setMovingSpot(null);
      if (editingSpot?.id === movingSpot.id) {
        setEditingSpot(null);
      }
      showToast(`已將「${movingSpot.name}」移至 Day ${targetDayNumber}`);
    },
    [activeTrip, activeDay, movingSpot, editingSpot, persistTrip, showToast]
  );

  /** 切換某站前往下一站的選中交通方案 */
  const handleSelectTransport = useCallback(
    async (prevSpotId: string, optionIndex: number) => {
      if (!activeTrip || !activeDay) return;
      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber
          ? {
              ...d,
              spots: d.spots.map((s) =>
                s.id === prevSpotId
                  ? { ...s, selectedTransportIndex: optionIndex }
                  : s
              ),
            }
          : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
    },
    [activeTrip, activeDay, persistTrip]
  );

  /** 編輯某站前往下一站的多組交通方案 */
  const handleUpdateTransportOptions = useCallback(
    async (prevSpotId: string, options: TransportOption[] | undefined) => {
      if (!activeTrip || !activeDay) return;
      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber
          ? {
              ...d,
              spots: d.spots.map((s) =>
                s.id === prevSpotId
                  ? {
                      ...s,
                      transportToNext: options,
                      selectedTransportIndex: 0,
                    }
                  : s
              ),
            }
          : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
      showToast('已更新交通方案');
    },
    [activeTrip, activeDay, persistTrip, showToast]
  );

  /** 因交通時間較長，一鍵順延下一站預定時間 */
  const handleDelayNextTime = useCallback(
    async (spotId: string, newTime: string) => {
      if (!activeTrip || !activeDay) return;
      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber
          ? {
              ...d,
              spots: d.spots.map((s) =>
                s.id === spotId ? { ...s, time: newTime } : s
              ),
            }
          : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
      showToast(`已將下一站預定時間順延至 ${newTime}`);
    },
    [activeTrip, activeDay, persistTrip, showToast]
  );

  /** 因交通時間較長，一鍵調整抵達時間並縮短下一站停留時間 */
  const handleShortenNextDuration = useCallback(
    async (spotId: string, newTime: string, newDuration: string) => {
      if (!activeTrip || !activeDay) return;
      const updatedDays = activeTrip.days.map((d) =>
        d.dayNumber === activeDay.dayNumber
          ? {
              ...d,
              spots: d.spots.map((s) =>
                s.id === spotId
                  ? { ...s, time: newTime, duration: newDuration }
                  : s
              ),
            }
          : d
      );
      await persistTrip({ ...activeTrip, days: updatedDays });
      showToast(`已調整為 ${newTime} 抵達，停留縮短為 ${newDuration}`);
    },
    [activeTrip, activeDay, persistTrip, showToast]
  );

  /** 批次匯入：建立新旅程 */
  const handleImportNew = useCallback(
    async (portable: PortableTrip) => {
      const newTrip = portableToTrip(portable);
      await persistTrip(newTrip);
      setActiveTripId(newTrip.id);
      setActiveDayNumber(newTrip.days[0]?.dayNumber ?? 1);
      setActiveTab('itinerary');
      await setMeta('activeTripId', newTrip.id);
      showToast(`已匯入新旅程「${newTrip.title}」`);
    },
    [persistTrip, showToast]
  );

  /** 批次匯入：併入目前旅程（依 dayNumber 合併景點） */
  const handleMergeIntoCurrent = useCallback(
    async (portable: PortableTrip) => {
      if (!activeTrip) {
        await handleImportNew(portable);
        return;
      }

      const incoming = portableToTrip(portable);
      const dayMap = new Map<number, Spot[]>();
      activeTrip.days.forEach((d) => dayMap.set(d.dayNumber, [...d.spots]));

      incoming.days.forEach((d) => {
        const existing = dayMap.get(d.dayNumber) ?? [];
        dayMap.set(d.dayNumber, [...existing, ...d.spots]);
      });

      const mergedDays = Array.from(dayMap.entries())
        .sort(([a], [b]) => a - b)
        .map(([dayNumber, spots]) => ({ dayNumber, spots }));

      await persistTrip({ ...activeTrip, days: mergedDays });
      setActiveTab('itinerary');
      showToast(`已成功併入「${activeTrip.title}」`);
    },
    [activeTrip, handleImportNew, persistTrip, showToast]
  );

  /** 網址分享（優先產生 Cloudflare KV 短網址，離線時自動退回壓縮長網址；行動端優先呼叫系統分享選單） */
  const handleShareTrip = useCallback(
    async (trip: Trip) => {
      const { url: shareUrl, isShort } = await createBestShareLink(trip);

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: `${trip.title} — MyTravel Companion`,
            text: `這是我整理的「${trip.title}」旅遊行程，點擊連結即可直接匯入到 MyTravel Companion！`,
            url: shareUrl,
          });
          showToast(isShort ? '已產生短網址並開啟分享選單' : '已開啟系統分享選單');
          return;
        } catch (err) {
          // 若使用者主動取消原生分享，不顯示錯誤
          if (err instanceof Error && err.name === 'AbortError') {
            return;
          }
        }
      }

      const ok = await copyToClipboard(shareUrl);
      if (ok) {
        showToast(
          isShort
            ? '已複製短網址！直接貼到 LINE 傳給旅伴即可匯入'
            : '已複製分享連結！直接貼到 LINE 傳給旅伴即可匯入'
        );
      } else {
        showToast('無法複製連結，請改用「匯出 JSON」分享', 'error');
      }
    },
    [showToast]
  );

  /** 匯出單一旅程為 .json 檔案 */
  const handleExportTrip = useCallback(
    (trip: Trip) => {
      downloadTripAsJson(trip);
      showToast(`已匯出「${trip.title}.json」`);
    },
    [showToast]
  );

  /** 確認匯入來自 #import=... 的分享旅程 */
  const handleConfirmShareImport = useCallback(async () => {
    if (!pendingShareTrip) return;
    await handleImportNew(pendingShareTrip);
    setPendingShareTrip(null);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  }, [pendingShareTrip, handleImportNew]);

  const handleCancelShareImport = useCallback(() => {
    setPendingShareTrip(null);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  }, []);

  /** 切換主題 */
  const handleChangeTheme = useCallback(async (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    await saveThemeMode(nextTheme);
  }, []);

  /** 重新加入一份台北一日遊範例 */
  const handleRestoreSampleTrip = useCallback(async () => {
    const sample = createSampleTrip();
    await persistTrip(sample);
    setActiveTripId(sample.id);
    setActiveDayNumber(1);
    setActiveTab('itinerary');
    await setMeta('activeTripId', sample.id);
    showToast('已新增「台北一日遊（範例旅程）」');
  }, [persistTrip, showToast]);

  const navItems: { id: ActiveTab; label: string; icon: typeof MapIcon }[] = [
    { id: 'itinerary', label: '行程', icon: MapIcon },
    { id: 'trips', label: '旅程', icon: FolderKanban },
    { id: 'import', label: '匯入', icon: Upload },
    { id: 'settings', label: '設定', icon: Settings },
  ];

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
          <Compass className="h-8 w-8 animate-spin text-teal-600 dark:text-teal-400" />
          <p className="text-sm font-medium">正在載入離線行程資料...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* ==================== 電腦端左側邊欄（lg 以上顯示） ==================== */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        {/* 品牌標誌 */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs dark:bg-teal-500 dark:text-slate-950">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              MyTravel Companion
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              離線優先旅遊規劃助手
            </p>
          </div>
        </div>

        {/* 主要導覽 */}
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 快速切換旅程列表 */}
        <div className="flex-1 overflow-y-auto border-t border-slate-100 px-3 py-4 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              我的旅程（{trips.length}）
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('trips')}
              className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              管理
            </button>
          </div>
          <div className="space-y-1">
            {trips.map((trip) => {
              const active = trip.id === activeTrip?.id;
              return (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => handleSelectTrip(trip.id)}
                  className={`flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span className="truncate text-xs font-bold">{trip.title}</span>
                  <span className="text-[11px] text-slate-400">
                    {trip.days.length} 天 ·{' '}
                    {trip.days.reduce((s, d) => s + d.spots.length, 0)} 個景點
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 側邊欄底部：離線提示與快速分享 */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          {!isOnline && (
            <div className="mb-2.5 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              <span>離線模式運行中</span>
            </div>
          )}
          {activeTrip && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleShareTrip(activeTrip)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Share2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>分享連結</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportTrip(activeTrip)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>匯出 JSON</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== 手機端頂部標題列（lg 以下顯示） ==================== */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950">
              <Compass className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                {activeTab === 'itinerary' && activeTrip
                  ? activeTrip.title
                  : 'MyTravel Companion'}
              </p>
              {!isOnline && (
                <p className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  <WifiOff className="h-3 w-3" />
                  <span>離線模式</span>
                </p>
              )}
            </div>
          </div>

          {activeTrip && activeTab === 'itinerary' && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleShareTrip(activeTrip)}
                aria-label="分享行程連結"
                title="分享行程連結"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-teal-600 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-teal-400"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleExportTrip(activeTrip)}
                aria-label="匯出 JSON 檔"
                title="匯出 JSON 檔"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ==================== 主內容區 ==================== */}
      <main className="px-4 pb-28 pt-5 sm:px-6 lg:ml-64 lg:px-8 lg:pb-12 lg:pt-8">
        {activeTab === 'itinerary' && activeTrip && activeDay && (
          <div className="mx-auto max-w-6xl">
            {/* 頁面頂部：旅程標題與桌機快速操作 */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {activeTrip.title}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>
                    Day {activeDay.dayNumber}
                    {activeDay.date ? `（${activeDay.date}）` : ''} · 共{' '}
                    {activeDay.spots.length} 個景點
                  </span>
                  {activeDay.hotel && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-700 ring-1 ring-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30">
                      <BedDouble className="h-3 w-3" />
                      <span>{activeDay.hotel}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="hidden items-center gap-2 lg:flex">
                <button
                  type="button"
                  onClick={() => setActiveTab('import')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Upload className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span>貼上 JSON 匯入</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareTrip(activeTrip)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>分享這趟旅程</span>
                </button>
              </div>
            </div>

            {/* Day 1, Day 2, ... 分頁列 */}
            <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {activeTrip.days.map((day) => {
                const isSelected = day.dayNumber === activeDay.dayNumber;
                return (
                  <button
                    key={day.dayNumber}
                    type="button"
                    onClick={() => {
                      setActiveDayNumber(day.dayNumber);
                      setEditingSpot(null);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                      isSelected
                        ? 'bg-teal-600 text-white shadow-xs dark:bg-teal-500 dark:text-slate-950'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      Day {day.dayNumber}
                      {day.date && day.date !== `Day ${day.dayNumber}`
                        ? ` ${day.date}`
                        : ''}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isSelected
                          ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {day.spots.length}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleAddDay}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-teal-500 hover:text-teal-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-teal-400 dark:hover:text-teal-300"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>新增天數</span>
              </button>

              {activeTrip.days.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteCurrentDay}
                  title="刪除這一天"
                  className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">刪除此天</span>
                </button>
              )}
            </div>

            {/* 電腦端雙欄佈局：左側行程卡片流 + 右側常駐快速編輯／新增欄 */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
              {/* 景點卡片清單 */}
              <div className="space-y-3.5">
                {activeDay.spots.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                      <MapIcon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-100">
                      Day {activeDay.dayNumber} 尚未安排景點
                    </h2>
                    <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                      立即新增第一個景點，或使用「匯入」功能貼上 AI 整理好的 JSON 行程。
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSpot(null);
                        setMobileFormOpen(true);
                      }}
                      className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-teal-700 xl:hidden dark:bg-teal-500 dark:text-slate-950"
                    >
                      <Plus className="h-4 w-4" />
                      <span>新增景點</span>
                    </button>
                  </div>
                ) : (
                  activeDay.spots.map((spot, idx) => (
                    <Fragment key={spot.id}>
                      {idx > 0 && (
                        <TransitConnector
                          prevSpot={activeDay.spots[idx - 1]}
                          nextSpot={spot}
                          onSelectTransport={handleSelectTransport}
                          onUpdateTransportOptions={handleUpdateTransportOptions}
                          onDelayNextTime={handleDelayNextTime}
                          onShortenNextDuration={handleShortenNextDuration}
                        />
                      )}
                      <SpotCard
                        spot={spot}
                        index={idx}
                        total={activeDay.spots.length}
                        hasMultipleDays={activeTrip.days.length > 1}
                        isEditing={editingSpot?.id === spot.id}
                        onEdit={(s) => {
                          setEditingSpot(s);
                          setMobileFormOpen(true);
                        }}
                        onDelete={handleDeleteSpot}
                        onMoveUp={(i) => handleMoveSpot(i, -1)}
                        onMoveDown={(i) => handleMoveSpot(i, 1)}
                        onMoveDay={(s) => setMovingSpot(s)}
                      />
                    </Fragment>
                  ))
                )}
              </div>

              {/* 電腦寬螢幕右側常駐新增／編輯面板（xl 以上顯示） */}
              <div className="hidden xl:block">
                <div className="sticky top-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <SpotForm
                    initialSpot={editingSpot}
                    dayNumber={activeDay.dayNumber}
                    onSubmit={handleSubmitSpot}
                    onCancel={() => setEditingSpot(null)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trips' && (
          <TripsManagerView
            trips={trips}
            activeTripId={activeTrip?.id ?? null}
            onSelectTrip={handleSelectTrip}
            onCreateTrip={handleCreateTrip}
            onRenameTrip={handleRenameTrip}
            onDeleteTrip={handleDeleteTrip}
            onExportTrip={handleExportTrip}
            onShareTrip={handleShareTrip}
          />
        )}

        {activeTab === 'import' && (
          <ImportView
            activeTrip={activeTrip}
            onImportNew={handleImportNew}
            onMergeIntoCurrent={handleMergeIntoCurrent}
            onGoToSettingsPrompt={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={theme}
            onChangeTheme={handleChangeTheme}
            isOnline={isOnline}
            tripCount={trips.length}
            spotCount={totalSpotCount}
            onShowToast={showToast}
            onRestoreSampleTrip={handleRestoreSampleTrip}
          />
        )}
      </main>

      {/* ==================== 手機／窄螢幕懸浮「新增景點」按鈕 ==================== */}
      {activeTab === 'itinerary' && activeDay && (
        <button
          type="button"
          onClick={() => {
            setEditingSpot(null);
            setMobileFormOpen(true);
          }}
          aria-label="新增景點"
          className="fixed bottom-20 right-4 z-30 inline-flex h-14 items-center gap-2 rounded-2xl bg-teal-600 px-5 text-sm font-bold text-white shadow-lg transition-transform active:scale-95 xl:hidden lg:bottom-8 lg:right-8 dark:bg-teal-500 dark:text-slate-950"
        >
          <Plus className="h-5 w-5" />
          <span>新增景點</span>
        </button>
      )}

      {/* ==================== 手機端底部導航列（lg 以下顯示） ==================== */}
      <nav
        aria-label="主要導覽"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
      >
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== 手機／平板端新增與編輯景點彈窗 ==================== */}
      {mobileFormOpen && activeDay && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4 xl:hidden"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 pb-safe shadow-2xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
            <SpotForm
              initialSpot={editingSpot}
              dayNumber={activeDay.dayNumber}
              onSubmit={handleSubmitSpot}
              onCancel={() => {
                setMobileFormOpen(false);
                setEditingSpot(null);
              }}
              isModal
            />
          </div>
        </div>
      )}

      {/* ==================== 跨天數移動景點彈窗 ==================== */}
      {movingSpot && activeTrip && activeDay && (
        <MoveDayModal
          spot={movingSpot}
          currentDayNumber={activeDay.dayNumber}
          days={activeTrip.days}
          onMoveToDay={(targetDay) => handleMoveSpotToDay(targetDay, false)}
          onMoveToNewDay={() =>
            handleMoveSpotToDay(
              activeTrip.days.reduce((m, d) => Math.max(m, d.dayNumber), 0) + 1,
              true
            )
          }
          onClose={() => setMovingSpot(null)}
        />
      )}

      {/* ==================== 網址分享 #import=... 確認彈窗 ==================== */}
      {pendingShareTrip && (
        <ShareImportModal
          trip={pendingShareTrip}
          onConfirm={handleConfirmShareImport}
          onCancel={handleCancelShareImport}
        />
      )}

      {/* ==================== 全域 Toast 提示 ==================== */}
      <Toast toast={toast} />
    </div>
  );
}
