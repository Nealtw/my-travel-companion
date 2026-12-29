// 核心資料型別定義

/** 景點分類（限定五種，與 AI 匯入格式嚴格一致） */
export type SpotCategory = '餐廳' | '景點' | '購物' | '住宿' | '交通';

export const SPOT_CATEGORIES: SpotCategory[] = [
  '餐廳',
  '景點',
  '購物',
  '住宿',
  '交通',
];

/** 景點間交通工具選項（支援多選勾選） */
export type TransitMode =
  | '步行'
  | '捷運'
  | '公車'
  | '火車'
  | '計程車'
  | '自駕'
  | '船'
  | '飛機';

export const TRANSIT_MODES: TransitMode[] = [
  '步行',
  '捷運',
  '公車',
  '火車',
  '計程車',
  '自駕',
  '船',
  '飛機',
];

/** 從上一站前往本站的預估交通資訊 */
export interface TransitInfo {
  /** 預估交通工具（可多選，例如：["步行", "捷運"]） */
  modes: TransitMode[];
  /** 預估交通時間（分鐘） */
  durationMinutes: number;
  /** 選填：簡短轉乘或路線備註 */
  note?: string;
}

/** 單一景點卡片資料結構 */
export interface Spot {
  id: string;
  /** 景點名稱（必填） */
  name: string;
  /** 分類標籤 */
  category: SpotCategory;
  /** 預計時間（例如：09:30） */
  time: string;
  /** 停留時間（例如：1.5 小時） */
  duration: string;
  /** Google Maps 專屬網址（選填，未填時自動以名稱組合搜尋連結） */
  mapsUrl?: string;
  /** 精華摘要 / 避雷重點（支援多行文字） */
  summary: string;
  /** 預算 / 花費備註（選填） */
  budget?: string;
  /** 從上一站前往本站的預估交通資訊（當日第一站通常留空） */
  transitFromPrev?: TransitInfo;
}

/** 單日行程資料結構 */
export interface TripDay {
  /** 第幾天（1, 2, 3...） */
  dayNumber: number;
  /** 該日景點列表（依陣列順序排列） */
  spots: Spot[];
}

/** 完整旅程資料結構（存於 IndexedDB） */
export interface Trip {
  id: string;
  /** 旅程標題（例如：2027 福岡五日遊） */
  title: string;
  /** 依天數區分的行程陣列 */
  days: TripDay[];
  /** 建立時間（timestamp） */
  createdAt: number;
  /** 最後更新時間（timestamp） */
  updatedAt: number;
}

/** 匯入 / 匯出 / AI 輸出所使用的精簡 JSON 格式（不含內部 id 與時間戳） */
export interface PortableSpot {
  name: string;
  category: SpotCategory;
  time?: string;
  duration?: string;
  mapsUrl?: string;
  summary?: string;
  budget?: string;
  transitFromPrev?: TransitInfo;
}

export interface PortableDay {
  dayNumber: number;
  spots: PortableSpot[];
}

export interface PortableTrip {
  title: string;
  days: PortableDay[];
}

/** 主題模式設定 */
export type ThemeMode = 'light' | 'dark' | 'system';

/** 主要分頁路由 */
export type ActiveTab = 'itinerary' | 'trips' | 'import' | 'settings';
