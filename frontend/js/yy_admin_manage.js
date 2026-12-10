/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：后台内容管理脚本
  说明：睡眠故事 / 冥想内容 / 声音场景的列表、搜索、分页、新增、编辑、删除
        - 所有请求经 yy_admin_common.js 统一携带管理员 token
        - 登录失效自动跳转登录页
*/
(function () {
  'use strict';

  var yy_esc = window.YY_ADMIN.esc;

  var yy_sectionLabels = {
    home: { rest: '高效休息术', repair: '深度修复身心', focus: '更专注，更高效' },
    med: { category: '分类', quote: '引言' },
    sound: { recent: '最近', fav: '收藏', popular: '最受欢迎' }
  };

  var yy_configs = {
    home: {
      title: '此刻页卡片',
      defaults: {
        title: '', sub_title: '', cover_img: 'images/scene-ocean.jpg', tag: '',
        duration: '', type: 'rest', sort: '0', is_show: '1'
      },
      columns: [
        { label: 'ID', render: function (yy_r) { return yy_r.id; } },
        { label: '标题', render: function (yy_r) { return '<span class="yy_admin-cell-title">' + yy_esc(yy_r.title) + '</span>'; } },
        { label: '副标题', render: function (yy_r) { return yy_esc(yy_r.sub_title || '-'); } },
        { label: '分组', render: function (yy_r) { return yy_badge(yy_sectionLabels.home[yy_r.type] || yy_r.type, 'on'); } },
        { label: '标签', render: function (yy_r) { return yy_esc(yy_r.tag || '-'); } },
        { label: '时长', render: function (yy_r) { return yy_esc(yy_r.duration || '-'); } },
        { label: '排序', render: function (yy_r) { return yy_r.sort; } },
        { label: '显示', render: function (yy_r) { return yy_r.is_show ? yy_badge('显示', 'on') : yy_badge('隐藏', 'off'); } }
      ],
      fields: [
        { name: 'title', label: '卡片标题', type: 'text', required: true, placeholder: '请输入卡片标题' },
        { name: 'type', label: '所在分组', type: 'select', options: [{ value: 'rest', label: '高效休息术' }, { value: 'repair', label: '深度修复身心' }, { value: 'focus', label: '更专注，更高效' }] },
        { name: 'cover_img', label: '封面图片', type: 'text', placeholder: '如 images/scene-ocean.jpg' },
        { name: 'sub_title', label: '副标题', type: 'text', placeholder: '如 轻休息' },
        { name: 'tag', label: '标签', type: 'text', placeholder: '如 专注' },
        { name: 'duration', label: '时长', type: 'text', placeholder: '如 25 分钟' },
        { name: 'sort', label: '排序', type: 'number', placeholder: '数字越小越靠前' },
        { name: 'is_show', label: '显示状态', type: 'select', options: [{ value: '1', label: '显示' }, { value: '0', label: '隐藏' }] }
      ]
    },
    story: {
      title: '睡眠故事',
      defaults: {
        title: '', cover_img: 'images/scene-night.jpg', duration: '', tag: '', intro: '',
        content: '', reader: '', is_lock: '0', sort: '0', is_show: '1'
      },
      columns: [
        { label: 'ID', render: function (yy_r) { return yy_r.id; } },
        { label: '标题', render: function (yy_r) { return '<span class="yy_admin-cell-title">' + yy_esc(yy_r.title) + '</span>'; } },
        { label: '时长', render: function (yy_r) { return yy_esc(yy_r.duration || '-'); } },
        { label: '标签', render: function (yy_r) { return yy_esc(yy_r.tag || '-'); } },
        { label: '朗读者', render: function (yy_r) { return yy_esc(yy_r.reader || '-'); } },
        { label: '内容状态', render: function (yy_r) { return yy_r.is_lock ? yy_badge('锁定', 'off') : yy_badge('免费', 'on'); } },
        { label: '排序', render: function (yy_r) { return yy_r.sort; } },
        { label: '显示', render: function (yy_r) { return yy_r.is_show ? yy_badge('显示', 'on') : yy_badge('隐藏', 'off'); } }
      ],
      fields: [
        { name: 'title', label: '故事标题', type: 'text', required: true, placeholder: '请输入故事标题' },
        { name: 'cover_img', label: '封面图片', type: 'text', placeholder: '如 images/scene-night.jpg' },
        { name: 'duration', label: '时长', type: 'text', placeholder: '如 18 分钟' },
        { name: 'tag', label: '标签', type: 'text', placeholder: '如 森林 · 睡前故事' },
        { name: 'reader', label: '朗读者', type: 'text', placeholder: '如 林知夏' },
        { name: 'sort', label: '排序', type: 'number', placeholder: '数字越小越靠前' },
        { name: 'is_lock', label: '是否锁定', type: 'select', options: [{ value: '1', label: '锁定内容' }, { value: '0', label: '免费内容' }] },
        { name: 'is_show', label: '显示状态', type: 'select', options: [{ value: '1', label: '显示' }, { value: '0', label: '隐藏' }] },
        { name: 'intro', label: '简介', type: 'text', full: true, placeholder: '一句话简介' },
        { name: 'content', label: '正文内容', type: 'textarea', full: true, placeholder: '请输入故事正文' }
      ]
    },
    med: {
      title: '冥想内容',
      defaults: {
        section: 'category', title: '', sub_title: '', cover_img: '', color: 'beige',
        quote_text: '', author: '', avatar_class: 'a1', sort: '0', is_show: '1'
      },
      columns: [
        { label: 'ID', render: function (yy_r) { return yy_r.id; } },
        { label: '类型', render: function (yy_r) { return yy_badge(yy_sectionLabels.med[yy_r.section] || yy_r.section, 'on'); } },
        {
          label: '标题 / 引言',
          render: function (yy_r) {
            var yy_text = yy_r.section === 'quote' ? yy_r.quote_text : yy_r.title;
            return '<span class="yy_admin-cell-title">' + yy_esc(yy_truncate(yy_text, 40)) + '</span>';
          }
        },
        {
          label: '副标题 / 作者',
          render: function (yy_r) {
            return yy_esc(yy_r.section === 'quote' ? (yy_r.author || '-') : (yy_r.sub_title || '-'));
          }
        },
        { label: '颜色', render: function (yy_r) { return yy_esc(yy_r.color || '-'); } },
        { label: '排序', render: function (yy_r) { return yy_r.sort; } },
        { label: '显示', render: function (yy_r) { return yy_r.is_show ? yy_badge('显示', 'on') : yy_badge('隐藏', 'off'); } }
      ],
      fields: [
        { name: 'section', label: '内容类型', type: 'select', options: [{ value: 'category', label: '分类入口' }, { value: 'quote', label: '引言' }] },
        { name: 'title', label: '分类名称', type: 'text', placeholder: '类型为分类时必填' },
        { name: 'sub_title', label: '副标题', type: 'text', placeholder: '分类副标题' },
        { name: 'color', label: '颜色标识', type: 'text', placeholder: '如 beige / green / q1' },
        { name: 'author', label: '引言作者', type: 'text', placeholder: '类型为引言时填写' },
        { name: 'avatar_class', label: '头像样式', type: 'text', placeholder: '如 a1 / a2 / a3' },
        { name: 'sort', label: '排序', type: 'number', placeholder: '数字越小越靠前' },
        { name: 'is_show', label: '显示状态', type: 'select', options: [{ value: '1', label: '显示' }, { value: '0', label: '隐藏' }] },
        { name: 'cover_img', label: '封面图片', type: 'text', full: true, placeholder: '可留空' },
        { name: 'quote_text', label: '引言内容', type: 'textarea', full: true, placeholder: '类型为引言时必填' }
      ]
    },
    sound: {
      title: '声音场景',
      defaults: {
        section: 'recent', title: '', cover_img: 'images/scene-rain.jpg', label: '声音场景',
        is_free: '1', is_vip: '0', sort: '0', is_show: '1'
      },
      columns: [
        { label: 'ID', render: function (yy_r) { return yy_r.id; } },
        { label: '场景', render: function (yy_r) { return yy_badge(yy_sectionLabels.sound[yy_r.section] || yy_r.section, 'on'); } },
        { label: '标题', render: function (yy_r) { return '<span class="yy_admin-cell-title">' + yy_esc(yy_r.title) + '</span>'; } },
        { label: '标签', render: function (yy_r) { return yy_esc(yy_r.label || '-'); } },
        { label: '免费', render: function (yy_r) { return yy_r.is_free ? yy_badge('免费', 'on') : yy_badge('付费', 'off'); } },
        { label: 'VIP', render: function (yy_r) { return yy_r.is_vip ? yy_badge('VIP', 'off') : yy_badge('普通', 'on'); } },
        { label: '排序', render: function (yy_r) { return yy_r.sort; } },
        { label: '显示', render: function (yy_r) { return yy_r.is_show ? yy_badge('显示', 'on') : yy_badge('隐藏', 'off'); } }
      ],
      fields: [
        { name: 'section', label: '场景位置', type: 'select', options: [{ value: 'recent', label: '最近' }, { value: 'fav', label: '收藏' }, { value: 'popular', label: '最受欢迎' }] },
        { name: 'title', label: '场景标题', type: 'text', required: true, placeholder: '请输入声音场景标题' },
        { name: 'cover_img', label: '封面图片', type: 'text', placeholder: '如 images/scene-rain.jpg' },
        { name: 'label', label: '标签', type: 'text', placeholder: '如 声音场景' },
        { name: 'is_free', label: '是否免费', type: 'select', options: [{ value: '1', label: '免费' }, { value: '0', label: '付费' }] },
        { name: 'is_vip', label: '是否 VIP', type: 'select', options: [{ value: '1', label: 'VIP 专享' }, { value: '0', label: '普通内容' }] },
        { name: 'sort', label: '排序', type: 'number', placeholder: '数字越小越靠前' },
        { name: 'is_show', label: '显示状态', type: 'select', options: [{ value: '1', label: '显示' }, { value: '0', label: '隐藏' }] }
      ]
    }
  };

  var yy_state = {
    entity: 'home',
    page: 1,
    pageSize: 8,
    keyword: '',
    total: 0,
    totalPages: 1,
    list: [],
    editId: null,
    deleteRow: null
  };

  function yy_$(yy_id) {
    return document.getElementById(yy_id);
  }

  function yy_badge(yy_text, yy_kind) {
    return '<span class="yy_admin-badge yy_admin-badge--' + yy_kind + '">' + yy_esc(yy_text) + '</span>';
  }

  function yy_truncate(yy_text, yy_max) {
    var yy_value = String(yy_text == null ? '' : yy_text);
    return yy_value.length > yy_max ? yy_value.slice(0, yy_max) + '…' : yy_value;
  }

  function yy_config() {
    return yy_configs[yy_state.entity];
  }

  /* ==================== 列表 ==================== */

  function yy_renderTable() {
    var yy_cfg = yy_config();
    var yy_thead = yy_$('yy_admin-thead');
    var yy_tbody = yy_$('yy_admin-tbody');
    var yy_colCount = yy_cfg.columns.length + 1;

    yy_thead.innerHTML = '<tr>' + yy_cfg.columns.map(function (yy_col) {
      return '<th>' + yy_esc(yy_col.label) + '</th>';
    }).join('') + '<th>操作</th></tr>';

    if (!yy_state.list.length) {
      yy_tbody.innerHTML = '<tr><td colspan="' + yy_colCount + '"><div class="yy_admin-empty">暂无数据，可尝试更换关键词或新增内容</div></td></tr>';
      return;
    }

    yy_tbody.innerHTML = yy_state.list.map(function (yy_row) {
      var yy_cells = yy_cfg.columns.map(function (yy_col) {
        return '<td>' + yy_col.render(yy_row) + '</td>';
      }).join('');
      return '<tr>' + yy_cells +
        '<td class="yy_admin-cell-actions">' +
        '<button class="yy_admin-btn yy_admin-btn--sm" type="button" data-act="edit" data-id="' + yy_row.id + '">编辑</button>' +
        '<button class="yy_admin-btn yy_admin-btn--sm yy_admin-btn--danger" type="button" data-act="del" data-id="' + yy_row.id + '">删除</button>' +
        '</td></tr>';
    }).join('');
  }

  function yy_renderPager() {
    var yy_pager = yy_$('yy_admin-pager');
    var yy_page = yy_state.page;
    var yy_totalPages = yy_state.totalPages;
    var yy_html = '<button class="yy_admin-page-btn" type="button" data-page="' + (yy_page - 1) + '"' +
      (yy_page <= 1 ? ' disabled' : '') + '>上一页</button>';

    var yy_start = Math.max(1, yy_page - 2);
    var yy_end = Math.min(yy_totalPages, yy_start + 4);
    yy_start = Math.max(1, yy_end - 4);

    for (var yy_i = yy_start; yy_i <= yy_end; yy_i++) {
      yy_html += '<button class="yy_admin-page-btn' + (yy_i === yy_page ? ' is-active' : '') +
        '" type="button" data-page="' + yy_i + '">' + yy_i + '</button>';
    }

    yy_html += '<button class="yy_admin-page-btn" type="button" data-page="' + (yy_page + 1) + '"' +
      (yy_page >= yy_totalPages ? ' disabled' : '') + '>下一页</button>';
    yy_html += '<span class="yy_admin-page-info">共 ' + yy_state.total + ' 条 · 第 ' + yy_page + ' / ' + yy_totalPages + ' 页</span>';

    yy_pager.innerHTML = yy_html;
    yy_$('yy_admin-total-badge').textContent = '共 ' + yy_state.total + ' 条';
  }

  function yy_renderTabs() {
    Array.prototype.forEach.call(document.querySelectorAll('#yy_admin-tabs .yy_admin-tab'), function (yy_tab) {
      yy_tab.classList.toggle('is-active', yy_tab.getAttribute('data-entity') === yy_state.entity);
    });
    yy_$('yy_admin-add').textContent = '新增' + yy_config().title;
  }

  async function yy_load() {
    var yy_tbody = yy_$('yy_admin-tbody');
    yy_tbody.innerHTML = '<tr><td colspan="' + (yy_config().columns.length + 1) +
      '"><div class="yy_admin-empty">正在加载数据…</div></td></tr>';

    var yy_query = '?page=' + yy_state.page + '&page_size=' + yy_state.pageSize;
    if (yy_state.keyword) yy_query += '&keyword=' + encodeURIComponent(yy_state.keyword);

    var yy_res = await window.YY_ADMIN.request('/' + yy_state.entity + yy_query);
    if (yy_res.status === 401) {
      window.YY_ADMIN.clearLogin();
      window.location.href = 'admin.html';
      return;
    }
    if (!yy_res.ok || !yy_res.json || yy_res.json.code !== 0) {
      console.error('[后台] 列表加载失败：', yy_res.json);
      yy_tbody.innerHTML = '<tr><td colspan="' + (yy_config().columns.length + 1) +
        '"><div class="yy_admin-empty">加载失败，请稍后重试</div></td></tr>';
      window.YY_ADMIN.toast((yy_res.json && yy_res.json.message) || '列表加载失败');
      return;
    }

    var yy_data = yy_res.json.data;
    yy_state.list = yy_data.list || [];
    yy_state.total = yy_data.total || 0;
    yy_state.totalPages = yy_data.total_pages || 1;
    yy_state.page = yy_data.page || 1;

    if (yy_state.page > yy_state.totalPages) {
      yy_state.page = yy_state.totalPages;
      return yy_load();
    }

    yy_renderTable();
    yy_renderPager();
    console.log('[后台] ' + yy_config().title + '列表已加载：' + yy_state.total + ' 条');
  }

  /* ==================== 新增 / 编辑弹窗 ==================== */

  function yy_fieldValue(yy_value) {
    if (yy_value === true) return '1';
    if (yy_value === false) return '0';
    return yy_value == null ? '' : String(yy_value);
  }

  function yy_fieldHTML(yy_field, yy_value) {
    var yy_cls = 'yy_admin-field' + (yy_field.full ? ' yy_admin-field--full' : '');
    var yy_label = '<label>' + yy_esc(yy_field.label) + (yy_field.required ? ' *' : '') + '</label>';
    var yy_val = yy_fieldValue(yy_value);

    if (yy_field.type === 'textarea') {
      return '<div class="' + yy_cls + '">' + yy_label +
        '<textarea class="yy_admin-textarea" name="' + yy_field.name + '" placeholder="' +
        yy_esc(yy_field.placeholder || '') + '">' + yy_esc(yy_val) + '</textarea></div>';
    }

    if (yy_field.type === 'select') {
      var yy_options = (yy_field.options || []).map(function (yy_opt) {
        return '<option value="' + yy_esc(yy_opt.value) + '"' +
          (String(yy_opt.value) === yy_val ? ' selected' : '') + '>' + yy_esc(yy_opt.label) + '</option>';
      }).join('');
      return '<div class="' + yy_cls + '">' + yy_label +
        '<select class="yy_admin-select" name="' + yy_field.name + '">' + yy_options + '</select></div>';
    }

    return '<div class="' + yy_cls + '">' + yy_label +
      '<input class="yy_admin-input" type="' + (yy_field.type || 'text') + '" name="' + yy_field.name +
      '" value="' + yy_esc(yy_val) + '" placeholder="' + yy_esc(yy_field.placeholder || '') + '"></div>';
  }

  function yy_openForm(yy_row) {
    var yy_cfg = yy_config();
    yy_state.editId = yy_row ? yy_row.id : null;

    yy_$('yy_admin-form-title').textContent = (yy_row ? '编辑' : '新增') + yy_cfg.title;
    yy_$('yy_admin-form').innerHTML = yy_cfg.fields.map(function (yy_field) {
      var yy_value = yy_row ? yy_row[yy_field.name] : yy_cfg.defaults[yy_field.name];
      return yy_fieldHTML(yy_field, yy_value);
    }).join('');

    yy_$('yy_admin-form-modal').hidden = false;
    var yy_first = yy_$('yy_admin-form').querySelector('input, select, textarea');
    if (yy_first) yy_first.focus();
  }

  function yy_closeForm() {
    yy_$('yy_admin-form-modal').hidden = true;
    yy_state.editId = null;
  }

  function yy_collectForm() {
    var yy_form = yy_$('yy_admin-form');
    var yy_data = {};
    yy_config().fields.forEach(function (yy_field) {
      var yy_el = yy_form.querySelector('[name="' + yy_field.name + '"]');
      yy_data[yy_field.name] = yy_el ? yy_el.value : '';
    });
    return yy_data;
  }

  async function yy_saveForm() {
    var yy_cfg = yy_config();
    var yy_data = yy_collectForm();

    for (var yy_i = 0; yy_i < yy_cfg.fields.length; yy_i++) {
      var yy_field = yy_cfg.fields[yy_i];
      if (yy_field.required && !String(yy_data[yy_field.name] || '').trim()) {
        window.YY_ADMIN.toast('请填写：' + yy_field.label);
        var yy_el = yy_$('yy_admin-form').querySelector('[name="' + yy_field.name + '"]');
        if (yy_el) yy_el.focus();
        return;
      }
    }

    var yy_btn = yy_$('yy_admin-form-save');
    yy_btn.disabled = true;
    yy_btn.textContent = '保存中…';

    var yy_url = '/' + yy_state.entity + (yy_state.editId ? '/' + yy_state.editId : '');
    var yy_res = await window.YY_ADMIN.request(yy_url, {
      method: yy_state.editId ? 'PUT' : 'POST',
      body: yy_data
    });

    yy_btn.disabled = false;
    yy_btn.textContent = '保存';

    if (yy_res.status === 401) {
      window.YY_ADMIN.clearLogin();
      window.location.href = 'admin.html';
      return;
    }
    if (!yy_res.ok || !yy_res.json || yy_res.json.code !== 0) {
      console.error('[后台] 保存失败：', yy_res.json);
      window.YY_ADMIN.toast((yy_res.json && yy_res.json.message) || '保存失败');
      return;
    }

    window.YY_ADMIN.toast(yy_res.json.message || '保存成功');
    yy_closeForm();
    yy_load();
  }

  /* ==================== 删除确认 ==================== */

  function yy_openConfirm(yy_row) {
    yy_state.deleteRow = yy_row;
    yy_$('yy_admin-confirm-text').textContent = '确定要删除「' + (yy_row.title || ('#' + yy_row.id)) + '」吗？';
    yy_$('yy_admin-confirm-modal').hidden = false;
  }

  function yy_closeConfirm() {
    yy_$('yy_admin-confirm-modal').hidden = true;
    yy_state.deleteRow = null;
  }

  async function yy_deleteConfirm() {
    if (!yy_state.deleteRow) return;
    var yy_row = yy_state.deleteRow;
    var yy_btn = yy_$('yy_admin-confirm-ok');
    yy_btn.disabled = true;
    yy_btn.textContent = '删除中…';

    var yy_res = await window.YY_ADMIN.request('/' + yy_state.entity + '/' + yy_row.id, { method: 'DELETE' });

    yy_btn.disabled = false;
    yy_btn.textContent = '确认删除';

    if (yy_res.status === 401) {
      window.YY_ADMIN.clearLogin();
      window.location.href = 'admin.html';
      return;
    }
    if (!yy_res.ok || !yy_res.json || yy_res.json.code !== 0) {
      window.YY_ADMIN.toast((yy_res.json && yy_res.json.message) || '删除失败');
      return;
    }

    window.YY_ADMIN.toast(yy_res.json.message || '删除成功');
    yy_closeConfirm();
    yy_load();
  }

  /* ==================== 事件绑定 ==================== */

  function yy_bindEvents() {
    // 标签切换
    yy_$('yy_admin-tabs').addEventListener('click', function (yy_event) {
      var yy_tab = yy_event.target.closest ? yy_event.target.closest('.yy_admin-tab') : null;
      if (!yy_tab) return;
      var yy_entity = yy_tab.getAttribute('data-entity');
      if (!yy_configs[yy_entity] || yy_entity === yy_state.entity) return;
      yy_state.entity = yy_entity;
      yy_state.page = 1;
      yy_state.keyword = '';
      yy_$('yy_admin-keyword').value = '';
      yy_renderTabs();
      yy_load();
    });

    // 搜索
    yy_$('yy_admin-search-form').addEventListener('submit', function (yy_event) {
      yy_event.preventDefault();
      yy_state.keyword = yy_$('yy_admin-keyword').value.trim();
      yy_state.page = 1;
      yy_load();
    });

    yy_$('yy_admin-reset').addEventListener('click', function () {
      yy_$('yy_admin-keyword').value = '';
      yy_state.keyword = '';
      yy_state.page = 1;
      yy_load();
    });

    // 分页
    yy_$('yy_admin-pager').addEventListener('click', function (yy_event) {
      var yy_btn = yy_event.target.closest ? yy_event.target.closest('[data-page]') : null;
      if (!yy_btn || yy_btn.disabled) return;
      var yy_page = parseInt(yy_btn.getAttribute('data-page'), 10);
      if (!yy_page || yy_page === yy_state.page) return;
      yy_state.page = yy_page;
      yy_load();
    });

    // 表格操作
    yy_$('yy_admin-tbody').addEventListener('click', function (yy_event) {
      var yy_btn = yy_event.target.closest ? yy_event.target.closest('button[data-act]') : null;
      if (!yy_btn) return;
      var yy_id = parseInt(yy_btn.getAttribute('data-id'), 10);
      var yy_row = yy_state.list.filter(function (yy_item) { return yy_item.id === yy_id; })[0];
      if (!yy_row) return;
      if (yy_btn.getAttribute('data-act') === 'edit') yy_openForm(yy_row);
      else yy_openConfirm(yy_row);
    });

    // 新增
    yy_$('yy_admin-add').addEventListener('click', function () {
      yy_openForm(null);
    });

    // 弹窗按钮
    yy_$('yy_admin-form-save').addEventListener('click', yy_saveForm);
    yy_$('yy_admin-form-cancel').addEventListener('click', yy_closeForm);
    yy_$('yy_admin-form-close').addEventListener('click', yy_closeForm);
    yy_$('yy_admin-confirm-cancel').addEventListener('click', yy_closeConfirm);
    yy_$('yy_admin-confirm-close').addEventListener('click', yy_closeConfirm);
    yy_$('yy_admin-confirm-ok').addEventListener('click', yy_deleteConfirm);

    // 点击遮罩关闭
    ['yy_admin-form-modal', 'yy_admin-confirm-modal'].forEach(function (yy_modalId) {
      yy_$(yy_modalId).addEventListener('click', function (yy_event) {
        if (yy_event.target === yy_event.currentTarget) {
          if (yy_modalId === 'yy_admin-form-modal') yy_closeForm();
          else yy_closeConfirm();
        }
      });
    });

    // Esc 关闭
    document.addEventListener('keydown', function (yy_event) {
      if (yy_event.key !== 'Escape') return;
      if (!yy_$('yy_admin-form-modal').hidden) yy_closeForm();
      if (!yy_$('yy_admin-confirm-modal').hidden) yy_closeConfirm();
    });
  }

  /* ==================== 初始化 ==================== */

  async function yy_init() {
    var yy_admin = await window.YY_ADMIN.requireAdmin();
    if (!yy_admin) return;

    yy_$('yy_admin-user-name').textContent = yy_admin.real_name || yy_admin.username || '管理员';
    window.YY_ADMIN.bindNav();
    yy_renderTabs();
    yy_bindEvents();
    yy_load();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_init);
  } else {
    yy_init();
  }
})();
