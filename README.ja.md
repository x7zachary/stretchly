<p align="center">
  <img src="stretchly_128x128.png" width="96" alt="Stretchly Logo">
</p>

<h1 align="center">Stretchly — x7zachary Edition</h1>

<p align="center">
  <strong>Quiet Luxury Sanctuary · 静かに寄り添う休憩リマインダー</strong><br>
  <em>開発者：<a href="https://www.luckydao.me">x7zachary</a> · オープンソース <a href="https://github.com/hovancik/stretchly">hovancik/stretchly</a> ベースのカスタム版</em>
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <strong>日本語</strong>
</p>

---

## スクリーンショット

<p align="center">
  <img src="docs/images/break-mini-celadon.png" width="49%" alt="ミニ休憩 · 青磁">
  <img src="docs/images/break-long-obsidian.png" width="49%" alt="ロング休憩 · 黒曜石">
</p>
<p align="center">
  <img src="docs/images/break-long-alabaster.png" width="49%" alt="ロング休憩 · 和紙白">
  <img src="docs/images/prefs-dark-theme.png" width="49%" alt="設定 · ダークテーマ">
</p>
<p align="center">
  <img src="docs/images/prefs-disabled-hours.png" width="49%" alt="設定 · 無効時間帯">
  <img src="docs/images/prefs-quotes.png" width="49%" alt="設定 · 名言ライブラリ">
</p>

---

## 主なカスタム機能

- **無効時間帯（Disabled Hours）のネイティブ管理**
  - 1 日あたり **1〜2 つの休止時間帯**を個別スイッチと曜日選択（月〜日）で柔軟に設定可能。
  - **日跨ぎ設定**（例：`22:00–08:00`）や重複・隣接時間帯の終端計算に対応し、休止時間帯に入った際も表示中の休憩は自然に終了。
  - 休止時間帯を抜けた際は**完全な休憩間隔を最初から再計測**し、再開直後の唐突な通知を防止。
  - タスクトレイから一時的に有効化／再び休止へ戻す操作が可能（デフォルト：毎日 `12:00–14:00`、`22:00–08:00`）。

- **古典詩詞・哲理名言ライブラリ（編集対応）**
  - 重複除去済みの**253 件の古典名言**（唐詩・宋詞・老荘・儒家・『菜根譚』『小窓幽記』など）を収録。
  - 休憩ポップアップ最上部にセリフ体・**中央揃え・引用符なし**で表示し、48px のゴールドヘアラインで区切り。
  - 設定画面で複数行ペースト追加・編集・削除・デフォルト復元が可能。

- **拡充された科学的アイケア＆ストレッチガイド（中国語）**
  - **ミニ休憩 100 件**（20-20-20 ルール、完全なまばたき、温湿布、デスク周りの微リセットなど）。
  - **ロング休憩 100 件**（マッケンジー法、胸筋ストレッチ、神経スライディング、胸椎伸展など；リスクの高い大きな首回し動作は除外）。

- **ブランド＆UI の全面刷新（東方雅奢 · 曜石青磁金）**
  - 新エンブレム **「盈虚双弧 · Zen Meridian」** をアプリアイコン、NSIS インストーラーサイドバー、全トレイアイコン（通常／一時停止／モノクロ／進捗リング `0–100`／カウントダウン数字 `0–99`）および UI アイコンに適用。
  - 設定画面を `880×620` のリサイズ可能な左サイドバー型に刷新（ライト／ダーク自動追従）。
  - 6 つのラジアルグラデーション休憩テーマ：**青瓷幽涧 / 曜石玄墨 / 宣纸素白 / 绛木秋檀 / 暮蓝深海 / 暖灰石纹**。

- **クリーンな独自メンテナンス構成**
  - 自動更新チェック・ダウンロードリンク・ウェルカム画面のチュートリアルボタンを [`x7zachary/stretchly`](https://github.com/x7zachary/stretchly) に統一（ポータブル版でも更新チェック有効）。
  - 本家の外部クラウド「設定の同期」（`my.stretchly.net`）メニューおよび IPC を完全に削除。

---

## インストール（Windows）

[GitHub Releases](https://github.com/x7zachary/stretchly/releases/latest) から最新版をダウンロードできます：

| ファイル | 説明 |
| :--- | :--- |
| `Stretchly Portable <version>.exe` | インストール不要のポータブル版。設定や名言は実行ファイルと同階層の `Data/` に保存されます。 |
| `Stretchly Setup <version>.exe` | カスタムサイドバー付きの標準インストーラー（自動起動対応）。 |

---

## 開発とビルド

### 必要環境

- **Node.js**（v24 推奨）
- **Git**
- **Python 3**・**Visual Studio Build Tools (MSVC)**（Windows でのネイティブモジュールビルド用）

### コマンド

```powershell
# 依存パッケージのインストール
npm install

# ユニットテストの実行（vitest）
npm test

# コードスタイルチェック（StandardJS）
npx standard

# Windows ポータブル版＋インストーラーのビルド
npx electron-builder build --win portable nsis
```

> **注意（ネイティブモジュールの ABI 切替）**：`electron-builder` 実行後はネイティブモジュールが Electron 用 ABI になります。再び `npm test` を実行する前に `npm rebuild windows-focus-assist node-desktop-idle-v2` を実行してください。

---

## 謝辞

本カスタム版は、**Jan Hovancik** 氏およびオープンソースコミュニティによって開発・保守されている **[Stretchly](https://github.com/hovancik/stretchly)** をベースにしています。原作者および貢献者の皆様に心より感謝申し上げます。

- オリジナルプロジェクト：`hovancik/stretchly`（Jan Hovancik、BSD-2-Clause License）
- カスタマイズ・デザイン刷新：**[x7zachary](https://www.luckydao.me)**

## ライセンス

**BSD-2-Clause License** に準拠します。詳細は [LICENSE](LICENSE) をご覧ください。元の著作権は **Jan Hovancik** 氏に帰属します（`Copyright (c) 2016-, Jan Hovancik`）。カスタム改変および新デザイン © 2026 **x7zachary**。
