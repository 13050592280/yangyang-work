/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash
  四页轻量 SPA 的「路由与转场」公共脚本：
  1) 底部导航 / 站内链接点击 → 360ms 柔和转场（旧页淡出 + 缩放 0.995 + 下移 6px）后再跳转；
  2) 进入新页面时执行对称的淡入回位；
  3) 记录并恢复各页面的滚动位置；
  4) 转场期间把根节点内 position:fixed 的元素临时转成绝对定位，
     避免根节点 transform 改变包含块导致导航栏、迷你播放条跳位。
  仅依赖原生 JavaScript，无框架。
*/
(function () {
  'use strict';

  /* ==================== 路由逻辑 ==================== */

  // 各页面的路由根节点（与页面主容器一一对应）
  var YY_ROOT_SELECTOR = '.yy_app, .yy_sleep-app, .yy_med-app, .yy_snd-app';
  // data-nav 文案 → 目标页面
  var YY_PAGE_MAP = {
    '此刻': 'index.html',
    '睡眠': 'sleep.html',
    '冥想': 'meditation.html',
    '声音': 'sound.html'
  };
  var YY_TRANSITION_MS = 380;
  var YY_BUSY = false;
  var YY_STYLE_ID = 'yy-route-style';

  function yy_pageKey() {
    var yy_name = location.pathname.split('/').pop();
    return yy_name || 'index.html';
  }

  function yy_root() {
    return document.querySelector(YY_ROOT_SELECTOR);
  }

  /* 转场样式：由脚本注入，四个页面共享一份，无需改动各自的 CSS 文件 */
  function yy_injectStyle() {
    if (document.getElementById(YY_STYLE_ID)) return;
    var yy_css = [
      '.yy_route-leave{',
      '  opacity:0;',
      '  transform:translateY(6px) scale(0.995);',
      '  transition:opacity ' + YY_TRANSITION_MS + 'ms cubic-bezier(.22,1,.36,1),',
      '             transform ' + YY_TRANSITION_MS + 'ms cubic-bezier(.22,1,.36,1);',
      '  will-change:opacity,transform;',
      '}',
      '.yy_route-enter{',
      '  animation:yy_routeIn ' + YY_TRANSITION_MS + 'ms cubic-bezier(.22,1,.36,1) both;',
      '}',
      '@keyframes yy_routeIn{',
      '  from{opacity:0;transform:translateY(6px) scale(.995);}',
      '  to{opacity:1;transform:none;}',
      '}',
      '@media (prefers-reduced-motion:reduce){',
      '  .yy_route-leave{transform:none;transition:opacity ' + YY_TRANSITION_MS + 'ms linear;}',
      '  .yy_route-enter{animation-name:yy_routeInFade;}',
      '  @keyframes yy_routeInFade{from{opacity:0}to{opacity:1}}',
      '}'
    ].join('');
    var yy_style = document.createElement('style');
    yy_style.id = YY_STYLE_ID;
    yy_style.textContent = yy_css;
    document.head.appendChild(yy_style);
  }

  /* 把根节点内 position:fixed 的元素临时改成绝对定位并记录原样式 */
  function yy_holdFixed(yy_rootEl) {
    var yy_held = [];
    var yy_nodes = yy_rootEl.querySelectorAll('*');
    for (var i = 0; i < yy_nodes.length; i++) {
      var yy_el = yy_nodes[i];
      if (getComputedStyle(yy_el).position !== 'fixed') continue;
      // 跳过已经被固定元素包裹的后代，避免重复换算
      var yy_nested = false;
      for (var j = 0; j < yy_held.length; j++) {
        if (yy_held[j].el.contains(yy_el)) { yy_nested = true; break; }
      }
      if (yy_nested) continue;

      var yy_rect = yy_el.getBoundingClientRect();
      // 绝对定位的偏移基准是根节点的内边距框，按相对值换算，居中布局同样成立
      var yy_rootRect = yy_rootEl.getBoundingClientRect();
      var yy_style = yy_el.style;
      yy_held.push({
        el: yy_el,
        position: yy_style.position,
        top: yy_style.top,
        left: yy_style.left,
        right: yy_style.right,
        bottom: yy_style.bottom,
        width: yy_style.width
      });
      yy_style.position = 'absolute';
      yy_style.top = (yy_rect.top - yy_rootRect.top) + 'px';
      yy_style.left = (yy_rect.left - yy_rootRect.left) + 'px';
      yy_style.right = 'auto';
      yy_style.bottom = 'auto';
      yy_style.width = yy_rect.width + 'px';
    }
    return yy_held;
  }

  function yy_releaseFixed(yy_held) {
    for (var i = 0; i < yy_held.length; i++) {
      var yy_h = yy_held[i];
      yy_h.el.style.position = yy_h.position;
      yy_h.el.style.top = yy_h.top;
      yy_h.el.style.left = yy_h.left;
      yy_h.el.style.right = yy_h.right;
      yy_h.el.style.bottom = yy_h.bottom;
      yy_h.el.style.width = yy_h.width;
    }
  }

  function yy_saveScroll() {
    try {
      sessionStorage.setItem('yy_scroll_' + yy_pageKey(), String(window.scrollY || 0));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function yy_restoreScroll() {
    var yy_saved = 0;
    try {
      yy_saved = parseInt(sessionStorage.getItem('yy_scroll_' + yy_pageKey()) || '0', 10) || 0;
    } catch (e) { yy_saved = 0; }
    if (yy_saved > 0) window.scrollTo(0, yy_saved);
    return yy_saved;
  }

  /* 执行页面切换：先淡出当前页，再跳转目标页 */
  function yy_routeTo(yy_href) {
    if (YY_BUSY || !yy_href) return;
    var yy_current = yy_pageKey();
    if (yy_href === yy_current) return;

    YY_BUSY = true;
    yy_saveScroll();

    var yy_rootEl = yy_root();
    if (!yy_rootEl) {
      location.href = yy_href;
      return;
    }

    // 转场：根节点淡出 + 轻微缩放下移；固定元素先固化位置，避免跳位
    yy_holdFixed(yy_rootEl);
    yy_rootEl.classList.add('yy_route-leave');
    window.setTimeout(function () {
      location.href = yy_href;
    }, YY_TRANSITION_MS);
  }

  /* 进入页面：恢复滚动位置 + 对称淡入回位 */
  function yy_enter() {
    var yy_rootEl = yy_root();
    if (!yy_rootEl) return;
    yy_injectStyle();

    var yy_userScrolled = false;
    var yy_inTransition = false;
    function yy_markScroll() { yy_userScrolled = true; }
    window.addEventListener('wheel', yy_markScroll, { passive: true });
    window.addEventListener('touchmove', yy_markScroll, { passive: true });

    /* 延迟到本轮 DOMContentLoaded 回调之后再执行：
       页面脚本（渲染模块、轮播等）也在 DOMContentLoaded 里注册，
       必须等内容渲染完再恢复滚动，否则文档还很矮会被夹到错误位置 */
    var yy_want = 0;
    window.setTimeout(function () {
      if (!yy_userScrolled) yy_want = yy_restoreScroll();

      yy_inTransition = true;
      var yy_held = yy_holdFixed(yy_rootEl);
      yy_rootEl.classList.add('yy_route-enter');
      window.setTimeout(function () {
        yy_rootEl.classList.remove('yy_route-enter');
        yy_releaseFixed(yy_held);
        yy_inTransition = false;
      }, YY_TRANSITION_MS + 60);
    }, 0);

    // 图片加载后文档高度变化时再校正一次；首次访问（无记录）不做任何滚动
    window.addEventListener('load', function () {
      if (yy_userScrolled || yy_inTransition || yy_want <= 0) return;
      if (Math.abs(window.scrollY - yy_want) > 2) yy_restoreScroll();
    });
  }

  /* ==================== 手势 / 路由逻辑：统一拦截站内跳转 ==================== */
  function yy_initRouting() {
    yy_injectStyle();

    document.addEventListener('click', function (yy_event) {
      if (yy_event.defaultPrevented || yy_event.button !== 0) return;
      if (yy_event.metaKey || yy_event.ctrlKey || yy_event.shiftKey || yy_event.altKey) return;

      var yy_target = yy_event.target;
      var yy_el = yy_target && yy_target.closest
        ? yy_target.closest('[data-nav], a[data-yy-route]')
        : null;
      if (!yy_el) return;

      var yy_href = yy_el.getAttribute('href');
      if (!yy_href || yy_href === '#') {
        yy_href = YY_PAGE_MAP[yy_el.getAttribute('data-nav')];
      }
      if (!yy_href) return;

      yy_event.preventDefault();
      yy_routeTo(yy_href);
    }, false);

    // 离开页面（含浏览器返回/前进）时记录滚动位置
    window.addEventListener('pagehide', yy_saveScroll);
  }

  function yy_init() {
    yy_initRouting();
    yy_enter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_init);
  } else {
    yy_init();
  }

  // 暴露给各页面脚本按需调用（例如迷你按钮跳转）
  window.yy_routeTo = yy_routeTo;
})();
