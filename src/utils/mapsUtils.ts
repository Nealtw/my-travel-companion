// Google Maps 外部連結組裝工具（免 API Key、零費用、直接喚起 Google Maps App 或網頁）

const GENERIC_JA_NAMES = new Set(['ホテル', 'ホテル出発', '旅館']);

/** 選擇最適合用於 Google Maps 搜尋的地點名稱（優先使用精準的日文／當地地名） */
function pickMapsQuery(name: string, nameJa?: string): string {
  const ja = nameJa?.trim();
  if (ja && !GENERIC_JA_NAMES.has(ja)) {
    return ja;
  }
  return name.trim();
}

/**
 * 「看評價 / 資訊」連結：
 * 若使用者有填專屬 Google Maps 網址則優先使用；
 * 否則優先以精準日文地名（nameJa）或中文名稱組裝 Google Maps Search URL。
 */
export function getMapsInfoUrl(
  name: string,
  mapsUrl?: string,
  nameJa?: string
): string {
  const trimmed = mapsUrl?.trim();
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const query = pickMapsQuery(name, nameJa);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;
}

/**
 * 「導航前往」連結：
 * 使用標準 Google Maps Directions URL Scheme 直接喚起導航（優先使用精準日文地名）。
 */
export function getMapsNavUrl(name: string, nameJa?: string): string {
  const query = pickMapsQuery(name, nameJa);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    query
  )}`;
}
