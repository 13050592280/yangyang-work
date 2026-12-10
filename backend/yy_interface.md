<!--
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  声音页内容模块接口记录：每次新增或修改接口后按执行顺序追加，禁止覆盖。
-->

# 声音页内容模块接口

## 2026-12-09 | 声音页内容模块接口（内存 mock）

### 1. 获取全部内容模块

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sound/modules` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应格式（节选，实际返回 20 个模块）：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": "limit",
      "title": "限免声音",
      "showMore": false,
      "layout": "main-card",
      "list": [
        {
          "id": "limit-1",
          "name": "浮空",
          "desc": "在大地上漂浮",
          "badge": "限时体验",
          "cover": "images/yy_snd_dusk.jpg",
          "linkType": "sound"
        }
      ]
    },
    {
      "id": "popular",
      "title": "最受欢迎",
      "showMore": true,
      "layout": "horizontal",
      "list": [
        {
          "id": "popular-1",
          "name": "浮空",
          "desc": "声音场景",
          "badge": "限时体验",
          "cover": "images/yy_snd_dusk.jpg",
          "linkType": "sound"
        }
      ]
    }
  ]
}
```

模块顺序固定为：限免声音、声音探索、最受欢迎、秋日氛围、沉浸声景、自习室、聆听雨声、雷雨、独处时光、精选专辑、ASMR、林中一日、感官唤醒、创意迸发、Lo-Fi、蔚蓝海岸、东方韵律、关于声音的科学、加入潮汐 Plus、探索更多。

### 2. 获取单个内容模块

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sound/modules/:id` |
| HTTP 方法 | `GET` |
| 请求参数 | 路径参数 `id`，示例：`/api/sound/modules/popular` |
| 修改时间 | 2026-12-09 |

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": "popular",
    "title": "最受欢迎",
    "showMore": true,
    "layout": "horizontal",
    "list": [
      {
        "id": "popular-1",
        "name": "浮空",
        "desc": "声音场景",
        "badge": "限时体验",
        "cover": "images/yy_snd_dusk.jpg",
        "linkType": "sound"
      }
    ]
  }
}
```

### 3. 错误格式

模块不存在或接口不存在时返回 HTTP 404：

```json
{ "code": 404, "message": "模块不存在", "data": null }
```

服务器异常时返回 HTTP 500：

```json
{ "code": 500, "message": "服务器内部错误", "data": null }
```

---

## 2026-12-09 | 睡眠页轮播图接口

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sleep-carousel` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "title": "听声音的人",
      "img_url": "images/scene-night.jpg",
      "link": "sleep.html",
      "sort": 1,
      "is_show": 1
    },
    {
      "id": 2,
      "title": "在海浪中放松",
      "img_url": "images/scene-ocean.jpg",
      "link": "sleep.html",
      "sort": 2,
      "is_show": 1
    }
  ]
}
```

说明：仅返回 `is_show = 1` 的记录，按 `sort` 升序、`id` 升序排列。

---

## 2026-12-09 | 冥想 / 睡眠 / 声音素材接口

### 1. 搜索素材

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sounds/search` |
| HTTP 方法 | `GET` |
| 请求参数 | query 参数 `keyword`，示例：`/api/sounds/search?keyword=雨` |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 3,
      "title": "雨夜入眠",
      "type": "睡眠",
      "cover_img": "images/scene-rain.jpg",
      "audio_url": "",
      "desc": "雨声陪你慢慢入睡",
      "sort": 3,
      "is_show": 1
    }
  ]
}
```

说明：`keyword` 对 `title`、`type`、`desc` 做 LIKE 模糊匹配；空 keyword 返回全部可见素材；仅返回 `is_show = 1`。

### 2. 全部素材

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sounds` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "title": "睡前深呼吸",
      "type": "睡眠",
      "cover_img": "images/scene-night.jpg",
      "audio_url": "",
      "desc": "放慢呼吸，准备入睡",
      "sort": 1,
      "is_show": 1
    }
  ]
}
```

### 3. 素材详情

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/sounds/:id` |
| HTTP 方法 | `GET` |
| 请求参数 | 路径参数 `id`，示例：`/api/sounds/3` |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 3,
    "title": "雨夜入眠",
    "type": "睡眠",
    "cover_img": "images/scene-rain.jpg",
    "audio_url": "",
    "desc": "雨声陪你慢慢入睡",
    "sort": 3,
    "is_show": 1
  }
}
```

不存在或已隐藏时返回 HTTP 404：

```json
{ "code": 404, "message": "素材不存在", "data": null }
```

