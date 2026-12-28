import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 設定 base 為 './'，讓建置出的靜態檔案可直接部署於 GitHub Pages（子路徑）或 Cloudflare Pages（根目錄）
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
