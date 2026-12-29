# MyTravel Companion ✈️

零成本、免後端、離線優先（Offline-First）的個人旅遊規劃 PWA 網頁應用程式。
使用 **React + Vite + Tailwind CSS + IndexedDB** 打造，無需伺服器、無需付費 API Key，打開瀏覽器或加入手機主畫面即可離線規劃與導航。

## ✨ 主要特色

- **離線優先（Offline-First PWA）**：內建 `manifest.json` 與 `Service Worker`，靜態資源自動快取，行程資料完整保存在本機 `IndexedDB`，搭飛機或出國沒訊號也能流暢查看與編輯。
- **多趟旅程與天數管理**：支援建立、切換、改名、刪除多趟旅程，並依 `Day 1, Day 2, ...` 分頁管理；首次開啟自動載入「台北一日遊（範例旅程）」。
- **免 API Key 深度整合 Google Maps**：每張景點卡片皆提供「看評價 / 資訊」與「導航前往」兩個大按鈕，直接喚起外部 Google Maps App。
- **AI 行程快速匯入**：設定頁提供「一鍵複製 AI 行程整理 Prompt」按鈕，將 AI 回覆的純 JSON 貼到「匯入」頁即可建立新旅程或併入目前旅程。
- **免後端分享與跨裝置同步**：支援單一旅程匯出／匯入 `.json` 檔，以及透過 `lz-string` 壓縮進網址（`#import=...`）的一鍵分享連結（手機端優先呼叫系統原生分享選單）。
- **深色 / 淺色 / 跟隨系統模式**：手機端單手好操作的底部導航列，電腦端提供寬螢幕雙欄快速編輯介面。

---

## 💻 本機開發與建置

需要 Node.js 20+：

```bash
npm install
npm run dev       # 啟動本機開發伺服器
npm run build     # 建置正式版靜態檔案（輸出至 dist/）
npm run preview   # 預覽正式版建置結果
```

---

## 🚀 免費部署教學

本專案已在 `vite.config.ts` 設定 `base: './'`，可直接免費部署至 GitHub Pages 或 Cloudflare Pages。

### 方式一：部署到 GitHub Pages（已內建自動化腳本）

1. 在 GitHub 建立一個新的 Repository（例如 `my-travel-companion`），並將本專案程式碼推送到 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MyTravel Companion"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/my-travel-companion.git
   git push -u origin main
   ```
2. 前往 GitHub 專案頁面的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
4. 專案內建的 `.github/workflows/deploy.yml` 會自動建置並部署完成，約 1～2 分鐘後即可透過 `https://<你的帳號>.github.io/my-travel-companion/` 開啟。

### 方式二：部署到 Cloudflare Pages

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/)，前往 **Workers & Pages → Create → Pages → Connect to Git**。
2. 選擇你的 GitHub Repository。
3. 填入以下建置設定：
   - **Framework preset**：`Vite`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
4. 點擊 **Save and Deploy**，完成後即獲得免費 HTTPS 網址（`*.pages.dev`）。

### 啟用 Cloudflare KV 短網址分享（選用，免費）

若透過 Cloudflare Workers 部署，可啟用免費 KV 讓分享連結縮短成 `#s=xxxxxx`：
1. 在 Cloudflare Dashboard 前往 **Storage & Databases → KV → Create a namespace**，命名為 `my-travel-shares` 並複製產生的 **Namespace ID**。
2. 開啟專案根目錄的 `wrangler.jsonc`，取消 `kv_namespaces` 註解並貼上你的 Namespace ID（記得在前一行結尾補上逗號）。
3. 推送更新到 GitHub，Cloudflare 重新部署後即自動啟用短網址（離線時仍會自動退回免後端壓縮連結）。

---

## 📱 手機「加入主畫面」安裝步驟（PWA）

部署到 HTTPS 網址（GitHub Pages 或 Cloudflare Pages）後，即可像原生 App 一樣安裝到手機桌面並支援離線開啟：

### iOS（iPhone / iPad — Safari）
1. 使用 **Safari** 開啟你部署好的網址。
2. 點擊畫面底部的 **「分享」按鈕**（方框加向上箭頭圖示）。
3. 往下滑並點選 **「加入主畫面」**。
4. 確認名稱為 `MyTravel` 後，點擊右上角 **「新增」** 即可。

### Android（Chrome）
1. 使用 **Chrome** 開啟你部署好的網址。
2. 點擊網址列提示的 **「安裝」**，或點擊右上角 **「⋮」選單**。
3. 點選 **「安裝應用程式」**（或 **「加到主畫面」**）。
4. 確認安裝後，桌面就會出現 MyTravel Companion 圖示，點擊即以全螢幕獨立視窗運作。
