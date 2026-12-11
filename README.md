<!--
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
  文件：项目说明文档 README
-->

# 潮汐 · 睡眠冥想 Web App

一个仿「潮汐」风格的睡眠、冥想、声音陪伴类 Web 应用，包含四个前台主页面、详情与搜索、个人中心、AI 睡前推荐，以及一套完整的后台管理（登录、数据看板、内容 CRUD、接口测试）。

> 课程作业项目：姓名 杨阳 / 学号 24002120323

---

## 一、项目介绍

- **定位**：用声音、呼吸、睡眠故事帮助用户放松身心的轻量 Web 应用，界面参考潮汐 App 的克制、低饱和、沉浸式视觉风格。
- **前台**：此刻（首页）、睡眠、冥想、声音四个主标签页，配套睡眠故事详情、全局搜索、登录注册、个人中心、AI 睡前推荐。
- **后台**：管理员登录、数据看板（访问量 / 内容量 / 用户量等统计与图表）、四类内容管理（此刻页卡片、睡眠故事、冥想内容、声音场景）、接口在线测试。
- **特色**：
  - 纯原生 HTML / CSS / JavaScript，不引入任何框架、第三方库或 CDN；
  - 移动端优先，同时适配平板与桌面端（Flex / Grid 自适应布局）；
  - 接入大模型实现「AI 睡前推荐」，支持 Mock 模式离线演示；
  - 全部接口遵循统一 JSON 响应格式，数据库可凭 SQL 文档完整重建。

---

## 二、技术架构

### 2.1 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5、CSS3、JavaScript（ES5 风格，无构建工具） |
| 图标 | iconfont 字体图标（frontend/fonts） |
| 后端 | Node.js + Express 4，RESTful + MVC 风格路由分层 |
| 数据库 | MySQL 8（mysql2 连接池） |
| 密码加密 | bcrypt |
| 跨域 | cors 中间件（课程作业场景全开放） |
| 大模型 | 硅基流动 OpenAI 兼容接口（axios 请求） |
| 配置 | dotenv 读取 backend/.env |

### 2.2 运行结构

- 后端端口固定 **8323**，同时通过 `express.static` 托管前端静态资源，前后端同源，无需额外代理。
- 首页 `index.html` 位于**项目根目录**，其余页面位于 `frontend/`；服务端将 `/`、`/index.html` 映射到根目录首页，`/frontend/index.html` 302 重定向到 `/`。
- 访问日志中间件会把前台 `.html` 页面访问写入 `yy_visit_log`，后台看板据此统计访问量。

### 2.3 接口概览

所有接口以 `/api` 为前缀，统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。主要接口分组：

| 分组 | 路由文件 | 代表接口 |
| --- | --- | --- |
| 四页内容列表 | routes/yy_lists.js | `GET /api/home/list`、`/api/sleep/list`、`/api/med/list`、`/api/sound/list` |
| 睡眠轮播 | routes/yy_sleep_carousel.js | `GET /api/sleep-carousel` |
| 睡眠故事 | routes/yy_story.js | `GET /api/story/list`、`GET /api/story/:id` |
| 声音素材 | routes/yy_sounds.js | `GET /api/sounds`、`/api/sounds/search`、`/api/sounds/:id` |
| 声音模块（Mock） | server.js | `GET /api/sound/modules`、`GET /api/sound/modules/:id` |
| 登录注册 | routes/yy_auth.js | `POST /api/user/register`、`POST /api/user/login` |
| 个人中心 | routes/yy_user.js | `GET /api/user/info`、`/checkin`、`/collect`、`/recent` |
| 后台管理 | routes/yy_admin.js | `POST /api/admin/login`、`GET /api/admin/dashboard`、四类内容 CRUD |
| AI 推荐 | llmRoute.js | `POST /api/llm/recommend` |

后台接口除登录外都需要请求头 `Authorization: Bearer <token>`。

---

