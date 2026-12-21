<p align="center">
  <img src="stretchly_128x128.png" width="96" alt="Stretchly Logo">
</p>

<h1 align="center">Stretchly — x7zachary 定制版</h1>

<p align="center">
  <strong>东方雅奢 · 静心休息提醒应用</strong><br>
  <em>开发者：<a href="https://www.luckydao.me">x7zachary</a> · 基于开源项目 <a href="https://github.com/hovancik/stretchly">hovancik/stretchly</a> 二次开发</em>
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="README.zh-TW.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a>
</p>

---

## 界面预览

<p align="center">
  <img src="docs/images/break-mini-celadon.png" width="49%" alt="小憩弹窗 · 青瓷幽涧">
  <img src="docs/images/break-long-obsidian.png" width="49%" alt="长休弹窗 · 曜石玄墨">
</p>
<p align="center">
  <img src="docs/images/break-long-alabaster.png" width="49%" alt="长休弹窗 · 宣纸素白">
  <img src="docs/images/prefs-dark-theme.png" width="49%" alt="偏好设置 · 深色外观">
</p>
<p align="center">
  <img src="docs/images/prefs-disabled-hours.png" width="49%" alt="偏好设置 · 禁用时段">
  <img src="docs/images/prefs-quotes.png" width="49%" alt="偏好设置 · 金句库编辑">
</p>

---

## 核心定制特性

- **原生「禁用时段」控制**
  - 支持每天设置 **1～2 个禁用时段**，每个时段具备独立开关与周一～周日生效星期胶囊。
  - 完整支持**跨午夜时段**（如 `22:00–08:00`）、重叠/相邻时段精确计算，跨入禁用时段时允许当前已弹出的休息自然走完。
  - **离开禁用时段后重新起算一轮完整间隔**，避免刚恢复第一秒就突兀弹窗。
  - 系统托盘清晰显示当前禁用状态与下次恢复时间，并支持一键**临时开启休息 / 恢复休眠**。
  - 默认预设：周一～周日 `12:00–14:00`、`22:00–08:00`。

- **古典诗词哲理金句库（支持自定义编辑）**
  - 内置 **253 条去重精选古典诗词与哲理名句**（唐诗宋词、老庄道家、儒家修身、《菜根谭》《小窗幽记》等），杜绝毒鸡汤。
  - 休息弹窗顶部采用衬线体**水平居中、不加双引号**展示，配以 48px 香槟金细线分隔。
  - 设置页内置编辑工作台，支持多行粘贴追加、去重、删除与一键恢复默认库。

- **扩充循证「护眼与拉伸」中文词库**
  - **100 条小憩指导**（20 秒内可完成的 20-20-20 远眺、完整眨眼、掌心温敷、微放松等）。
  - **100 条长休指导**（3～5 分钟分步久坐修复：麦肯基颈椎回缩、门框胸肌拉伸、神经滑动、胸椎伸展等；已剔除大幅度绕颈等高风险动作）。

- **全套品牌与 UI 重构（东方雅奢 · 曜石青瓷金）**
  - 全新几何标识**「盈虚双弧 · Zen Meridian」**覆盖桌面图标、NSIS 安装器侧边栏、全部托盘图标（基础态、暂停态、单色/反色、进度环 `0–100`、倒计时数字 `0–99`）及全部 UI 线性图标。
  - 偏好设置升级为 `880×620` 可缩放左侧导航工作台，自动跟随系统浅/深色主题，切换页签不跳动窗口高度。
  - 6 套径向光影休息主题：**青瓷幽涧 / 曜石玄墨 / 宣纸素白 / 绛木秋檀 / 暮蓝深海 / 暖灰石纹**。

- **纯净自维护体验**
  - 自动检查更新、新版本下载跳转与欢迎页「查看教程」均指向 [`x7zachary/stretchly`](https://github.com/x7zachary/stretchly)，便携版同样支持自动检查更新。
  - 彻底移除原版第三方「同步偏好设置」（`my.stretchly.net`）入口与 IPC，避免自定义配置被覆盖。

---

## 安装与使用（Windows）

前往 [GitHub Releases](https://github.com/x7zachary/stretchly/releases/latest) 下载最新版本：

| 安装包 | 说明 |
| :--- | :--- |
| `Stretchly Portable <版本号>.exe` | 免安装便携版，放到固定文件夹双击即用，配置与自定义金句保存在同级 `Data/` 目录。 |
| `Stretchly Setup <版本号>.exe` | 标准安装版（含定制侧边栏），支持系统托盘与开机自启。 |

---

## 本地开发与打包

### 环境要求

- **Node.js**（推荐 v24）
- **Git**
- **Python 3** 与 **Visual Studio Build Tools (MSVC)**（Windows 下用于编译原生模块）

### 常用命令

```powershell
# 安装依赖
npm install

# 运行单元测试（vitest）
npm test

# 代码规范检查（StandardJS）
npx standard

# 打包 Windows 便携版 + 安装版
npx electron-builder build --win portable nsis
```

> **提示（原生模块 ABI 切换）**：执行 `electron-builder` 打包后，原生模块会被重建为 Electron ABI；如需再次运行 `npm test`，请先执行 `npm rebuild windows-focus-assist node-desktop-idle-v2`。

---

## 致谢

本定制版基于由 **Jan Hovancik** 创建、并由众多开源贡献者共同维护的 **[Stretchly](https://github.com/hovancik/stretchly)** 项目二次开发，在此向原作者与开源社区致以诚挚谢意！

- 原开源项目：`hovancik/stretchly`（Jan Hovancik，BSD-2-Clause 许可）
- 定制与视觉重构：**[x7zachary](https://www.luckydao.me)**

## 开源协议

遵循 **BSD-2-Clause** 开源协议，详见 [LICENSE](LICENSE)。原项目版权归 **Jan Hovancik** 所有（`Copyright (c) 2016-, Jan Hovancik`），定制修改与新设计 © 2026 **x7zachary**。
