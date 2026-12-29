// Cloudflare Worker：提供短網址行程分享 API（使用 Cloudflare KV）並託管前端靜態檔案

interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number }
  ): Promise<void>;
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsFetcher;
  SHARES_KV?: KVNamespaceLike;
}

/** 產生 6 碼易讀短網址 ID（排除易混淆字元 0/O/1/I/l） */
function generateShortId(length = 6): string {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let id = '';
  for (let i = 0; i < length; i++) {
    id += chars[bytes[i] % chars.length];
  }
  return id;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. 建立短網址：POST /api/share
    if (url.pathname === '/api/share' && request.method === 'POST') {
      if (!env.SHARES_KV) {
        return jsonResponse(
          { error: 'KV_NOT_BOUND', message: '尚未綁定 SHARES_KV 資料庫' },
          503
        );
      }

      try {
        const bodyText = await request.text();
        // 限制單筆大小（上限 256 KB，足以容納數百個景點）
        if (!bodyText || bodyText.length > 256 * 1024) {
          return jsonResponse({ error: '行程資料為空或超過大小限制' }, 400);
        }

        const parsed = JSON.parse(bodyText);
        if (!parsed || typeof parsed.title !== 'string' || !Array.isArray(parsed.days)) {
          return jsonResponse({ error: '行程 JSON 格式不正確' }, 400);
        }

        // 嘗試產生不重複的 6 碼短 ID（最多重試 5 次）
        let id = '';
        for (let attempt = 0; attempt < 5; attempt++) {
          const candidate = generateShortId(6);
          const existing = await env.SHARES_KV.get(`trip:${candidate}`);
          if (!existing) {
            id = candidate;
            break;
          }
        }
        if (!id) {
          id = generateShortId(8);
        }

        // 存入 Cloudflare KV（保留 180 天，期滿自動清理以節省免費空間）
        await env.SHARES_KV.put(`trip:${id}`, bodyText, {
          expirationTtl: 60 * 60 * 24 * 180,
        });

        return jsonResponse({ id }, 201);
      } catch {
        return jsonResponse({ error: '無法解析行程資料' }, 400);
      }
    }

    // 2. 讀取短網址行程：GET /api/share/:id
    if (url.pathname.startsWith('/api/share/') && request.method === 'GET') {
      if (!env.SHARES_KV) {
        return jsonResponse(
          { error: 'KV_NOT_BOUND', message: '尚未綁定 SHARES_KV 資料庫' },
          503
        );
      }

      const id = url.pathname.slice('/api/share/'.length).trim();
      if (!/^[a-zA-Z0-9_-]{4,16}$/.test(id)) {
        return jsonResponse({ error: '無效的分享代碼' }, 400);
      }

      const stored = await env.SHARES_KV.get(`trip:${id}`);
      if (!stored) {
        return jsonResponse({ error: '找不到此分享行程，可能已過期或連結錯誤' }, 404);
      }

      return new Response(stored, {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    // 3. 其他所有請求皆交由 Cloudflare Static Assets 回傳前端 PWA 檔案
    return env.ASSETS.fetch(request);
  },
};
