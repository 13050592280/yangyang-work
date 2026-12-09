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