---

## 2026-12-09 | 个人中心接口

说明：当前为演示用户 `user_id = 1`，不做登录鉴权。

### 1. 用户基础信息

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/info` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "username": "杨阳",
    "avatar": "images/yy_avatar.svg",
    "register_time": "2025-11-20",
    "plus_expire": "2027-11-20",
    "register_days": 385,
    "is_plus": true
  }
}
```

### 2. 打卡日历

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/checkin` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "month": "2026-12",
    "checkin_dates": [
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
      "2026-12-08"
    ],
    "continuous_days": 8,
    "total_days": 8
  }
}
```

### 3. 收藏列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/collect` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 8,
      "sound_id": 9,
      "collected_at": "2026-12-08",
      "title": "晨间唤醒冥想",
      "type": "冥想",
      "cover_img": "images/yy_quote_flower.jpg",
      "desc": "用呼吸唤醒身体"
    }
  ]
}
```

### 4. 最近播放

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/recent` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "sound_id": 3,
      "played_at": "2026-12-08 23:20",
      "title": "雨夜入眠",
      "type": "睡眠",
      "cover_img": "images/scene-rain.jpg",
      "desc": "雨声陪你慢慢入睡"
    }
  ]
}
```

---

## 2026-12-09 | 登录 / 注册接口与 user_id 参数

### 1. 注册

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/register` |
| HTTP 方法 | `POST` |
| 请求体 | `{ "username": "testui", "phone": "13700000000", "password": "abc12345" }` |
| 修改时间 | 2026-12-09 |

成功响应：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "id": 10,
    "username": "testui"
  }
}
```

错误示例：

```json
{ "code": 400, "message": "手机号格式不正确", "data": null }
{ "code": 409, "message": "账号已存在", "data": null }
```

说明：密码使用 bcrypt（10 轮）加密后写入 `yy_user.password`，不保存明文。

### 2. 登录

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/login` |
| HTTP 方法 | `POST` |
| 请求体 | `{ "username": "杨阳", "password": "123456" }` |
| 修改时间 | 2026-12-09 |

成功响应：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "6a1f2c3d-4e5f-6789-abcd-ef0123456789",
    "user": {
      "id": 1,
      "username": "杨阳",
      "avatar": "images/yy_avatar.svg",
      "register_time": "2025-11-20",
      "plus_expire": "2027-11-20",
      "register_days": 385,
      "is_plus": true
    }
  }
}
```

错误示例：

```json
{ "code": 401, "message": "账号或密码错误", "data": null }
```

### 3. 个人中心接口的 user_id 参数

`GET /api/user/info`、`GET /api/user/checkin`、`GET /api/user/collect`、`GET /api/user/recent` 新增可选 query 参数 `user_id`，默认值为 `1`。

示例：

```text
GET /api/user/info?user_id=1
GET /api/user/checkin?user_id=9
```

---

## 2026-12-09 | 睡眠故事接口

### 1. 故事列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/story/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 修改时间 | 2026-12-09 |

响应示例（节选）：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "title": "一棵杉树",
      "cover_img": "images/scene-forest.jpg",
      "duration": "18 分钟",
      "tag": "森林 · 睡前故事",
      "intro": "在山谷里，一棵杉树站了很多年。",
      "content": "在雪季到来时……",
      "reader": "林知夏",
      "is_lock": false
    },
    {
      "id": 3,
      "title": "雨夜来信",
      "cover_img": "images/scene-rain.jpg",
      "duration": "15 分钟",
      "tag": "雨夜 · 治愈",
      "intro": "雨声里，有一封写给自己的信。",
      "content": "雨落在窗台上……",
      "reader": "苏晚",
      "is_lock": true
    }
  ]
}
```

### 2. 故事详情

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/story/:id` |
| HTTP 方法 | `GET` |
| 请求参数 | 路径参数 `id`，示例：`/api/story/1` |
| 修改时间 | 2026-12-09 |

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "title": "一棵杉树",
    "cover_img": "images/scene-forest.jpg",
    "duration": "18 分钟",
    "tag": "森林 · 睡前故事",
    "intro": "在山谷里，一棵杉树站了很多年。",
    "content": "在雪季到来时……\n\n可直到身旁的伙伴……",
    "reader": "林知夏",
    "is_lock": false
  }
}
```

不存在或已隐藏时返回 HTTP 404：

```json
{ "code": 404, "message": "故事不存在", "data": null }
```

---

## 四页内容列表接口（2026-12-09）

### GET /api/home/list

