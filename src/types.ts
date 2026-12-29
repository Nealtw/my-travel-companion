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

/** 前往下一站的單一交通選項（由 AI 提供多組方案供使用者點選比較） */
export interface TransportOption {
  /** 交通方案名稱（中文，例如：名鐵 μ-SKY 特急到名古屋站＋地下鐵到榮） */
  label: string;
  /** 日文車次／路線對照（選填，方便看車站看板與買票） */
  labelJa?: string;
  /** Google Maps 顯示名稱／英文對照（選填，方便對照導航畫面） */
  googleMapsLabel?: string;
  /** 預估交通時間（分鐘） */
  minutes: number;
  /** 預估費用（選填，例如：¥1,430+¥210、免費） */
  cost?: string;
}

/** 單一景點卡片資料結構 */
export interface Spot {
  id: string;
  /** 景點名稱（必填） */
  name: string;
  /** 日文／當地名稱（選填，方便給司機看或精準搜尋 Google Maps） */
  nameJa?: string;
  /** 分類標籤 */
  category: SpotCategory;
  /** 預計時間（例如：09:30） */
  time: string;
  /** 停留時間（例如：60 分鐘、1.5 小時；出發點可留空） */
  duration: string;
  /** Google Maps 專屬網址（選填，未填時自動以名稱組合搜尋連結） */
  mapsUrl?: string;
  /** 精華摘要 / 避雷重點（支援多行文字） */
  summary: string;
  /** 預算 / 花費備註（選填） */
  budget?: string;
  /** 前往下一站的多種預估交通選項（AI 規劃提供，供使用者切換選擇） */
  transportToNext?: TransportOption[];
  /** 目前選中的交通方案索引（預設為 0） */
  selectedTransportIndex?: number;
}

/** 單日行程資料結構 */
export interface TripDay {
  /** 第幾天（1, 2, 3...） */
  dayNumber: number;
  /** 選填：日期顯示（例如：2/5（五）） */
  date?: string;
  /** 選填：當晚入住飯店（例如：名古屋榮弗爾札酒店） */
  hotel?: string;
  /** 該日景點列表（依陣列順序排列） */
  spots: Spot[];
}

/** 完整旅程資料結構（存於 IndexedDB） */
export interface Trip {
  id: string;
  /** 旅程標題（例如：名古屋8天行程） */
  title: string;
  /** 依天數區分的行程陣列 */
  days: TripDay[];
  /** 建立時間（timestamp） */
  createdAt: number;
  /** 最後更新時間（timestamp） */
  updatedAt: number;
}

/** 匯入 / 匯出 / AI 輸出所使用的精簡 JSON 格式 */
export interface PortableSpot {
  name: string;
  nameJa?: string;
  category: SpotCategory;
  time?: string;
  duration?: string;
  mapsUrl?: string;
  summary?: string;
  budget?: string;
  transportToNext?: TransportOption[];
  selectedTransportIndex?: number;
}

export interface PortableDay {
  dayNumber: number;
  date?: string;
  hotel?: string;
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
