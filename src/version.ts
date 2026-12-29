// 應用程式版本常數（統一供設定頁面顯示目前版別與更新紀錄）
export const APP_VERSION = 'v1.3.0';

export const APP_RELEASE_DATE = '2026-12-29';

export const APP_RELEASE_NOTES = [
  '全新交通選擇器：AI 提供多組交通方案（含名稱、分鐘數與費用），點選即時切換比較',
  '切換不同交通方案會自動推算抵達時間；太晚到可一鍵順延時間或縮短停留，提早到則維持原時間',
  '支援每日日期（date）與入住飯店（hotel）標示，完美相容多日旅遊 JSON 匯入',
  '設定頁顯示目前版別並支援一鍵檢查更新至最新版',
  '支援 Cloudflare KV 短網址分享（離線自動退回壓縮連結）',
];