- 接口路径：`/api/home/list`
- HTTP 方法：GET
- 请求参数：无
- 说明：返回此刻页上拉面板卡片，按 `type` 分为 `rest`（高效休息术）、`repair`（深度修复身心）、`focus`（更专注，更高效）

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "title": "番茄专注",
      "sub_title": "轻休息",
      "cover_img": "images/yy_card_clock.jpg",
      "tag": "专注",
      "duration": "25 分钟",
      "type": "rest"
    }
  ]
}
```

### GET /api/sleep/list

- 接口路径：`/api/sleep/list`
- HTTP 方法：GET
- 请求参数：无
- 说明：返回睡眠页全部数据：`carousel` 轮播故事、`tools` 睡眠工具、`recent` 最近、`fav` 收藏、`nap` 小憩、`quick` 快速入睡
- 轮播项点击跳转：`detail.html?id={id}`

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "carousel": [
      {
        "id": 1,
        "title": "一棵杉树",
        "cover_img": "images/scene-forest.jpg",
        "duration": "18 分钟",
        "tag": "森林 · 睡前故事",
        "intro": "在山谷里，一棵杉树站了很多年。",
        "content": "……",
        "reader": "林知夏",
        "is_lock": false
      }
    ],
    "tools": [
      {
        "id": 1,
        "section": "tool",
        "title": "小憩一下",
        "sub_title": "10-20 分钟",
        "cover_img": "",
        "tag": "",
        "duration": "",
        "icon": "nap",
        "color": "blue"
      }
    ],
    "recent": [
      {
        "id": 4,
        "section": "recent",
        "title": "雨天",
        "sub_title": "声音场景",
        "cover_img": "images/scene-rain.jpg",
        "tag": "免费",
        "duration": "",
        "icon": "",
        "color": ""
      }
    ],
    "fav": [],
    "nap": [],
    "quick": []
  }
}
```

### GET /api/med/list

- 接口路径：`/api/med/list`
- HTTP 方法：GET
- 请求参数：无
- 说明：返回冥想页分类入口、引言数据、背景星星配置

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "categories": [
      { "id": 1, "title": "新手入门", "sub_title": "轻一点开始", "color": "beige" },
      { "id": 2, "title": "睡个好觉", "sub_title": "把夜晚交给呼吸", "color": "green" }
    ],
    "quotes": [
      {
        "id": 7,
        "text": "找一颗属于你自己的星星吧，它会给你指引方向，一直到天明。",
        "author": "凯蒂·克劳泽",
        "avatar_class": "a1",
        "color": "q1"
      }
    ],
    "stars": {
      "total": 92,
      "far": 56,
      "mid": 28,
      "near": 8,
      "drift": 72,
      "meteorMin": 6,
      "meteorMax": 12
    }
  }
}
```

### GET /api/sound/list

- 接口路径：`/api/sound/list`
- HTTP 方法：GET
- 请求参数：无
- 说明：返回声音页 `recent` 最近、`fav` 收藏、`popular` 最受欢迎声音场景

响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "recent": [
      {
        "id": 1,
        "title": "小憩一下",
        "cover_img": "images/yy_card_clock.jpg",
        "label": "声音场景",
        "is_free": true,
        "is_vip": false
      }
    ],
    "fav": [],
    "popular": [
      {
        "id": 8,
        "title": "浮空",
        "cover_img": "images/yy_snd_dusk.jpg",
        "label": "声音场景",
        "is_free": false,
        "is_vip": true
      }
    ]
  }
}
```

---

## 后台管理接口（2026-12-09）

鉴权说明：除 `POST /api/admin/login` 外，其余后台接口必须携带请求头
`Authorization: Bearer <token>`（也支持 `X-Admin-Token: <token>`）。
未登录或 token 过期统一返回 HTTP 401：

```json
{ "code": 401, "message": "未登录或登录已过期，请先登录后台", "data": null }
```

### 接口一览

