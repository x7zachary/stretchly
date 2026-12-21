<p align="center">
  <img src="stretchly_128x128.png" width="96" alt="Stretchly Logo">
</p>

<h1 align="center">Stretchly — x7zachary Edition</h1>

<p align="center">
  <strong>Quiet Luxury Sanctuary · A serene, customized break time reminder app</strong><br>
  <em>Developed by <a href="https://www.luckydao.me">x7zachary</a> · Based on the open-source <a href="https://github.com/hovancik/stretchly">hovancik/stretchly</a> project</em>
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a>
</p>

---

## Preview

<p align="center">
  <img src="docs/images/break-mini-celadon.png" width="49%" alt="Mini Break — Celadon Theme">
  <img src="docs/images/break-long-obsidian.png" width="49%" alt="Long Break — Obsidian Theme">
</p>
<p align="center">
  <img src="docs/images/break-long-alabaster.png" width="49%" alt="Long Break — Alabaster Theme">
  <img src="docs/images/prefs-dark-theme.png" width="49%" alt="Preferences — Dark Theme Grid">
</p>
<p align="center">
  <img src="docs/images/prefs-disabled-hours.png" width="49%" alt="Preferences — Disabled Hours">
  <img src="docs/images/prefs-quotes.png" width="49%" alt="Preferences — Classical Quotes Library">
</p>

---

## What's New in This Edition

- **Native Disabled Hours (`禁用时段`)**
  - Configure **1 or 2 daily quiet slots** with individual enable toggles and Mon–Sun weekday pills.
  - Supports **overnight ranges** (e.g., `22:00–08:00`), overlapping/adjacent slot ends, and graceful completion of any break already open when quiet hours begin.
  - Resets a **full break interval** upon leaving disabled hours so you are never interrupted on the very first second back.
  - Clear tray status with **one-click temporary override** / restore sleep.
  - Default preset: Mon–Sun `12:00–14:00` and `22:00–08:00`.

- **Classical Chinese Poetry & Philosophy Quotes Library**
  - **253 curated, deduplicated classical quotes** (Tang/Song poetry, Daoist & Confucian wisdom, *Caigentan*, *Xiaochuang Youji*, etc.) displayed **centered in serif type without surrounding double quotes** at the top of break windows.
  - Built-in editor in Preferences supporting multi-line paste, deduplication, editing, deletion, and one-click restore to defaults.

- **Expanded Evidence-Based Eye-Care & Stretching Library (zh-CN)**
  - **100 Mini Break guides** (20-second eye relaxation & seated micro-resets).
  - **100 Long Break guides** (3–5 minute step-by-step ergonomic recovery: McKenzie chin tuck, doorway chest stretch, nerve glides, thoracic extension, etc.; unsafe full neck circles excluded).

- **Complete Brand & UI Redesign (Quiet Luxury Sanctuary)**
  - New **Zen Meridian (`盈虚双弧`)** geometric emblem across the app icon (`build/icon.ico`), NSIS installer sidebar, all Windows/Linux/macOS tray icons (base, paused, monochrome, progress rings `0–100`, countdown numerals `0–99`), and linear UI iconography.
  - Left-sidebar Preferences workbench (`880×620`, resizable, adaptive light/dark canvas, no window height jumping).
  - Six atmospheric radial break themes: **Celadon (`青瓷幽涧`)**, **Obsidian (`曜石玄墨`)**, **Alabaster (`宣纸素白`)**, **Rosewood (`绛木秋檀`)**, **Twilight Indigo (`暮蓝深海`)**, and **Warm Stone (`暖灰石纹`)**.

- **Focused & Clean**
  - Auto-update checks and download links point to [`x7zachary/stretchly`](https://github.com/x7zachary/stretchly/releases/latest) (enabled for both Setup and Portable builds).
  - Removed the upstream third-party **Sync Preferences** (`my.stretchly.net`) menu and IPC so custom fields cannot be overwritten.
  - Welcome tutorial button points to this repository.

---

## Install (Windows)

Download the latest release from [GitHub Releases](https://github.com/x7zachary/stretchly/releases/latest):

| Package | Description |
| :--- | :--- |
| `Stretchly Portable <version>.exe` | Standalone portable build. Settings and custom quotes are stored in a local `Data/` folder beside the executable. |
| `Stretchly Setup <version>.exe` | Standard NSIS installer with custom sidebar branding and optional launch-at-login support. |

---

## Development & Build

### Prerequisites

- **Node.js** (tested with v24)
- **Git**
- **Python 3** & **Visual Studio Build Tools (MSVC)** (required on Windows to compile native addons)

### Commands

```powershell
# Install dependencies
npm install

# Run unit tests (vitest)
npm test

# Lint (StandardJS)
npx standard

# Build Windows Portable + NSIS installer
npx electron-builder build --win portable nsis
```

> **Note (Windows ABI switching):** `electron-builder` rebuilds native addons (`windows-focus-assist`, `node-desktop-idle-v2`) for Electron's ABI. Run `npm rebuild windows-focus-assist node-desktop-idle-v2` before running `npm test` on Node.js after a packaging build.

---

## Acknowledgements

This custom edition is gratefully built on top of the open-source **[Stretchly](https://github.com/hovancik/stretchly)** project created by **Jan Hovancik** and its amazing community of contributors.

- Original Project: `hovancik/stretchly` (Jan Hovancik, BSD-2-Clause License)
- Customized & Redesigned by: **[x7zachary](https://www.luckydao.me)**

## License

Licensed under the **BSD-2-Clause License** — see [LICENSE](LICENSE) for full details. Original copyright belongs to **Jan Hovancik** (`Copyright (c) 2016-, Jan Hovancik`). Modifications and custom design © 2026 **x7zachary**.
