# 项目首页重构计划（静态页面画廊 + 简历主视觉 + 接口项目介绍页）

## 一、Summary

把现有 `index.html` 从「49 个页面的大杂烩目录」重构为「静态网页作品画廊」：

1. **首页只收录纯静态 HTML 页面**（41 个），突出个人简历；
2. 所有**依赖后台接口 / LLM / Supabase 的页面移出首页**，统一收进新建的 `project-showcase.html`；
3. 介绍页使用**真实运行截图 + 功能说明 + 打开入口**，形式与首页同一套视觉语言；
4. 首页末尾的「本次要求」区块更新为这一轮的提示词。

## 二、Current State Analysis（已探索确认）

- `index.html`（31.9 KB，单文件、内联 CSS、无 JS）：结构为 header → `.hero`（含 `.hero-note` 49 页计数）→ `.work-section` 内 `.work-grid` 49 张 `.work-card` → `.prompt-section`。卡片编号 01–49 手写顺序排列。
- 通过 `Grep fetch(|XMLHttpRequest|api.baiyulabs|dummyjson|jsonplaceholder)` 确认的接口页面：
  - `17-2.html`：fetch JSONPlaceholder Posts / Todos
  - `17-3.html`、`17-3-detail.html`：fetch dummyjson 商品列表 / 详情
  - `17-4.html`：API 测试工具（JSONPlaceholder、dummyjson）
  - `chat.html`：fetch `api.baiyulabs.com/v1/chat/completions`
  - `kb-chat.html`：fetch LLM；`kb-upload.html` 本身无 fetch，但属于同一 RAG 系统
  - `review-analysis.html`：fetch LLM 做情感判定
- 判定为「静态」并保留在首页的相关页面：
  - `17-1.html`（JSON 展示，无请求）、`17-5.html`、`17-6.html`（定时器 / Promise 演示）
  - `18-8.html` 只 fetch 本地 `cdn/geo/china.json`（静态资源，不算后台接口）
- `resume.html`（37.5 KB）已完成，含 `image/an_resume_avatar.jpg`，配色为深海军蓝 + 金色。
- 独立 React 应用在 `frontend/`（Supabase 新闻 + Edge Function 聊天），当前未被首页索引，需纳入介绍页。
- 依赖：无框架、无 CDN；项目内不存在 `font/` iconfont，图标以**内联 SVG symbol** 实现（与 `resume.html` 一致）。

## 三、Proposed Changes

### 1. 重写 `index.html`（唯一被大改的首页文件）

**目标结构**（整页重写，新建的 class / id / JS 变量全部 `an_` 前缀，保留暖米色纸张底 + 橙红强调色，融入简历的深蓝金色做主视觉）：

- **页头**：品牌「安家成 · 高级网页设计」+ 导航锚点：`简历` / `静态页面` / `接口项目` / `本次要求`。
  - 去掉「按顺序罗列全部页面」的旧文案，改为「静态网页作品 · N 个」。
- **Hero（突出简历）**：
  - 左侧：标题「安家成的网页作品集」、一句简介、按钮「查看简历」（`resume.html`）+「浏览静态页面」（`#an_works`）。
  - 右侧：**简历主视觉卡片**（深蓝渐变 + 金色描边 + 头像 + 「个人简历 HTML 版」+ 「双栏排版 · Canvas 粒子背景 · 可打印 A4」+ 大号箭头），整卡可点击跳 `resume.html`。
  - Hero 下方统计条：`静态页面 41` / `接口与 AI 项目 5` / `课程练习 01—18`。
- **精选区（简历）**：Hero 卡片已承担；如空间允许再加一条「简历亮点」横条（Canvas 粒子、响应式、打印 PDF、纯原生实现），避免重复堆叠。
- **静态页面画廊**（`#an_works`）：
  - 顶部筛选条：`全部` / `HTML·CSS 基础`（1.html、2-1、2-2、3-1、3-2css、4-1css2、5-1、5-2、6-1、6-2、7-1、7-2、8-1、9-1、10-1~10-4、11-1、11-2、14-1） / `布局与综合`（13-1、13-2、13-3、16-1、16-2、16-3） / `JavaScript`（14-2、15-1、15-2、17-1、17-5、17-6） / `可视化与 3D`（18-1~18-8）。
  - 说明：分组仅用于筛选，卡片编号按最终清单自上而下重排为 01–41；`13-x / 16-x` 具体归属以页面标题为准（实现时逐页确认一次，写死到 `data-an-chapter` 属性）。
  - 卡片沿用现有视觉（编号 + 标题 + 一句话描述 + 「打开页面 →」），去掉 8 个接口页面（17-2、17-3、17-3-detail、17-4、chat、kb-upload、kb-chat、review-analysis）。
  - 交互：筛选按钮切换 `an_hidden` 类；滚动渐入（IntersectionObserver）；`prefers-reduced-motion` 时直接显示。纯原生 JS，全部变量 `an_` 前缀。
  - 末尾追加一张**特殊卡片**：「接口与 AI 项目（5 个）→ 查看项目介绍」，链接 `project-showcase.html`。
- **本次要求区块**：提示词替换为本轮需求原文（保留现有版式）；不再声称「收录本目录所有网页」，改为「首页展示纯静态页面，接口类项目见项目介绍页」。
- **页脚**：更新统计与更新时间。
- 顶部 HTML 注释四字段更新：`安家成 | 日期：2026-11-26 | 模型：DeepSeek-V4.1-Flash | 功能：作品集首页（静态页面画廊 + 简历主视觉）`。

### 2. 新建 `project-showcase.html`（接口类项目介绍页）