## 三、页面清单

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 此刻（首页） | `index.html`（项目根目录） | 全屏氛围图 + 问候语 + 功能卡 + 每日一句 + 场景胶囊 + 内容区块 + 底部导航 |
| 睡眠 | `frontend/sleep.html` | 头图轮播、分类标签、睡眠工具、最近/收藏、推荐列表、Plus、探索更多 |
| 冥想 | `frontend/meditation.html` | 星空头图、冥想引言、为什么冥想、练习工具、多组冥想内容横滑区 |
| 声音 | `frontend/sound.html` | 头图轮播、氛围粒子、分类胶囊、限免声音、声音探索、多个声音模块、迷你播放条 |
| 详情 | `frontend/detail.html` | 睡眠故事沉浸式阅读页（深色背景 + 正文 + 播放操作） |
| 搜索 | `frontend/search.html` | 全局搜索睡眠故事 / 冥想 / 声音，结果列表与空态 |
| 登录 | `frontend/login.html` | 账号密码登录 + 图形验证码 |
| 注册 | `frontend/register.html` | 注册新账号 |
| 个人中心 | `frontend/user.html` | 用户信息、TIDE Plus 卡片、功能入口、打卡、收藏与最近播放 |
| AI 睡前推荐 | `frontend/yy_ai_recommend.html` | 对话式输入当前状态，调用大模型生成睡前推荐 |
| 后台登录 | `frontend/admin.html` | 管理员账号登录，获取 Token |
| 数据看板 | `frontend/admin-dashboard.html` | 统计卡片 + 访问趋势 / 内容分布 / 用户增长等 Canvas 图表 |
| 内容管理 | `frontend/admin-manage.html` | 四个标签页的内容 CRUD，支持搜索、分页、弹窗编辑 |
| 接口测试 | `frontend/admin-api-test.html` | 预设接口 + 自定义请求，格式化展示响应 JSON |

---

## 四、JS 效果

全站 CSS 共 **33 个 @keyframes 动画、116 处 transition 过渡**，主要交互效果如下：

### 4.1 页面级

- **页面转场**（`yy_route.js`）：底部导航与站内链接触发 380ms 淡出 / 缩放 / 位移转场，新页面淡入回位；转场期间把 `position: fixed` 元素临时转绝对定位，避免导航栏跳位。
- **滚动位置记忆**：按页面记录 `sessionStorage` 滚动位置，返回时自动恢复。
- **响应式布局**：断点 360 / 560 / 600 / 700 / 768 / 900 / 1024 / 1200，桌面端卡片行由横滑自动转为 Grid 多列，底部导航居中并与内容区同宽。
- **减少动态偏好**：`prefers-reduced-motion` 下关闭动画与过渡。

### 4.2 首页「此刻」

- 4 张全屏场景图**横向跟手滑动**切换（Pointer Events + 惯性）；
- 竖排场景名「显示 → 停留 → 淡出」；
- 移动端底部内容面板**上拉展开**（transform 位移 + 阻尼回弹）；
- 桌面端自动切换为封面 + 文档流滚动布局。

### 4.3 睡眠页

- 头图轮播自动播放，切换时 Ken Burns 缓慢缩放（`yy_sleepKen`）；
- 分类标签下的滑动指示胶囊跟随选中项平移；
- 「最近 / 收藏」子标签下划线滑动切换；
- 内容区块滚动进入视口渐进淡入（IntersectionObserver 类实现）。

### 4.4 冥想页

- 星空粒子分层漂移、流星划过；
- 引言区自动轮换与淡入淡出；
- 头图视差（滚动时背景与星层不同位移）。

### 4.5 声音页

- 头图交叉淡入 + 极慢 Ken Burns；
- 氛围粒子漂浮、鲸鱼剪影动画；
- 分类胶囊滑动指示条；
- 卡片横向跟手拖动 + 惯性；
- 迷你播放条滑入 / 滑出与播放暂停图标切换。

### 4.6 其他

- 登录 / 注册：输入框聚焦高亮、错误抖动、成功弹层；
- AI 推荐页：消息气泡上浮入场、三点「输入中」呼吸动画、快捷状态胶囊；
- 列表接口：骨架 / 加载转圈 + 数据渲染后逐项淡入；
- 后台：统计卡片错峰上升动画、Canvas 手绘图表、表格与弹窗过渡；
- 全局轻提示 Toast。

---

## 五、安装运行指南

### 5.1 环境要求

- Node.js 16 及以上
- MySQL 8（本地默认 3306）

### 5.2 建库与建表

新建数据库 `yy_project3`，然后按 `backend/yy_database.md` 中的 SQL 依序执行即可完整重建全部表与测试数据。

### 5.3 安装依赖

```bash
# 切换国内镜像源（可选）
npm config set registry https://registry.npmmirror.com

cd backend
npm i
```

依赖：`express`、`mysql2`、`bcrypt`、`cors`、`axios`、`dotenv`。

### 5.4 配置环境变量

在 `backend/` 下新建 `.env`（该文件已在 `.gitignore` 中，禁止提交）：

```ini
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=yy_project3

LLM_API_KEY=你的硅基流动APIKey
LLM_BASE_URL=https://api.siliconflow.cn/v1
LLM_MODEL=Qwen/Qwen2.5-7B-Instruct
LLM_SWITCH_MOCK=false
```

- `LLM_SWITCH_MOCK=true` 时不请求大模型，直接返回内置的温柔文案，适合无 Key 或离线演示。

### 5.5 启动

