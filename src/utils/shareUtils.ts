// 行程 JSON 驗證、轉換、檔案匯出與 lz-string 網址分享編解碼工具
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import {
  SPOT_CATEGORIES,
  type PortableTrip,
  type Spot,
  type SpotCategory,
  type Trip,
  type TripDay,
} from '../types';
import { generateId } from '../data/sampleTrip';

export interface ValidationResult {
  ok: boolean;
  data?: PortableTrip;
  error?: string;
}

/** 嘗試移除使用者從 AI 複製時可能夾帶的 ```json ... ``` 區塊 */
function stripMarkdownCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

/** 驗證並解析旅程 JSON 文字，回傳清楚的繁體中文錯誤訊息 */
export function parseAndValidateTripJson(rawText: string): ValidationResult {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: '請先貼上 JSON 內容再進行匯入。' };
  }

  const cleaned = stripMarkdownCodeFence(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '語法不正確';
    return {
      ok: false,
      error: `JSON 格式解析失敗：請確認括號、引號與逗號是否正確。（${msg}）`,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: '最外層必須是一個 JSON 物件（{ ... }）。' };
  }

  const obj = parsed as Record<string, unknown>;

  if (typeof obj.title !== 'string' || !obj.title.trim()) {
    return { ok: false, error: '缺少必填欄位 "title"（旅程標題），或標題為空。' };
  }

  if (!Array.isArray(obj.days) || obj.days.length === 0) {
    return {
      ok: false,
      error: '缺少必填欄位 "days"，且必須為至少包含一天行程的陣列。',
    };
  }

  const validatedDays: PortableTrip['days'] = [];

  for (let i = 0; i < obj.days.length; i++) {
    const day = obj.days[i] as Record<string, unknown>;
    if (!day || typeof day !== 'object') {
      return { ok: false, error: `days[${i}] 格式錯誤，必須是物件。` };
    }

    const dayNumber =
      typeof day.dayNumber === 'number' &&
      Number.isInteger(day.dayNumber) &&
      day.dayNumber >= 1
        ? day.dayNumber
        : i + 1;

    if (!Array.isArray(day.spots)) {
      return {
        ok: false,
        error: `Day ${dayNumber} 缺少 "spots" 陣列欄位。`,
      };
    }

    const validatedSpots = [];
    for (let j = 0; j < day.spots.length; j++) {
      const sp = day.spots[j] as Record<string, unknown>;
      if (!sp || typeof sp !== 'object') {
        return {
          ok: false,
          error: `Day ${dayNumber} 的第 ${j + 1} 個景點格式錯誤。`,
        };
      }
      if (typeof sp.name !== 'string' || !sp.name.trim()) {
        return {
          ok: false,
          error: `Day ${dayNumber} 的第 ${j + 1} 個景點缺少必填的 "name"（景點名稱）。`,
        };
      }

      const rawCategory =
        typeof sp.category === 'string' ? sp.category.trim() : '';
      if (!SPOT_CATEGORIES.includes(rawCategory as SpotCategory)) {
        return {
          ok: false,
          error: `Day ${dayNumber}「${sp.name}」的分類 "${rawCategory || '空值'}" 不正確，僅限：${SPOT_CATEGORIES.join(' / ')}。`,
        };
      }

      validatedSpots.push({
        name: sp.name.trim(),
        category: rawCategory as SpotCategory,
        time: typeof sp.time === 'string' ? sp.time.trim() : '',
        duration: typeof sp.duration === 'string' ? sp.duration.trim() : '',
        mapsUrl: typeof sp.mapsUrl === 'string' ? sp.mapsUrl.trim() : '',
        summary: typeof sp.summary === 'string' ? sp.summary.trim() : '',
        budget: typeof sp.budget === 'string' ? sp.budget.trim() : '',
      });
    }

    validatedDays.push({
      dayNumber,
      spots: validatedSpots,
    });
  }

  // 依 dayNumber 由小到大排序並重新編號確保連續
  validatedDays.sort((a, b) => a.dayNumber - b.dayNumber);

  return {
    ok: true,
    data: {
      title: obj.title.trim(),
      days: validatedDays,
    },
  };
}

/** 將驗證後的 PortableTrip 轉換為完整 Trip 物件（附帶唯一 ID 與時間戳） */
export function portableToTrip(portable: PortableTrip): Trip {
  const now = Date.now();
  const days: TripDay[] = portable.days.map((d, idx) => ({
    dayNumber: d.dayNumber || idx + 1,
    spots: d.spots.map(
      (s): Spot => ({
        id: generateId(),
        name: s.name,
        category: s.category,
        time: s.time ?? '',
        duration: s.duration ?? '',
        mapsUrl: s.mapsUrl ?? '',
        summary: s.summary ?? '',
        budget: s.budget ?? '',
      })
    ),
  }));

  return {
    id: generateId(),
    title: portable.title,
    days,
    createdAt: now,
    updatedAt: now,
  };
}

/** 將完整 Trip 轉為精簡的 PortableTrip（用於匯出檔案與網址壓縮） */
export function tripToPortable(trip: Trip): PortableTrip {
  return {
    title: trip.title,
    days: trip.days.map((d) => ({
      dayNumber: d.dayNumber,
      spots: d.spots.map((s) => ({
        name: s.name,
        category: s.category,
        time: s.time || '',
        duration: s.duration || '',
        ...(s.mapsUrl ? { mapsUrl: s.mapsUrl } : {}),
        summary: s.summary || '',
        ...(s.budget ? { budget: s.budget } : {}),
      })),
    })),
  };
}

/** 將單一旅程匯出為 .json 檔案並觸發瀏覽器下載 */
export function downloadTripAsJson(trip: Trip): void {
  const portable = tripToPortable(trip);
  const jsonStr = JSON.stringify(portable, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  // 移除檔名中不合法字元
  const safeName = trip.title.replace(/[\\/:*?"<>|]/g, '_').trim() || 'trip';
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** 使用 lz-string 壓縮旅程並產生 #import=... 分享連結 */
export function createShareLink(trip: Trip): string {
  const portable = tripToPortable(trip);
  const compressed = compressToEncodedURIComponent(JSON.stringify(portable));
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#import=${compressed}`;
}

/** 偵測並解碼 URL Hash 中的 #import=... 旅程資料 */
export function parseShareHash(hash: string): ValidationResult | null {
  if (!hash || !hash.startsWith('#import=')) return null;
  const encoded = hash.slice('#import='.length).trim();
  if (!encoded) return null;

  try {
    const decompressed = decompressFromEncodedURIComponent(encoded);
    if (!decompressed) {
      return { ok: false, error: '分享連結已損毀或無法解壓縮，請向旅伴重新取得連結。' };
    }
    return parseAndValidateTripJson(decompressed);
  } catch {
    return { ok: false, error: '解析分享連結時發生錯誤，連結可能不完整。' };
  }
}

/** 複製文字到剪貼簿（支援現代 Clipboard API 與舊瀏覽器備援） */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 失敗時退回 execCommand 備援
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
