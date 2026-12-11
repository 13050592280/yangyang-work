/*
  姓名：杨阳 | 学号：24002120323
  时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash
  文件：潮汐「此刻」首页交互脚本
  说明：问候语判断、星期高亮、场景文字淡出、
        背景横向滑动、面板 transform 上拉（不使用页面滚动）
*/
(function () {
  'use strict';

  var yy_$ = function (id) {
    return document.getElementById(id);
  };

  /* ==================== 1. 问候语判断 ==================== */
  // 5-11 上午好，11-13 中午好，13-18 下午好，18-23 晚上好，23-5 夜深了
  function yy_getGreeting(yy_hour) {
    if (yy_hour >= 5 && yy_hour < 11) return '上午好';
    if (yy_hour >= 11 && yy_hour < 13) return '中午好';
    if (yy_hour >= 13 && yy_hour < 18) return '下午好';
    if (yy_hour >= 18 && yy_hour < 23) return '晚上好';
    return '夜深了';
  }

  /* ==================== 2. 星期高亮（当天显示「今」） ==================== */
  var yy_weekLabels = ['一', '二', '三', '四', '五', '六', '日'];
  var yy_weekEl = yy_$('yy_week');
  var yy_weekNodes = [];

  function yy_buildWeek() {
    yy_weekLabels.forEach(function (yy_label) {
      var yy_span = document.createElement('span');
      yy_span.className = 'yy_week-day';
      yy_span.textContent = yy_label;
      yy_weekEl.appendChild(yy_span);
      yy_weekNodes.push(yy_span);
    });
  }

  function yy_highlightToday() {
    var yy_todayIndex = (new Date().getDay() + 6) % 7; // 周一 = 0，周日 = 6
    yy_weekNodes.forEach(function (yy_node, yy_index) {
      var yy_isToday = yy_index === yy_todayIndex;
      yy_node.textContent = yy_isToday ? '今' : yy_weekLabels[yy_index];
      yy_node.classList.toggle('yy_week-day--today', yy_isToday);
    });
  }

  /* ==================== 3. 时间刷新 ==================== */
  var yy_greetingEl = yy_$('yy_greeting');
  var yy_quoteDateEl = yy_$('yy_quote-date');
  var yy_lastGreeting = '';
  var yy_monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function yy_updateTime() {
    var yy_now = new Date();
    var yy_greeting = yy_getGreeting(yy_now.getHours());
    if (yy_greeting !== yy_lastGreeting) {
      yy_greetingEl.textContent = yy_greeting;
      yy_lastGreeting = yy_greeting;
      console.log('[此刻] 问候语更新：' + yy_greeting + '（' + yy_now.toLocaleTimeString('zh-CN') + '）');
    }
    yy_quoteDateEl.textContent =
      yy_monthNames[yy_now.getMonth()] + ' ' + String(yy_now.getDate()).padStart(2, '0');
    yy_highlightToday();
  }

  // 跨整点 / 午夜立即刷新，无需等待下一个 30 秒周期
  function yy_scheduleNextHour() {
    var yy_now = new Date();
    var yy_next = new Date(yy_now.getTime());
    yy_next.setMinutes(0, 0, 0);
    yy_next.setHours(yy_now.getHours() + 1);
    window.setTimeout(function () {
      yy_updateTime();
      yy_scheduleNextHour();
    }, yy_next.getTime() - yy_now.getTime() + 30);
  }

  /* ==================== 4. 场景文字淡出 ==================== */
  var yy_sceneNameEl = yy_$('yy_scene-name');

  function yy_playSceneName(yy_name) {
    yy_sceneNameEl.textContent = yy_name;
    yy_sceneNameEl.classList.remove('yy_scene-name--play');
    void yy_sceneNameEl.offsetWidth;
    yy_sceneNameEl.classList.add('yy_scene-name--play');
  }

  /* ==================== 5. 底层固定首屏 + 场景横向滑动 ==================== */
  var yy_stage = yy_$('yy_stage');
  var yy_sheet = yy_$('yy_sheet');
  var yy_sheetBody = yy_$('yy_sheet-body');
  var yy_sceneEls = Array.prototype.slice.call(document.querySelectorAll('.yy_scene'));
  var yy_sceneIndex = 0;

  var yy_sheetExpanded = false;
  var yy_shift = 0;          // 面板收起时需要下移的像素
  var yy_sheetY = 0;         // 当前 transform 位移
  var yy_gesture = null;
  var yy_suppressClick = false;
  var yy_sceneRaf = 0;       // 场景拖动的 rAF 句柄
  var yy_sheetRaf = 0;       // 面板拖动的 rAF 句柄
  var yy_scenePos = 0;       // 画廊堆叠的连续位置
  var yy_scenePending = null;
  var yy_sceneAnim = 0;
  var yy_snapToken = 0;
  var yy_dragSceneIndex = -1;

  /* ==================== 5.1 导航栏跟随图片主色 ==================== */
  var yy_navEl = document.querySelector('.yy_nav');
  // 预设值（file:// 下无法读取像素时兜底），已按主色压暗，保证文字可读
  var yy_sceneColors = [
    { r: 23, g: 41, b: 58 },   // 海洋：深蓝
    { r: 47, g: 31, b: 24 },   // 雨天：深棕
    { r: 48, g: 43, b: 25 },   // 森林：深橄榄
    { r: 47, g: 20, b: 43 }    // 星空：深紫
  ];

  function yy_rgbToHsl(yy_r, yy_g, yy_b) {
    yy_r /= 255;
    yy_g /= 255;
    yy_b /= 255;
    var yy_max = Math.max(yy_r, yy_g, yy_b);
    var yy_min = Math.min(yy_r, yy_g, yy_b);
    var yy_h = 0;
    var yy_s = 0;
    var yy_l = (yy_max + yy_min) / 2;
    if (yy_max !== yy_min) {
      var yy_d = yy_max - yy_min;
      yy_s = yy_l > 0.5 ? yy_d / (2 - yy_max - yy_min) : yy_d / (yy_max + yy_min);
      if (yy_max === yy_r) yy_h = (yy_g - yy_b) / yy_d + (yy_g < yy_b ? 6 : 0);
      else if (yy_max === yy_g) yy_h = (yy_b - yy_r) / yy_d + 2;
      else yy_h = (yy_r - yy_g) / yy_d + 4;
      yy_h /= 6;
    }
    return { h: yy_h, s: yy_s, l: yy_l };
  }

  function yy_hslToRgb(yy_h, yy_s, yy_l) {
    if (yy_s === 0) {
      var yy_v = Math.round(yy_l * 255);
      return { r: yy_v, g: yy_v, b: yy_v };
    }
    var yy_q = yy_l < 0.5 ? yy_l * (1 + yy_s) : yy_l + yy_s - yy_l * yy_s;
    var yy_p = 2 * yy_l - yy_q;
    var yy_hue = function (yy_t) {
      if (yy_t < 0) yy_t += 1;
      if (yy_t > 1) yy_t -= 1;
      if (yy_t < 1 / 6) return yy_p + (yy_q - yy_p) * 6 * yy_t;
      if (yy_t < 1 / 2) return yy_q;
      if (yy_t < 2 / 3) return yy_p + (yy_q - yy_p) * (2 / 3 - yy_t) * 6;
      return yy_p;
    };
    return {
      r: Math.round(yy_hue(yy_h + 1 / 3) * 255),
      g: Math.round(yy_hue(yy_h) * 255),
      b: Math.round(yy_hue(yy_h - 1 / 3) * 255)
    };
  }

  // 由图片情绪色生成导航底色：保留色相，提升饱和度并压暗
  function yy_navColorFromMood(yy_r, yy_g, yy_b) {
    var yy_hsl = yy_rgbToHsl(yy_r, yy_g, yy_b);
    var yy_s = Math.min(0.5, yy_hsl.s * 1.35 + 0.12);
    return yy_hslToRgb(yy_hsl.h, yy_s, 0.17);
  }

  function yy_mixColor(yy_a, yy_b, yy_t) {
    return {
      r: yy_a.r + (yy_b.r - yy_a.r) * yy_t,
      g: yy_a.g + (yy_b.g - yy_a.g) * yy_t,
      b: yy_a.b + (yy_b.b - yy_a.b) * yy_t
    };
  }

  function yy_updateNavColorP(yy_p) {
    var yy_count = yy_sceneColors.length;
    var yy_pos = ((yy_p % yy_count) + yy_count) % yy_count;
    var yy_base = Math.floor(yy_pos);
    var yy_frac = yy_pos - yy_base;
    var yy_a = yy_sceneColors[yy_base] || yy_sceneColors[0];
    var yy_b = yy_sceneColors[(yy_base + 1) % yy_count] || yy_a;

    var yy_c = yy_mixColor(yy_a, yy_b, yy_frac);
    yy_navEl.style.backgroundColor =
      'rgb(' + Math.round(yy_c.r) + ',' + Math.round(yy_c.g) + ',' + Math.round(yy_c.b) + ')';
  }

  // 把任意位置归一化到 [0, 场景数)
  function yy_normalizeSceneIndex(yy_value) {
    var yy_count = yy_sceneEls.length;
    return ((yy_value % yy_count) + yy_count) % yy_count;
  }

  // 提取图片“情绪色”：偏向鲜艳、明度居中的像素，避免整图平均发灰
  function yy_readSceneColors() {
    var yy_size = 48;
    var yy_canvas = document.createElement('canvas');
    yy_canvas.width = yy_size;
    yy_canvas.height = yy_size;
    var yy_ctx = yy_canvas.getContext('2d');
    if (!yy_ctx) return;

    yy_sceneEls.forEach(function (yy_el, yy_i) {
      var yy_bg = yy_el.style.backgroundImage || '';
      var yy_match = yy_bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (!yy_match) return;

      var yy_img = new Image();
      yy_img.onload = function () {
        try {
          yy_ctx.clearRect(0, 0, yy_size, yy_size);
          yy_ctx.drawImage(yy_img, 0, 0, yy_size, yy_size);
          var yy_data = yy_ctx.getImageData(0, 0, yy_size, yy_size).data;
          var yy_sumR = 0;
          var yy_sumG = 0;
          var yy_sumB = 0;
          var yy_weight = 0;

          for (var yy_k = 0; yy_k < yy_data.length; yy_k += 4) {
            var yy_hsl = yy_rgbToHsl(yy_data[yy_k], yy_data[yy_k + 1], yy_data[yy_k + 2]);
            if (yy_hsl.l < 0.12 || yy_hsl.l > 0.92) continue;
            var yy_w = (0.15 + yy_hsl.s) * (1 - Math.abs(yy_hsl.l - 0.5));
            yy_sumR += yy_data[yy_k] * yy_w;
            yy_sumG += yy_data[yy_k + 1] * yy_w;
            yy_sumB += yy_data[yy_k + 2] * yy_w;
            yy_weight += yy_w;
          }

          if (yy_weight > 0) {
            yy_sceneColors[yy_i] = yy_navColorFromMood(
              yy_sumR / yy_weight,
              yy_sumG / yy_weight,
              yy_sumB / yy_weight
            );
          }
          if (yy_i === yy_sceneIndex) yy_updateNavColorP(yy_sceneIndex);
        } catch (yy_err) {
          console.warn('[此刻] 背景主色读取失败，使用预设颜色', yy_err);
        }
      };
      yy_img.onerror = function () {
        console.warn('[此刻] 背景图加载失败：' + yy_match[1]);
      };
      yy_img.src = yy_match[1];
    });
  }

  /* ==================== 5.2 画廊堆叠渲染 ==================== */
  // 前景卡片跟手侧移，其余卡片居中缩小叠在后方
  function yy_renderScenes(yy_p, yy_dragIndex) {
    var yy_width = yy_stage.clientWidth || 1;

    yy_sceneEls.forEach(function (yy_el, yy_i) {
      var yy_count = yy_sceneEls.length;
      // 周期性位置：任意距离都折叠到 [-2, 2)，实现循环滑动
      var yy_d = ((yy_i - yy_p) % yy_count + yy_count) % yy_count;
      if (yy_d >= yy_count / 2) yy_d -= yy_count;
      var yy_abs = Math.abs(yy_d);
      var yy_x = 0;
      var yy_y = 0;
      var yy_scale;
      var yy_z;
      var yy_opacity = 1;
      var yy_dim = 0;

      if (yy_i === yy_dragIndex) {
        yy_x = yy_d * yy_width;
        yy_scale = 1 - 0.06 * Math.min(1, yy_abs);
        yy_z = 60;
      } else {
        yy_scale = 1 - 0.06 * Math.min(2.2, yy_abs);
        yy_y = Math.min(2, yy_abs) * 10;
        yy_z = 50 - Math.round(yy_abs * 6);
        yy_dim = yy_abs > 0.02 ? Math.min(0.42, 0.14 + yy_abs * 0.14) : 0;
      }

      if (yy_abs > 2.3) yy_opacity = 0;

      yy_el.style.transform =
        'translate3d(' + yy_x.toFixed(1) + 'px,' + yy_y.toFixed(1) + 'px,0) scale(' + yy_scale.toFixed(4) + ')';
      yy_el.style.opacity = yy_opacity;
      yy_el.style.zIndex = yy_z;
      yy_el.style.borderRadius = yy_abs > 0.02 ? '22px' : '0px';
      yy_el.style.setProperty('--yy_dim', yy_dim.toFixed(3));
    });

    yy_updateNavColorP(yy_p);
  }

  function yy_queueSceneRender(yy_p, yy_dragIndex) {
    yy_scenePending = { p: yy_p, dragIndex: yy_dragIndex };
    if (yy_sceneRaf) return;
    yy_sceneRaf = window.requestAnimationFrame(function () {
      yy_sceneRaf = 0;
      if (yy_scenePending) {
        yy_renderScenes(yy_scenePending.p, yy_scenePending.dragIndex);
      }
    });
  }

  // 松手后带缓动吸附到目标卡片
  function yy_snapScene(yy_target, yy_dragIndex) {
    if (yy_sceneAnim) {
      window.cancelAnimationFrame(yy_sceneAnim);
      yy_sceneAnim = 0;
    }
    if (yy_sceneRaf) {
      window.cancelAnimationFrame(yy_sceneRaf);
      yy_sceneRaf = 0;
    }

    var yy_from = yy_scenePos;
    var yy_start = performance.now();
    var yy_duration = 380;
    var yy_done = false;
    var yy_token = ++yy_snapToken;

    function yy_finish() {
      if (yy_done || yy_token !== yy_snapToken) return;
      yy_done = true;
      yy_sceneAnim = 0;
      yy_scenePos = yy_normalizeSceneIndex(yy_target);
      yy_dragSceneIndex = -1;
      yy_renderScenes(yy_scenePos, -1);

      var yy_normIndex = yy_normalizeSceneIndex(yy_target);
      if (yy_normIndex !== yy_sceneIndex) {
        yy_sceneIndex = yy_normIndex;
        var yy_name = yy_sceneEls[yy_sceneIndex].getAttribute('data-name');
        yy_playSceneName(yy_name);
        console.log('[此刻] 背景横向切换至：' + yy_name + '（索引 ' + yy_sceneIndex + '）');
      }
    }

    function yy_step(yy_now) {
      if (yy_done || yy_token !== yy_snapToken) return;
      var yy_t = Math.min(1, (yy_now - yy_start) / yy_duration);
      var yy_ease = 1 - Math.pow(1 - yy_t, 3);
      yy_scenePos = yy_from + (yy_target - yy_from) * yy_ease;
      yy_renderScenes(yy_scenePos, yy_dragIndex);

      if (yy_t < 1) {
        yy_sceneAnim = window.requestAnimationFrame(yy_step);
        return;
      }
      yy_finish();
    }

    yy_sceneAnim = window.requestAnimationFrame(yy_step);
    // rAF 被节流时的兜底，确保最终状态一定落地
    window.setTimeout(yy_finish, yy_duration + 120);
  }

  /* ==================== 6. 面板 transform 上拉 ==================== */
  function yy_measure() {
    yy_shift = Math.round(window.innerHeight * 0.28);
    yy_applyY(yy_sheetExpanded ? 0 : yy_shift, true);
  }

  function yy_applyY(yy_y, yy_animate) {
    yy_sheetY = yy_y;
    if (yy_sheetRaf) {
      window.cancelAnimationFrame(yy_sheetRaf);
      yy_sheetRaf = 0;
    }
    if (!yy_animate) {
      yy_sheet.classList.add('yy_sheet--dragging');
    }
    yy_sheet.style.transform = 'translate3d(0,' + yy_y + 'px,0)';
    if (!yy_animate) {
      void yy_sheet.offsetHeight;
      yy_sheet.classList.remove('yy_sheet--dragging');
    }
  }

  // 拖动中的面板位移按帧合并
  function yy_queueSheetY(yy_y) {
    yy_sheetY = yy_y;
    if (yy_sheetRaf) return;
    yy_sheetRaf = window.requestAnimationFrame(function () {
      yy_sheetRaf = 0;
      yy_sheet.style.transform = 'translate3d(0,' + yy_sheetY + 'px,0)';
    });
  }

  function yy_setExpanded(yy_expanded) {
    yy_sheetExpanded = yy_expanded;
    yy_sheet.classList.toggle('yy_sheet--expanded', yy_expanded);
    // 先让过渡属性生效，再写入目标位移，确保吸附动画不丢帧
    void yy_sheet.offsetHeight;
    yy_applyY(yy_expanded ? 0 : yy_shift, true);
    if (!yy_expanded) {
      yy_sheetBody.scrollTop = 0;
    }
    console.log('[此刻] 面板状态：' + (yy_expanded ? '展开，覆盖首屏' : '收起，露出首屏'));
  }

  function yy_isWideLayout() {
    /* 与 CSS 布局断点保持一致：宽屏或鼠标设备都使用可滚动的文档流布局 */
    return (window.matchMedia && window.matchMedia('(min-width: 768px)').matches) ||
      (window.matchMedia && window.matchMedia('(pointer: fine)').matches);
  }

  function yy_beginGesture(yy_event) {
    /* 平板 / 桌面宽屏下页面改为正常文档流，停用首屏上拉与场景横滑手势 */
    if (yy_isWideLayout()) return;

    var yy_target = yy_event.target;
    if (yy_target.closest('.yy_nav') || yy_target.closest('.yy_header-right')) return;

    var yy_inSheet = yy_sheet.contains(yy_target);

    // 面板已展开且内容已滚动时，把手势交还给内容自身滚动
    if (yy_inSheet && yy_sheetExpanded && yy_sheetBody.scrollTop > 2) return;

    var yy_scrollEl = yy_target.closest ? yy_target.closest('.yy_cards, .yy_row, .yy_chips') : null;

    yy_gesture = {
      pointerId: yy_event.pointerId,
      startX: yy_event.clientX,
      startY: yy_event.clientY,
      lastX: yy_event.clientX,
      lastY: yy_event.clientY,
      lastTime: performance.now(),
      lock: null,
      inSheet: yy_inSheet,
      scrollEl: yy_scrollEl,
      scrollStart: yy_scrollEl ? yy_scrollEl.scrollLeft : 0,
      startPos: yy_scenePos,
      baseY: yy_sheetY,
      dy: 0,
      vX: 0,
      vY: 0,
      moved: false
    };

    window.addEventListener('pointermove', yy_onPointerMove, { passive: false });
    window.addEventListener('pointerup', yy_onPointerUp);
    window.addEventListener('pointercancel', yy_onPointerUp);
  }

  function yy_onPointerMove(yy_event) {
    if (!yy_gesture || yy_event.pointerId !== yy_gesture.pointerId) return;

    var yy_dx = yy_event.clientX - yy_gesture.startX;
    var yy_dy = yy_event.clientY - yy_gesture.startY;
    var yy_nx = yy_event.clientX;
    var yy_ny = yy_event.clientY;
    var yy_now = performance.now();
    var yy_dt = yy_now - yy_gesture.lastTime;
    if (yy_dt > 0) {
      yy_gesture.vX = (yy_nx - yy_gesture.lastX) / yy_dt;
      yy_gesture.vY = (yy_ny - yy_gesture.lastY) / yy_dt;
      yy_gesture.lastX = yy_nx;
      yy_gesture.lastY = yy_ny;
      yy_gesture.lastTime = yy_now;
    }

    if (!yy_gesture.lock) {
      if (Math.abs(yy_dx) < 6 && Math.abs(yy_dy) < 6) return;
      yy_gesture.lock = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'h' : 'v';
      yy_gesture.moved = true;

      if (yy_gesture.lock === 'h') {
        if (yy_gesture.inSheet && yy_gesture.scrollEl) {
          // 横向列表：由脚本控制横向滚动
        } else {
          // 其余区域横向拖动 = 切换底层场景
          yy_stage.classList.add('yy_stage--swiping');
          yy_navEl.classList.add('yy_nav--dragging');
          yy_dragSceneIndex = yy_normalizeSceneIndex(Math.round(yy_scenePos));
        }
      } else {
        // 展开状态、内容位于顶部、继续上滑：交给内容滚动
        if (yy_gesture.inSheet && yy_sheetExpanded && yy_sheetBody.scrollTop <= 0 && yy_dy < 0) {
          yy_cancelGesture();
          return;
        }
        yy_sheet.classList.add('yy_sheet--dragging');
      }
    }

    if (yy_gesture.lock === 'h') {
      yy_event.preventDefault();
      if (yy_gesture.inSheet && yy_gesture.scrollEl) {
        // 面板内卡片 / 内容行横向滑动
        yy_gesture.scrollEl.scrollLeft = yy_gesture.scrollStart - yy_dx;
        return;
      }
      var yy_width = yy_stage.clientWidth;
      var yy_p = yy_gesture.startPos - yy_dx / yy_width;
      yy_gesture.dy = yy_dx;
      yy_scenePos = yy_p;
      yy_queueSceneRender(yy_p, yy_dragSceneIndex);
      return;
    }

    if (yy_gesture.lock === 'v') {
      yy_event.preventDefault();
      var yy_y = yy_gesture.baseY + yy_dy;
      // 上下边界的阻尼回弹
      if (yy_y < 0) {
        yy_y *= 0.25;
      } else if (yy_y > yy_shift) {
        yy_y = yy_shift + (yy_y - yy_shift) * 0.25;
      }
      yy_gesture.dy = yy_y - yy_gesture.baseY;
      yy_queueSheetY(yy_y);
    }
  }

  function yy_onPointerUp(yy_event) {
    if (!yy_gesture || (yy_event && yy_event.pointerId !== yy_gesture.pointerId)) return;

    var yy_g = yy_gesture;
    window.removeEventListener('pointermove', yy_onPointerMove);
    window.removeEventListener('pointerup', yy_onPointerUp);
    window.removeEventListener('pointercancel', yy_onPointerUp);
    yy_stage.classList.remove('yy_stage--swiping');
    yy_navEl.classList.remove('yy_nav--dragging');
    if (yy_sceneRaf) {
      window.cancelAnimationFrame(yy_sceneRaf);
      yy_sceneRaf = 0;
    }
    if (yy_sheetRaf) {
      window.cancelAnimationFrame(yy_sheetRaf);
      yy_sheetRaf = 0;
    }

    if (yy_g.lock === 'h' && !yy_g.scrollEl) {
      var yy_width = yy_stage.clientWidth;
      var yy_targetP = yy_g.startPos;
      var yy_dir = 0;

      if (yy_g.dy < -yy_width * 0.16 || yy_g.vX < -0.45) {
        yy_dir = 1;
      } else if (yy_g.dy > yy_width * 0.16 || yy_g.vX > 0.45) {
        yy_dir = -1;
      } else if (yy_scenePos > yy_g.startPos + 0.5) {
        yy_dir = 1;
      } else if (yy_scenePos < yy_g.startPos - 0.5) {
        yy_dir = -1;
      }

      yy_targetP = yy_g.startPos + yy_dir;
      yy_snapScene(yy_targetP, yy_dragSceneIndex);
    } else if (yy_g.lock === 'v') {
      yy_sheet.classList.remove('yy_sheet--dragging');
      var yy_shouldExpand;
      if (yy_g.vY < -0.45) {
        yy_shouldExpand = true;
      } else if (yy_g.vY > 0.45) {
        yy_shouldExpand = false;
      } else {
        yy_shouldExpand = yy_sheetY < yy_shift * 0.5;
      }
      yy_setExpanded(yy_shouldExpand);
    }

    if (yy_g.moved) {
      yy_suppressClick = true;
      window.setTimeout(function () {
        yy_suppressClick = false;
      }, 60);
    }
    yy_gesture = null;
  }

  function yy_cancelGesture() {
    window.removeEventListener('pointermove', yy_onPointerMove);
    window.removeEventListener('pointerup', yy_onPointerUp);
    window.removeEventListener('pointercancel', yy_onPointerUp);
    if (yy_sceneRaf) {
      window.cancelAnimationFrame(yy_sceneRaf);
      yy_sceneRaf = 0;
    }
    if (yy_sheetRaf) {
      window.cancelAnimationFrame(yy_sheetRaf);
      yy_sheetRaf = 0;
    }
    if (yy_gesture && yy_gesture.lock === 'v') {
      yy_sheet.classList.remove('yy_sheet--dragging');
    }
    yy_gesture = null;
  }

  // 阻止拖拽结束后的误点击
  document.addEventListener(
    'click',
    function (yy_event) {
      if (!yy_suppressClick) return;
      yy_suppressClick = false;
      yy_event.preventDefault();
      yy_event.stopPropagation();
    },
    true
  );

  /* ==================== 7. 轻提示 ==================== */
  var yy_toastEl = yy_$('yy_toast');
  var yy_toastTimer = null;

  function yy_toast(yy_message) {
    yy_toastEl.textContent = yy_message;
    yy_toastEl.classList.add('yy_toast--show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('yy_toast--show');
    }, 1800);
  }

  /* ==================== 8. 按钮 / 卡片交互 ==================== */
  var yy_muted = true;
  var yy_muteOnIcon = yy_$('yy_mute-on');
  var yy_muteOffIcon = yy_$('yy_mute-off');

  yy_$('yy_mute').addEventListener('click', function () {
    yy_muted = !yy_muted;
    yy_muteOnIcon.classList.toggle('yy_is-hidden', yy_muted);
    yy_muteOffIcon.classList.toggle('yy_is-hidden', !yy_muted);
    console.log('[此刻] 静音状态：' + (yy_muted ? '已静音' : '已开启声音'));
  });

  yy_$('yy_grid').addEventListener('click', function () {
    console.log('[此刻] 点击四宫格菜单');
    yy_toast('四宫格菜单暂未开放');
  });

  yy_$('yy_avatar').addEventListener('click', function () {
    window.location.href = 'user.html';
  });

  Array.prototype.forEach.call(document.querySelectorAll('.yy_card'), function (yy_card) {
    yy_card.addEventListener('click', function () {
      var yy_name = yy_card.getAttribute('data-card');
      console.log('[此刻] 点击功能卡片：' + yy_name);
      yy_toast('「' + yy_name + '」功能演示中');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.yy_chip'), function (yy_chip) {
    yy_chip.addEventListener('click', function () {
      console.log('[此刻] 点击分类：' + yy_chip.textContent.trim());
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.yy_media'), function (yy_media) {
    yy_media.addEventListener('click', function () {
      var yy_title = yy_media.querySelector('h3').textContent;
      console.log('[此刻] 点击内容卡片：' + yy_title);
      yy_toast('「' + yy_title + '」演示中');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.yy_explore-card'), function (yy_card) {
    yy_card.addEventListener('click', function (yy_event) {
      yy_event.preventDefault();
      console.log('[此刻] 点击探索入口：' + yy_card.getAttribute('data-name'));
      yy_toast('「' + yy_card.getAttribute('data-name') + '」暂未开放');
    });
  });

  document.querySelector('.yy_plus-btn').addEventListener('click', function () {
    console.log('[此刻] 点击了解潮汐 Plus');
    yy_toast('潮汐 Plus 暂未开放');
  });

  Array.prototype.forEach.call(document.querySelectorAll('.yy_nav-item'), function (yy_item) {
    yy_item.addEventListener('click', function () {
      var yy_label = yy_item.getAttribute('data-nav');
      console.log('[此刻] 点击导航：' + yy_label);
      // 「声音」由 yy_route.js 统一做转场跳转
      if (yy_label === '声音') { return; }
    });
  });

  /* ==================== 9. 初始化 ==================== */
  function yy_init() {
    yy_buildWeek();
    yy_updateTime();
    window.setInterval(yy_updateTime, 30000);
    yy_scheduleNextHour();

    yy_scenePos = 0;
    yy_dragSceneIndex = -1;
    yy_renderScenes(0, -1);
    yy_playSceneName(yy_sceneEls[0].getAttribute('data-name'));
    yy_measure();
    yy_readSceneColors();

    // 与参考图一致：卡片行初始向左错开，露出「睡眠监测 / 小憩一下 / 呼吸法」
    var yy_cardsEl = yy_$('yy_cards');
    var yy_firstCard = yy_cardsEl.querySelector('.yy_card');
    if (yy_firstCard) {
      yy_cardsEl.scrollLeft = Math.round(yy_firstCard.offsetWidth * 0.55);
    }

    yy_stage.addEventListener('pointerdown', yy_beginGesture);
    yy_sheet.addEventListener('pointerdown', yy_beginGesture);

    console.log('[此刻] 首页初始化完成', {
      问候语: yy_lastGreeting,
      场景数: yy_sceneEls.length,
      面板位移: yy_shift + 'px'
    });
  }

  window.addEventListener('resize', function () {
    if (yy_gesture) return;
    yy_renderScenes(yy_scenePos, yy_dragSceneIndex);
    yy_measure();
  });

  yy_init();
})();
