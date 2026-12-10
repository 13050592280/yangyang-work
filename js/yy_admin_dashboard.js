/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：后台数据仪表盘脚本
  说明：请求 /api/admin/dashboard 获取真实统计数据，使用原生 Canvas 绘制柱状图、折线图与环形图
        - 不引入任何图表库
        - 登录失效时自动跳转登录页
*/
(function () {
  'use strict';

  var yy_colors = ['#1f8a78', '#4a9cc9', '#d8a05a', '#7d82c9', '#5dbb9a', '#c97b7b'];
  var yy_lastData = null;
  var yy_refreshTimer = 0;

  function yy_$ (yy_id) {
    return document.getElementById(yy_id);
  }

  function yy_niceMax(yy_value) {
    if (!yy_value || yy_value <= 0) return 4;
    var yy_steps = 4;
    var yy_raw = yy_value / yy_steps;
    var yy_pow = Math.pow(10, Math.floor(Math.log10(yy_raw)));
    var yy_frac = yy_raw / yy_pow;
    var yy_nice = yy_frac <= 1 ? 1 : yy_frac <= 2 ? 2 : yy_frac <= 5 ? 5 : 10;
    return yy_nice * yy_pow * yy_steps;
  }

  function yy_setup(yy_canvas) {
    var yy_rect = yy_canvas.getBoundingClientRect();
    var yy_w = yy_rect.width || yy_canvas.parentNode.clientWidth || 420;
    var yy_h = yy_rect.height || 240;
    var yy_dpr = window.devicePixelRatio || 1;
    yy_canvas.width = Math.round(yy_w * yy_dpr);
    yy_canvas.height = Math.round(yy_h * yy_dpr);
    var yy_ctx = yy_canvas.getContext('2d');
    yy_ctx.setTransform(yy_dpr, 0, 0, yy_dpr, 0, 0);
    yy_ctx.clearRect(0, 0, yy_w, yy_h);
    return { ctx: yy_ctx, w: yy_w, h: yy_h };
  }

  function yy_roundRect(yy_ctx, yy_x, yy_y, yy_w, yy_h, yy_r) {
    var yy_radius = Math.min(yy_r, yy_w / 2, yy_h / 2);
    yy_ctx.beginPath();
    yy_ctx.moveTo(yy_x + yy_radius, yy_y);
    yy_ctx.lineTo(yy_x + yy_w - yy_radius, yy_y);
    yy_ctx.quadraticCurveTo(yy_x + yy_w, yy_y, yy_x + yy_w, yy_y + yy_radius);
    yy_ctx.lineTo(yy_x + yy_w, yy_y + yy_h - yy_radius);
    yy_ctx.quadraticCurveTo(yy_x + yy_w, yy_y + yy_h, yy_x + yy_w - yy_radius, yy_y + yy_h);
    yy_ctx.lineTo(yy_x + yy_radius, yy_y + yy_h);
    yy_ctx.quadraticCurveTo(yy_x, yy_y + yy_h, yy_x, yy_y + yy_h - yy_radius);
    yy_ctx.lineTo(yy_x, yy_y + yy_radius);
    yy_ctx.quadraticCurveTo(yy_x, yy_y, yy_x + yy_radius, yy_y);
    yy_ctx.closePath();
  }

  /* ==================== 柱状图 ==================== */
  function yy_drawBar(yy_canvas, yy_items) {
    if (!yy_canvas || !yy_items || !yy_items.length) return;
    var yy_s = yy_setup(yy_canvas);
    var yy_ctx = yy_s.ctx;
    var yy_w = yy_s.w;
    var yy_h = yy_s.h;
    var yy_pad = { l: 46, r: 16, t: 22, b: 38 };
    var yy_plotW = yy_w - yy_pad.l - yy_pad.r;
    var yy_plotH = yy_h - yy_pad.t - yy_pad.b;

    var yy_maxValue = yy_items.reduce(function (yy_m, yy_item) {
      return Math.max(yy_m, Number(yy_item.value) || 0);
    }, 0);
    var yy_top = yy_niceMax(yy_maxValue);

    yy_ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
    yy_ctx.textBaseline = 'middle';

    // 网格与刻度
    for (var yy_g = 0; yy_g <= 4; yy_g++) {
      var yy_value = yy_top / 4 * yy_g;
      var yy_y = yy_pad.t + yy_plotH - (yy_plotH * yy_g / 4);
      yy_ctx.strokeStyle = yy_g === 0 ? '#cfd9d6' : '#edf1f0';
      yy_ctx.lineWidth = 1;
      yy_ctx.beginPath();
      yy_ctx.moveTo(yy_pad.l, yy_y);
      yy_ctx.lineTo(yy_w - yy_pad.r, yy_y);
      yy_ctx.stroke();

      yy_ctx.fillStyle = '#8b9894';
      yy_ctx.textAlign = 'right';
      yy_ctx.fillText(String(Math.round(yy_value)), yy_pad.l - 8, yy_y);
    }

    var yy_slot = yy_plotW / yy_items.length;
    var yy_barW = Math.min(46, yy_slot * 0.46);

    yy_items.forEach(function (yy_item, yy_i) {
      var yy_val = Number(yy_item.value) || 0;
      var yy_barH = yy_top ? (yy_plotH * yy_val / yy_top) : 0;
      var yy_x = yy_pad.l + yy_slot * yy_i + (yy_slot - yy_barW) / 2;
      var yy_yTop = yy_pad.t + yy_plotH - yy_barH;

      var yy_grad = yy_ctx.createLinearGradient(0, yy_yTop, 0, yy_pad.t + yy_plotH);
      yy_grad.addColorStop(0, yy_colors[yy_i % yy_colors.length]);
      yy_grad.addColorStop(1, 'rgba(31, 138, 120, 0.32)');

      yy_ctx.fillStyle = yy_grad;
      yy_roundRect(yy_ctx, yy_x, yy_yTop, yy_barW, Math.max(2, yy_barH), 7);
      yy_ctx.fill();

      yy_ctx.fillStyle = '#31423f';
      yy_ctx.textAlign = 'center';
      yy_ctx.font = '600 12px -apple-system, "PingFang SC", sans-serif';
      yy_ctx.fillText(String(yy_val), yy_x + yy_barW / 2, yy_yTop - 11);

      yy_ctx.fillStyle = '#6c7b78';
      yy_ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
      yy_ctx.fillText(yy_item.name, yy_x + yy_barW / 2, yy_pad.t + yy_plotH + 18);
    });
  }

  /* ==================== 折线图 ==================== */
  function yy_drawLine(yy_canvas, yy_points) {
    if (!yy_canvas || !yy_points || !yy_points.length) return;
    var yy_s = yy_setup(yy_canvas);
    var yy_ctx = yy_s.ctx;
    var yy_w = yy_s.w;
    var yy_h = yy_s.h;
    var yy_pad = { l: 40, r: 18, t: 22, b: 34 };
    var yy_plotW = yy_w - yy_pad.l - yy_pad.r;
    var yy_plotH = yy_h - yy_pad.t - yy_pad.b;

    var yy_maxValue = yy_points.reduce(function (yy_m, yy_p) {
      return Math.max(yy_m, Number(yy_p.count) || 0);
    }, 0);
    var yy_top = yy_niceMax(yy_maxValue);

    yy_ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
    yy_ctx.textBaseline = 'middle';

    for (var yy_g = 0; yy_g <= 4; yy_g++) {
      var yy_value = yy_top / 4 * yy_g;
      var yy_y = yy_pad.t + yy_plotH - (yy_plotH * yy_g / 4);
      yy_ctx.strokeStyle = yy_g === 0 ? '#cfd9d6' : '#edf1f0';
      yy_ctx.lineWidth = 1;
      yy_ctx.beginPath();
      yy_ctx.moveTo(yy_pad.l, yy_y);
      yy_ctx.lineTo(yy_w - yy_pad.r, yy_y);
      yy_ctx.stroke();

      yy_ctx.fillStyle = '#8b9894';
      yy_ctx.textAlign = 'right';
      yy_ctx.fillText(String(Math.round(yy_value)), yy_pad.l - 8, yy_y);
    }

    var yy_count = yy_points.length;
    var yy_stepX = yy_count > 1 ? yy_plotW / (yy_count - 1) : 0;
    var yy_coords = yy_points.map(function (yy_p, yy_i) {
      var yy_x = yy_pad.l + yy_stepX * yy_i;
      var yy_y = yy_pad.t + yy_plotH - (yy_top ? yy_plotH * (Number(yy_p.count) || 0) / yy_top : 0);
      return { x: yy_x, y: yy_y, label: yy_p.date, value: Number(yy_p.count) || 0 };
    });

    // 面积
    var yy_area = yy_ctx.createLinearGradient(0, yy_pad.t, 0, yy_pad.t + yy_plotH);
    yy_area.addColorStop(0, 'rgba(31, 138, 120, 0.28)');
    yy_area.addColorStop(1, 'rgba(31, 138, 120, 0.02)');
    yy_ctx.beginPath();
    yy_ctx.moveTo(yy_coords[0].x, yy_pad.t + yy_plotH);
    yy_coords.forEach(function (yy_c) {
      yy_ctx.lineTo(yy_c.x, yy_c.y);
    });
    yy_ctx.lineTo(yy_coords[yy_coords.length - 1].x, yy_pad.t + yy_plotH);
    yy_ctx.closePath();
    yy_ctx.fillStyle = yy_area;
    yy_ctx.fill();

    // 折线
    yy_ctx.beginPath();
    yy_coords.forEach(function (yy_c, yy_i) {
      if (yy_i === 0) yy_ctx.moveTo(yy_c.x, yy_c.y);
      else yy_ctx.lineTo(yy_c.x, yy_c.y);
    });
    yy_ctx.strokeStyle = '#1f8a78';
    yy_ctx.lineWidth = 2.5;
    yy_ctx.lineJoin = 'round';
    yy_ctx.stroke();

    // 数据点与日期
    yy_coords.forEach(function (yy_c) {
      yy_ctx.beginPath();
      yy_ctx.fillStyle = '#fff';
      yy_ctx.strokeStyle = '#1f8a78';
      yy_ctx.lineWidth = 2;
      yy_ctx.arc(yy_c.x, yy_c.y, 4, 0, Math.PI * 2);
      yy_ctx.fill();
      yy_ctx.stroke();

      yy_ctx.fillStyle = '#31423f';
      yy_ctx.textAlign = 'center';
      yy_ctx.font = '600 11px -apple-system, "PingFang SC", sans-serif';
      yy_ctx.fillText(String(yy_c.value), yy_c.x, yy_c.y - 12);

      yy_ctx.fillStyle = '#6c7b78';
      yy_ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
      yy_ctx.fillText(yy_c.label, yy_c.x, yy_pad.t + yy_plotH + 17);
    });
  }

  /* ==================== 环形图 ==================== */
  function yy_drawDonut(yy_canvas, yy_items, yy_legendEl) {
    if (!yy_canvas || !yy_items || !yy_items.length) return;
    var yy_s = yy_setup(yy_canvas);
    var yy_ctx = yy_s.ctx;
    var yy_w = yy_s.w;
    var yy_h = yy_s.h;
    var yy_total = yy_items.reduce(function (yy_sum, yy_item) {
      return yy_sum + (Number(yy_item.value) || 0);
    }, 0);

    var yy_cx = yy_w / 2;
    var yy_cy = yy_h / 2;
    var yy_radius = Math.min(yy_w, yy_h) * 0.31;
    var yy_lineW = Math.max(14, Math.min(26, yy_radius * 0.42));

    yy_ctx.lineWidth = yy_lineW;
    yy_ctx.lineCap = 'butt';

    if (!yy_total) {
      yy_ctx.beginPath();
      yy_ctx.strokeStyle = '#edf1f0';
      yy_ctx.arc(yy_cx, yy_cy, yy_radius, 0, Math.PI * 2);
      yy_ctx.stroke();
    } else {
      var yy_start = -Math.PI / 2;
      yy_items.forEach(function (yy_item, yy_i) {
        var yy_angle = (Number(yy_item.value) || 0) / yy_total * Math.PI * 2;
        if (yy_angle <= 0) return;
        yy_ctx.beginPath();
        yy_ctx.strokeStyle = yy_colors[yy_i % yy_colors.length];
        yy_ctx.arc(yy_cx, yy_cy, yy_radius, yy_start, yy_start + yy_angle);
        yy_ctx.stroke();
        yy_start += yy_angle;
      });
    }

    yy_ctx.fillStyle = '#1d2a28';
    yy_ctx.textAlign = 'center';
    yy_ctx.textBaseline = 'middle';
    yy_ctx.font = '700 22px -apple-system, "PingFang SC", sans-serif';
    yy_ctx.fillText(String(yy_total), yy_cx, yy_cy - 4);
    yy_ctx.fillStyle = '#8b9894';
    yy_ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
    yy_ctx.fillText('合计', yy_cx, yy_cy + 16);

    if (yy_legendEl) {
      yy_legendEl.innerHTML = yy_items.map(function (yy_item, yy_i) {
        return '<span><i style="background:' + yy_colors[yy_i % yy_colors.length] + '"></i>' +
          window.YY_ADMIN.esc(yy_item.name) + '：' + (Number(yy_item.value) || 0) + '</span>';
      }).join('');
    }
  }

  /* ==================== 渲染 ==================== */
  function yy_renderStats(yy_stats) {
    yy_$('yy_admin-stat-story').textContent = Number(yy_stats.story_total || 0).toLocaleString();
    yy_$('yy_admin-stat-med').textContent = Number(yy_stats.med_category_total || 0).toLocaleString();
    yy_$('yy_admin-stat-sound').textContent = Number(yy_stats.sound_total || 0).toLocaleString();
    yy_$('yy_admin-stat-visit').textContent = Number(yy_stats.visit_total || 0).toLocaleString();
  }

  function yy_renderCharts(yy_data) {
    yy_drawBar(yy_$('yy_admin-chart-entities'), yy_data.entities || []);
    yy_drawLine(yy_$('yy_admin-chart-visit'), yy_data.visit_trend || []);
    yy_drawDonut(yy_$('yy_admin-chart-sound'), yy_data.sound_sections || [], yy_$('yy_admin-legend-sound'));
    yy_drawDonut(yy_$('yy_admin-chart-story'), yy_data.story_lock || [], yy_$('yy_admin-legend-story'));
  }

  async function yy_load() {
    var yy_res = await window.YY_ADMIN.request('/dashboard');
    if (!yy_res.ok || !yy_res.json || yy_res.json.code !== 0) {
      if (yy_res.status === 401) {
        window.YY_ADMIN.clearLogin();
        window.location.href = 'admin.html';
        return;
      }
      console.error('[后台] 仪表盘数据请求失败：', yy_res.json);
      window.YY_ADMIN.toast((yy_res.json && yy_res.json.message) || '统计数据加载失败');
      return;
    }

    yy_lastData = yy_res.json.data;
    yy_renderStats(yy_lastData.stats || {});
    yy_renderCharts(yy_lastData);

    var yy_time = new Date();
    yy_$('yy_admin-updated').textContent = '统计数据来自后端接口 · 更新于 ' +
      yy_time.toLocaleTimeString('zh-CN', { hour12: false }) + ' · 每分钟自动刷新';
    console.log('[后台] 仪表盘数据已更新：', yy_lastData.stats);
  }

  async function yy_init() {
    var yy_admin = await window.YY_ADMIN.requireAdmin();
    if (!yy_admin) return;

    yy_$('yy_admin-user-name').textContent = yy_admin.real_name || yy_admin.username || '管理员';
    window.YY_ADMIN.bindNav();

    await yy_load();

    yy_$('yy_admin-refresh').addEventListener('click', function () {
      window.YY_ADMIN.toast('正在刷新统计数据…');
      yy_load();
    });

    window.clearInterval(yy_refreshTimer);
    yy_refreshTimer = window.setInterval(yy_load, 60000);

    var yy_resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(yy_resizeTimer);
      yy_resizeTimer = window.setTimeout(function () {
        if (yy_lastData) yy_renderCharts(yy_lastData);
      }, 180);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_init);
  } else {
    yy_init();
  }
})();
