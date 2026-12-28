// 使用原生 IndexedDB 封裝離線本地資料庫，零依賴、容量大、完全免後端
import type { ThemeMode, Trip } from '../types';

const DB_NAME = 'MyTravelCompanionDB';
const DB_VERSION = 1;
const TRIPS_STORE = 'trips';
const META_STORE = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

/** 開啟或初始化 IndexedDB 資料庫 */
function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      // 儲存所有旅程資料
      if (!db.objectStoreNames.contains(TRIPS_STORE)) {
        db.createObjectStore(TRIPS_STORE, { keyPath: 'id' });
      }
      // 儲存應用程式設定（主題模式、最後開啟的旅程 ID 等）
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });

  return dbPromise;
}

/** 讀取所有旅程（依最後更新時間由新到舊排序） */
export async function getAllTrips(): Promise<Trip[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(TRIPS_STORE, 'readonly');
    const store = tx.objectStore(TRIPS_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const trips = (req.result as Trip[]).sort(
        (a, b) => b.updatedAt - a.updatedAt
      );
      resolve(trips);
    };
    req.onerror = () => reject(req.error);
  });
}

/** 新增或更新單一旅程 */
export async function saveTrip(trip: Trip): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(TRIPS_STORE, 'readwrite');
    tx.objectStore(TRIPS_STORE).put(trip);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 刪除指定旅程 */
export async function deleteTripById(tripId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(TRIPS_STORE, 'readwrite');
    tx.objectStore(TRIPS_STORE).delete(tripId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 讀取設定值 */
export async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readonly');
    const req = tx.objectStore(META_STORE).get(key);
    req.onsuccess = () => resolve(req.result?.value as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

/** 寫入設定值 */
export async function setMeta<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readwrite');
    tx.objectStore(META_STORE).put({ key, value });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 同步儲存主題模式至 IndexedDB 與 localStorage（供首屏防閃爍腳本讀取） */
export async function saveThemeMode(theme: ThemeMode): Promise<void> {
  try {
    localStorage.setItem('mtc_theme', theme);
  } catch {
    // 忽略隱私模式可能造成的 localStorage 限制
  }
  await setMeta<ThemeMode>('theme', theme);
}

/** 讀取主題模式 */
export async function loadThemeMode(): Promise<ThemeMode> {
  const fromDb = await getMeta<ThemeMode>('theme');
  if (fromDb) return fromDb;
  try {
    const fromLs = localStorage.getItem('mtc_theme') as ThemeMode | null;
    if (fromLs === 'light' || fromLs === 'dark' || fromLs === 'system') {
      return fromLs;
    }
  } catch {
    // 忽略
  }
  return 'system';
}
