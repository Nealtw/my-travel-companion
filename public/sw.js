// MyTravel Companion Service Worker
// 負責快取 App Shell 與建置後的靜態資源，確保無網路（離線）時仍可正常開啟與瀏覽行程

const CACHE_NAME = 'mytravel-companion-v4';

// 核心必備檔案清單（使用相對路徑以相容 GitHub Pages 子路徑與 Cloudflare Pages）
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

// 安裝階段：預先快取核心 App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// 啟用階段：清除舊版本快取並立即接管所有頁面
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

// 攔截請求策略：
// 1. 頁面導航（HTML）：Network-First（優先拿最新版，離線時退回快取的 index.html）
// 2. 同源靜態資源（JS/CSS/圖片/字體）：Stale-While-Revalidate（立即回傳快取並於背景更新）
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // 僅處理 GET 請求與 http/https 協定
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 不攔截外部網域（例如 Google Maps 外部連結）與短網址分享 API
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // 頁面導航請求
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() =>
          caches.match('./index.html').then((cached) => cached || caches.match('./'))
        )
    );
    return;
  }

  // 靜態資源請求（JS, CSS, Icons 等）
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type === 'basic'
          ) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkFetch;
    })
  );
});