```bash
cd backend
node server.js
```

看到启动日志后访问：

- 前台首页：http://localhost:8323/
- 睡眠 / 冥想 / 声音：http://localhost:8323/sleep.html 等
- 后台入口：http://localhost:8323/admin.html
- 声音模块接口自检：http://localhost:8323/api/sound/modules

### 5.6 部署说明（可选）

- 前端为纯静态资源，可托管到任意静态站点；但接口需要另行部署公网 HTTPS 后端（否则 HTTPS 页面会被浏览器拦截混合内容）。
- 静态部署后修改 `frontend/js/yy_api_config.js` 中的 `YY_API_PUBLIC_BASE` 为后端地址，或在浏览器控制台执行 `localStorage.setItem('yy_api_base', 'https://你的后端地址')` 临时覆盖。
- 后端已开启 CORS，跨域可直接调用。

---

## 六、目录结构

```text
yy-project3/
├─ index.html                  # 首页「此刻」（项目根目录）
├─ AGENTS.md                   # 项目开发规范
├─ README.md                   # 本说明文档
├─ yangyang_prompt.md          # AI 提示词记录
├─ yy_prompt.md                # AI 提示词记录
├─ .gitignore                  # 忽略 node_modules、.env、日志等
├─ backend/                    # 后端
│  ├─ server.js                # 入口：中间件、静态托管、路由挂载、访问日志
│  ├─ yy_db.js                 # MySQL 连接池
│  ├─ llmRoute.js              # AI 睡前推荐接口（含 Mock 模式）
│  ├─ routes/
│  │  ├─ yy_lists.js           # 首页 / 睡眠 / 冥想 / 声音列表
│  │  ├─ yy_story.js           # 睡眠故事列表与详情
│  │  ├─ yy_sounds.js          # 声音素材与搜索
│  │  ├─ yy_sleep_carousel.js  # 睡眠页轮播
│  │  ├─ yy_auth.js            # 注册 / 登录（bcrypt）
│  │  ├─ yy_user.js            # 个人中心（信息 / 打卡 / 收藏 / 最近）
│  │  └─ yy_admin.js           # 后台登录、看板统计、四类内容 CRUD
│  ├─ package.json
│  ├─ .env                     # 数据库与模型配置（不入库）
│  ├─ yy_database.md           # 建表 + 测试数据 SQL（可按序重建数据库）
│  └─ yy_interface.md          # 接口文档（路径 / 参数 / 响应示例）
└─ frontend/                   # 前端静态资源
   ├─ sleep.html / meditation.html / sound.html
   ├─ detail.html / search.html / login.html / register.html / user.html
   ├─ yy_ai_recommend.html
   ├─ admin.html / admin-dashboard.html / admin-manage.html / admin-api-test.html
   ├─ css/                     # yy_*.css 各页面样式（含响应式断点）
   ├─ js/                      # 23 个原生脚本（路由、接口、页面交互、后台）
   ├─ fonts/                   # iconfont 图标字体
   └─ images/                  # 场景图、卡片图、头像等素材
```

---

## 七、测试账号说明

### 7.1 前台用户

| 账号 | 密码 | 说明 |
| --- | --- | --- |
| `杨阳` | `123456` | 种子数据用户，已带收藏、最近播放、连续打卡记录 |
| 林知夏 / 周眠 / 陈屿 / 苏晚 / 顾言 / 江棠 / 白露 | — | 仅有展示资料，未设置密码，无法直接登录 |

也可以在注册页自行注册新账号，注册成功后即可登录（密码经 bcrypt 加密存储）。

### 7.2 后台管理员

| 账号 | 密码 | 角色 | 状态 |
| --- | --- | --- | --- |
| `admin` | `admin123` | super（超级管理员） | 正常 |
| `guestadmin` | `admin123` | viewer（只读） | 已停用（status=0） |

登录成功后返回 Token，前端保存在本地并在后续后台接口请求中携带：

```http
Authorization: Bearer <token>
```

### 7.3 大模型配置

AI 推荐默认读取 `backend/.env` 中的 `LLM_API_KEY` / `LLM_MODEL`。若未配置 Key，可设置 `LLM_SWITCH_MOCK=true` 使用内置模拟文案演示完整交互。

---

## 八、开发约定

- 所有 CSS 类名、JS 变量 / 函数名、数据库表名与字段均以 `yy_` 开头；
- 每个文件头部保留姓名 / 学号 / 时间 / 大模型注释块；
- 接口统一返回 `{ code, message, data }`；
- `.env`、`node_modules/`、运行日志不纳入版本控制；
- 建表与数据变更同步记录到 `backend/yy_database.md`，接口变更同步记录到 `backend/yy_interface.md`。
