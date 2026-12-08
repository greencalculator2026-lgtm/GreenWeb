# GreenWeb 網頁碳排工具

## 簡介

GreenWeb 提供網頁碳排量測、結果查詢與綠色軟體設計指引。本儲存庫收錄 115 年度綠色數位行為淨零發展計畫的網站前台原始碼，包含 Nuxt 頁面、Vue 元件，以及前台使用的伺服器端 API 路由。

## 開發環境

- Node.js 22 與 npm
- Nuxt 3、Vue 3、Bootstrap 5

## 程式安裝與啟動

在專案根目錄執行以下指令。

```sh
npm ci
npm run dev
```

瀏覽器開啟 `http://localhost:3000`。

### API 設定

開發時可在專案根目錄建立 `.env`，並依實際環境設定下列變數。正式執行時由啟動程序提供環境變數。

| 環境變數 | 用途 |
| --- | --- |
| `NUXT_BACKEND_ORIGIN` | Nuxt 伺服器端轉送指引資料與 Llama 請求的後端來源，例如 `https://api.example.com`。填入通訊協定與主機，API 路徑由程式加上。 |
| `NUXT_PUBLIC_API_URL` | 自訂新聞及 App 結果頁使用的 API 來源，例如 `https://api.example.com`。此值可由瀏覽器讀取。 |

### 建置與預覽

```sh
npm run build
npm run preview
```

## 備註

本交付包含前台程式碼。完整使用碳排查詢、結果與指引等功能需搭配相應後端。

## 授權

本專案採 MIT 授權，詳見儲存庫根目錄的 [LICENSE](LICENSE)。
