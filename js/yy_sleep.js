/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：潮汐「睡眠」标签页交互脚本
  说明：头图轮播、横向跟手拖动、标签胶囊、滚动入场、轻视差
*/
(function () {
  'use strict';

  var yy_$ = function (yy_id) {
    return document.getElementById(yy_id);
  };

  // 拖动结束后拦截一次误触点击
  var yy_suppressClick = false;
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

  /* ==================== 1. 头图轮播 ==================== */
  var yy_carouselApi = window.YY_API('/api/sleep/list');

  // 接口 title 与原有副标题的对应关系；新标题使用默认副标题
  var yy_slideSubMap = {
    '听声音的人': '跟随声音，用声音打开世界',
    '在海浪中放松': '让缓慢的潮声陪你安静下来',
    '走进雨夜': '听见雨落，慢慢进入睡眠',
    '森林里的呼吸': '在自然声中放下一天的疲惫'
  };

  // 静态兜底数据：接口失败时继续使用 4 张故事轮播
  var yy_slidesData = [
    { id: 1, title: '一棵杉树', sub: '在山谷里，一棵杉树站了很多年。', img: 'images/scene-forest.jpg', link: 'detail.html?id=1' },
    { id: 2, title: '月光落在海面上', sub: '让潮声把夜晚放慢。', img: 'images/scene-ocean.jpg', link: 'detail.html?id=2' },
    { id: 3, title: '雨夜来信', sub: '雨声里，有一封写给自己的信。', img: 'images/scene-rain.jpg', link: 'detail.html?id=3' },
    { id: 4, title: '深夜电台', sub: '城市安静下来以后，听一段低语。', img: 'images/scene-night.jpg', link: 'detail.html?id=4' }
  ];

  var yy_hero = yy_$('yy_sleep-hero');
  var yy_heroMedia = yy_$('yy_sleep-hero-media');
  var yy_heroText = yy_$('yy_sleep-hero-text');
  var yy_slideTitle = yy_$('yy_sleep-slide-title');
  var yy_slideSub = yy_$('yy_sleep-slide-sub');
  var yy_dotsWrap = yy_$('yy_sleep-dots');
  var yy_slideEls = Array.prototype.slice.call(document.querySelectorAll('.yy_sleep-slide'));
  var yy_slideIndex = 0;
  var yy_autoTimer = 0;
  var yy_textTimer = 0;
  var yy_carouselDrag = null;
  var yy_carouselMoved = false;

  function yy_buildDots() {
    yy_slidesData.forEach(function (yy_item, yy_i) {
      var yy_dot = document.createElement('button');
      yy_dot.className = 'yy_sleep-dot' + (yy_i === 0 ? ' is-active' : '');
      yy_dot.type = 'button';
      yy_dot.setAttribute('role', 'tab');
      yy_dot.setAttribute('aria-label', '第 ' + (yy_i + 1) + ' 张');
      yy_dot.addEventListener('click', function () {
        yy_goSlide(yy_i, true);
      });
      yy_dotsWrap.appendChild(yy_dot);
    });
  }

  function yy_updateDots() {
    Array.prototype.forEach.call(yy_dotsWrap.children, function (yy_dot, yy_i) {
      yy_dot.classList.toggle('is-active', yy_i === yy_slideIndex);
    });
  }

  function yy_goSlide(yy_next, yy_user) {
    if (yy_next === yy_slideIndex || yy_next < 0 || yy_next >= yy_slideEls.length) return;
    yy_slideIndex = yy_next;

    yy_slideEls.forEach(function (yy_el, yy_i) {
      yy_el.classList.toggle('is-active', yy_i === yy_slideIndex);
      yy_el.style.opacity = '';
    });

    // 文案淡出 → 换字 → 淡入
    window.clearTimeout(yy_textTimer);
    yy_heroText.classList.add('is-out');
    yy_textTimer = window.setTimeout(function () {
      yy_slideTitle.textContent = yy_slidesData[yy_slideIndex].title;
      yy_slideSub.textContent = yy_slidesData[yy_slideIndex].sub;
      yy_heroText.classList.remove('is-out');
    }, 190);

    yy_updateDots();
    if (yy_user) yy_restartAuto();
  }

  function yy_restartAuto() {
    window.clearInterval(yy_autoTimer);
    yy_autoTimer = window.setInterval(function () {
      yy_goSlide((yy_slideIndex + 1) % yy_slideEls.length, false);
    }, 4000);
  }

  function yy_carouselDown(yy_event) {
    if (yy_event.target.closest('button')) return;
    yy_carouselMoved = false;
    window.clearInterval(yy_autoTimer);
    yy_carouselDrag = {
      id: yy_event.pointerId,
      startX: yy_event.clientX,
      startY: yy_event.clientY,
      startIndex: yy_slideIndex,
      lock: null,
      dx: 0,
      lastX: yy_event.clientX,
      lastTime: performance.now(),
      vx: 0
    };
    window.addEventListener('pointermove', yy_carouselMove, { passive: false });
    window.addEventListener('pointerup', yy_carouselUp);
    window.addEventListener('pointercancel', yy_carouselUp);
  }

  function yy_carouselMove(yy_event) {
    if (!yy_carouselDrag || yy_event.pointerId !== yy_carouselDrag.id) return;
    var yy_dx = yy_event.clientX - yy_carouselDrag.startX;
    var yy_dy = yy_event.clientY - yy_carouselDrag.startY;

    if (!yy_carouselDrag.lock) {
      if (Math.abs(yy_dx) < 8 && Math.abs(yy_dy) < 8) return;
      yy_carouselDrag.lock = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
      yy_carouselMoved = true;
      if (yy_carouselDrag.lock === 'y') {
        yy_carouselCancel();
        return;
      }
    }
    if (yy_carouselDrag.lock !== 'x') return;

    yy_event.preventDefault();
    var yy_width = yy_hero.clientWidth;
    var yy_target = yy_dx < 0 ? yy_slideIndex + 1 : yy_slideIndex - 1;
    if (yy_target < 0 || yy_target >= yy_slideEls.length) yy_dx *= 0.35;

    var yy_progress = Math.min(1, Math.abs(yy_dx) / yy_width);
    var yy_now = performance.now();
    var yy_dt = yy_now - yy_carouselDrag.lastTime;
    if (yy_dt > 0) {
      yy_carouselDrag.vx = (yy_event.clientX - yy_carouselDrag.lastX) / yy_dt;
      yy_carouselDrag.lastX = yy_event.clientX;
      yy_carouselDrag.lastTime = yy_now;
    }
    yy_carouselDrag.dx = yy_dx;

    var yy_active = yy_slideEls[yy_slideIndex];
    yy_active.style.transform = 'translate3d(' + yy_dx * 0.35 + 'px,0,0)';
    if (yy_target >= 0 && yy_target < yy_slideEls.length) {
      var yy_nextEl = yy_slideEls[yy_target];
      yy_nextEl.style.opacity = String(yy_progress);
      yy_nextEl.style.zIndex = '2';
      yy_active.style.zIndex = '1';
    }
  }

  function yy_carouselUp() {
    if (!yy_carouselDrag) return;
    var yy_g = yy_carouselDrag;
    window.removeEventListener('pointermove', yy_carouselMove);
    window.removeEventListener('pointerup', yy_carouselUp);
    window.removeEventListener('pointercancel', yy_carouselUp);

    yy_slideEls.forEach(function (yy_el) {
      yy_el.style.transform = '';
      yy_el.style.zIndex = '';
    });

    if (yy_g.lock === 'x') {
      var yy_width = yy_hero.clientWidth;
      var yy_target = yy_g.dx < 0 ? yy_g.startIndex + 1 : yy_g.startIndex - 1;
      var yy_shouldSwitch =
        Math.abs(yy_g.dx) > yy_width * 0.18 || Math.abs(yy_g.vx) > 0.45;

      if (yy_shouldSwitch && yy_target >= 0 && yy_target < yy_slideEls.length) {
        // 清除临时的透明度，交给 CSS 过渡
        yy_slideEls.forEach(function (yy_el) {
          yy_el.style.opacity = '';
        });
        yy_goSlide(yy_target, true);
      } else {
        yy_slideEls.forEach(function (yy_el) {
          yy_el.style.opacity = '';
        });
        yy_restartAuto();
      }
    }
    yy_carouselDrag = null;
    yy_restartAuto();
  }

  function yy_carouselCancel() {
    if (!yy_carouselDrag) return;
    window.removeEventListener('pointermove', yy_carouselMove);
    window.removeEventListener('pointerup', yy_carouselUp);
    window.removeEventListener('pointercancel', yy_carouselUp);
    yy_slideEls.forEach(function (yy_el) {
      yy_el.style.transform = '';
      yy_el.style.opacity = '';
      yy_el.style.zIndex = '';
    });
    yy_carouselDrag = null;
  }

  /* ---------- 轮播图接口：请求、渲染与兜底 ---------- */

  function yy_renderSlides(yy_slides) {
    if (!yy_slides || !yy_slides.length) return;

    if (yy_carouselDrag) yy_carouselCancel();
    window.clearInterval(yy_autoTimer);
    window.clearTimeout(yy_textTimer);
    yy_heroText.classList.remove('is-out');

    yy_slidesData = yy_slides;

    var yy_frag = document.createDocumentFragment();
    yy_slides.forEach(function (yy_item, yy_i) {
      var yy_slide = document.createElement('div');
      yy_slide.className = 'yy_sleep-slide' + (yy_i === 0 ? ' is-active' : '');
      yy_slide.setAttribute('data-index', String(yy_i));

      var yy_bg = document.createElement('div');
      yy_bg.className = 'yy_sleep-slide-bg';
      yy_bg.style.backgroundImage = 'url("' + (yy_item.img || 'images/scene-night.jpg') + '")';

      yy_slide.appendChild(yy_bg);
      yy_frag.appendChild(yy_slide);
    });

    yy_heroMedia.innerHTML = '';
    yy_heroMedia.appendChild(yy_frag);
    yy_slideEls = Array.prototype.slice.call(yy_heroMedia.querySelectorAll('.yy_sleep-slide'));
    yy_slideIndex = 0;

    yy_slideTitle.textContent = yy_slides[0].title;
    yy_slideSub.textContent = yy_slides[0].sub || '让声音陪你慢慢入睡';

    yy_dotsWrap.innerHTML = '';
    yy_buildDots();
    yy_updateDots();
    yy_restartAuto();
  }

  async function yy_loadCarousel() {
    var yy_ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var yy_timer = window.setTimeout(function () {
      if (yy_ctrl) yy_ctrl.abort();
    }, 5000);

    try {
      var yy_res = await fetch(yy_carouselApi, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: yy_ctrl ? yy_ctrl.signal : undefined
      });

      if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);

      var yy_json = await yy_res.json();
      var yy_carousel = yy_json && yy_json.data && yy_json.data.carousel;
      if (!yy_json || yy_json.code !== 0 || !Array.isArray(yy_carousel) || !yy_carousel.length) {
        throw new Error('接口返回格式异常');
      }

      var yy_slides = yy_carousel.map(function (yy_item) {
        return {
          id: yy_item.id,
          title: yy_item.title || '睡眠故事',
          sub: yy_item.intro || yy_slideSubMap[yy_item.title] || '让声音陪你慢慢入睡',
          img: yy_item.cover_img || 'images/scene-night.jpg',
          link: 'detail.html?id=' + encodeURIComponent(yy_item.id),
          duration: yy_item.duration || '',
          tag: yy_item.tag || '',
          is_lock: !!yy_item.is_lock
        };
      });

      yy_renderSlides(yy_slides);
      console.log('[睡眠] 轮播接口渲染完成：' + yy_slides.length + ' 张');
    } catch (yy_err) {
      // 接口失败时保留页面原有静态轮播，不影响切换与自动播放
      console.error('[睡眠] 轮播接口请求失败，保留本地轮播：', yy_err);
    } finally {
      window.clearTimeout(yy_timer);
    }
  }

  /* ==================== 2. 横向跟手拖动 ==================== */
  function yy_enableScroller(yy_el) {
    var yy_state = null;
    var yy_raf = 0;

    function yy_maxScroll() {
      return Math.max(0, yy_el.scrollWidth - yy_el.clientWidth);
    }

    function yy_setOvershoot(yy_value) {
      yy_el.style.transition = 'none';
      yy_el.style.transform = 'translate3d(' + yy_value.toFixed(1) + 'px,0,0)';
    }

    function yy_releaseOvershoot() {
      yy_el.style.transition = 'transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1)';
      yy_el.style.transform = 'translate3d(0,0,0)';
    }

    function yy_inertia(yy_velocity) {
      window.cancelAnimationFrame(yy_raf);
      var yy_v = yy_velocity;
      function yy_step() {
        if (Math.abs(yy_v) < 0.04) {
          yy_raf = 0;
          return;
        }
        var yy_before = yy_el.scrollLeft;
        yy_el.scrollLeft = yy_before + yy_v * 16;
        yy_v *= 0.94;
        if (yy_el.scrollLeft === yy_before) {
          yy_raf = 0;
          return;
        }
        yy_raf = window.requestAnimationFrame(yy_step);
      }
      yy_raf = window.requestAnimationFrame(yy_step);
    }

    yy_el.addEventListener('pointerdown', function (yy_event) {
      if (yy_event.pointerType === 'mouse' && yy_event.button !== 0) return;
      yy_state = {
        id: yy_event.pointerId,
        startX: yy_event.clientX,
        startY: yy_event.clientY,
        startLeft: yy_el.scrollLeft,
        axis: null,
        moved: false,
        lastX: yy_event.clientX,
        lastTime: performance.now(),
        vx: 0
      };
      window.cancelAnimationFrame(yy_raf);
      yy_el.style.transition = 'none';
      window.addEventListener('pointermove', yy_onMove, { passive: false });
      window.addEventListener('pointerup', yy_onUp);
      window.addEventListener('pointercancel', yy_onUp);
    });

    function yy_onMove(yy_event) {
      if (!yy_state || yy_event.pointerId !== yy_state.id) return;
      var yy_dx = yy_event.clientX - yy_state.startX;
      var yy_dy = yy_event.clientY - yy_state.startY;

      if (!yy_state.axis) {
        if (Math.abs(yy_dx) < 6 && Math.abs(yy_dy) < 6) return;
        yy_state.axis = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
        if (yy_state.axis === 'y') {
          yy_onUp();
          return;
        }
      }
      if (yy_state.axis !== 'x') return;

      yy_event.preventDefault();
      yy_state.moved = true;

      var yy_target = yy_state.startLeft - yy_dx;
      var yy_max = yy_maxScroll();
      var yy_clamped = Math.max(0, Math.min(yy_max, yy_target));
      var yy_over = yy_target - yy_clamped;
      yy_el.scrollLeft = yy_clamped;
      yy_setOvershoot(yy_over * 0.3);

      var yy_now = performance.now();
      var yy_dt = yy_now - yy_state.lastTime;
      if (yy_dt > 0) {
        yy_state.vx = (yy_event.clientX - yy_state.lastX) / yy_dt;
        yy_state.lastX = yy_event.clientX;
        yy_state.lastTime = yy_now;
      }
    }

    function yy_onUp() {
      if (!yy_state) return;
      var yy_g = yy_state;
      yy_state = null;
      window.removeEventListener('pointermove', yy_onMove);
      window.removeEventListener('pointerup', yy_onUp);
      window.removeEventListener('pointercancel', yy_onUp);

      yy_releaseOvershoot();
      if (yy_g.axis === 'x' && Math.abs(yy_g.vx) > 0.04) {
        yy_inertia(-yy_g.vx);
      }
      if (yy_g.moved) {
        yy_suppressClick = true;
        window.setTimeout(function () {
          yy_suppressClick = false;
        }, 60);
      }
    }
  }

  /* ==================== 3. 分类标签胶囊 ==================== */
  var yy_tabsTrack = document.querySelector('.yy_sleep-tabs-track');
  var yy_tabPill = yy_$('yy_sleep-tab-pill');
  var yy_tabEls = Array.prototype.slice.call(document.querySelectorAll('.yy_sleep-tab'));

  function yy_moveTabPill(yy_tab) {
    yy_tabPill.style.width = yy_tab.offsetWidth + 'px';
    yy_tabPill.style.transform = 'translate3d(' + yy_tab.offsetLeft + 'px,0,0)';
  }

  function yy_initTabs() {
    var yy_active = yy_tabEls[0];
    yy_tabEls.forEach(function (yy_tab) {
      if (yy_tab.classList.contains('is-active')) yy_active = yy_tab;
      yy_tab.addEventListener('click', function () {
        yy_tabEls.forEach(function (yy_other) {
          yy_other.classList.remove('is-active');
        });
        yy_tab.classList.add('is-active');
        yy_moveTabPill(yy_tab);
        yy_tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    });
    yy_moveTabPill(yy_active);
  }

  /* ==================== 4. 最近 / 收藏 ==================== */
  var yy_subtabsWrap = yy_$('yy_sleep-subtabs');
  var yy_subtabEls = Array.prototype.slice.call(document.querySelectorAll('.yy_sleep-subtab'));
  var yy_subLine = yy_$('yy_sleep-subtabs-line');
  var yy_listPanels = Array.prototype.slice.call(document.querySelectorAll('[data-list-panel]'));

  function yy_moveSubLine(yy_tab) {
    var yy_wrapRect = yy_subtabsWrap.getBoundingClientRect();
    var yy_rect = yy_tab.getBoundingClientRect();
    yy_subLine.style.width = Math.max(24, yy_rect.width * 0.62) + 'px';
    yy_subLine.style.transform =
      'translate3d(' + (yy_rect.left - yy_wrapRect.left + yy_rect.width * 0.19) + 'px,0,0)';
  }

  function yy_initSubtabs() {
    yy_subtabEls.forEach(function (yy_tab) {
      yy_tab.addEventListener('click', function () {
        if (yy_tab.classList.contains('is-active')) return;
        yy_subtabEls.forEach(function (yy_other) {
          yy_other.classList.remove('is-active');
        });
        yy_tab.classList.add('is-active');
        yy_moveSubLine(yy_tab);

        var yy_target = yy_tab.getAttribute('data-list');
        yy_listPanels.forEach(function (yy_panel) {
          var yy_active = yy_panel.getAttribute('data-list-panel') === yy_target;
          yy_panel.classList.toggle('is-active', yy_active);
        });
      });
    });
    var yy_activeTab = yy_subtabEls[0];
    yy_subtabEls.forEach(function (yy_tab) {
      if (yy_tab.classList.contains('is-active')) yy_activeTab = yy_tab;
    });
    yy_moveSubLine(yy_activeTab);
  }

  /* ==================== 5. 滚动入场 / 视差 ==================== */
  function yy_initReveal() {
    var yy_items = Array.prototype.slice.call(document.querySelectorAll('.yy_sleep-reveal'));
    if (!('IntersectionObserver' in window)) {
      yy_items.forEach(function (yy_el) {
        yy_el.classList.add('is-in');
      });
      return;
    }
    var yy_observer = new IntersectionObserver(
      function (yy_entries) {
        yy_entries.forEach(function (yy_entry) {
          if (!yy_entry.isIntersecting) return;
          yy_entry.target.classList.add('is-in');
          yy_observer.unobserve(yy_entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    yy_items.forEach(function (yy_el) {
      yy_observer.observe(yy_el);
    });
  }

  function yy_initParallax() {
    var yy_ticking = false;
    function yy_update() {
      yy_ticking = false;
      var yy_offset = Math.min(window.scrollY * 0.16, 48);
      yy_heroMedia.style.transform = 'translate3d(0,' + yy_offset.toFixed(1) + 'px,0)';
    }
    window.addEventListener(
      'scroll',
      function () {
        if (yy_ticking) return;
        yy_ticking = true;
        window.requestAnimationFrame(yy_update);
      },
      { passive: true }
    );
  }

  /* ==================== 6. 按压 / 导航 / 提示 ==================== */
  var yy_toastEl = yy_$('yy_sleep-toast');
  var yy_toastTimer = 0;

  function yy_toast(yy_msg) {
    yy_toastEl.textContent = yy_msg;
    yy_toastEl.classList.add('is-show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('is-show');
    }, 1800);
  }

  function yy_initNav() {
    var yy_navItems = Array.prototype.slice.call(document.querySelectorAll('.yy_sleep-nav-item'));
    yy_navItems.forEach(function (yy_item) {
      yy_item.addEventListener('click', function () {
        var yy_label = yy_item.getAttribute('data-nav');
        // 高亮始终对应当前页面：此刻、睡眠、冥想、声音均由 yy_route.js 统一转场跳转
        if (yy_label === '此刻' || yy_label === '睡眠' || yy_label === '冥想' || yy_label === '声音') return;
        yy_toast('「' + yy_label + '」页面暂未开放');
      });
    });
  }

  /* ==================== 7. 卡片点击绑定（接口渲染后可重复调用） ==================== */
  function yy_bindCardActions() {
    Array.prototype.forEach.call(document.querySelectorAll('.yy_sleep-tool'), function (yy_btn) {
      if (yy_btn.getAttribute('data-yy-card-bound') === '1') return;
      yy_btn.setAttribute('data-yy-card-bound', '1');
      yy_btn.addEventListener('click', function () {
        yy_toast(yy_btn.textContent.trim() + ' · 演示');
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.yy_sleep-sound, .yy_sleep-media, .yy_sleep-grid-card'), function (yy_card) {
      if (yy_card.getAttribute('data-yy-card-bound') === '1') return;
      yy_card.setAttribute('data-yy-card-bound', '1');
      yy_card.addEventListener('click', function () {
        var yy_name = yy_card.querySelector('h3');
        if (!yy_name) return;
        yy_toast('「' + yy_name.textContent + '」演示中');
      });
    });
  }

  /* 供睡眠页列表接口渲染完成后重新绑定卡片点击 */
  window.yy_sleep_rebindCards = yy_bindCardActions;

  /* ==================== 8. 初始化 ==================== */
  function yy_init() {
    yy_buildDots();
    yy_restartAuto();

    yy_hero.addEventListener('pointerdown', yy_carouselDown);

    yy_hero.addEventListener('click', function (yy_event) {
      if (yy_event.target.closest && yy_event.target.closest('button, a')) return;

      if (yy_carouselMoved) {
        yy_carouselMoved = false;
        return;
      }

      var yy_slide = yy_slidesData[yy_slideIndex];
      if (yy_slide && yy_slide.id) {
        window.location.href = 'detail.html?id=' + encodeURIComponent(yy_slide.id);
      }
    });

    // 请求轮播接口；失败时保留上面的静态轮播
    yy_loadCarousel();

    Array.prototype.forEach.call(document.querySelectorAll('[data-yy-scroll]'), function (yy_el) {
      yy_enableScroller(yy_el);
    });

    yy_initTabs();
    yy_initSubtabs();
    yy_initReveal();
    yy_initParallax();
    yy_initNav();

    // 交互按钮
    yy_$('yy_sleep-search').addEventListener('click', function () {
      window.location.href = 'search.html';
    });
    yy_$('yy_sleep-avatar').addEventListener('click', function () {
      window.location.href = 'user.html';
    });
    yy_bindCardActions();
    document.querySelector('.yy_sleep-plus-btn').addEventListener('click', function () {
      yy_toast('潮汐 Plus 暂未开放');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.yy_sleep-link'), function (yy_link) {
      yy_link.addEventListener('click', function () {
        yy_toast('「' + yy_link.textContent.trim() + '」暂未开放');
      });
    });

    window.addEventListener('resize', function () {
      yy_moveTabPill(document.querySelector('.yy_sleep-tab.is-active'));
      yy_moveSubLine(document.querySelector('.yy_sleep-subtab.is-active'));
    });

    console.log('[睡眠] 页面初始化完成', {
      轮播数: yy_slideEls.length,
      横向滚动区: document.querySelectorAll('[data-yy-scroll]').length
    });
  }

  yy_init();
})();