| 接口路径 | 方法 | 说明 |
|---|---|---|
| /api/admin/login | POST | 管理员登录，返回 token |
| /api/admin/logout | POST | 退出登录 |
| /api/admin/profile | GET | 当前管理员信息 |
| /api/admin/dashboard | GET | 仪表盘真实统计数据 |
| /api/admin/home | GET | 此刻页卡片列表（搜索 + 分页） |
| /api/admin/home | POST | 新增此刻页卡片 |
| /api/admin/home/:id | PUT | 修改此刻页卡片 |
| /api/admin/home/:id | DELETE | 删除此刻页卡片 |
| /api/admin/story | GET | 睡眠故事列表（搜索 + 分页） |
| /api/admin/story | POST | 新增睡眠故事 |
| /api/admin/story/:id | PUT | 修改睡眠故事 |
| /api/admin/story/:id | DELETE | 删除睡眠故事 |
| /api/admin/med | GET | 冥想内容列表（搜索 + 分页） |
| /api/admin/med | POST | 新增冥想内容 |
| /api/admin/med/:id | PUT | 修改冥想内容 |
| /api/admin/med/:id | DELETE | 删除冥想内容 |
| /api/admin/sound | GET | 声音场景列表（搜索 + 分页） |
| /api/admin/sound | POST | 新增声音场景 |
| /api/admin/sound/:id | PUT | 修改声音场景 |
| /api/admin/sound/:id | DELETE | 删除声音场景 |

### 管理员登录

`POST /api/admin/login`

请求参数：

```json
{ "username": "admin", "password": "admin123" }
```

响应示例：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "0f9b0a1f-2f8d-4f7f-a8e7-2f4d6a9c1b23",
    "admin": { "id": 1, "username": "admin", "real_name": "杨阳", "role": "super" }
  }
}
```

### 列表接口通用参数与响应

以 `GET /api/admin/story` 为例，其余列表接口一致：

- `page`：页码，默认 1
- `page_size`：每页条数，默认 8，最大 50
- `keyword`：关键词，模糊匹配标题 / 标签 / 作者等字段
- `section`：`/api/admin/med`、`/api/admin/sound` 可选，用于按类型筛选

请求示例：`GET /api/admin/story?page=1&page_size=8&keyword=雨`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "id": 3,
        "title": "雨夜来信",
        "cover_img": "images/scene-rain.jpg",
        "duration": "15 分钟",
        "tag": "雨夜 · 治愈",
        "intro": "雨声里，有一封写给自己的信。",
        "content": "……",
        "reader": "苏晚",
        "is_lock": true,
        "sort": 3,
        "is_show": true
      }
    ],
    "total": 2,
    "page": 1,
    "page_size": 8,
    "total_pages": 1
  }
}
```

### 新增 / 修改 / 删除

`POST /api/admin/story`、`PUT /api/admin/story/:id` 请求体字段：
`title`、`cover_img`、`duration`、`tag`、`intro`、`content`、`reader`、`is_lock`、`sort`、`is_show`。

`POST /api/admin/med`、`PUT /api/admin/med/:id` 请求体字段：
`section`（category / quote）、`title`、`sub_title`、`cover_img`、`color`、`quote_text`、`author`、`avatar_class`、`sort`、`is_show`。

`POST /api/admin/sound`、`PUT /api/admin/sound/:id` 请求体字段：
`section`（recent / fav / popular）、`title`、`cover_img`、`label`、`is_free`、`is_vip`、`sort`、`is_show`。

`POST /api/admin/home`、`PUT /api/admin/home/:id` 请求体字段：
`title`、`sub_title`、`cover_img`、`tag`、`duration`、`type`（rest / repair / focus）、`sort`、`is_show`。

成功响应示例：

```json
{ "code": 0, "message": "故事新增成功", "data": { "id": 9 } }
```

删除成功响应示例：

```json
{ "code": 0, "message": "故事删除成功", "data": { "id": 9 } }
```

### 仪表盘统计

`GET /api/admin/dashboard`

