/* =========================================================
   文脉 · 外国文学史答题要点背诵
   原文提示 / 主动回忆 / 逐条核对 / 掌握度自评
   不生成改写要点，不编记忆口诀。
   ========================================================= */
(function () {
  'use strict';

  const DATA = window.WENMAI_RECITE || null;
  const NODES = DATA && Array.isArray(DATA.nodes) ? DATA.nodes.slice() : [];
  const PARTS = DATA && Array.isArray(DATA.parts) ? DATA.parts : [];
  const NODE_BY_ID = new Map(NODES.map((node) => [node.id, node]));
  const AVAILABLE = !!(DATA && NODES.length);
  const TOTAL = NODES.length;
  const TOTAL_POINTS = NODES.reduce((sum, node) => sum + (Array.isArray(node.points) ? node.points.length : 0), 0);
  const STORE_KEY = 'wenmai-recite-state-v1';
  const MODES = ['cue', 'blind', 'full'];
  const STATUSES = ['again', 'fuzzy', 'known'];
  const STATUS_META = {
    'new': { label: '尚未评估', pill: '待背诵' },
    again: { label: '还没记住', pill: '还没记住' },
    fuzzy: { label: '有点模糊', pill: '有点模糊' },
    known: { label: '已经记住', pill: '已记住' }
  };
  const MODE_META = {
    cue: { label: '提示回想', hint: '原文开头', instruction: '先看每条原文的开头，在心里把后面的内容补全，再点开原文逐条核对。' },
    blind: { label: '遮住全文', hint: '凭标题复述', instruction: '先合上原文，按节标题回忆各条要点；能说出来后再点开，逐条核对。' },
    full: { label: '通读核对', hint: '显示完整原文', instruction: '完整通读本节要点，重点核对定义、代表作家作品与艺术特征；读熟后切换“遮住全文”自测。' }
  };
  const ICONS = {
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5m6 6-6-6 6-6"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-13.7-4.7L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 13.7 4.7L21 14.5M21 20v-5.5h-5.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>'
  };
  function icon(name, extra) {
    return '<svg class="icon' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESC_MAP[c]); }
  function pad(num) { return String(num).padStart(2, '0'); }
  function truncate(text, max) {
    const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max).trimEnd() + '…' : s;
  }
  function route(id) { return '#/recite/' + encodeURIComponent(id); }

  function freshState() {
    return { version: 1, status: {}, lastId: null, mode: 'cue' };
  }
  function normalize(raw) {
    const base = freshState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.status && typeof raw.status === 'object') {
      for (const [id, status] of Object.entries(raw.status)) {
        if (NODE_BY_ID.has(id) && STATUSES.includes(status)) base.status[id] = status;
      }
    }
    if (NODE_BY_ID.has(raw.lastId)) base.lastId = raw.lastId;
    if (MODES.includes(raw.mode)) base.mode = raw.mode;
    return base;
  }
  let storageOK = true;
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return normalize(raw ? JSON.parse(raw) : null);
    } catch (err) {
      storageOK = false;
      return freshState();
    }
  }
  let state = load();
  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      storageOK = true;
    } catch (err) {
      storageOK = false;
    }
    try { document.dispatchEvent(new CustomEvent('wenmai-recite-change')); } catch (err) { /* older browsers */ }
  }
  function statusOf(id) { return state.status[id] || 'new'; }
  function progress() {
    const counts = { 'new': 0, again: 0, fuzzy: 0, known: 0 };
    for (const node of NODES) counts[statusOf(node.id)] += 1;
    return {
      total: TOTAL, totalPoints: TOTAL_POINTS, known: counts.known, fuzzy: counts.fuzzy, again: counts.again,
      unrated: counts['new'], marked: TOTAL - counts['new'], pending: counts.again + counts.fuzzy,
      percent: TOTAL ? Math.round(counts.known / TOTAL * 100) : 0
    };
  }
  function firstWith(status) { return NODES.find((node) => statusOf(node.id) === status) || null; }
  function storageNote() {
    return storageOK ? '已自动保存在本机。' : '浏览器未允许本机存储，标记仅在当前页面保留。';
  }
  function pageFoot() {
    return '<footer class="page-foot">文脉 · 外国文学史答题要点背诵　|　严格据随附笔记与答题要点手册整理，只做原文回想与核对</footer>';
  }
  function paint(html) {
    const view = document.getElementById('view');
    if (!view) return null;
    view.onclick = null;
    view.onchange = null;
    view.oninput = null;
    view.onkeydown = null;
    view.innerHTML = html;
    return view;
  }

  /* ---------- 首页入口、侧栏计数 ---------- */
  function homePortal() {
    if (!AVAILABLE) return '';
    const p = progress();
    const last = state.lastId ? NODE_BY_ID.get(state.lastId) : null;
    const first = NODES[0];
    const note = p.marked
      ? (p.pending ? '已记住 ' + p.known + ' 节，还有 ' + p.pending + ' 节待巩固。' : '已记住 ' + p.known + ' 节，继续保持。')
      : '还没有标记进度，先选一节开始。';
    return '<section class="rc-home" aria-labelledby="rc-home-title">' +
      '<div class="rc-home-copy">' +
        '<p class="rc-home-kicker">背诵专项 · 外国文学史</p>' +
        '<h2 id="rc-home-title">把答题要点，<em>一条一条记牢。</em></h2>' +
        '<p class="rc-home-desc">严格按随附笔记的范围，把 ' + p.total + ' 个知识节点、' + p.totalPoints + ' 条要点做成独立的背诵板块。原文怎样写，就怎样记：先回想，再核对，最后如实标记。</p>' +
        '<div class="rc-home-facts"><span>' + icon('book') + p.total + ' 个知识节点</span><span>' + icon('layers') + p.totalPoints + ' 条原文要点</span><span>' + icon('refresh') + '提示回想 · 遮住全文 · 通读核对</span></div>' +
        '<div class="rc-home-actions"><a class="rc-btn-gold" href="#/recite">' + icon('book') + '进入背诵馆' + icon('arrowRight') + '</a>' +
          (last
            ? '<a class="rc-home-continue" href="' + route(last.id) + '" title="' + esc('继续上次：' + pad(last.n) + ' ' + last.title) + '">继续上次 · ' + pad(last.n) + ' ' + esc(truncate(last.title, 25)) + icon('arrowRight') + '</a>'
            : '<a class="rc-home-continue" href="' + route(first.id) + '">从第 ' + pad(first.n) + ' 节开始' + icon('arrowRight') + '</a>') +
        '</div>' +
      '</div>' +
      '<aside class="rc-home-side" aria-label="背诵进度">' +
        '<div class="rc-home-progress-top"><span>已记牢进度</span><b>' + p.percent + '%</b></div>' +
        '<div class="rc-bar" role="progressbar" aria-label="已记牢的知识节点比例" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p.percent + '"><span style="width:' + p.percent + '%"></span></div>' +
        '<p class="rc-home-side-note">已记牢 ' + p.known + ' / ' + p.total + ' 节。' + note + '</p>' +
        '<div class="rc-home-stats"><div><b>' + p.known + '</b><span>已记牢</span></div><div><b>' + p.pending + '</b><span>待巩固</span></div><div><b>' + p.unrated + '</b><span>未开始</span></div></div>' +
      '</aside>' +
    '</section>';
  }

  /* ---------- 背诵馆总览 ---------- */
  function directoryItemHTML(node, part, chapter) {
    const st = statusOf(node.id);
    const search = [pad(node.n), node.title, part.label, part.title, chapter.title, node.pages || '', node.summary || '', (node.points || []).join(' ')].join(' ').toLocaleLowerCase('zh-CN');
    const pages = node.pages ? '笔记 p.' + node.pages + ' · ' : '';
    return '<a class="rc-dir-item is-' + st + '" data-recite-item data-status="' + st + '" data-rc-search="' + esc(search) + '" href="' + route(node.id) + '">' +
      '<span class="rc-dir-num">' + pad(node.n) + '</span>' +
      '<span class="rc-dir-main"><strong>' + esc(node.title) + '</strong><small>' + esc(pages + (node.points || []).length + ' 条要点') + '</small></span>' +
      '<span class="rc-status-pill is-' + st + '"><i class="rc-dot rc-dot-' + st + '"></i>' + STATUS_META[st].pill + '</span>' +
    '</a>';
  }
  function directoryHTML() {
    return PARTS.map((part) => {
      let count = 0, pointCount = 0;
      const chapters = (part.chapters || []).map((chapter) => {
        const items = (chapter.nodes || []).map((id) => {
          const node = NODE_BY_ID.get(id);
          if (!node) return '';
          count += 1;
          pointCount += (node.points || []).length;
          return directoryItemHTML(node, part, chapter);
        }).join('');
        return '<section class="rc-chapter"><h3 class="rc-chapter-title">' + esc(chapter.title) + '</h3>' + items + '</section>';
      }).join('');
      return '<details class="rc-part" data-recite-part open>' +
        '<summary><span class="rc-part-toggle" aria-hidden="true"></span><span class="rc-part-label">' + esc(part.label) + '</span><h2 class="rc-part-title">' + esc(part.title) + '</h2><span class="rc-part-count">' + count + ' 节 · ' + pointCount + ' 条要点</span></summary>' +
        '<div class="rc-part-body"><div class="rc-chapters">' + chapters + '</div></div>' +
      '</details>';
    }).join('');
  }
  function applyDirectoryFilter() {
    const view = document.getElementById('view');
    if (!view) return;
    const input = view.querySelector('#rc-search');
    const directory = view.querySelector('#rc-directory');
    const counter = view.querySelector('#rc-result-count');
    const empty = view.querySelector('#rc-empty');
    if (!input || !directory || !counter || !empty) return;
    const q = input.value.trim().toLocaleLowerCase('zh-CN');
    const filter = view.getAttribute('data-rc-filter') || 'all';
    let visible = 0;
    directory.querySelectorAll('[data-recite-part]').forEach((part) => {
      let anyPart = false;
      part.querySelectorAll('.rc-chapter').forEach((chapter) => {
        let anyChapter = false;
        chapter.querySelectorAll('[data-recite-item]').forEach((item) => {
          const st = item.getAttribute('data-status');
          const filterMatch = filter === 'all' || (filter === 'todo' ? st !== 'known' : st === 'known');
          const searchMatch = !q || (item.getAttribute('data-rc-search') || '').includes(q);
          const show = filterMatch && searchMatch;
          item.hidden = !show;
          if (show) { anyChapter = true; visible += 1; }
        });
        chapter.hidden = !anyChapter;
        if (anyChapter) anyPart = true;
      });
      part.hidden = !anyPart;
      if (anyPart && (q || filter !== 'all')) part.open = true;
    });
    counter.innerHTML = '<b>' + visible + '</b> 个节点';
    empty.hidden = visible > 0;
    directory.hidden = visible === 0;
  }
  function bindList(view) {
    view.onclick = (e) => {
      const btn = e.target.closest('[data-rc-filter]');
      if (!btn) return;
      const filter = btn.getAttribute('data-rc-filter');
      if (!['all', 'todo', 'known'].includes(filter)) return;
      view.setAttribute('data-rc-filter', filter);
      view.querySelectorAll('[data-rc-filter]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      applyDirectoryFilter();
    };
    view.oninput = (e) => { if (e.target && e.target.id === 'rc-search') applyDirectoryFilter(); };
  }
  function renderList() {
    if (!AVAILABLE) return renderUnavailable();
    const p = progress();
    const last = state.lastId ? NODE_BY_ID.get(state.lastId) : null;
    const weak = firstWith('again') || firstWith('fuzzy');
    const unrated = firstWith('new');
    const primary = last || weak || unrated || NODES[0];
    let primaryLabel = last ? '继续上次 · 第 ' + pad(last.n) + ' 节' : (weak ? '先巩固 · 第 ' + pad(weak.n) + ' 节' : (unrated ? '从第 ' + pad(unrated.n) + ' 节开始' : '再复习第 01 节'));
    let secondary = '';
    if (weak && weak.id !== primary.id) secondary = '<a class="rc-btn rc-btn-soft" href="' + route(weak.id) + '">' + icon('refresh') + '先巩固 · 第 ' + pad(weak.n) + ' 节（' + STATUS_META[statusOf(weak.id)].label + '）</a>';
    else if (unrated && unrated.id !== primary.id) secondary = '<a class="rc-btn rc-btn-soft" href="' + route(unrated.id) + '">' + icon('book') + '下一节未评估 · 第 ' + pad(unrated.n) + ' 节</a>';
    const actionNote = p.marked ? '已评估 ' + p.marked + ' / ' + p.total + ' 节；优先安排“还没记住”和“有点模糊”的节点。' : '共 ' + p.total + ' 节。学完一节，记得在页底如实标记掌握程度。';
    const html = '<div class="rc-page theme-waiguo-wenxue rc-list-page" data-rc-filter="all">' +
      '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/subject/waiguo-wenxue">外国文学史</a><span class="sep">/</span><span>背诵专项</span></nav>' +
      '<header class="rc-hero">' +
        '<div class="rc-hero-main"><span class="rc-seal" aria-hidden="true">诵</span><div><p class="rc-kicker">背诵专项 · 笔记限定版</p><h1>外国文学史 · 答题要点背诵</h1>' +
          '<p class="rc-hero-desc">只背随附笔记范围内的答题要点。每一节都从标题开始，先主动回想，再回到手册原文逐条核对，最后如实标记掌握程度。把“看过”练成“能说出”。</p>' +
          '<div class="rc-tags"><span class="rc-tag rc-tag-gold">' + p.total + ' 个知识节点</span><span class="rc-tag">' + p.totalPoints + ' 条手册原文要点</span><span class="rc-tag">按笔记原序编排</span></div>' +
        '</div></div>' +
        '<aside class="rc-progress-panel" aria-label="背诵进度">' +
          '<div class="rc-progress-main"><div class="rc-ring" style="--p:' + p.percent + '%"><b>' + p.percent + '%</b></div><div class="rc-progress-copy"><span>已记牢的节点</span><strong>' + p.known + ' / ' + p.total + ' 节</strong><small>另有 ' + p.marked + ' 节已评估 · 标记自动保存</small></div></div>' +
          '<div class="rc-progress-minus"><div><b>' + p.known + '</b><span><i class="rc-dot rc-dot-known"></i>已记住</span></div><div><b>' + p.fuzzy + '</b><span><i class="rc-dot rc-dot-fuzzy"></i>有点模糊</span></div><div><b>' + p.again + '</b><span><i class="rc-dot rc-dot-again"></i>还没记住</span></div></div>' +
        '</aside>' +
      '</header>' +
      '<div class="rc-actionbar"><a class="rc-btn rc-btn-solid" href="' + route(primary.id) + '">' + icon(last ? 'play' : 'book') + primaryLabel + icon('arrowRight') + '</a>' + secondary + '<span class="rc-actionbar-note">' + esc(actionNote) + '</span></div>' +
      '<div class="rc-directory-head"><div class="rc-directory-title"><h2>背诵目录</h2><p>按答题要点手册的十编原序排列。展开一编，选一节开始；也可以直接搜索作品、人物或概念。</p></div><span class="rc-result-count" id="rc-result-count" aria-live="polite"><b>' + p.total + '</b> 个节点</span></div>' +
      '<div class="rc-directory-tools">' +
        '<label class="rc-search">' + icon('search') + '<input id="rc-search" type="search" autocomplete="off" placeholder="搜索节点、作家、作品、概念…" aria-label="搜索背诵节点"></label>' +
        '<div class="rc-filters" role="group" aria-label="按掌握状态筛选">' +
          '<button type="button" class="rc-filter is-active" data-rc-filter="all" aria-pressed="true">全部 <span class="rc-filter-count">' + p.total + '</span></button>' +
          '<button type="button" class="rc-filter" data-rc-filter="todo" aria-pressed="false">待巩固 <span class="rc-filter-count">' + (p.total - p.known) + '</span></button>' +
          '<button type="button" class="rc-filter" data-rc-filter="known" aria-pressed="false">已记牢 <span class="rc-filter-count">' + p.known + '</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="rc-empty" id="rc-empty" hidden><b>没有找到匹配的节点</b>换一个关键词，或点“全部”查看所有要点。</div>' +
      '<div id="rc-directory">' + directoryHTML() + '</div>' +
      pageFoot() + '</div>';
    document.title = '背诵专项 · 外国文学史 · 文脉';
    const view = paint(html);
    if (view) bindList(view);
  }

  /* ---------- 单节背诵 ---------- */
  function buildCue(text) {
    const s = String(text || '').trim();
    if (!s) return '';
    let raw = '';
    const firstEnd = s.search(/[。！？]/);
    if (firstEnd >= 0) {
      const tail = s.slice(firstEnd + 1).replace(/^[”’）】」』"']+/, '');
      if (tail.length > 0) raw = s.slice(0, firstEnd + 1);
    }
    if (!raw) {
      const clause = s.match(/^(.{2,}?)(?:[，；：]|——)/);
      if (clause) raw = clause[1];
    }
    raw = raw.replace(/[。！？；：，]+[”’）】」』"']*$/, '').trim();
    if (!raw || raw.length >= s.length) return '';
    if (raw.length > 68) {
      raw = raw.slice(0, 68);
      const cut = Math.max(raw.lastIndexOf('，'), raw.lastIndexOf('；'), raw.lastIndexOf('：'), raw.lastIndexOf('、'));
      if (cut >= 24) raw = raw.slice(0, cut);
      raw = raw.replace(/[，、；：、“‘《（(]+$/, '').trim();
    }
    if (raw.length < 4) return '';
    return raw + '……';
  }
  function pointHTML(text, index, mode) {
    const number = pad(index + 1);
    const full = '<span class="rc-point-full">' + esc(text) + '</span>';
    if (mode === 'full') {
      return '<article class="rc-point is-revealed is-full" data-rc-point="' + index + '"><span class="rc-point-num" aria-hidden="true">' + number + '</span>' + full + '</article>';
    }
    let lead, leadClass = '', tag;
    if (mode === 'cue') {
      const cue = buildCue(text);
      if (cue) {
        tag = '原文开头';
        lead = esc(cue);
      } else {
        tag = '回想';
        lead = '先回忆这条要点的完整表述';
        leadClass = ' is-blind';
      }
    } else {
      tag = '全文已遮住';
      lead = '先在心里说一遍，再点开原文核对。';
      leadClass = ' is-blind';
    }
    return '<article class="rc-point" data-rc-point="' + index + '">' +
      '<span class="rc-point-num" aria-hidden="true">' + number + '</span>' +
      '<button type="button" class="rc-point-reveal" data-rc-reveal-point="' + index + '" aria-expanded="false" aria-label="展开并核对第 ' + (index + 1) + ' 条要点原文">' +
        '<span class="rc-point-cue"><span class="rc-cue-tag' + (mode === 'blind' ? ' is-blind' : '') + '">' + tag + '</span><span class="rc-point-lead' + leadClass + '">' + lead + '</span><span class="rc-reveal-hint rc-hint-closed">点开核对原文</span></span>' +
        full +
        '<span class="rc-reveal-hint rc-hint-open">点击收起</span>' +
      '</button>' +
    '</article>';
  }
  function outlineHTML(node) {
    const part = PARTS[node.part];
    if (!part) return '';
    const open = typeof window !== 'undefined' && window.innerWidth > 1160 ? ' open' : '';
    let items = '';
    for (const chapter of (part.chapters || [])) {
      items += '<div class="rc-outline-chapter">' + esc(chapter.title) + '</div>';
      for (const id of (chapter.nodes || [])) {
        const n = NODE_BY_ID.get(id);
        if (!n) continue;
        const st = statusOf(n.id);
        const current = n.id === node.id;
        items += '<a class="rc-outline-link' + (current ? ' is-current' : '') + '" href="' + route(n.id) + '" data-rc-outline-id="' + esc(n.id) + '"' + (current ? ' aria-current="page"' : '') + '><span class="rc-outline-link-num">' + pad(n.n) + '</span><span class="rc-outline-link-title">' + esc(n.title) + '</span><i class="rc-dot rc-dot-' + st + '"></i></a>';
      }
    }
    return '<details class="rc-outline"' + open + '>' +
      '<summary><span class="rc-outline-kicker">本编目录</span><span class="rc-outline-title">' + esc(part.label + ' · ' + part.title) + '</span></summary>' +
      '<div class="rc-outline-part">' + esc(part.tag || part.title) + '</div>' + items +
      '<a class="rc-outline-all" href="#/recite">查看全部 ' + TOTAL + ' 节 ' + icon('arrowRight') + '</a>' +
    '</details>';
  }
  function assessmentNote(id) {
    const st = statusOf(id);
    if (st === 'new') return '当前状态：<b>尚未评估</b>。按真实情况选择即可，' + storageNote();
    if (st === 'again') return '当前状态：<b>还没记住</b>。先把要点重新过一遍，下一次会优先安排本节复习。' + storageNote();
    if (st === 'fuzzy') return '当前状态：<b>有点模糊</b>。建议切到“遮住全文”再自测一遍，找出记不稳的地方。' + storageNote();
    return '当前状态：<b>已经记住</b>。隔一段时间再回来，用“遮住全文”复核一遍。' + storageNote();
  }
  function statusButtonHTML(status, title, desc) {
    return '<button type="button" class="rc-status-btn" data-rc-status="' + status + '" aria-pressed="false"><strong>' + title + '</strong><small>' + desc + '</small></button>';
  }
  function renderNode(id, opts) {
    if (!AVAILABLE) return renderUnavailable();
    const node = NODE_BY_ID.get(id);
    if (!node) {
      document.title = '未找到背诵节点 · 文脉';
      paint('<div class="rc-page theme-waiguo-wenxue"><nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/recite">背诵专项</a><span class="sep">/</span><span>未找到</span></nav><section class="card empty-state" style="margin-top:20px"><div class="empty-glyph">' + icon('book') + '</div><h3>没有找到这一节</h3><p>背诵节点可能不在当前手册版本里。回到目录，重新选择一节吧。</p><a class="btn btn-primary" href="#/recite">' + icon('arrowLeft') + '返回背诵目录</a></section></div>');
      return;
    }
    const idx = NODES.findIndex((n) => n.id === id);
    const nodeNumber = NODES.indexOf(node) + 1;
    const prev = idx > 0 ? NODES[idx - 1] : null;
    const next = idx >= 0 && idx < TOTAL - 1 ? NODES[idx + 1] : null;
    const part = PARTS[node.part] || { label: '', title: '', chapters: [] };
    const chapter = part.chapters && part.chapters[node.chapter] ? part.chapters[node.chapter] : { title: '' };
    const points = Array.isArray(node.points) ? node.points : [];
    const mode = MODES.includes(state.mode) ? state.mode : 'cue';
    const p = progress();
    const st = statusOf(id);
    if (state.lastId !== id) {
      state.lastId = id;
      persist();
    }
    const modes = MODES.map((m) =>
      '<button type="button" class="rc-mode-btn' + (mode === m ? ' is-active' : '') + '" data-rc-mode="' + m + '" aria-pressed="' + (mode === m ? 'true' : 'false') + '"><span>' + MODE_META[m].label + '</span><small>' + MODE_META[m].hint + '</small></button>'
    ).join('');
    const guide = '<div class="rc-study-guide"><p class="rc-guide-copy"><b>怎样背</b><span>' + MODE_META[mode].instruction + '</span></p>' +
      (mode !== 'full' ? '<button type="button" class="rc-expand-all" data-rc-reveal-all aria-pressed="false">全部展开</button>' : '') + '</div>';
    const pointsHTML = points.map((text, i) => pointHTML(text, i, mode)).join('');
    const related = Array.isArray(node.related) && node.related.length
      ? '<section class="rc-related" aria-label="配套练习"><p class="rc-related-title">配套练习 · 背完去题库自测<a href="#/practice/waiguo-wenxue">去题库 ' + icon('arrowRight') + '</a></p><div class="rc-related-list">' + node.related.map((r) => '<span class="rc-related-item">' + esc(r.prompt || '') + '</span>').join('') + '</div></section>'
      : '';
    const html = '<div class="rc-page theme-waiguo-wenxue rc-node-page">' +
      '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/recite">背诵专项</a><span class="sep">/</span><span>第 ' + pad(node.n) + ' 节</span></nav>' +
      '<header class="rc-node-head">' +
        '<div class="rc-node-head-main"><p class="rc-node-position">' + esc(part.label + ' · ' + part.title) + '<span>／ ' + esc(chapter.title) + '</span></p><h1>' + esc(node.title) + '</h1>' +
          (node.summary ? '<p class="rc-node-summary">' + esc(node.summary) + '</p>' : '') +
          '<div class="rc-node-meta"><span class="rc-meta-points">' + points.length + ' 条答题要点</span>' + (node.pages ? '<span>笔记 p.' + esc(node.pages) + '</span>' : '') + '<span>第 ' + pad(node.n) + ' / ' + TOTAL + ' 节</span></div>' +
        '</div>' +
        '<div class="rc-node-aside"><span>全馆已记牢</span><strong><span data-rc-known style="display:inline">' + p.known + '</span><em> / ' + TOTAL + ' 节</em></strong><div class="rc-bar"><span data-rc-overall-bar style="width:' + p.percent + '%"></span></div><small data-rc-overall-note>' + p.percent + '% · 标记自动保存</small></div>' +
      '</header>' +
      '<div class="rc-study-layout">' +
        '<aside aria-label="本编目录">' + outlineHTML(node) + '</aside>' +
        '<main class="rc-study-main">' +
          '<section class="rc-study-card" aria-label="背诵要点">' +
            '<div class="rc-study-top"><div><p class="rc-kicker">原文逐条背诵 · 第 ' + pad(node.n) + ' 节</p><h2>先回想，再核对原文。</h2></div><div class="rc-mode-switch" role="group" aria-label="选择背诵方式">' + modes + '</div></div>' +
            guide +
            '<div class="rc-points">' + pointsHTML + '</div>' +
          '</section>' +
          '<section class="rc-assess" aria-label="掌握程度自评">' +
            '<p class="rc-kicker">第三步 · 给自己的掌握程度一个准确标记</p><h2>这一节，现在记住了多少？</h2>' +
            '<p class="rc-assess-intro">按真实情况选择，不必等全部背熟才标记。没有记住的节点会排在复习优先位置，引导你回头重背。</p>' +
            '<div class="rc-status-options">' +
              statusButtonHTML('again', '还没记住', '想不起来，需尽快重背') +
              statusButtonHTML('fuzzy', '有点模糊', '能说大意，细节还不够稳') +
              statusButtonHTML('known', '已经记住', '能脱稿说清每条要点') +
            '</div>' +
            '<p class="rc-assess-note" aria-live="polite" data-rc-assess-note>' + assessmentNote(id) + '</p>' +
          '</section>' +
          related +
          '<nav class="rc-node-nav" aria-label="相邻知识节点">' +
            (prev ? '<a class="rc-node-step prev" href="' + route(prev.id) + '"><small>← 上一节 · ' + pad(prev.n) + '</small><strong>' + esc(prev.title) + '</strong></a>' : '<span class="rc-node-step is-empty" aria-hidden="true"></span>') +
            '<a class="rc-node-back" href="#/recite">' + icon('layers') + '返回 ' + TOTAL + ' 节目录</a>' +
            (next ? '<a class="rc-node-step next" href="' + route(next.id) + '"><small>下一节 · ' + pad(next.n) + ' →</small><strong>' + esc(next.title) + '</strong></a>' : '<span class="rc-node-step is-empty" aria-hidden="true"></span>') +
          '</nav>' +
        '</main>' +
      '</div>' +
      pageFoot() + '</div>';
    document.title = '第 ' + pad(node.n) + ' 节 · ' + node.title + ' · 背诵 · 文脉';
    const view = paint(html);
    if (view) {
      bindNode(view, id);
      syncAssessment(view, id);
    }
    if (opts && typeof opts.scrollY === 'number') window.scrollTo(0, opts.scrollY);
  }

  /* ---------- 单节交互 ---------- */
  function updateExpandAll(view) {
    if (!view) return;
    const button = view.querySelector('[data-rc-reveal-all]');
    if (!button) return;
    const points = Array.from(view.querySelectorAll('.rc-point'));
    const allRevealed = points.length > 0 && points.every((point) => point.classList.contains('is-revealed'));
    button.textContent = allRevealed ? '全部收起' : '全部展开';
    button.setAttribute('aria-pressed', allRevealed ? 'true' : 'false');
  }
  function setPointRevealed(article, revealed) {
    if (!article) return;
    article.classList.toggle('is-revealed', revealed);
    const btn = article.querySelector('[data-rc-reveal-point]');
    if (!btn) return;
    btn.setAttribute('aria-expanded', revealed ? 'true' : 'false');
    const n = Number(btn.getAttribute('data-rc-reveal-point')) + 1;
    btn.setAttribute('aria-label', (revealed ? '收起' : '展开并核对') + '第 ' + n + ' 条要点原文');
  }
  function syncAssessment(view, id) {
    if (!view) return;
    const st = statusOf(id);
    view.querySelectorAll('[data-rc-status]').forEach((btn) => {
      const on = btn.getAttribute('data-rc-status') === st;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const note = view.querySelector('[data-rc-assess-note]');
    if (note) note.innerHTML = assessmentNote(id);
    const p = progress();
    const known = view.querySelector('[data-rc-known]');
    if (known) known.textContent = String(p.known);
    const bar = view.querySelector('[data-rc-overall-bar]');
    if (bar) bar.style.width = p.percent + '%';
    const overall = view.querySelector('[data-rc-overall-note]');
    if (overall) overall.textContent = p.percent + '% · 标记自动保存';
    const dot = view.querySelector('[data-rc-outline-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"] .rc-dot');
    if (dot) dot.className = 'rc-dot rc-dot-' + st;
  }
  function markStatus(view, id, status) {
    if (!NODE_BY_ID.has(id) || !STATUSES.includes(status)) return;
    if (statusOf(id) === status) delete state.status[id];
    else state.status[id] = status;
    persist();
    syncAssessment(view, id);
  }
  function bindNode(view, id) {
    view.onclick = (e) => {
      const modeBtn = e.target.closest('[data-rc-mode]');
      if (modeBtn) {
        const m = modeBtn.getAttribute('data-rc-mode');
        if (!MODES.includes(m) || state.mode === m) return;
        const scrollY = window.scrollY;
        state.mode = m;
        persist();
        renderNode(id, { scrollY });
        return;
      }
      const reveal = e.target.closest('[data-rc-reveal-point]');
      if (reveal) {
        const article = reveal.closest('.rc-point');
        const next = !article.classList.contains('is-revealed');
        setPointRevealed(article, next);
        updateExpandAll(view);
        return;
      }
      const all = e.target.closest('[data-rc-reveal-all]');
      if (all) {
        const points = Array.from(view.querySelectorAll('.rc-point'));
        const currentlyAll = points.length > 0 && points.every((point) => point.classList.contains('is-revealed'));
        points.forEach((point) => setPointRevealed(point, !currentlyAll));
        updateExpandAll(view);
        return;
      }
      const statusBtn = e.target.closest('[data-rc-status]');
      if (statusBtn) {
        markStatus(view, id, statusBtn.getAttribute('data-rc-status'));
      }
    };
  }

  function renderUnavailable() {
    document.title = '背诵数据未加载 · 文脉';
    paint('<div class="rc-page theme-waiguo-wenxue"><nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>背诵专项</span></nav><section class="card empty-state" style="margin-top:20px"><div class="empty-glyph">' + icon('book') + '</div><h3>背诵数据还没有加载</h3><p>请确认 recite-data.js、recite.js 与 recite.css 和本页在同一目录，并且随整站一起保存。</p><a class="btn btn-primary" href="#/">' + icon('arrowLeft') + '返回首页</a></section></div>');
  }

  function exportState() {
    return { version: 1, status: Object.assign({}, state.status), lastId: state.lastId, mode: state.mode };
  }
  function importState(raw) {
    state = normalize(raw);
    persist();
  }
  function reset() {
    state = freshState();
    persist();
  }
  function getState() { return { status: Object.assign({}, state.status), lastId: state.lastId, mode: state.mode }; }

  window.WenmaiRecite = {
    available: AVAILABLE, progress, homePortal, renderList, renderNode,
    exportState, importState, reset, getState
  };
})();
