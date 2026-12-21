<p align="center">
  <img src="stretchly_128x128.png" width="96" alt="Stretchly Logo">
</p>

<h1 align="center">Stretchly — x7zachary 客製版</h1>

<p align="center">
  <strong>東方雅奢 · 靜心休息提醒應用</strong><br>
  <em>開發者：<a href="https://www.luckydao.me">x7zachary</a> · 基於開源專案 <a href="https://github.com/hovancik/stretchly">hovancik/stretchly</a> 二次開發</em>
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <strong>繁體中文</strong> ·
  <a href="README.ja.md">日本語</a>
</p>

---

## 介面預覽

<p align="center">
  <img src="docs/images/break-mini-celadon.png" width="49%" alt="小憩彈窗 · 青瓷幽澗">
  <img src="docs/images/break-long-obsidian.png" width="49%" alt="長休彈窗 · 曜石玄墨">
</p>
<p align="center">
  <img src="docs/images/break-long-alabaster.png" width="49%" alt="長休彈窗 · 宣紙素白">
  <img src="docs/images/prefs-dark-theme.png" width="49%" alt="偏好設定 · 深色外觀">
</p>
<p align="center">
  <img src="docs/images/prefs-disabled-hours.png" width="49%" alt="偏好設定 · 禁用時段">
  <img src="docs/images/prefs-quotes.png" width="49%" alt="偏好設定 · 金句庫編輯">
</p>

---

## 核心客製特色

- **原生「禁用時段」控制**
  - 支援每日設定 **1～2 個禁用時段**，各時段具備獨立開關與週一～週日生效星期切換。
  - 完整支援**跨午夜時段**（如 `22:00–08:00`）、重疊／相鄰時段精確計算，進入禁用時段時允許進行中的休息自然結束。
  - **離開禁用時段後重新起算一輪完整間隔**，避免剛恢復第一秒便突兀彈窗。
  - 系統匣清晰提示目前禁用狀態與下次恢復時間，並支援一鍵**臨時開啟休息／恢復休眠**。
  - 預設：週一～週日 `12:00–14:00`、`22:00–08:00`。

- **古典詩詞哲理金句庫（支援自訂編輯）**
  - 內建 **253 條去重精選古典詩詞與哲理名句**（唐詩宋詞、老莊道家、儒家修身、《菜根譚》《小窗幽記》等）。
  - 休息彈窗頂部採用襯線體**水平置中、不加雙引號**呈現，搭配 48px 香檳金細線分隔。
  - 設定頁內建編輯工作台，支援多行貼上新增、去重、刪除與一鍵還原預設庫。

- **擴充實證「護眼與伸展」中文詞庫**
  - **100 條小憩指導**（20 秒內可完成的 20-20-20 遠眺、完整眨眼、掌心溫敷、微放鬆等）。
  - **100 條長休指導**（3～5 分鐘分步久坐修復：麥肯基頸椎回縮、門框胸肌伸展、神經滑動、胸椎伸展等；已剔除大幅度繞頸等高風險動作）。

- **全套品牌與 UI 重構（東方雅奢 · 曜石青瓷金）**
  - 全新幾何標誌**「盈虛雙弧 · Zen Meridian」**涵蓋桌面圖示、NSIS 安裝程式側邊欄、全部系統匣圖示（基礎、暫停、單色／反色、進度環 `0–100`、倒數數字 `0–99`）與全部 UI 線性圖示。
  - 偏好設定升級為 `880×620` 可縮放左側導覽工作台，自動跟隨系統淺／深色主題，切換分頁不跳動視窗高度。
  - 6 套徑向光影休息主題：**青瓷幽澗／曜石玄墨／宣紙素白／絳木秋檀／暮藍深海／暖灰石紋**。

- **純淨自維護體驗**
  - 自動檢查更新、新版本下載跳轉與歡迎頁教學按鈕皆指向 [`x7zachary/stretchly`](https://github.com/x7zachary/stretchly)，可攜版亦支援自動檢查更新。
  - 徹底移除原版第三方「同步偏好設定」（`my.stretchly.net`）選單與 IPC，避免客製欄位被覆寫。

---

## 安裝與使用（Windows）

前往 [GitHub Releases](https://github.com/x7zachary/stretchly/releases/latest) 下載最新版本：

| 安裝檔 | 說明 |
| :--- | :--- |
| `Stretchly Portable <版本號>.exe` | 免安裝可攜版，置於固定資料夾雙擊即用，設定與自訂金句儲存於同層 `Data/` 目錄。 |
| `Stretchly Setup <版本號>.exe` | 標準安裝版（含客製側邊欄），支援系統匣與開機自動啟動。 |

---

## 本機開發與打包

### 環境需求

- **Node.js**（建議 v24）
- **Git**
- **Python 3** 與 **Visual Studio Build Tools (MSVC)**（Windows 編譯原生模組所需）

### 常用指令

```powershell
# 安裝依賴
npm install

# 執行單元測試（vitest）
npm test

# 程式碼規範檢查（StandardJS）
npx standard

# 打包 Windows 可攜版 + 安裝版
npx electron-builder build --win portable nsis
```

> **提醒（原生模組 ABI 切換）**：執行 `electron-builder` 打包後，原生模組會重建為 Electron ABI；如需再次執行 `npm test`，請先執行 `npm rebuild windows-focus-assist node-desktop-idle-v2`。

---

## 致謝

本客製版基於由 **Jan Hovancik** 創立並由開源社群共同維護的 **[Stretchly](https://github.com/hovancik/stretchly)** 專案二次開發，謹向原作者與所有貢獻者致上誠摯謝意！

- 原開源專案：`hovancik/stretchly`（Jan Hovancik，BSD-2-Clause 授權）
- 客製與視覺重構：**[x7zachary](https://www.luckydao.me)**

## 授權條款

採用 **BSD-2-Clause** 開源授權條款，詳見 [LICENSE](LICENSE)。原專案著作權歸 **Jan Hovancik** 所有（`Copyright (c) 2016-, Jan Hovancik`），客製修改與新設計 © 2026 **x7zachary**。
