# 小A记账

轻量级个人记账桌面应用 —— 每一笔，都算数。

![平台](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue)
![技术栈](https://img.shields.io/badge/stack-Electron%20%2B%20React%20%2B%20SQLite-green)

---

## 功能

- **快速记账** — 输入金额 → 选分类 → 保存，3 步完成
- **两级分类** — 8 个一级大类 + 40+ 个二级小类，覆盖日常所有花销场景
- **今日概览** — 首页展示今日总支出和笔数
- **历史记录** — 按日期分组展示，支持按分类和月份筛选，可删除
- **月度统计** — 饼图看占比、柱状图看排行、明细看具体数字
- **纯离线** — 数据保存在本地，无需网络、无需注册、无需登录

## 分类体系

| 一级分类 | 二级分类 |
|----------|----------|
| 🍜 餐饮饮食 | 早/午/晚餐、零食水果、外卖外送、聚餐聚会、咖啡奶茶 |
| 🚗 交通出行 | 公交地铁、打车/网约车、加油充电、停车费、火车/飞机/大巴 |
| 🛒 购物消费 | 服饰鞋包、数码产品、日用品、宠物用品、烟酒茶叶、美妆护肤 |
| 🏠 居家生活 | 房租/房贷、水电燃气、网费/话费、物业费、家具家电、维修维护 |
| 🎮 娱乐休闲 | 游戏充值、视频会员、运动健身、旅游度假、书影音 |
| 💊 医疗健康 | 看病就诊、药品购买、体检检查、牙科/眼科 |
| 🎓 教育学习 | 培训课程、书籍资料、考试报名、文具用品 |
| 💝 人情往来 | 红包/礼金、礼物赠送、孝敬父母、慈善捐款 |

## 运行

### 直接使用（Windows）

下载 `小A记账 1.0.0.exe`，双击运行即可，无需安装。

### 开发模式

```bash
# 1. 安装依赖
cd xiaoa-accounting
npm install

# 2. 启动开发服务器（热更新）
npm run dev
```

## 打包

```bash
# Windows 绿色便携版
npm run build:win

# macOS DMG 安装包
npm run build:mac
```

打包输出在 `release/` 目录下。

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Electron 33 |
| 前端 | React 18 + TypeScript |
| 构建 | Vite 5 |
| 数据库 | SQLite（sql.js） |
| 图表 | ECharts 5 |
| 打包 | electron-builder |

## 项目结构

```
xiaoa-accounting/
├── electron/
│   ├── main.ts          # Electron 主进程
│   ├── preload.ts       # 安全桥接层（IPC）
│   └── database.ts      # 数据库操作（CRUD + 版本迁移）
├── src/
│   ├── main.tsx         # React 入口
│   ├── App.tsx          # 主框架 + 底部导航 + Error Boundary
│   ├── App.css          # 全局样式 + CSS 变量
│   ├── types.ts         # TypeScript 类型定义（共享类型，electron 端复用）
│   ├── categories.ts    # 内置分类数据
│   ├── utils.ts         # 通用工具（本地日期等）
│   ├── hooks/
│   │   ├── useDatabase.ts  # 数据库操作 Hook
│   │   └── useToast.ts     # Toast 提示 Hook（防内存泄漏）
│   └── components/
│       ├── Home.tsx/css      # 首页：今日概览 + 快捷记账
│       ├── AddExpense.tsx/css # 记账表单组件
│       ├── ExpenseList.tsx/css # 历史记录列表
│       ├── Statistics.tsx/css  # 月度统计图表
│       ├── ErrorBoundary.tsx/css # 错误边界
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
└── index.html
```

## 数据存储

所有记账数据保存在系统用户目录下的 `xiaoa-accounting.db` 文件中：

- **Windows**: `C:\Users\<用户名>\AppData\Roaming\xiaoa-accounting\xiaoa-accounting.db`
- **macOS**: `~/Library/Application Support/xiaoa-accounting/xiaoa-accounting.db`

> 备份数据只需复制这个 `.db` 文件即可。

---

**小A记账** — 让每一笔花销都有迹可循 💰

---

## 更新日志

### v1.0.1 (2026-07-07)

**Bug 修复**

- 🐛 修复 macOS 下关闭窗口后数据库被关闭，从 Dock 重新打开时崩溃的问题
- 🐛 修复 UTC 时区导致的日期偏差：凌晨 0:00–7:59 期间"今日支出"显示错误、默认日期为昨天、列表"今天/昨天"标签错乱

**稳定性**

- 🛡️ 新增 Error Boundary 错误边界组件，防止局部异常导致白屏
- 🧹 Toast 提示 Hook 增加组件卸载时定时器清理，避免内存泄漏
- 🗄️ 数据库新增版本管理（`db_meta` 表），支持未来平滑升级表结构

**代码质量**

- 📦 消除 `Expense`/`ExpenseInput`/`ExpenseFilter`/`MonthlyStat` 类型在前后端的重复定义，统一从 `src/types.ts` 导入
- 🔧 `vite.config.ts` 中 `__dirname` 改为 ESM 标准写法 `fileURLToPath`
