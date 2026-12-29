// 行程時間解析、交通選項推算與順延／縮短停留計算工具
import type { Spot, TransportOption } from '../types';

/** 將 "09:30" 或 "9:30" 解析為距離午夜的分鐘數；無法解析則回傳 null */
export function parseTimeToMinutes(timeStr?: string): number | null {
  if (!timeStr) return null;
  const match = timeStr.trim().match(/^(\d{1,2})\s*[:：]\s*(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 29 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/** 將分鐘數格式化為 "HH:MM" */
export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * 將停留時間文字解析為分鐘數：
 * 支援「150 分鐘」、「1.5 小時」、「1小時30分」、「90m」、「1.5h」等格式
 */
export function parseDurationToMinutes(durationStr?: string): number | null {
  if (!durationStr) return null;
  const s = durationStr.trim().toLowerCase();
  if (!s) return null;

  const hmMatch = s.match(
    /(\d+(?:\.\d+)?)\s*(?:小時|hr|hrs|h)\s*(\d+)\s*(?:分鐘|分|min|mins|m)?/
  );
  if (hmMatch) {
    return Math.round(Number(hmMatch[1]) * 60 + Number(hmMatch[2]));
  }

  const hMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:小時|hr|hrs|h)/);
  if (hMatch) {
    return Math.round(Number(hMatch[1]) * 60);
  }

  const mMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:分鐘|分|min|mins|m)/);
  if (mMatch) {
    return Math.round(Number(mMatch[1]));
  }

  return null;
}

/** 將分鐘數轉成易讀中文時間（例如 140 -> "2 小時 20 分"，55 -> "55 分鐘"） */
export function formatMinutesToDuration(minutes: number): string {
  const mins = Math.max(5, Math.round(minutes));
  if (mins < 60) return `${mins} 分鐘`;
  const h = Math.floor(mins / 60);
  const rem = mins % 60;
  if (rem === 0) return `${h} 小時`;
  if (rem === 30) return `${h}.5 小時`;
  return `${h} 小時 ${rem} 分`;
}

/** 取得目前選中的交通方案（若未指定則預設為第 0 個） */
export function getSelectedTransport(spot: Spot): TransportOption | null {
  const options = spot.transportToNext;
  if (!options || options.length === 0) return null;
  const idx = spot.selectedTransportIndex ?? 0;
  return options[idx] ?? options[0] ?? null;
}

/** 兩站之間的時間推算結果 */
export interface LegTimingAnalysis {
  /** 前一站推估離開時間（分鐘） */
  prevDepartureMinutes: number | null;
  /** 加上目前選中交通方案後，預估抵達下一站的時間（分鐘） */
  estimatedArrivalMinutes: number | null;
  /** 下一站原本預定時間（分鐘） */
  scheduledArrivalMinutes: number | null;
  /** 遲到分鐘數（> 0 代表此交通方案太長會晚到；0 代表準時或提早到，不需改預定時間） */
  delayMinutes: number;
  /** 提早抵達的緩衝分鐘數 */
  earlyMinutes: number;
  /** 若選擇「縮短下一站停留時間」，調整後的新停留分鐘數（若無法縮短則為 null） */
  shortenedDurationMinutes: number | null;
}

/**
 * 計算從 prevSpot 搭乘「目前選中交通選項」前往 nextSpot 的時間影響。
 * 注意：若 prevSpot.duration 為空字串（例如「飯店出發」），視為停留 0 分鐘立即出發。
 */
export function analyzeLegTiming(
  prevSpot: Spot,
  nextSpot: Spot
): LegTimingAnalysis {
  const prevStart = parseTimeToMinutes(prevSpot.time);
  const parsedPrevDur = parseDurationToMinutes(prevSpot.duration);
  // 若出發站沒有寫停留時間（如「飯店出發」），視為 0 分鐘
  const prevDur =
    parsedPrevDur !== null ? parsedPrevDur : prevSpot.duration.trim() === '' ? 0 : null;

  const selectedOption = getSelectedTransport(prevSpot);
  const transitMins = selectedOption?.minutes ?? 0;
  const nextStart = parseTimeToMinutes(nextSpot.time);
  const nextDur = parseDurationToMinutes(nextSpot.duration);

  if (prevStart === null || prevDur === null || transitMins <= 0) {
    return {
      prevDepartureMinutes:
        prevStart !== null && prevDur !== null ? prevStart + prevDur : null,
      estimatedArrivalMinutes: null,
      scheduledArrivalMinutes: nextStart,
      delayMinutes: 0,
      earlyMinutes: 0,
      shortenedDurationMinutes: null,
    };
  }

  const prevDepartureMinutes = prevStart + prevDur;
  const estimatedArrivalMinutes = prevDepartureMinutes + transitMins;

  if (nextStart === null) {
    return {
      prevDepartureMinutes,
      estimatedArrivalMinutes,
      scheduledArrivalMinutes: null,
      delayMinutes: 0,
      earlyMinutes: 0,
      shortenedDurationMinutes: null,
    };
  }

  const diff = estimatedArrivalMinutes - nextStart;
  const delayMinutes = diff > 0 ? diff : 0;
  const earlyMinutes = diff < 0 ? Math.abs(diff) : 0;

  const shortenedDurationMinutes =
    delayMinutes > 0 && nextDur !== null && nextDur - delayMinutes >= 15
      ? nextDur - delayMinutes
      : null;

  return {
    prevDepartureMinutes,
    estimatedArrivalMinutes,
    scheduledArrivalMinutes: nextStart,
    delayMinutes,
    earlyMinutes,
    shortenedDurationMinutes,
  };
}