- 顶部返回首页链接（`an_back`）、统一页头、Hero：「接口与 AI 项目 · 5 组」+ 提示「以下页面依赖网络接口或本地服务，离线时可能无法使用」。
- 每个项目一个横向区块：**左侧真实截图（可点击放大）**，右侧功能说明、技术要点标签、接口/模型说明、按钮「打开项目」。
- 项目清单与文案要点：
  1. **AI 聊天**（chat.html）：LLM 多轮对话，baiyulabs `deepseek-v4.1-flash`，密钥与模型可在页面内配置，控制台输出完整请求/响应。截图：对话进行中的界面。
  2. **RAG 知识库**（kb-upload.html + kb-chat.html）：TXT/MD 上传 → 段落切分 → localStorage → BM25 Top-3 检索 → LLM 回答并给引用。截图：知识库文件列表 + 问答结果。
  3. **商业评论情感分析**（review-analysis.html）：Excel 上传 → SheetJS 解析 → 分批 LLM 判定好评/中评/差评 → ECharts 饼图 + 精选评论。截图：运行后的统计卡 + 饼图。
  4. **接口调用实践**（17-2 / 17-3 / 17-3-detail / 17-4）：fetch + CORS、列表→详情、GET/POST 测试工具。截图：商品列表页 + API 测试页。
  5. **Supabase 新闻 + Edge Function 聊天**（`frontend/`）：React + Supabase Postgres（an_news 20 条）+ Edge Function `ai-chat`；页面入口为本地 `npm run dev`（localhost:5173）。截图：新闻列表 + 聊天页；附启动命令说明。
- 该页同样：`an_` 前缀、内联 SVG 图标、响应式、滚动渐入、打印样式可选。
- 截图统一存 `image/projects/`，命名：`an_shot_chat.jpg`、`an_shot_kb.jpg`、`an_shot_review.jpg`、`an_shot_api.jpg`、`an_shot_news.jpg`、`an_shot_supabase_chat.jpg`。

### 3. 真实截图采集（无头浏览器）

- 起静态服务：`python -m http.server 8899 --directory d:\高级网页设计`；React 用已构建的 `frontend` preview（端口 5180，必要时 `npm run preview -- --port 5180`）。
- 逐页截图并用浏览器代理验证：
  - `chat.html`：发送一句短问题，截「已返回回答」的状态；
  - `kb-upload.html`：截文件列表/上传区（可选上传 `knowledge-files/*.txt` 让列表非空）；
  - `kb-chat.html`：若知识库为空，先注入 localStorage 或截初始提问界面（以能体现 RAG 引用为准，优先跑一次真实问答）；
  - `review-analysis.html`：上传 `商业评论数据1-生鲜电商.xlsx`，点击「开始 AI 分析」，等饼图渲染后截图（真实调用，约 1–2 分钟；失败则退回截图统计区并记录原因）；
  - `17-3.html` 与 `17-4.html`：等数据加载完成后截图；
  - `frontend` 的 `/` 与 `/chat`：各截一张（`/chat` 可发送一条短消息）。
- 浏览器代理产出的截图位于临时目录，实施时用 PowerShell 复制到 `image/projects/` 并按上面命名。
- 若某页截图失败，介绍页该区块降级为无图卡片并在文案中说明「需本地运行」。

### 4. 记录与收尾

- 执行前把本轮提示词追加到 `an_prompt.md`（时间戳 + 模型 + 原文）。
- 不改动任何 `backend` 目录、`frontend/src` 业务代码（仅在需要重新构建截图时执行 `npm run build` / `npm run preview`）。

## 四、Assumptions & Decisions

- **接口范围按用户选择**：17-2 / 17-3 / 17-3-detail / 17-4 / chat / kb-upload / kb-chat / review-analysis 全部移出首页（8 张卡片），归入介绍页的 4 组；Supabase React 应用作为第 5 组加入。
- `17-1`、`17-5`、`17-6` 保留在首页（无网络请求）；`18-8` 的 `cdn/geo/china.json` 属本地静态资源，保留。
- 介绍页为**单一汇总页**（非每项目独立页），截图用**真实运行截图**（用户已确认）。
- 首页风格：保留现有暖米色 + 橙红，并用深蓝/金色承载简历主视觉，与 `resume.html` 呼应；不使用任何 CDN，图标用内联 SVG。
- 首页卡片数量以最终实际清单为准（预计 41 张 + 1 张介绍页入口卡），统计文字与筛选计数在实现后按真实数量写死。
- 室内编号重排为 01–41；被移出的 8 个页面不再出现在首页，仅在介绍页出现。

## 五、Verification

1. 用脚本提取 `index.html` 全部 `href="*.html"`，逐项 `Test-Path`，确保无死链；并断言被移出的 8 个页面**不在** `index.html` 中出现。
2. 用无头浏览器打开 `http://localhost:8899/index.html`：
   - 简历主卡片可见且点击跳转 `resume.html`；
   - 画廊筛选（全部 / 4 个分组）切换正确，卡片数量与统计一致；
   - 控制台无报错，移动端宽度（≤600px）单列布局正常。
3. 打开 `project-showcase.html`：5 个区块齐全、截图全部加载（`img.naturalWidth > 0`）、每个「打开项目」按钮指向的页面存在；Supabase 区块注明本地启动方式。
4. 复查 `an_prompt.md` 已追加本轮提示词；`index.html` 顶部四字段注释为最新日期/模型/功能。
5. 不触碰 `backend` 目录与 `vibe-fullstack`（已在 `.gitignore`）。
