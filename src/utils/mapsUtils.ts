// Google Maps 外部連結組裝工具（免 API Key、零費用、直接喚起 Google Maps App 或網頁）

/**
 * 「看評價 / 資訊」連結：
 * 若使用者有填專屬 Google Maps 網址則優先使用；
 * 否則使用標準 Google Maps Search URL Scheme 自動組裝。
 */
export function getMapsInfoUrl(name: string, mapsUrl?: string): string {
  const trimmed = mapsUrl?.trim();
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    name.trim()
  )}`;
}

/**
 * 「導航前往」連結：
 * 使用標準 Google Maps Directions URL Scheme 直接喚起導航。
 */
export function getMapsNavUrl(name: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    name.trim()
  )}`;
}
