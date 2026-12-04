# 提示词记录（追加写入，禁止覆盖）

## 2026-12-04 14:32:14 | 大模型：DeepSeek-V4.1-Flash

在当前项目根目录创建 AGENTS.md，写入以下规则。  项目结构与技术栈
前端：frontend/ 目录
原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
fonts/ 存放 iconfont 图标文件（如有）；全部图片、图标、字体资源本地存放，禁止使用带文字的截图充当页面图片
页面要求：前台页面不少于 8 个（后台管理页面单独计数）；必须包含首页、栏目 / 列表页、内容 / 详情页、登录页、注册页、个人中心；其余页面自选；每个页面包含页头、主体、页脚，viewport 配置正确；移动端布局采用 Flex/Grid，不使用 float。
后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
所有接口以 /api/ 为前缀，端口固定为 8323。
使用 express.static 托管 frontend/ 静态资源目录。
后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
后端依赖安装：预先将 npm 源切换为国内镜像：
npm config set registry shturl.cc/G3pLbOWhKhDSmssKfZLT
后端依赖安装： npm i 包名
数据库：MySQL（用户名 root、密码：0000）
数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
数据库要求：至少建立 3 个业务实体表，每张表支持增删改查、搜索、分页；每张表建立后，插入至少 8 条具备真实业务意义的测试数据。
附加功能：接入大模型 LLM，至少实现一项业务功能；项目报告中写明调用目的、实现方式与效果。
命名与注释
CSS 类名、JS 变量名、JS 函数名、数据库表名及字段命名，一律以 yy_ 开头
每个文件头部包含注释块：
姓名：【杨阳】 | 学号：【24002120323】 |
时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
交互、动画、接口与登录鉴权约定
JS 交互效果不少于 6 个，至少覆盖 3 种类型（轮播图、tab 选项卡、滚动监听、本地存储、表单校验、搜索过滤等），使用 addEventListener 绑定事件；
CSS 动画不少于 3 处，transition、animation、canvas 至少覆盖其中 2 种；
前端接口不少于 5 个，必须包含列表、详情、搜索接口，风格贴近 RESTful；统一 JSON 响应格式：{"code": 0, "msg": "提示信息", "data": {...} }，code=0 代表成功，非 0 代表失败；
登录注册：配置对应接口、表单校验，实现登录状态保持；密码加密存储、图形验证码等高阶功能至少实现一项；登录成功后 token 存入 localStorage 或 sessionStorage，后续请求在请求头携带 token；未登录访问管理接口返回 401，前端统一拦截并跳转登录页；
后台管理：配套仪表盘，图表由后端真实接口数据驱动；
列表跳转详情使用 URL 传参（detail.html?id=xx），详情页使用 URLSearchParams 解析 id，数据驱动渲染；
前端请求使用 fetch / AJAX；返回数据、报错信息输出到浏览器控制台（console.log/console.error）；
新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；文件名包含 detail 的页面除外。
记录文件（一律追加写入，禁止覆盖已有内容）
yangyang_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
追加记录：时间 | 提示词全文 | 大模型名称
backend/yy_interface.md：每次创建或修改接口后，追加：
接口路径 | HTTP 方法 | 请求参数（含示例）|
响应格式（含 JSON 示例）| 修改时间
backend/yy_database.md：每次建表、改表或插入数据后，
按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
要求仅凭此文件即可在新机器上完整重建数据库
AGENTS.md：为本规范文件，不随意删减。
Git 提交与发布约定
远程仓库：`https://github.com/13050592280/yangyang-work`，使用已配置好的 SSH 公钥推送；

---

## 2026-12-04 14:36 | 大模型：DeepSeek-V4.1-Flash

修改成这个:在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8323。
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry `https://registry.npmmirror.com`
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：0000）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 yy_ 开头
- 每个文件头部包含注释块：
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- yangyang_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/yy_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/yy_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外                                                                                                                                                              创建技能skill：提交到github，以后每次将本项目提交commit并push到`https://github.com/13050592280/yangyang-work`，使用已设置公钥。
---

## 2026-12-04 14:40 | 大模型：DeepSeek-V4.1-Flash

好的，初始化 Git 仓库并提交