响应示例（数据由数据库实时统计）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "stats": {
      "story_total": 8,
      "med_category_total": 6,
      "sound_total": 11,
      "visit_total": 12
    },
    "entities": [
      { "name": "睡眠故事", "value": 8 },
      { "name": "冥想分类", "value": 6 },
      { "name": "声音场景", "value": 11 },
      { "name": "用户访问", "value": 12 }
    ],
    "visit_trend": [
      { "date": "12-03", "full_date": "2026-12-03", "count": 2 },
      { "date": "12-09", "full_date": "2026-12-09", "count": 1 }
    ],
    "sound_sections": [
      { "name": "最近", "value": 4 },
      { "name": "收藏", "value": 3 },
      { "name": "最受欢迎", "value": 4 }
    ],
    "story_lock": [
      { "name": "锁定内容", "value": 3 },
      { "name": "免费内容", "value": 5 }
    ],
    "updated_at": "2026-12-09T09:21:30.000Z"
  }
}
```

---

## AI 睡眠冥想智能推荐接口（2026-12-10）

### POST /api/llm/recommend

- 接口路径：`/api/llm/recommend`
- HTTP 方法：POST
- 请求参数：`user_input`（用户当前状态描述，字符串，必填，最多 300 字）
- 说明：后端转发硅基流动大模型（OpenAI 兼容 `chat/completions`），返回适合睡前的冥想、睡眠故事、白噪音推荐
- 模拟开关：`backend/.env` 中 `LLM_SWITCH_MOCK=true` 时直接返回模拟文案，不请求大模型
- 配置项：`LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`、`LLM_SWITCH_MOCK`

请求示例：

```json
{
  "user_input": "我有点焦虑，躺在床上睡不着"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "content": "愿你此刻感到安宁。推荐你试试「深海呼吸冥想」，帮助你放松心情。接着，可以听听「海边静夜」睡眠故事，轻柔的故事伴你入梦。最后，开启「雨声」白噪音，帮助屏蔽杂音，安心入眠。祝你晚安。"
  }
}
```

空输入响应（HTTP 400）：

```json
{
  "code": 400,
  "msg": "先告诉我你现在的状态吧，比如焦虑、失眠、疲惫或压力大。",
  "data": { "content": "先告诉我你现在的状态吧，比如焦虑、失眠、疲惫或压力大。" }
}
```

密钥错误响应（HTTP 401）：

```json
{
  "code": 401,
  "msg": "大模型密钥无效或已失效，请检查 .env 中的 LLM_API_KEY。",
  "data": { "content": "大模型密钥无效或已失效，请检查 .env 中的 LLM_API_KEY。" }
}
```

额度超限响应（HTTP 429）：

```json
{
  "code": 429,
  "msg": "大模型今日额度已用完，请稍后再试，或先开启模拟模式演示。",
  "data": { "content": "大模型今日额度已用完，请稍后再试，或先开启模拟模式演示。" }
}
```

超时响应（HTTP 504）：

```json
{
  "code": 504,
  "msg": "大模型响应超时了，请稍后再试一次。",
  "data": { "content": "大模型响应超时了，请稍后再试一次。" }
}
```

返回格式异常响应（HTTP 502）：

```json
{
  "code": 502,
  "msg": "大模型返回内容格式异常，请稍后再试一次。",
  "data": { "content": "大模型返回内容格式异常，请稍后再试一次。" }
}
```

前端页面：`frontend/yy_ai_recommend.html`，支持输入框、发送按钮、聊天区、loading 与回车发送。

---

## 接口调整说明（2026-12-10）

### GET /api/med/list 新增 sections

在原有 `categories`、`quotes`、`stars` 基础上，新增 `sections` 字段，返回冥想页推荐大卡、最近、快速释放压力、高效休息、活力唤醒、精选专辑、给上班族、高效学习、系列冥想、粤语冥想等板块内容：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "categories": [],
    "quotes": [],
    "stars": {},
    "sections": {
      "featured": [
        {
          "id": 1,
          "title": "舒缓慢性压力",
          "sub_title": "15 分钟 · 冥想练习",
          "cover_img": "images/yy_med_grass_boat.jpg",
          "extra_class": "",
          "icon": "",
          "is_free": false
        }
      ],
      "recent": [],
      "release1": [],
      "release2": [],
      "emotion": [],
      "rest1": [],
      "rest2": [],
      "energy": [],
      "albums": [],
      "office": [],
      "study": [],
      "series": [],
      "cantonese": []
    }
  }
}
```

### POST /api/llm/recommend 返回字段统一

为与其他接口保持一致，LLM 接口在保留 `msg` 字段的同时，新增 `message` 字段；前端可任取其一。

成功响应：

```json
{
  "code": 0,
  "message": "ok",
  "msg": "ok",
  "data": { "content": "愿你此刻感到安宁……" }
}
```

错误响应：

```json
{
  "code": 400,
  "message": "先告诉我你现在的状态吧……",
  "msg": "先告诉我你现在的状态吧……",
  "data": { "content": "先告诉我你现在的状态吧……" }
}
```

---

## 前端统一 API 基地址配置（2026-12-10）

- 新增 `frontend/js/yy_api_config.js`，所有前端请求统一通过 `window.YY_API(path)` 拼接。
- 本地开发默认同源（空基地址），仍请求 `http://localhost:8323/api/...`。
- GitHub Pages 等静态部署时，修改 `YY_API_PUBLIC_BASE` 为已部署的公网后端地址，或在浏览器执行 `localStorage.setItem('yy_api_base', 'https://你的后端地址')` 后刷新。
- 后端已使用 `cors()` 开放跨域，公网后端需使用 HTTPS，避免 GitHub Pages 的混合内容拦截。