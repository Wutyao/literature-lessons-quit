/* =========================================================
   文脉 · 四科文学研习站
   纯原生 JavaScript · 离线运行 · 学习记录保存在本机
   ========================================================= */
(function () {
  'use strict';

  const RAW = window.WENMAI_DATA || { subjects: [] };
  const SUBJECTS = Array.isArray(RAW.subjects) ? RAW.subjects : [];
  const SUBJECT_MAP = new Map(SUBJECTS.map((s) => [s.id, s]));
  const NODE_CTX = new Map();
  const QUESTION_CTX = new Map();
  const Q_BY_ID = new Map();
  const ALL_QUESTIONS = [];
  const SUBJECT_NODES = new Map();
  const SUBJECT_QIDS = new Map();
  const NODE_QIDS = new Map();

  const TYPE_META = {
    single: { label: '单项选择题', short: '单选' },
    multiple: { label: '多项选择题', short: '多选' },
    judge: { label: '判断题', short: '判断' },
    fill: { label: '填空题', short: '填空' },
    term: { label: '名词解释', short: '名解' },
    short: { label: '简答题', short: '简答' },
    analysis: { label: '分析题', short: '分析' },
    essay: { label: '论述题', short: '论述' },
    translate: { label: '直译题', short: '直译' },
    compare: { label: '比较题', short: '比较' },
    material: { label: '材料分析题', short: '材料' },
    gloss: { label: '解释词义并指出本义', short: '释词' },
    meaning: { label: '古今义与词义发展', short: '古今义' },
    flex: { label: '词类活用', short: '活用' },
    func: { label: '虚词用法', short: '虚词' },
    punctuate: { label: '标点并翻译', short: '标点翻译' }
  };
  const TYPE_ORDER = ['single', 'multiple', 'judge', 'fill', 'term', 'short', 'gloss', 'meaning', 'flex', 'func', 'translate', 'punctuate', 'analysis', 'compare', 'material', 'essay'];
  const OBJECTIVE = new Set(['single', 'multiple', 'judge', 'fill']);
  const CHOICE = new Set(['single', 'multiple', 'judge']);
  const SUBJECTIVE = new Set(['term', 'short', 'analysis', 'essay', 'translate', 'compare', 'material', 'gloss', 'meaning', 'flex', 'func', 'punctuate']);
  const DIFF_LABEL = { 1: '基础', 2: '进阶', 3: '拔高' };

  const SUBJECT_META = {
    'gudai-hanyu': { glyph: '汉', number: '壹', kind: '语言学 · 小学', routeColor: '#9d3c2d' },
    'gudai-wenxue': { glyph: '古', number: '贰', kind: '中国文学 · 古代', routeColor: '#3c6656' },
    'xiandai-wenxue': { glyph: '现', number: '叁', kind: '中国文学 · 现代', routeColor: '#375e7e' },
    'waiguo-wenxue': { glyph: '外', number: '肆', kind: '世界文学 · 中外', routeColor: '#765079' }
  };
  const BRANCH_COLORS = {
    'gudai-hanyu': ['#9d3c2d', '#b06a3c', '#80604b', '#985159', '#72614a', '#aa593e'],
    'gudai-wenxue': ['#3c6656', '#58806a', '#5c8074', '#7f7648', '#a05d44', '#547187'],
    'xiandai-wenxue': ['#375e7e', '#557894', '#4f7890', '#7b6793', '#9c604b', '#4f8a83'],
    'waiguo-wenxue': ['#765079', '#3e7188', '#4f8265', '#a27738', '#a95b50', '#536a9a']
  };

  /* ---------- 图标 ---------- */
  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10M9.5 19.5V14h5v5.5"/>',
    map: '<path d="M3.5 6h6v5h-6zM14.5 3h6v5h-6zM14.5 16h6v5h-6z"/><path d="M9.5 8.5h2c1.2 0 2-.8 2-2v0M11.5 8.5v8.8h3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4M4 20l4-1"/>',
    chart: '<path d="M4 19V9m6 10V5m6 14v-7m4 7H2"/>',
    bookmark: '<path d="M6.5 3.5h11v17l-5.5-3.7-5.5 3.7v-17Z"/><path d="m9.5 9 5 5m0-5-5 5"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.8.84-4.2 4.1 1 5.8L12 16.9l-5.2 2.74 1-5.8-4.2-4.1 5.8-.84L12 3.6Z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.3 13.4a7.7 7.7 0 0 0 0-2.8l2-1.5-2-3.4-2.4.9a7.4 7.4 0 0 0-2.4-1.4L14 2.6h-4l-.5 2.6a7.4 7.4 0 0 0-2.4 1.4l-2.4-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 2.8l-2 1.5 2 3.4 2.4-.9a7.4 7.4 0 0 0 2.4 1.4l.5 2.6h4l.5-2.6a7.4 7.4 0 0 0 2.4-1.4l2.4.9 2-3.4-2-1.5Z"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.7 4.7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    fit: '<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    left: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    arrowUp: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    check: '<path d="m4.5 12.5 5 5L20 6.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    starSmall: '<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8L12 4Z"/>',
    printer: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.4 8.2A7.4 7.4 0 0 1 18.8 6L20 12M17.6 15.8A7.4 7.4 0 0 1 5.2 18L4 12"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 19h16"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 19h16"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.2"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r=".7"/>',
    bookmarkFill: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
    minus: '<path d="M5 12h14"/>',
    pen: '<path d="M4 20h4l11-11-4-4L4 16v4ZM13.5 6.5l4 4"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/>'
  };
  function icon(name, extraClass) {
    const cls = 'icon' + (extraClass ? ' ' + extraClass : '');
    return '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- 通用工具 ---------- */
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ESC_MAP[c]); }
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function isNum(n) { return typeof n === 'number' && Number.isFinite(n); }
  function formatNumber(n) { return Number(n || 0).toLocaleString('zh-CN'); }
  function truncate(text, max) {
    const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max).trimEnd() + '…' : s;
  }
  function escapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function arrayShuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function typeLabel(type) { return (TYPE_META[type] || { label: type || '题目' }).label; }
  function typeShort(type) { return (TYPE_META[type] || { short: type || '题' }).short; }
  function subjectMeta(id) { return SUBJECT_META[id] || { glyph: '文', number: '·', kind: '文学研习', routeColor: '#9d3c2d' }; }
  function themeClass(id) { return SUBJECT_MAP.has(id) ? 'theme-' + id : 'theme-mixed'; }
  function formatRelative(ts) {
    if (!ts) return '刚刚';
    const diff = Math.max(0, Date.now() - ts);
    const minute = 60000, hour = 3600000, day = 86400000;
    if (diff < minute) return '刚刚';
    if (diff < hour) return Math.floor(diff / minute) + ' 分钟前';
    if (diff < day) return Math.floor(diff / hour) + ' 小时前';
    if (diff < day * 2) return '昨天';
    const d = new Date(ts);
    const now = new Date();
    if (d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日';
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function formatDateTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------- 建索引 ---------- */
  function indexData() {
    for (const subject of SUBJECTS) {
      const nodes = [];
      const applyNode = (node, parent, depth, topId, topIndex) => {
        if (!node || !node.id) return;
        const ctx = {
          node, subject, depth,
          parentId: parent ? parent.id : null,
          ancestors: parent ? parent.ancestors.concat(parent.id) : [],
          path: parent ? parent.path.concat(node.title) : [node.title],
          topId: topId || null,
          topIndex: typeof topIndex === 'number' ? topIndex : -1
        };
        NODE_CTX.set(node.id, ctx);
        nodes.push(node);
        NODE_QIDS.set(node.id, []);
        const children = Array.isArray(node.children) ? node.children : [];
        children.forEach((child, i) => {
          const nextTopId = depth === 0 ? child.id : topId;
          const nextTopIndex = depth === 0 ? i : ctx.topIndex;
          applyNode(child, ctx, depth + 1, nextTopId, nextTopIndex);
        });
      };
      if (subject.root) applyNode(subject.root, null, 0, null, -1);
      const qList = Array.isArray(subject.questions) ? subject.questions : [];
      subject.questions = qList;
      SUBJECT_NODES.set(subject.id, nodes);
      SUBJECT_QIDS.set(subject.id, qList.map((q) => q.id));
      for (const q of qList) {
        if (!q || !q.id) continue;
        const nodeCtx = NODE_CTX.get(q.section) || null;
        const qctx = { q, subject, nodeCtx };
        QUESTION_CTX.set(q.id, qctx);
        Q_BY_ID.set(q.id, q);
        ALL_QUESTIONS.push(q);
        if (nodeCtx) {
          NODE_QIDS.get(nodeCtx.node.id).push(q.id);
          for (const anc of nodeCtx.ancestors) {
            if (NODE_QIDS.has(anc)) NODE_QIDS.get(anc).push(q.id);
          }
        }
      }
    }
  }
  indexData();

  /* ---------- 本地存储 ---------- */
  const STORE_KEY = 'wenmai-study-state-v1';
  let storageOK = true;
  let storageWarned = false;
  function freshState() {
    return { version: 1, records: {}, ui: { expanded: {}, selected: {}, zoom: {} }, activeSession: null };
  }
  function sanitizeRecord(rec) {
    if (!rec || typeof rec !== 'object') return null;
    return {
      attempts: Math.max(0, Number(rec.attempts) || 0),
      correct: Math.max(0, Number(rec.correct) || 0),
      wrong: Math.max(0, Number(rec.wrong) || 0),
      favorite: !!rec.favorite,
      wrongActive: !!rec.wrongActive,
      lastAt: Number(rec.lastAt) || 0,
      lastResult: rec.lastResult === true ? true : (rec.lastResult === false ? false : null),
      subjectId: typeof rec.subjectId === 'string' ? rec.subjectId : null,
      resolvedAt: Number(rec.resolvedAt) || 0
    };
  }
  function sanitizeState(raw) {
    const base = freshState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.records && typeof raw.records === 'object') {
      for (const [qid, rec] of Object.entries(raw.records)) {
        if (!Q_BY_ID.has(qid)) continue;
        const safe = sanitizeRecord(rec);
        if (safe) base.records[qid] = safe;
      }
    }
    const ui = raw.ui && typeof raw.ui === 'object' ? raw.ui : {};
    if (ui.expanded && typeof ui.expanded === 'object') {
      for (const [sid, arr] of Object.entries(ui.expanded)) {
        if (!SUBJECT_MAP.has(sid) || !Array.isArray(arr)) continue;
        base.ui.expanded[sid] = Array.from(new Set(arr.filter((id) => NODE_CTX.has(id))));
      }
    }
    if (ui.selected && typeof ui.selected === 'object') {
      for (const [sid, id] of Object.entries(ui.selected)) {
        if (SUBJECT_MAP.has(sid) && NODE_CTX.has(id)) base.ui.selected[sid] = id;
      }
    }
    if (ui.zoom && typeof ui.zoom === 'object') {
      for (const [sid, z] of Object.entries(ui.zoom)) {
        if (SUBJECT_MAP.has(sid) && isNum(Number(z))) base.ui.zoom[sid] = clamp(Number(z), 0.38, 1.5);
      }
    }
    const s = raw.activeSession;
    if (s && typeof s === 'object' && Array.isArray(s.qids)) {
      const qids = s.qids.filter((id) => Q_BY_ID.has(id));
      if (qids.length) {
        const answers = {};
        if (s.answers && typeof s.answers === 'object') {
          for (const [qid, ans] of Object.entries(s.answers)) {
            if (qids.includes(qid) && ans && typeof ans === 'object') answers[qid] = ans;
          }
        }
        base.activeSession = {
          id: String(s.id || Date.now().toString(36)),
          subjectId: SUBJECT_MAP.has(s.subjectId) ? s.subjectId : null,
          title: String(s.title || '练习'),
          mode: String(s.mode || 'quick'),
          qids,
          index: clamp(Math.floor(Number(s.index) || 0), 0, qids.length - 1),
          answers,
          startedAt: Number(s.startedAt) || Date.now(),
          endedAt: Number(s.endedAt) || null,
          completed: !!s.completed
        };
      }
    }
    return base;
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshState();
      return sanitizeState(JSON.parse(raw));
    } catch (err) {
      if (err && (err.name === 'SecurityError' || err.name === 'QuotaExceededError')) storageOK = false;
      return freshState();
    }
  }
  let state = loadState();
  let saveTimer = null;
  function saveState() {
    if (!storageOK) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (err) {
      storageOK = false;
      if (!storageWarned) {
        storageWarned = true;
        toast('浏览器未允许本地存储，本次进度仅在当前页面保留。请及时导出备份。', 'warning');
      }
    }
  }
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveState, 180);
  }

  /* ---------- 记录与统计 ---------- */
  function getRecord(qid) { return state.records[qid] || null; }
  function ensureRecord(qid) {
    if (!state.records[qid]) {
      state.records[qid] = {
        attempts: 0, correct: 0, wrong: 0, favorite: false, wrongActive: false,
        lastAt: 0, lastResult: null, subjectId: QUESTION_CTX.get(qid) ? QUESTION_CTX.get(qid).subject.id : null, resolvedAt: 0
      };
    }
    return state.records[qid];
  }
  function recordAttempt(qid, correct) {
    const rec = ensureRecord(qid);
    const wasWrong = !!rec.wrongActive;
    rec.attempts += 1;
    if (correct) {
      rec.correct += 1;
      rec.lastResult = true;
      if (wasWrong) { rec.wrongActive = false; rec.resolvedAt = Date.now(); }
    } else {
      rec.wrong += 1;
      rec.lastResult = false;
      rec.wrongActive = true;
      rec.resolvedAt = 0;
    }
    rec.lastAt = Date.now();
    return { resolvedWrong: correct && wasWrong };
  }
  function toggleFavorite(qid) {
    const rec = ensureRecord(qid);
    rec.favorite = !rec.favorite;
    if (!rec.attempts) rec.lastAt = rec.lastAt || 0;
    saveState();
    return rec.favorite;
  }
  function wrongIds(subjectId) {
    return Object.keys(state.records).filter((qid) => Q_BY_ID.has(qid) && state.records[qid].wrongActive && (!subjectId || QUESTION_CTX.get(qid).subject.id === subjectId));
  }
  function favoriteIds(subjectId) {
    return Object.keys(state.records).filter((qid) => Q_BY_ID.has(qid) && state.records[qid].favorite && (!subjectId || QUESTION_CTX.get(qid).subject.id === subjectId));
  }
  function subjectStats(subjectId) {
    const subject = SUBJECT_MAP.get(subjectId);
    const qids = subject ? SUBJECT_QIDS.get(subjectId) : [];
    let answered = 0, attempts = 0, correct = 0, wrongActive = 0, favorites = 0;
    for (const qid of qids) {
      const rec = state.records[qid];
      if (!rec) continue;
      if (rec.attempts > 0) answered++;
      attempts += rec.attempts;
      correct += rec.correct;
      if (rec.wrongActive) wrongActive++;
      if (rec.favorite) favorites++;
    }
    return {
      total: qids.length, answered, attempts, correct, wrongActive, favorites,
      accuracy: attempts ? Math.round(correct / attempts * 100) : null,
      progress: qids.length ? Math.round(answered / qids.length * 100) : 0
    };
  }
  function overallStats() {
    let answered = 0, attempts = 0, correct = 0, wrongActive = 0, favorites = 0;
    for (const q of ALL_QUESTIONS) {
      const rec = state.records[q.id];
      if (!rec) continue;
      if (rec.attempts > 0) answered++;
      attempts += rec.attempts;
      correct += rec.correct;
      if (rec.wrongActive) wrongActive++;
      if (rec.favorite) favorites++;
    }
    return {
      total: ALL_QUESTIONS.length, answered, attempts, correct, wrongActive, favorites,
      accuracy: attempts ? Math.round(correct / attempts * 100) : null,
      progress: ALL_QUESTIONS.length ? Math.round(answered / ALL_QUESTIONS.length * 100) : 0
    };
  }
  function countTypes(questions) {
    const counts = {};
    for (const q of questions) counts[q.type] = (counts[q.type] || 0) + 1;
    return counts;
  }
  function typeStatsFor(qids) {
    const result = {};
    for (const qid of qids) {
      const q = Q_BY_ID.get(qid);
      if (!q) continue;
      const info = result[q.type] || (result[q.type] = { graded: 0, correct: 0, pending: 0 });
      const rec = state.records[qid];
      if (rec && rec.attempts > 0) {
        info.graded += 1;
        if (rec.lastResult) info.correct += 1;
      }
    }
    return result;
  }

  /* ---------- 路由 ---------- */
  function parseRoute() {
    const raw = (location.hash || '#/').replace(/^#\/?/, '');
    const split = raw.split('?');
    const segments = split[0].split('/').filter(Boolean).map((part) => {
      try { return decodeURIComponent(part); } catch (err) { return part; }
    });
    const query = new URLSearchParams(split.slice(1).join('?') || '');
    if (!segments.length) return { name: 'home', query };
    if (segments[0] === 'subject' && segments[1] && SUBJECT_MAP.has(segments[1])) {
      const tab = segments[2] === 'guide' || segments[2] === 'swipe' ? segments[2] : 'map';
      return { name: 'subject', id: segments[1], tab, query };
    }
    if (segments[0] === 'practice' && segments.length === 1) return { name: 'practice', query };
    if (segments[0] === 'practice' && segments[1] && SUBJECT_MAP.has(segments[1])) return { name: 'setup', id: segments[1], query };
    if (segments[0] === 'recite' && segments.length === 1) return { name: 'recite', query };
    if (segments[0] === 'recite' && segments[1]) return { name: 'recite-node', id: segments[1], query };
    if (segments[0] === 'learn' && segments.length === 1) return { name: 'learn', query };
    if (segments[0] === 'learn' && segments.length === 2) return { name: 'learn-subject', id: segments[1], query };
    if (segments[0] === 'learn' && segments.length === 3) return { name: 'learn-card', id: segments[1], cid: segments[2], query };
    if (segments[0] === 'handbooks' && segments.length === 1) return { name: 'handbooks', query };
    if (segments[0] === 'handbooks' && segments[1] && segments.length === 2) return { name: 'handbook', id: segments[1], query };
    if (segments[0] === 'quiz') return { name: 'quiz', query };
    if (segments[0] === 'result') return { name: 'result', query };
    if (['wrong', 'favorites', 'stats', 'settings'].includes(segments[0]) && segments.length === 1) return { name: segments[0], query };
    return { name: 'notfound', query };
  }
  let activeNavKey = 'home';
  function routeNavKey(route) {
    if (route.name === 'home') return 'home';
    if (route.name === 'subject') return 'subject:' + route.id;
    if (route.name === 'recite' || route.name === 'recite-node') return 'recite';
    if (route.name === 'learn' || route.name === 'learn-subject' || route.name === 'learn-card') return 'learn';
    if (route.name === 'handbooks' || route.name === 'handbook') return 'handbooks';
    if (['practice', 'setup', 'quiz', 'result'].includes(route.name)) return 'practice';
    return route.name;
  }
  function go(hash) {
    if (location.hash === hash) renderRoute({ preserveScroll: false });
    else location.hash = hash;
  }
  function renderRoute(opts) {
    runCleanup();
    const route = parseRoute();
    activeNavKey = routeNavKey(route);
    const view = document.getElementById('view');
    view.onclick = null;
    view.onchange = null;
    view.oninput = null;
    view.onkeydown = null;
    const prevY = window.scrollY;
    closeModal(true);
    if (route.name === 'home') renderHome(route);
    else if (route.name === 'subject') renderSubject(route);
    else if (route.name === 'practice') renderPracticeCenter(route);
    else if (route.name === 'setup') renderSetup(route);
    else if (route.name === 'quiz') {
      const s = getActiveSession();
      if (!s) renderNoSession('还没有正在进行的练习');
      else if (s.completed) renderResultBody(s);
      else renderQuizPage();
    }
    else if (route.name === 'result') {
      const s = getActiveSession();
      if (!s) renderNoSession('还没有可以查看的练习结果');
      else renderResultBody(s);
    }
    else if (route.name === 'recite' || route.name === 'recite-node') {
      const rec = window.WenmaiRecite;
      if (!rec) renderNotFound();
      else if (route.name === 'recite') rec.renderList();
      else rec.renderNode(route.id);
    }
    else if (route.name === 'learn' || route.name === 'learn-subject' || route.name === 'learn-card') {
      const learn = window.WenmaiLearning;
      if (!learn || !learn.available) renderNotFound();
      else if (route.name === 'learn') learn.renderLibrary();
      else if (route.name === 'learn-subject') learn.renderSubject(route.id);
      else learn.renderCard(route.id, route.cid);
    }
    else if (route.name === 'handbooks' || route.name === 'handbook') {
      const hb = window.WenmaiHandbooks;
      if (!hb || !hb.available) renderNotFound();
      else if (route.name === 'handbooks') hb.renderList();
      else hb.renderReader(route.id, route.query);
    }
    else if (route.name === 'wrong') renderCollection('wrong');
    else if (route.name === 'favorites') renderCollection('favorites');
    else if (route.name === 'stats') renderStats();
    else if (route.name === 'settings') renderSettings();
    else renderNotFound();
    updateChrome();
    if (opts && opts.preserveScroll) window.scrollTo(0, prevY);
    else window.scrollTo(0, 0);
  }
  let routeCleanup = [];
  function runCleanup() {
    for (const fn of routeCleanup) { try { fn(); } catch (err) { /* ignore cleanup error */ } }
    routeCleanup = [];
  }
  function viewPaint(html) {
    document.getElementById('view').innerHTML = html;
  }

  /* ---------- 侧栏与外壳 ---------- */
  function sidebarHTML(active) {
    const o = overallStats();
    const rec = window.WenmaiRecite && window.WenmaiRecite.available ? window.WenmaiRecite : null;
    const recP = rec ? rec.progress() : null;
    const learn = window.WenmaiLearning && window.WenmaiLearning.available ? window.WenmaiLearning : null;
    const learnP = learn ? learn.progress() : null;
    const subjLinks = SUBJECTS.map((s) => {
      const m = subjectMeta(s.id);
      const key = 'subject:' + s.id;
      return '<a class="nav-link' + (active === key ? ' is-active' : '') + '" href="#/subject/' + encodeURIComponent(s.id) + '">' +
        '<span class="nav-dot" style="--dot:' + m.routeColor + '"></span><span>' + esc(s.name) + '</span></a>';
    }).join('');
    return '' +
      '<a class="brand" href="#/" aria-label="文脉 · 返回首页"><span class="brand-seal">文</span><span><span class="brand-name">文脉</span><span class="brand-sub">四科文学研习站</span></span></a>' +
      '<nav class="sidebar-nav" aria-label="主要导航">' +
        '<div class="nav-group"><p class="nav-label">书斋</p>' +
          '<a class="nav-link' + (active === 'home' ? ' is-active' : '') + '" href="#/">' + icon('home') + '<span>首页总览</span></a>' +
          '<a class="nav-link' + (active === 'stats' ? ' is-active' : '') + '" href="#/stats">' + icon('chart') + '<span>学习档案</span></a>' +
        '</div>' +
        '<div class="nav-group"><p class="nav-label">四科导图</p>' + subjLinks + '</div>' +
        (rec ? '<div class="nav-group"><p class="nav-label">背诵专项</p>' +
          '<a class="nav-link' + (active === 'recite' ? ' is-active' : '') + '" href="#/recite">' + icon('refresh') + '<span>外史·背诵馆</span><span class="rc-nav-badge" title="已记牢 / 全部知识节点">' + recP.known + '/' + recP.total + '</span></a>' +
        '</div>' : '') +
        (learn ? '<div class="nav-group"><p class="nav-label">四科精学</p>' +
          '<a class="nav-link' + (active === 'learn' ? ' is-active' : '') + '" href="#/learn">' + icon('book') + '<span>四科精学馆</span><span class="ln-nav-badge" title="已学 / 全部学习单元">' + learnP.seen + '/' + learnP.total + '</span></a>' +
          '<a class="nav-link' + (active === 'handbooks' ? ' is-active' : '') + '" href="#/handbooks">' + icon('layers') + '<span>四科手册馆</span><span class="nav-count">4册</span></a>' +
        '</div>' : '') +
        '<div class="nav-group"><p class="nav-label">案头练习</p>' +
          '<a class="nav-link' + (active === 'practice' ? ' is-active' : '') + '" href="#/practice">' + icon('edit') + '<span>练习中心</span></a>' +
          '<a class="nav-link' + (active === 'wrong' ? ' is-active' : '') + '" href="#/wrong">' + icon('bookmark') + '<span>错题本</span><span class="nav-count' + (o.wrongActive ? '' : ' is-zero') + '">' + o.wrongActive + '</span></a>' +
          '<a class="nav-link' + (active === 'favorites' ? ' is-active' : '') + '" href="#/favorites">' + icon('star') + '<span>我的收藏</span><span class="nav-count' + (o.favorites ? '' : ' is-zero') + '">' + o.favorites + '</span></a>' +
        '</div>' +
      '</nav>' +
      '<div class="sidebar-foot">' +
        '<div class="side-progress"><div class="side-progress-top"><span>全科刷题进度</span><b>' + o.progress + '%</b></div><div class="progress-track"><span class="progress-fill" style="width:' + o.progress + '%"></span></div></div>' +
        '<a class="side-settings' + (active === 'settings' ? ' is-active' : '') + '" href="#/settings">' + icon('gear') + '<span>数据与设置</span></a>' +
        '<p class="side-motto">博观而约取，厚积而薄发。</p>' +
      '</div>';
  }
  function updateChrome() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.innerHTML = sidebarHTML(activeNavKey);
  }
  function openSidebar() {
    document.body.classList.add('nav-open');
    const scrim = document.getElementById('sidebarScrim');
    if (scrim) scrim.hidden = false;
    const btn = document.getElementById('menuToggle');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    document.body.classList.remove('nav-open');
    const scrim = document.getElementById('sidebarScrim');
    if (scrim) scrim.hidden = true;
    const btn = document.getElementById('menuToggle');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  function initShell() {
    const sidebar = document.getElementById('sidebar');
    sidebar.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeSidebar();
    });
    document.getElementById('menuToggle').addEventListener('click', () => {
      if (document.body.classList.contains('nav-open')) closeSidebar(); else openSidebar();
    });
    document.getElementById('sidebarScrim').addEventListener('click', closeSidebar);
    window.addEventListener('hashchange', () => { closeSidebar(); renderRoute(); });
    document.addEventListener('wenmai-recite-change', () => updateChrome());
    document.addEventListener('wenmai-learning-change', () => updateChrome());
    document.addEventListener('keydown', globalKeydown);
  }

  /* ---------- 提示与模态 ---------- */
  let modalReturnFocus = null;
  function toast(message, type) {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    while (region.children.length >= 3) region.removeChild(region.firstElementChild);
    const el = document.createElement('div');
    el.className = 'toast';
    const ic = type === 'warning' || type === 'error' ? 'info' : (type === 'success' ? 'check' : 'info');
    el.innerHTML = icon(ic) + '<span>' + esc(message) + '</span>';
    region.appendChild(el);
    const duration = type === 'warning' ? 4200 : 2600;
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    }, duration);
  }
  function closeModal(silent) {
    const root = document.getElementById('modalRoot');
    if (!root || !root.firstElementChild) return;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (!silent && modalReturnFocus && typeof modalReturnFocus.focus === 'function') {
      try { modalReturnFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
    modalReturnFocus = null;
  }
  function openModal(opts) {
    const root = document.getElementById('modalRoot');
    const options = opts || {};
    closeModal(true);
    modalReturnFocus = document.activeElement;
    const actions = Array.isArray(options.actions) ? options.actions : [];
    root.innerHTML = '<div class="modal-backdrop" data-modal-backdrop><section class="modal-dialog ' + esc(options.className || '') + '" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">' +
      '<div class="modal-head"><h2 class="modal-title" id="modal-title">' + esc(options.title || '提示') + '</h2>' +
      (options.closable === false ? '' : '<button type="button" class="icon-btn modal-close" data-modal-close aria-label="关闭弹窗">' + icon('close') + '</button>') + '</div>' +
      '<div class="modal-body">' + (options.body || '') + '</div>' +
      (actions.length ? '<div class="modal-actions"></div>' : '') +
      '</section></div>';
    document.body.classList.add('modal-open');
    const backdrop = root.firstElementChild;
    const dialog = backdrop.querySelector('.modal-dialog');
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop && options.closable !== false) closeModal(); });
    const closeBtn = backdrop.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal());
    const actionsBox = backdrop.querySelector('.modal-actions');
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + (act.className || 'btn-ghost');
      btn.textContent = act.label || '确定';
      btn.addEventListener('click', () => {
        if (typeof act.action === 'function') act.action();
        else closeModal();
      });
      actionsBox.appendChild(btn);
    });
    if (typeof options.onMount === 'function') options.onMount(dialog);
    setTimeout(() => {
      if (!root.firstElementChild) return;
      const target = dialog.querySelector('[autofocus]') || dialog.querySelector('button, a[href], input, select, textarea') || dialog;
      try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }, 30);
  }
  function openConfirm(title, body, confirmLabel, onConfirm, confirmClass) {
    openModal({
      title,
      body,
      actions: [
        { label: '再想想', className: 'btn-ghost', action: () => closeModal() },
        { label: confirmLabel || '确定', className: confirmClass || 'btn-primary', action: onConfirm }
      ]
    });
  }

  /* ---------- 会话管理 ---------- */
  function getActiveSession() {
    const s = state.activeSession;
    if (!s || !Array.isArray(s.qids) || !s.qids.length) return null;
    return s;
  }
  function newSessionId() { return 's-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e5).toString(36); }
  function createSession(config) {
    const qids = (config.qids || []).filter((id) => Q_BY_ID.has(id));
    if (!qids.length) { toast('这里暂时没有可练习的题目。', 'warning'); return; }
    state.activeSession = {
      id: newSessionId(), subjectId: config.subjectId && SUBJECT_MAP.has(config.subjectId) ? config.subjectId : null,
      title: config.title || '练习', mode: config.mode || 'quick', qids,
      index: 0, answers: {}, startedAt: Date.now(), endedAt: null, completed: false
    };
    saveState();
    closeSidebar();
    go('#/quiz');
  }
  function startWithGuard(config) {
    const s = state.activeSession;
    if (s && !s.completed) {
      openModal({
        title: '上一组练习还没结束',
        body: '<p>你正在做「' + esc(s.title) + '」，已评 <b>' + gradedCount(s) + ' / ' + s.qids.length + '</b> 题。开始新的练习会替换它。</p><p>想先接着做完，还是从这一组重新开始？</p>',
        actions: [
          { label: '继续上一组', className: 'btn-ghost', action: () => { closeModal(); go('#/quiz'); } },
          { label: '开始新练习', className: 'btn-primary', action: () => { closeModal(); createSession(config); } }
        ]
      });
      return;
    }
    createSession(config);
  }
  function defaultAnswer(q) {
    if (q.type === 'multiple') return { value: [], submitted: false, correct: null };
    if (q.type === 'single' || q.type === 'judge') return { value: null, submitted: false, correct: null };
    if (q.type === 'fill') {
      const n = Array.isArray(q.blanks) ? q.blanks.length : 0;
      return { value: new Array(n).fill(''), submitted: false, correct: null };
    }
    return { draft: '', revealed: false, selfGrade: null };
  }
  function answerFor(session, qid) {
    const q = Q_BY_ID.get(qid);
    let ans = session.answers[qid];
    if (!ans || typeof ans !== 'object') {
      ans = defaultAnswer(q);
      session.answers[qid] = ans;
    }
    if (q.type === 'multiple' && !Array.isArray(ans.value)) ans.value = [];
    if (q.type === 'fill') {
      if (!Array.isArray(ans.value)) ans.value = new Array(q.blanks ? q.blanks.length : 0).fill('');
      while (ans.value.length < (q.blanks ? q.blanks.length : 0)) ans.value.push('');
    }
    if (q.type === 'fill' && ans.correct === undefined) ans.correct = null;
    if (SUBJECTIVE.has(q.type)) {
      if (typeof ans.draft !== 'string') ans.draft = '';
      if (typeof ans.revealed !== 'boolean') ans.revealed = false;
      if (!('selfGrade' in ans)) ans.selfGrade = null;
    }
    return ans;
  }
  function isGraded(q, ans) {
    if (!ans) return false;
    if (q.type === 'fill' || q.type === 'single' || q.type === 'multiple' || q.type === 'judge') return !!ans.submitted;
    return ans.selfGrade === 'mastered' || ans.selfGrade === 'review';
  }
  function isCorrect(q, ans) {
    if (!isGraded(q, ans)) return false;
    if (SUBJECTIVE.has(q.type)) return ans.selfGrade === 'mastered';
    return !!ans.correct;
  }
  function gradedCount(session) {
    let n = 0;
    for (const qid of session.qids) {
      const q = Q_BY_ID.get(qid);
      if (q && isGraded(q, session.answers[qid])) n++;
    }
    return n;
  }
  function sessionOutcome(session) {
    let graded = 0, correct = 0, wrong = 0, unanswered = 0, pending = 0;
    const wrongList = [], unansweredList = [];
    for (const qid of session.qids) {
      const q = Q_BY_ID.get(qid);
      if (!q) continue;
      const ans = session.answers[qid];
      if (isGraded(q, ans)) {
        graded++;
        if (isCorrect(q, ans)) correct++; else { wrong++; wrongList.push(qid); }
      } else {
        unanswered++;
        unansweredList.push(qid);
        if (SUBJECTIVE.has(q.type) && ans && ans.revealed) pending++;
      }
    }
    return {
      total: session.qids.length, graded, correct, wrong, unanswered, pending, wrongList, unansweredList,
      accuracy: graded ? Math.round(correct / graded * 100) : 0
    };
  }

  /* =========================================================
     首页
     ========================================================= */
  function pickDailyQuestion() {
    const now = new Date();
    const seed = now.getFullYear() * 400 + (now.getMonth() + 1) * 32 + now.getDate();
    let pool = ALL_QUESTIONS.filter((q) => SUBJECTIVE.has(q.type) && q.prompt && q.prompt.length <= 95 && !q.requiresImage);
    if (!pool.length) pool = ALL_QUESTIONS.filter((q) => SUBJECTIVE.has(q.type));
    if (!pool.length) pool = ALL_QUESTIONS;
    return pool.length ? pool[seed % pool.length] : null;
  }
  function renderHome() {
    const o = overallStats();
    document.title = '文脉 · 四科文学研习站';
    const active = getActiveSession();
    let sideHTML;
    if (active && !active.completed) {
      const done = gradedCount(active);
      const pct = active.qids.length ? Math.round(done / active.qids.length * 100) : 0;
      const s = active.subjectId ? SUBJECT_MAP.get(active.subjectId) : null;
      sideHTML = '<div class="side-note-tag"><span class="dot"></span>案上未完</div>' +
        '<p class="side-session-title">继续上次的练习</p>' +
        '<p class="side-session-info">' + esc(s ? s.name : '综合复习') + ' · ' + esc(active.title) + '<br>已评 <b>' + done + '</b> / ' + active.qids.length + ' 题</p>' +
        '<div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div>' +
        '<a class="btn btn-primary" href="#/quiz">' + icon('arrowRight') + '接着作答</a>';
    } else {
      const q = pickDailyQuestion();
      if (q) {
        const qctx = QUESTION_CTX.get(q.id);
        sideHTML = '<div class="side-note-tag"><span class="dot"></span>今日一问</div>' +
          '<p class="daily-prompt">' + esc(truncate(q.prompt, 86)) + '</p>' +
          '<div class="daily-meta"><span class="chip chip-acc">' + esc(typeLabel(q.type)) + '</span><span class="chip">' + esc(qctx.subject.shortName || qctx.subject.name) + '</span></div>' +
          '<button class="btn btn-primary" type="button" data-start-daily="' + esc(q.id) + '">' + icon('pen') + (SUBJECTIVE.has(q.type) ? '写下我的思路' : '开始作答') + '</button>';
      } else {
        sideHTML = '<div class="side-note-tag"><span class="dot"></span>今日一句</div><p class="side-note-quote">博学之，审问之，慎思之，明辨之，笃行之。</p><p class="side-note-source">《礼记 · 中庸》</p>';
      }
    }
    const cards = SUBJECTS.map((subject) => {
      const meta = subjectMeta(subject.id);
      const stats = subjectStats(subject.id);
      const nodes = SUBJECT_NODES.get(subject.id) || [];
      const cardProgress = stats.progress > 0 ? '已练 ' + stats.answered + ' / ' + stats.total + ' 题' : '尚未落笔，翻开第一页';
      return '<article class="subject-card theme-' + esc(subject.id) + '">' +
        '<span class="card-glyph" aria-hidden="true">' + esc(meta.glyph) + '</span>' +
        '<div class="subject-card-head"><span class="card-number">' + esc(meta.number) + '</span><span class="card-kind">' + esc(meta.kind) + '</span></div>' +
        '<h3>' + esc(subject.name) + '</h3>' +
        '<p class="card-sub">' + esc(subject.subtitle || '') + '</p>' +
        '<p class="card-desc">' + esc(subject.description || '') + '</p>' +
        '<div class="card-stats"><span><b>' + nodes.length + '</b> 张笔记卡</span><span class="stat-sep" aria-hidden="true"></span><span><b>' + stats.total + '</b> 道练习</span><span class="stat-sep" aria-hidden="true"></span><span>' + (stats.answered ? '已练 ' + stats.answered + ' 题' : '从零开始') + '</span></div>' +
        '<div class="card-progress"><div class="card-progress-label"><span>' + cardProgress + '</span><b>' + stats.progress + '%</b></div><div class="progress-track"><span class="progress-fill" style="width:' + stats.progress + '%"></span></div></div>' +
        '<div class="card-actions"><a class="btn" href="#/subject/' + encodeURIComponent(subject.id) + '">打开导图 ' + icon('arrowRight') + '</a><a class="text-link" href="#/practice/' + encodeURIComponent(subject.id) + '">去刷题 ' + icon('arrowRight') + '</a></div>' +
      '</article>';
    }).join('');
    viewPaint(
      '<section class="home-hero">' +
        '<div class="hero-copy">' +
          '<div class="hero-eyebrow">文脉 · 把书读薄，把脉络连成网</div>' +
          '<h1 class="hero-title"><span>读厚一本讲义，</span><span>不如<em>理清它的脉络</em>。</span></h1>' +
          '<p class="hero-lead">四门课程，汇成可展开的思维导图与可自评的题库。先沿主干读薄，再用题目检验，把零散的知识点连成自己的学问。</p>' +
          '<div class="hero-actions"><a class="btn btn-primary btn-lg" href="#/practice">' + icon('edit') + '开始今日练习</a><a class="text-link" href="#/subject/gudai-hanyu">从导图读起 ' + icon('arrowRight') + '</a></div>' +
        '</div>' +
        '<aside class="hero-side" aria-label="学习提示">' + sideHTML +
          '<div class="hero-stats"><div><b>' + SUBJECTS.length + '</b><span>门科目</span></div><div><b>' + formatNumber(NODE_CTX.size) + '</b><span>张笔记卡</span></div><div><b>' + formatNumber(o.total) + '</b><span>道练习题</span></div></div>' +
        '</aside>' +
      '</section>' +
      ((window.WenmaiRecite && window.WenmaiRecite.available) ? window.WenmaiRecite.homePortal() : '') +
      ((window.WenmaiLearning && window.WenmaiLearning.available) ? window.WenmaiLearning.homePortal() : ((window.WenmaiHandbooks && window.WenmaiHandbooks.available) ? window.WenmaiHandbooks.homePortal() : '')) +
      '<div class="section-head"><div><h2>四科导图</h2><p>每一科都是一棵树：主干立框架，枝叶填血肉。</p></div><a class="text-link section-head-side" href="#/stats">查看学习档案 ' + icon('arrowRight') + '</a></div>' +
      '<section class="subject-grid" aria-label="四门科目">' + cards + '</section>' +
      '<div class="home-foot"><div class="home-foot-steps"><span><i class="step-num">一</i>读导图，搭框架</span><span><i class="step-num">二</i>做章节题，查漏补缺</span><span><i class="step-num">三</i>错题回炉，再连脉络</span></div><a href="#/stats">学习进度自动保存在本机 →</a></div>' +
      '<footer class="page-foot">文脉 · 四科文学研习站　|　据所附讲义与考纲整理，仅供学习复习</footer>'
    );
    const view = document.getElementById('view');
    view.onclick = (e) => {
      const btn = e.target.closest('[data-start-daily]');
      if (!btn) return;
      const qid = btn.getAttribute('data-start-daily');
      const qctx = QUESTION_CTX.get(qid);
      if (!qctx) return;
      startWithGuard({ subjectId: qctx.subject.id, qids: [qid], title: '今日一问', mode: 'daily' });
    };
  }

  /* =========================================================
     科目页 · 页头与指南
     ========================================================= */
  function subjectHeaderHTML(subject) {
    const meta = subjectMeta(subject.id);
    const stats = subjectStats(subject.id);
    return '<div class="subject-head theme-' + esc(subject.id) + '" data-glyph="' + esc(meta.glyph) + '">' +
      '<div class="subject-head-main">' +
        '<div class="subject-glyph" aria-hidden="true">' + esc(meta.glyph) + '</div>' +
        '<div class="subject-copy"><p class="subject-kicker">' + esc(meta.number) + ' · ' + esc(meta.kind) + '</p><h1>' + esc(subject.name) + '</h1><p class="subject-sub">' + esc(subject.subtitle || '') + '</p><p class="subject-desc">' + esc(subject.description || '') + '</p>' +
          '<div class="subject-facts"><span class="chip">' + (SUBJECT_NODES.get(subject.id) || []).length + ' 张笔记卡</span><span class="chip">' + stats.total + ' 道练习</span><span class="chip chip-outline">' + (subject.coverageNote ? '配有覆盖说明' : '讲义整理') + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="head-progress" title="本科刷题进度"><div class="progress-ring" style="--p:' + stats.progress + '"><span>' + stats.progress + '%</span></div><div class="head-progress-copy"><b>刷题进度</b><span>已练 ' + stats.answered + ' / ' + stats.total + '</span></div></div>' +
    '</div>';
  }
  function subjectTabsHTML(subject, tab, active) {
    const base = '#/subject/' + encodeURIComponent(subject.id);
    return '<nav class="subject-tabs" aria-label="本科目内容">' +
      '<a class="subject-tab' + (active === 'map' ? ' is-active' : '') + '" href="' + base + '"' + (active === 'map' ? ' aria-current="page"' : '') + '>' + icon('map') + '导图笔记</a>' +
      '<a class="subject-tab' + (active === 'swipe' ? ' is-active' : '') + '" href="' + base + '/swipe"' + (active === 'swipe' ? ' aria-current="page"' : '') + '>' + icon('refresh') + '刷卡回忆</a>' +
      '<a class="subject-tab' + (active === 'guide' ? ' is-active' : '') + '" href="' + base + '/guide"' + (active === 'guide' ? ' aria-current="page"' : '') + '>' + icon('book') + '备考指南</a>' +
      (subject.id === 'waiguo-wenxue' && window.WenmaiRecite && window.WenmaiRecite.available ? '<a class="subject-tab rc-tab-recite" href="#/recite">' + icon('refresh') + '背诵要点</a>' : '') +
      '<a class="btn btn-primary btn-sm" href="#/practice/' + encodeURIComponent(subject.id) + '">' + icon('edit') + '本科刷题</a>' +
    '</nav>';
  }
  function guideHTML(subject) {
    const focus = Array.isArray(subject.examFocus) ? subject.examFocus : [];
    const guide = Array.isArray(subject.studyGuide) ? subject.studyGuide : [];
    const counts = countTypes(subject.questions || []);
    const typeStats = TYPE_ORDER.filter((t) => counts[t]).map((t) => '<span class="qtype-stat"><b>' + counts[t] + '</b>' + esc(typeShort(t)) + '</span>').join('');
    const autoTypes = [counts.single ? '单项选择题' : '', counts.fill ? '填空题' : ''].filter(Boolean);
    const totalQuestions = (subject.questions || []).length;
    const practiceHint = autoTypes.length
      ? '配套题库共 ' + totalQuestions + ' 题。' + autoTypes.join('、') + '提交后即时判分；主观题先起草，再对照参考答案自评。'
      : '配套题库共 ' + totalQuestions + ' 题，全部为名词解释、简答、论述等主观题：先在草稿区作答，再对照分点参考答案自评。';
    return '<div class="guide-layout">' +
      '<div class="guide-grid">' +
        '<section class="card guide-card"><p class="guide-card-label">范围说明 · 怎样使用这份资料</p><h2>先知道考什么，<br>再知道怎样读。</h2><p class="coverage-note">' + esc(subject.coverageNote || '请以本页思维导图为主线，配合章节练习与错题回看进行复习。') + '</p>' +
          '<div class="guide-question-stats" aria-label="本科题型分布">' + (typeStats || '<span class="muted small">暂未收录题目</span>') + '</div>' +
          '<div class="guide-note">' + icon('info') + '<span>' + practiceHint + '</span></div>' +
        '</section>' +
        '<section class="card guide-card"><p class="guide-card-label">备考抓手 · 考情速览</p><h2>把力气用在<br>该用的地方。</h2>' +
          (focus.length ? '<dl class="focus-list">' + focus.map((f) => '<div class="focus-row"><dt>' + esc(f.label || '要点') + '</dt><dd>' + esc(Array.isArray(f.value) ? f.value.join('；') : (f.value || '')) + '</dd></div>').join('') + '</dl>' : '<p class="muted">本科暂无单独的考情条目，请以导图主干与题型分布为线索安排复习。</p>') +
        '</section>' +
      '</div>' +
      '<section class="card guide-card" style="margin-top:17px"><p class="guide-card-label">复习建议 · 从知道到做到</p><h2>一条可以照着走的学习路径</h2>' +
        (guide.length ? '<ol class="study-steps">' + guide.map((item) => '<li>' + esc(item) + '</li>').join('') + '</ol>' : '<p>先读导图主干，再做一组章节题；把错题记回对应节点，隔日重练一次。</p>') +
        '<div class="guide-note">' + icon('book') + '<span>想马上检验？进入「导图笔记」点击任意节点，即可在笔记底部做本节题。错题会自动汇入错题本。</span></div>' +
      '</section>' +
    '</div>';
  }

  /* =========================================================
     思维导图
     ========================================================= */
  const MAP = { padX: 38, padY: 34, nodeW: 228, nodeH: 54, colGap: 72, rowGap: 14 };
  let mapRuntime = null;

  function getExpandedSet(subjectId) {
    const subject = SUBJECT_MAP.get(subjectId);
    const stored = state.ui.expanded[subjectId];
    let list = Array.isArray(stored) ? stored.slice() : [];
    if (!list.includes(subject.root.id)) list.unshift(subject.root.id);
    list = list.filter((id) => NODE_CTX.has(id));
    state.ui.expanded[subjectId] = list;
    return new Set(list);
  }
  function writeExpanded(subjectId, set) { state.ui.expanded[subjectId] = Array.from(set); }
  function branchColor(subjectId, index) {
    const arr = BRANCH_COLORS[subjectId] || ['#9d3c2d', '#3c6656', '#375e7e', '#765079'];
    return arr[((index % arr.length) + arr.length) % arr.length];
  }
  function computeMapLayout(subject, expandedSet) {
    const nodes = [], links = [];
    let cursor = MAP.padY;
    const place = (node, depth, parentItem, branchIdx) => {
      const children = Array.isArray(node.children) ? node.children : [];
      const hasChildren = children.length > 0;
      const isExpanded = hasChildren && expandedSet.has(node.id);
      const x = MAP.padX + depth * (MAP.nodeW + MAP.colGap);
      let y, isRoot = depth === 0;
      let color = isRoot ? subjectMeta(subject.id).routeColor : branchColor(subject.id, branchIdx < 0 ? 0 : branchIdx);
      let item;
      if (!isExpanded) {
        y = cursor;
        cursor += MAP.nodeH + MAP.rowGap;
        item = { id: node.id, node, x, y, depth, hasChildren, isExpanded, branchIdx, color, parentId: parentItem ? parentItem.id : null };
        nodes.push(item);
      } else {
        const childItems = [];
        children.forEach((child, i) => {
          const ci = depth === 0 ? i : branchIdx;
          childItems.push(place(child, depth + 1, { id: node.id, x, y: 0, placed: false }, ci));
        });
        const first = childItems[0], last = childItems[childItems.length - 1];
        y = first.y + ((last.y + MAP.nodeH - first.y) / 2) - MAP.nodeH / 2;
        item = { id: node.id, node, x, y, depth, hasChildren, isExpanded, branchIdx, color, parentId: parentItem ? parentItem.id : null };
        nodes.push(item);
        childItems.forEach((childItem) => {
          const p = item;
          const x1 = p.x + MAP.nodeW, y1 = p.y + MAP.nodeH / 2;
          const x2 = childItem.x, y2 = childItem.y + MAP.nodeH / 2;
          const curve = Math.max(28, Math.min(70, (x2 - x1) * 0.46));
          links.push({ from: p.id, to: childItem.id, color: childItem.color, d: 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + curve) + ' ' + y1 + ', ' + (x2 - curve) + ' ' + y2 + ', ' + x2 + ' ' + y2 });
        });
      }
      if (parentItem) parentItem.placed = true;
      item.cy = y + MAP.nodeH / 2;
      return item;
    };
    place(subject.root, 0, null, -1);
    let maxX = 0, maxY = 0;
    for (const it of nodes) { maxX = Math.max(maxX, it.x + MAP.nodeW); maxY = Math.max(maxY, it.y + MAP.nodeH); }
    return {
      nodes, links,
      width: Math.max(300, maxX + MAP.padX),
      height: Math.max(120, maxY + MAP.padY)
    };
  }
  function currentZoom(subjectId) {
    const z = Number(state.ui.zoom[subjectId]);
    return isNum(z) ? clamp(z, 0.38, 1.5) : 1;
  }
  function buildMapHTML(subject) {
    const expanded = getExpandedSet(subject.id);
    if (!NODE_CTX.has(state.ui.selected[subject.id])) state.ui.selected[subject.id] = subject.root.id;
    const selectedId = state.ui.selected[subject.id];
    const layout = computeMapLayout(subject, expanded);
    const zoom = currentZoom(subject.id);
    const linksSVG = layout.links.map((l) => '<path class="map-link" d="' + l.d + '" stroke="' + l.color + '"/>').join('');
    const nodesHTML = layout.nodes.map((it) => {
      const classes = ['map-node'];
      if (it.depth === 0) classes.push('is-root');
      if (it.depth === 1) classes.push('is-branch');
      if (it.id === selectedId) classes.push('is-selected');
      if (it.hasChildren) classes.push('has-children');
      const title = it.node.title || '未命名节点';
      return '<div class="' + classes.join(' ') + '" role="treeitem" tabindex="0" data-node-id="' + esc(it.id) + '"' +
        (it.hasChildren ? ' aria-expanded="' + (it.isExpanded ? 'true' : 'false') + '"' : '') +
        (it.id === selectedId ? ' aria-selected="true"' : ' aria-selected="false"') +
        ' style="left:' + it.x + 'px;top:' + it.y + 'px;--node-acc:' + it.color + '">' +
        '<span class="node-title">' + esc(title) + '</span>' +
        (it.hasChildren ? '<button type="button" class="node-toggle" data-toggle-id="' + esc(it.id) + '" aria-label="' + (it.isExpanded ? '收起' : '展开') + '“' + esc(title) + '”的下级节点" title="' + (it.isExpanded ? '收起分支' : '展开分支') + '">' + (it.isExpanded ? '−' : '+') + '</button>' : '') +
      '</div>';
    }).join('');
    return '<div class="study-layout">' +
      '<section class="map-panel" aria-label="思维导图">' +
        '<div class="map-toolbar">' +
          '<div class="map-title"><span class="map-title-dot" aria-hidden="true"></span><span>知识图谱</span><small>· ' + layout.nodes.length + ' 个可见节点</small></div>' +
          '<div class="map-search"><span class="sr-only">在本科笔记中搜索</span>' + icon('search') + '<input id="mapSearchInput" type="search" autocomplete="off" spellcheck="false" placeholder="搜索人物、作品、概念…" aria-label="在笔记中搜索"><button type="button" class="map-search-clear" id="mapSearchClear" aria-label="清空搜索" hidden>×</button><div class="map-search-results" id="mapSearchResults" hidden></div></div>' +
          '<div class="map-tools" aria-label="导图缩放工具">' +
            '<button type="button" class="map-tool-btn" data-map-action="zoom-out" title="缩小导图" aria-label="缩小导图">−</button>' +
            '<span class="map-zoom-readout" id="mapZoomReadout" aria-live="polite">' + Math.round(zoom * 100) + '%</span>' +
            '<button type="button" class="map-tool-btn" data-map-action="zoom-in" title="放大导图" aria-label="放大导图">+</button>' +
            '<span class="map-tool-sep" aria-hidden="true"></span>' +
            '<button type="button" class="map-tool-btn" data-map-action="fit" title="适应画布" aria-label="适应画布">' + icon('fit') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="map-scroll" id="mapScroll" tabindex="0" aria-label="可滚动的思维导图画布。点击节点查看笔记，带加号的节点可以展开下一层。">' +
          '<div class="map-sizer" id="mapSizer" style="width:' + Math.round(layout.width * zoom) + 'px;height:' + Math.round(layout.height * zoom) + 'px">' +
            '<div class="map-world" id="mapWorld" role="tree" aria-label="' + esc(subject.name) + '知识图谱" style="width:' + layout.width + 'px;height:' + layout.height + 'px;transform:scale(' + zoom + ')">' +
              '<svg class="map-links" width="' + layout.width + '" height="' + layout.height + '" viewBox="0 0 ' + layout.width + ' ' + layout.height + '" aria-hidden="true">' + linksSVG + '</svg>' + nodesHTML +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="map-legend"><span><i class="legend-mark"></i>点击卡片读笔记</span><span><i class="legend-mark outline"></i>＋ 展开下一层</span><span>Ctrl / ⌘ + 滚轮可缩放</span><span class="legend-actions"><button type="button" class="legend-action" data-map-action="expand-all">展开全图</button><button type="button" class="legend-action" data-map-action="collapse-all">只看主干</button></span></div>' +
      '</section>' +
      '<aside class="note-panel" id="notePanel" aria-label="当前笔记卡" aria-live="polite"></aside>' +
    '</div>';
  }
  function noteInnerHTML(subject, node) {
    const ctx = NODE_CTX.get(node.id);
    const depth = ctx ? ctx.depth : 0;
    const meta = subjectMeta(subject.id);
    const children = Array.isArray(node.children) ? node.children : [];
    const points = Array.isArray(node.points) ? node.points : [];
    const examples = Array.isArray(node.examples) ? node.examples : [];
    const isRoot = depth === 0;
    const qCount = (NODE_QIDS.get(node.id) || []).length;
    let kicker = isRoot ? '总纲 · 根节点' : (depth === 1 ? '主干分支 · 读这一支' : '知识节点 · 笔记');
    const metaChips = [];
    if (node.pages != null && String(node.pages).trim() !== '') metaChips.push('<span class="chip">讲义 p.' + esc(node.pages) + '</span>');
    if (node.supplement) metaChips.push('<span class="chip chip-warn">课外拓展</span>');
    if (points.length) metaChips.push('<span class="chip chip-outline">' + points.length + ' 条要点</span>');
    if (examples.length) metaChips.push('<span class="chip chip-outline">' + examples.length + ' 处例证</span>');
    if (qCount) metaChips.push('<span class="chip chip-acc">' + qCount + ' 道相关练习</span>');
    let html = '<div class="note-inner theme-' + esc(subject.id) + '">' +
      '<div class="note-head"><span class="note-kicker"><i class="leaf-dot"></i>' + kicker + '</span><div class="note-head-tools"><button type="button" class="note-tool note-back-map" data-back-map title="返回导图" aria-label="返回导图">' + icon('arrowUp') + '</button><button type="button" class="note-tool" data-print-note title="打印本节笔记" aria-label="打印本节笔记">' + icon('printer') + '</button></div></div>' +
      '<h2 class="note-title">' + esc(node.title || '未命名节点') + '</h2>' +
      '<div class="note-meta">' + metaChips.join('') + '</div>' +
      (node.summary ? '<p class="note-summary' + (points.length || examples.length || node.mnemonic ? '' : ' alone') + '">' + esc(node.summary) + '</p>' : '');
    if (node.mnemonic) {
      html += '<div class="mnemonic"><span class="mnemonic-tag">记</span><p>' + esc(node.mnemonic) + '</p></div>';
    }
    if (points.length) {
      html += '<section class="note-section"><h3>要点解析<small>' + points.length + ' 条 · 建议逐条复述</small></h3><ol class="note-points">' + points.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ol></section>';
    }
    if (examples.length) {
      html += '<section class="note-section"><h3>原文与例证<small>' + examples.length + ' 处</small></h3><div class="note-examples">' + examples.map((ex) => {
        if (!ex) return '';
        return '<div class="note-example">' +
          (ex.text ? '<p class="example-text">' + esc(ex.text) + '</p>' : '') +
          ((ex.source || ex.note) ? '<div class="example-source">' + (ex.source ? '<span class="dash" aria-hidden="true"></span>' + esc(ex.source) : '') + '</div>' : '') +
          (ex.note ? '<p class="example-note">' + esc(ex.note) + '</p>' : '') +
        '</div>';
      }).join('') + '</div></section>';
    }
    if (isRoot) {
      html += '<div class="note-root-lead">' + icon('info') + '<span>先看主干，再沿分支展开。点击下方任意分支，或点右侧卡片上的 <b>＋</b>，逐层读下去。</span></div>';
    }
    if (children.length) {
      html += '<section class="note-section"><h3>' + (isRoot ? '本编主线' : '继续往下读') + '<small>' + children.length + ' 个分支</small></h3><div class="note-children">' + children.map((ch) => '<button type="button" class="note-child-link" data-jump="' + esc(ch.id) + '"><span>' + esc(ch.title || '未命名节点') + '</span>' + icon('right') + '</button>').join('') + '</div></section>';
    }
    html += '<div class="note-actions"><div class="note-action-inner">' +
      (qCount ? '<button type="button" class="btn btn-primary" data-practice-section="' + esc(node.id) + '">' + icon('edit') + '练本节题<small>' + qCount + ' 题</small></button>' : '') +
      '<button type="button" class="btn btn-ghost" data-print-note>' + icon('printer') + '打印笔记</button>' +
    '</div></div></div>';
    return html;
  }
  function updateNotePanel(subject) {
    const panel = document.getElementById('notePanel');
    if (!panel) return;
    const selectedId = state.ui.selected[subject.id];
    const ctx = NODE_CTX.get(selectedId);
    if (!ctx) return;
    panel.innerHTML = noteInnerHTML(subject, ctx.node);
    panel.scrollTop = 0;
  }
  function bindMap(subject, options) {
    const opts = options || {};
    const content = document.getElementById('subjectContent');
    if (!content) return;
    const mapWorld = document.getElementById('mapWorld');
    const mapScroll = document.getElementById('mapScroll');
    const mapSizer = document.getElementById('mapSizer');
    const searchInput = document.getElementById('mapSearchInput');
    const searchClear = document.getElementById('mapSearchClear');
    const searchResults = document.getElementById('mapSearchResults');
    if (!mapWorld || !mapScroll || !mapSizer) return;
    const expanded = getExpandedSet(subject.id);
    const layout = computeMapLayout(subject, expanded);
    mapRuntime = { subject, layout, zoom: currentZoom(subject.id), expanded };
    updateNotePanel(subject);

    const applyZoom = (z, keepCenter) => {
      if (!mapRuntime) return;
      const old = mapRuntime.zoom;
      const next = clamp(Math.round(z * 100) / 100, 0.38, 1.5);
      if (next === old) return;
      let centerX = null, centerY = null;
      if (keepCenter) {
        centerX = (mapScroll.scrollLeft + mapScroll.clientWidth / 2) / old;
        centerY = (mapScroll.scrollTop + mapScroll.clientHeight / 2) / old;
      }
      mapRuntime.zoom = next;
      state.ui.zoom[subject.id] = next;
      mapWorld.style.transform = 'scale(' + next + ')';
      mapSizer.style.width = Math.round(mapRuntime.layout.width * next) + 'px';
      mapSizer.style.height = Math.round(mapRuntime.layout.height * next) + 'px';
      const readout = document.getElementById('mapZoomReadout');
      if (readout) readout.textContent = Math.round(next * 100) + '%';
      if (keepCenter) {
        mapScroll.scrollLeft = centerX * next - mapScroll.clientWidth / 2;
        mapScroll.scrollTop = centerY * next - mapScroll.clientHeight / 2;
      }
      saveSoon();
    };
    const fitMap = () => {
      if (!mapRuntime) return;
      const vw = Math.max(100, mapScroll.clientWidth - 22);
      const vh = Math.max(100, mapScroll.clientHeight - 22);
      const z = clamp(Math.min(vw / mapRuntime.layout.width, vh / mapRuntime.layout.height), 0.38, 1.05);
      applyZoom(z, false);
      mapScroll.scrollLeft = 0;
      mapScroll.scrollTop = 0;
    };
    mapRuntime.applyZoom = applyZoom;
    mapRuntime.fitMap = fitMap;

    const scrollNodeIntoView = (id, center) => {
      if (!mapRuntime) return;
      if (opts.fit) { fitMap(); return; }
      const item = mapRuntime.layout.nodes.find((n) => n.id === id);
      if (!item) return;
      const z = mapRuntime.zoom;
      if (center === false) {
        // Only scroll if the node is outside the visible rectangle.
        const left = item.x * z, top = item.y * z;
        const right = (item.x + MAP.nodeW) * z, bottom = (item.y + MAP.nodeH) * z;
        const pad = 20;
        if (left < mapScroll.scrollLeft + pad || right > mapScroll.scrollLeft + mapScroll.clientWidth - pad ||
            top < mapScroll.scrollTop + pad || bottom > mapScroll.scrollTop + mapScroll.clientHeight - pad) {
          mapScroll.scrollLeft = left - (mapScroll.clientWidth - MAP.nodeW * z) / 2;
          mapScroll.scrollTop = top - (mapScroll.clientHeight - MAP.nodeH * z) / 2;
        }
      } else {
        mapScroll.scrollLeft = item.x * z - (mapScroll.clientWidth - MAP.nodeW * z) / 2 + 24;
        mapScroll.scrollTop = item.y * z - (mapScroll.clientHeight - MAP.nodeH * z) / 2;
      }
    };
    mapRuntime.scrollNodeIntoView = scrollNodeIntoView;

    const selectVisibleNode = (id) => {
      if (!mapRuntime) return;
      if (!NODE_CTX.has(id)) return;
      state.ui.selected[subject.id] = id;
      mapRuntime.layout.nodes.forEach((it) => {
        const el = mapWorld.querySelector('.map-node[data-node-id="' + (window.CSS && CSS.escape ? CSS.escape(it.id) : it.id) + '"]');
        if (!el) return;
        const on = it.id === id;
        el.classList.toggle('is-selected', on);
        el.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      updateNotePanel(subject);
      saveSoon();
      if (window.innerWidth <= 1050) {
        const panel = document.getElementById('notePanel');
        if (panel) setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    };
    mapRuntime.selectVisibleNode = selectVisibleNode;

    const rebuildMap = (focusId, fitAfter) => {
      const currentSubject = mapRuntime ? mapRuntime.subject : subject;
      const html = buildMapHTML(currentSubject);
      content.innerHTML = html;
      bindMap(currentSubject, { focusId: focusId || state.ui.selected[subject.id], fit: !!fitAfter, fromRebuild: true });
    };
    mapRuntime.rebuildMap = rebuildMap;

    const revealNode = (id, scrollNote) => {
      const ctx = NODE_CTX.get(id);
      if (!ctx || ctx.subject.id !== subject.id) return;
      const current = getExpandedSet(subject.id);
      for (const anc of ctx.ancestors) current.add(anc);
      writeExpanded(subject.id, current);
      state.ui.selected[subject.id] = id;
      saveSoon();
      rebuildMap(id, false);
      if (scrollNote && window.innerWidth <= 1050) {
        const panel = document.getElementById('notePanel');
        if (panel) setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 170);
      }
    };
    mapRuntime.revealNode = revealNode;

    mapWorld.addEventListener('click', (e) => {
      const toggle = e.target.closest('.node-toggle');
      if (toggle) {
        e.stopPropagation();
        const id = toggle.getAttribute('data-toggle-id');
        const set = getExpandedSet(subject.id);
        if (set.has(id)) set.delete(id); else set.add(id);
        writeExpanded(subject.id, set);
        state.ui.selected[subject.id] = id;
        saveSoon();
        rebuildMap(id, false);
        return;
      }
      const card = e.target.closest('.map-node');
      if (card) selectVisibleNode(card.getAttribute('data-node-id'));
    });
    mapWorld.addEventListener('keydown', (e) => {
      if (!e.target.classList || !e.target.classList.contains('map-node')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectVisibleNode(e.target.getAttribute('data-node-id'));
      }
    });

    content.onclick = (e) => {
      const back = e.target.closest('[data-back-map]');
      if (back) {
        const mapPanel = document.querySelector('.map-panel');
        if (mapPanel) mapPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const printBtn = e.target.closest('[data-print-note]');
      if (printBtn) { window.print(); return; }
      const mapAction = e.target.closest('[data-map-action]');
      if (mapAction) {
        const action = mapAction.getAttribute('data-map-action');
        if (action === 'zoom-in') applyZoom(mapRuntime.zoom + 0.1, true);
        else if (action === 'zoom-out') applyZoom(mapRuntime.zoom - 0.1, true);
        else if (action === 'fit') fitMap();
        else if (action === 'expand-all') {
          const all = new Set([subject.root.id]);
          for (const ctx of NODE_CTX.values()) if (ctx.subject.id === subject.id && ctx.node.children && ctx.node.children.length) all.add(ctx.node.id);
          writeExpanded(subject.id, all);
          state.ui.selected[subject.id] = subject.root.id;
          saveSoon();
          rebuildMap(subject.root.id, true);
          toast('已展开全图，可拖动查看或继续放大。');
        } else if (action === 'collapse-all') {
          writeExpanded(subject.id, new Set([subject.root.id]));
          state.ui.selected[subject.id] = subject.root.id;
          saveSoon();
          rebuildMap(subject.root.id, true);
        }
        return;
      }
      const jump = e.target.closest('[data-jump]');
      if (jump) { revealNode(jump.getAttribute('data-jump'), true); return; }
      const practice = e.target.closest('[data-practice-section]');
      if (practice) {
        const nodeId = practice.getAttribute('data-practice-section');
        startSectionQuiz(subject.id, nodeId);
        return;
      }
    };
    content.oninput = (e) => {
      if (e.target === searchInput) {
        if (searchClear) searchClear.hidden = !searchInput.value;
        renderSearchResults(subject, searchInput.value, searchResults);
      }
    };
    content.onkeydown = (e) => {
      if (e.target === searchInput) {
        if (e.key === 'Escape') { searchInput.value = ''; if (searchClear) searchClear.hidden = true; if (searchResults) { searchResults.hidden = true; searchResults.innerHTML = ''; } searchInput.blur(); }
        else if (e.key === 'Enter') {
          const first = searchResults ? searchResults.querySelector('.search-hit') : null;
          if (first) { e.preventDefault(); revealNode(first.getAttribute('data-jump'), true); }
        }
      }
    };
    if (searchClear) searchClear.addEventListener('click', () => { searchInput.value = ''; searchClear.hidden = true; if (searchResults) { searchResults.hidden = true; searchResults.innerHTML = ''; } searchInput.focus(); });
    if (searchResults) searchResults.addEventListener('click', (e) => {
      const hit = e.target.closest('.search-hit');
      if (hit) revealNode(hit.getAttribute('data-jump'), true);
    });
    mapScroll.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        applyZoom(mapRuntime.zoom + (e.deltaY < 0 ? 0.08 : -0.08), true);
      }
    }, { passive: false });

    const runtimeRef = mapRuntime;
    requestAnimationFrame(() => {
      if (!mapRuntime || mapRuntime !== runtimeRef || runtimeRef.mapFor !== undefined) return;
      runtimeRef.mapFor = subject.id;
      const focusId = opts.focusId || state.ui.selected[subject.id];
      scrollNodeIntoView(focusId, opts.fromRebuild ? true : true);
    });
  }
  function renderSearchResults(subject, raw, box) {
    if (!box) return;
    const query = String(raw || '').trim();
    if (!query) { box.hidden = true; box.innerHTML = ''; return; }
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = [];
    for (const node of SUBJECT_NODES.get(subject.id) || []) {
      const ctx = NODE_CTX.get(node.id);
      const exText = Array.isArray(node.examples) ? node.examples.map((ex) => (ex && (ex.text || '') + ' ' + (ex.source || '') + ' ' + (ex.note || '')) || '').join(' ') : '';
      const haystack = [node.title || '', node.summary || '', (node.points || []).join(' '), exText].join(' ').toLowerCase();
      if (!terms.every((t) => haystack.includes(t))) continue;
      const titleLow = String(node.title || '').toLowerCase();
      let score = 0;
      if (terms.every((t) => titleLow.includes(t))) score += 100;
      if (titleLow.startsWith(terms[0])) score += 20;
      score -= ctx.depth;
      matches.push({ node, ctx, score });
    }
    matches.sort((a, b) => b.score - a.score || a.ctx.path.join('').localeCompare(b.ctx.path.join(''), 'zh-Hans-CN'));
    const shown = matches.slice(0, 18);
    if (!matches.length) {
      box.innerHTML = '<div class="search-empty">没有找到含「' + esc(query) + '」的笔记。<br>换个更短的关键词，或试着搜索人物、作品名。</div>';
    } else {
      box.innerHTML = '<div class="search-result-head">在《' + esc(subject.name) + '》中找到 ' + matches.length + ' 张相关笔记' + (matches.length > shown.length ? '，先显示前 ' + shown.length + ' 张' : '') + '</div>' + shown.map((m) => {
        const title = m.node.title || '未命名节点';
        const highlighted = esc(title).replace(new RegExp('(' + terms.map(escapeRegExp).join('|') + ')', 'gi'), '<mark>$1</mark>');
        const pathText = m.ctx.path.slice(0, -1).join(' / ') || '总纲';
        return '<button type="button" class="search-hit" data-jump="' + esc(m.node.id) + '"><span class="search-hit-title">' + highlighted + '</span><span class="search-hit-path">' + esc(pathText) + '</span></button>';
      }).join('');
    }
    box.hidden = false;
  }
  // Swipe-Review 1.1.0 (MIT) is vendored unmodified under vendor/swipe-review.
  // Its zero-dependency Python renderer turns the same mind-map data into a
  // self-contained deck; here it is embedded in the 文脉 subject shell.
  function swipeHTML(subject) {
    const deckHref = 'swipe/' + encodeURIComponent(subject.id) + '.html';
    const nodes = Math.max(1, (SUBJECT_NODES.get(subject.id) || []).length - 1);
    const branches = ((subject.root && subject.root.children) || []).length;
    return '<div class="swipe-layout">' +
      '<section class="swipe-hero">' +
        '<div class="swipe-hero-copy"><p class="guide-card-label">Swipe-Review · 左右滑卡主动回忆</p><h2>把导图读薄，<br class="swipe-br">用刷卡主动回忆。</h2>' +
        '<p>左边是黑板板书，右边是陪你理解的老师。先默答 <kbd>挖空</kbd>，再按 <kbd>空格</kbd> 揭晓；每个分支末尾还有快检，检验刚才记住没有。</p>' +
        '<div class="swipe-actions"><a class="btn btn-primary btn-sm" href="' + deckHref + '" target="_blank" rel="noopener">' + icon('play') + '全屏打开刷卡页</a><span class="swipe-keys"><kbd>空格</kbd> 揭晓 · <kbd>←</kbd><kbd>→</kbd> 翻卡 · <kbd>U</kbd> 白话救援</span></div></div>' +
        '<div class="swipe-facts" aria-label="本科刷卡内容"><div><b>' + branches + '</b><span>个分支</span></div><div><b>' + nodes + '</b><span>张知识卡</span></div><div><b>' + (subject.questions || []).length + '</b><span>道刷题库</span></div></div>' +
      '</section>' +
      '<div class="swipe-frame-shell"><iframe class="swipe-frame" src="' + deckHref + '?v=20261226" title="' + esc(subject.name) + ' · Swipe-Review 导图精读卡" loading="eager" allow="fullscreen"></iframe></div>' +
      '<div class="swipe-foot"><span>' + icon('info') + '刷卡页覆盖导图全部节点，并把单项选择题做成随堂快检；填空题和主观题请到「本科刷题」完整作答。刷卡记录保存在此浏览器内。</span><span class="swipe-credit">刷卡引擎：Swipe-Review v1.1.0 · MIT · MinzeKoi</span></div>' +
    '</div>';
  }
  function renderSubject(route) {
    const subject = SUBJECT_MAP.get(route.id);
    const meta = subjectMeta(subject.id);
    document.title = subject.name + ' · 文脉';
    // A link from a result or review may ask to open a specific node.
    const wanted = route.query ? route.query.get('node') : null;
    if (wanted) {
      const ctx = NODE_CTX.get(wanted);
      if (ctx && ctx.subject.id === subject.id) {
        const set = getExpandedSet(subject.id);
        for (const anc of ctx.ancestors) set.add(anc);
        writeExpanded(subject.id, set);
        state.ui.selected[subject.id] = wanted;
        saveSoon();
      }
    }
    viewPaint(
      '<div class="subject-page theme-' + esc(subject.id) + '">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/subject/' + encodeURIComponent(subject.id) + '">四科导图</a><span class="sep">/</span><span>' + esc(subject.name) + '</span></nav>' +
        subjectHeaderHTML(subject) +
        subjectTabsHTML(subject, route.tab, route.tab) +
        '<div id="subjectContent">' + (route.tab === 'guide' ? guideHTML(subject) : route.tab === 'swipe' ? swipeHTML(subject) : buildMapHTML(subject)) + '</div>' +
        '<footer class="page-foot">文脉 · ' + esc(subject.name) + '　|　笔记内容据所附讲义与考纲整理</footer>' +
      '</div>'
    );
    if (route.tab === 'map') bindMap(subject, { focusId: state.ui.selected[subject.id] });
  }
  function startSectionQuiz(subjectId, nodeId) {
    const subject = SUBJECT_MAP.get(subjectId);
    const ctx = NODE_CTX.get(nodeId);
    if (!subject || !ctx) return;
    const qids = (NODE_QIDS.get(nodeId) || []).slice();
    if (!qids.length) { toast('这一节暂时没有配套题目。', 'info'); return; }
    startWithGuard({ subjectId, qids: arrayShuffle(qids), title: '本节精练 · ' + ctx.node.title, mode: 'section' });
  }

  /* =========================================================
     练习中心与练习设置
     ========================================================= */
  function resumeBannerHTML() {
    const s = getActiveSession();
    if (!s || s.completed) return '';
    const done = gradedCount(s);
    const pct = s.qids.length ? Math.round(done / s.qids.length * 100) : 0;
    const subjName = s.subjectId ? SUBJECT_MAP.get(s.subjectId).name : '综合复习';
    return '<div class="resume-banner"><span class="resume-icon" aria-hidden="true">' + icon('book') + '</span><div class="resume-copy"><b>上次练习还没结束：' + esc(s.title) + '</b><span>' + esc(subjName) + ' · 已评 ' + done + ' / ' + s.qids.length + ' 题 · 进度已自动暂存</span></div><a class="btn btn-primary btn-sm" href="#/quiz">' + icon('play') + '继续作答</a></div>';
  }
  function renderPracticeCenter() {
    document.title = '练习中心 · 文脉';
    const o = overallStats();
    const subjRows = SUBJECTS.map((s) => {
      const meta = subjectMeta(s.id);
      const st = subjectStats(s.id);
      const counts = countTypes(s.questions || []);
      const typeText = TYPE_ORDER.filter((t) => counts[t]).map((t) => typeShort(t) + ' ' + counts[t]).join(' · ');
      return '<a class="practice-subject theme-' + esc(s.id) + '" href="#/practice/' + encodeURIComponent(s.id) + '">' +
        '<span class="practice-subject-glyph" aria-hidden="true">' + esc(meta.glyph) + '</span>' +
        '<div><h3 class="practice-subject-title">' + esc(s.name) + '</h3><p class="practice-subject-meta">共 ' + st.total + ' 题' + (typeText ? ' · ' + typeText : '') + '</p></div>' +
        '<div class="practice-mini-progress"><div class="mini-top"><span>已练</span><b>' + st.progress + '%</b></div><div class="progress-track"><span class="progress-fill" style="width:' + st.progress + '%"></span></div></div>' +
        '<span class="practice-subject-go">进入题库 ' + icon('arrowRight') + '</span>' +
      '</a>';
    }).join('');
    viewPaint(
      '<div class="practice-page">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>练习中心</span></nav>' +
        '<header class="page-head"><div><p class="page-kicker">刷题 · 以题验学</p><h1 class="page-title">练习中心</h1><p class="page-sub">读完导图，用题目检查自己。答题进度自动保存在本机，错题会自动进入错题本。</p></div></header>' +
        resumeBannerHTML() +
        '<section class="stats-strip" aria-label="总体练习情况">' +
          '<div class="stat-tile"><span class="stat-icon">' + icon('book') + '</span><div class="stat-copy"><b>' + o.answered + ' <small style="font:500 11px var(--sans);color:var(--ink-3)">/ ' + o.total + '</small></b><span>已练题目 · 四科合计</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-good">' + icon('target') + '</span><div class="stat-copy"><b>' + (o.accuracy == null ? '—' : o.accuracy + '%') + '</b><span>累计作答正确率' + (o.attempts ? ' · ' + o.attempts + ' 次' : '') + '</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-bad">' + icon('bookmark') + '</span><div class="stat-copy"><b>' + o.wrongActive + '</b><span>错题待重练</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-gold">' + icon('star') + '</span><div class="stat-copy"><b>' + o.favorites + '</b><span>收藏的题目</span></div></div>' +
        '</section>' +
        '<div class="practice-layout">' +
          '<section aria-label="分科题库"><div class="section-head" style="margin-top:6px"><div><h2>分科练习</h2><p>按科目进入，选择快速自测、专项训练或章节精练。</p></div></div><div class="practice-subjects">' + subjRows + '</div></section>' +
          '<aside class="practice-aside" aria-label="复习入口">' +
            '<a class="mini-review-card" href="#/wrong"><div class="mini-review-top"><span class="mini-review-title">' + icon('bookmark') + '错题本</span><span class="mini-review-count">' + o.wrongActive + '</span></div><p>做错的题自动收进来；重练答对后移出，或手动整理。</p></a>' +
            '<a class="mini-review-card" href="#/favorites"><div class="mini-review-top"><span class="mini-review-title">' + icon('star') + '我的收藏</span><span class="mini-review-count">' + o.favorites + '</span></div><p>把反复要看的题留在这里，随时单独练习或集中回看。</p></a>' +
            '<div class="review-note-card"><p class="label">温故 · 小贴士</p><p>先合上笔记，用自己的话答一遍；再对照解析，把漏掉的要点写回对应导图。错一次不要紧，重要的是知道为什么。</p></div>' +
          '</aside>' +
        '</div>' +
        '<footer class="page-foot">一次只练一组，专心比题量更重要。</footer>' +
      '</div>'
    );
  }
  function renderSelectOptions(values, labels, selected) {
    return values.map((v, i) => '<option value="' + esc(v) + '"' + (String(v) === String(selected) ? ' selected' : '') + '>' + esc(labels[i]) + '</option>').join('');
  }
  function renderSetup(route) {
    const subject = SUBJECT_MAP.get(route.id);
    const meta = subjectMeta(subject.id);
    document.title = '练习设置 · ' + subject.name + ' · 文脉';
    const stats = subjectStats(subject.id);
    const qs = subject.questions || [];
    const counts = countTypes(qs);
    const obj = qs.filter((q) => OBJECTIVE.has(q.type));
    const objCount = obj.length;
    const quickOptions = [];
    const quickLabels = [];
    [10, 20, 30].forEach((n) => { if (objCount > 0 && n < objCount) { quickOptions.push(String(n)); quickLabels.push(n + ' 题'); } });
    if (objCount > 0) { quickOptions.push('all'); quickLabels.push('全部 ' + objCount + ' 题'); }
    const quickSelect = renderSelectOptions(quickOptions, quickLabels, quickOptions.includes('10') ? '10' : 'all');
    const typeChecks = TYPE_ORDER.filter((t) => counts[t]).map((t) => {
      const checked = t === 'single' || (!counts.single && t === TYPE_ORDER.find((x) => counts[x]));
      return '<label class="type-check"><input type="checkbox" value="' + t + '"' + (checked ? ' checked' : '') + '><span>' + esc(typeShort(t)) + ' <small>' + counts[t] + '</small></span></label>';
    }).join('');
    const rootChildren = Array.isArray(subject.root.children) ? subject.root.children : [];
    const chapterOptions = rootChildren.map((ch) => '<option value="' + esc(ch.id) + '">' + esc(ch.title) + '（' + (NODE_QIDS.get(ch.id) || []).length + ' 题）</option>').join('');
    const chapterFirstCount = rootChildren.length ? (NODE_QIDS.get(rootChildren[0].id) || []).length : 0;
    const recent = Object.values(state.records).some((r) => r.lastAt);
    viewPaint(
      '<div class="setup-page theme-' + esc(subject.id) + '">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/practice">练习中心</a><span class="sep">/</span><span>' + esc(subject.name) + '</span></nav>' +
        '<header class="page-head"><div><p class="page-kicker">' + esc(meta.glyph) + ' · ' + esc(subject.name) + '题库</p><h1 class="page-title">' + esc(subject.name) + ' · 练习设置</h1><p class="page-sub">' + esc(subject.description || '') + '</p></div><a class="btn btn-ghost" href="#/subject/' + encodeURIComponent(subject.id) + '">' + icon('map') + '回看本科导图</a></header>' +
        resumeBannerHTML() +
        '<section class="setup-overview" aria-label="本科题库概况"><div class="setup-overview-main"><b>选一种节奏，开始动笔。</b><span>每做完一题提交后立刻判分或对照参考答案，答题记录自动保存。</span></div>' +
          '<div class="setup-overview-stats"><span class="setup-overview-stat"><b>' + stats.total + '</b>题总计</span><span class="setup-overview-stat"><b>' + objCount + '</b>客观题</span><span class="setup-overview-stat"><b>' + (stats.total - objCount) + '</b>主观题</span><span class="setup-overview-stat"><b>' + stats.answered + '</b>已练过</span></div>' +
        '</section>' +
        '<div class="setup-layout">' +
          '<div class="mode-grid">' +
            '<section class="mode-card"><div class="mode-icon" aria-hidden="true">' + icon('refresh') + '</div><h3>快速自测</h3><p>' + (objCount ? '从本科客观题里随机抽一组，逐题提交、即刻看解析，适合课前热身或碎片时间。' : '本科题库只有名词解释、简答、论述三种主观题，没有客观题，也不提供选择题自测。') + '</p>' +
              '<div class="mode-field"><label for="quickCount"><span>抽取题量</span><b>' + (objCount ? '从 ' + objCount + ' 道客观题中随机' : '本科不设客观题') + '</b></label><select id="quickCount" class="select"' + (objCount ? '' : ' disabled') + '>' + quickSelect + '</select></div>' +
              '<div class="mode-hint">' + (objCount ? '题型混合：只使用本卷导图与题库中实际存在的题型。' : '请使用右侧「专项训练」，先起草作答，再对照分点参考答案自评。') + '</div>' +
              '<button type="button" class="btn btn-primary" data-start-mode="quick"' + (objCount ? '' : ' disabled') + '>' + icon('play') + (objCount ? '开始快速自测' : '仅主观题') + '</button>' +
            '</section>' +
            '<section class="mode-card"><div class="mode-icon" aria-hidden="true">' + icon('layers') + '</div><h3>专项训练</h3><p>按题型自由组合。只勾一个题型就专攻它，勾多个就混合练。</p>' +
              '<div class="mode-field"><label><span>选择题型</span><b>可同时选多个题型</b></label><div class="type-checks">' + (typeChecks || '<span class="muted small">暂无题型</span>') + '</div></div>' +
              '<div class="mode-field"><label for="topicCount"><span>本次题量</span><b id="topicHint">随机抽取</b></label><select id="topicCount" class="select">' + renderSelectOptions(['10', '20', 'all'], ['10 题', '20 题', '全部'], '10') + '</select></div>' +
              '<button type="button" class="btn btn-primary" data-start-mode="topic"' + (qs.length ? '' : ' disabled') + '>' + icon('play') + '开始专项训练</button>' +
            '</section>' +
            '<section class="mode-card"><div class="mode-icon" aria-hidden="true">' + icon('map') + '</div><h3>章节精练</h3><p>沿着思维导图的主干逐章过关，把一块内容读透、练熟。</p>' +
              '<div class="mode-field"><label for="chapterSelect"><span>选择章节</span><b>本科主干</b></label><select id="chapterSelect" class="select"' + (rootChildren.length ? '' : ' disabled') + '>' + (chapterOptions || '<option value="">暂无章节</option>') + '</select></div>' +
              '<div class="mode-field"><label for="chapterCount"><span>本次题量</span><b id="chapterHint">本章共 ' + chapterFirstCount + ' 题</b></label><select id="chapterCount" class="select">' + renderSelectOptions(['all', '10', '20'], ['全部', '10 题', '20 题'], 'all') + '</select></div>' +
              '<button type="button" class="btn btn-primary" data-start-mode="chapter"' + (rootChildren.length ? '' : ' disabled') + '>' + icon('play') + (rootChildren.length ? '开始章节精练' : '暂无章节题') + '</button>' +
            '</section>' +
          '</div>' +
          '<div class="setup-recent"><p>' + icon('info') + ' <b>小提示：</b>' + (recent ? '你已有些作答记录。错题和收藏可以在练习中心单独重练；答题中的草稿也会自动暂存。' : (objCount ? '第一次练习？先选「快速自测」感受题型，也可以从导图里挑一个小节，读完就练。' : '本科全部为主观题：从「专项训练」选择名词解释、简答或论述开始，先作答再看参考答案。')) + '</p><a class="text-link" href="#/subject/' + encodeURIComponent(subject.id) + '/guide">看本科备考指南 ' + icon('arrowRight') + '</a></div>' +
        '</div>' +
        '<footer class="page-foot">不赶进度，一次专注一组就好。</footer>' +
      '</div>'
    );
    const view = document.getElementById('view');
    const updateTopicHint = () => {
      const selected = Array.from(view.querySelectorAll('.type-check input:checked')).map((i) => i.value);
      let pool = qs.filter((q) => selected.includes(q.type)).length;
      const limitValue = document.getElementById('topicCount').value;
      const n = limitValue === 'all' ? pool : Math.min(pool, parseInt(limitValue, 10));
      const hint = document.getElementById('topicHint');
      if (hint) hint.textContent = selected.length ? '可选 ' + pool + ' 题 · 本次抽 ' + n + ' 题' : '请至少选一种题型';
    };
    const updateChapterHint = () => {
      const sel = document.getElementById('chapterSelect');
      const hint = document.getElementById('chapterHint');
      if (!sel || !hint) return;
      const total = (NODE_QIDS.get(sel.value) || []).length;
      const cSelect = document.getElementById('chapterCount');
      const limitValue = cSelect ? cSelect.value : 'all';
      hint.textContent = '本章共 ' + total + ' 题 · 本次抽 ' + (limitValue === 'all' ? total : Math.min(total, parseInt(limitValue, 10))) + ' 题';
    };
    updateTopicHint();
    view.oninput = (e) => {
      if (e.target.matches('.type-check input')) updateTopicHint();
      if (e.target.id === 'topicCount') updateTopicHint();
      if (e.target.id === 'chapterCount' || e.target.id === 'chapterSelect') updateChapterHint();
    };
    view.onchange = view.oninput;
    view.onclick = (e) => {
      const btn = e.target.closest('[data-start-mode]');
      if (!btn) return;
      const mode = btn.getAttribute('data-start-mode');
      if (mode === 'quick') {
        const val = document.getElementById('quickCount').value;
        const list = arrayShuffle(obj.map((q) => q.id));
        const qids = val === 'all' ? list : list.slice(0, parseInt(val, 10));
        startWithGuard({ subjectId: subject.id, qids, title: '快速自测', mode: 'quick' });
      } else if (mode === 'topic') {
        const selected = Array.from(view.querySelectorAll('.type-check input:checked')).map((i) => i.value);
        if (!selected.length) { toast('请至少选择一种题型。', 'warning'); return; }
        const pool = qs.filter((q) => selected.includes(q.type)).map((q) => q.id);
        const val = document.getElementById('topicCount').value;
        const list = arrayShuffle(pool);
        const qids = val === 'all' ? list : list.slice(0, parseInt(val, 10));
        startWithGuard({ subjectId: subject.id, qids, title: '专项训练 · ' + selected.map(typeShort).join(' / '), mode: 'topic' });
      } else if (mode === 'chapter') {
        const id = document.getElementById('chapterSelect').value;
        const ctx = NODE_CTX.get(id);
        if (!ctx) return;
        const pool = (NODE_QIDS.get(id) || []).slice();
        const val = document.getElementById('chapterCount').value;
        const list = arrayShuffle(pool);
        const qids = val === 'all' ? list : list.slice(0, parseInt(val, 10));
        startWithGuard({ subjectId: subject.id, qids, title: '章节精练 · ' + ctx.node.title, mode: 'chapter' });
      }
    };
  }

  /* =========================================================
     答题界面
     ========================================================= */
  function normalizeFill(value) {
    return String(value == null ? '' : value).normalize('NFKC').toLowerCase()
      .replace(/[\s\u3000]+/g, '')
      .replace(/[，,。.．、；;：:！!？?（）()《》〈〉“”‘’"'「」『』\[\]【】]/g, '');
  }
  function fillIsCorrect(q, ans) {
    const blanks = Array.isArray(q.blanks) ? q.blanks : [];
    if (!blanks.length) return false;
    return blanks.every((b, i) => {
      const given = normalizeFill(ans.value && ans.value[i]);
      const accepted = Array.isArray(b.answers) ? b.answers : (b.answers != null ? [b.answers] : []);
      return accepted.some((a) => normalizeFill(a) === given);
    });
  }
  function choiceIsCorrect(q, ans) {
    if (q.type === 'multiple') {
      const correct = Array.isArray(q.answer) ? q.answer.slice().sort((a, b) => a - b) : [];
      const given = Array.isArray(ans.value) ? ans.value.slice().sort((a, b) => a - b) : [];
      return correct.length === given.length && correct.every((v, i) => v === given[i]);
    }
    if (q.type === 'judge') return ans.value === !!q.answer;
    return ans.value === q.answer;
  }
  function lettersFor(indices) { return indices.slice().sort((a, b) => a - b).map((i) => String.fromCharCode(65 + i)).join('、'); }
  function correctLetters(q) {
    if (q.type === 'multiple') return Array.isArray(q.answer) ? lettersFor(q.answer) : '';
    if (q.type === 'single') return isNum(q.answer) ? String.fromCharCode(65 + q.answer) : '';
    if (q.type === 'judge') return q.answer ? '正确' : '错误';
    return '';
  }
  function formatCorrectAnswer(q) {
    if (q.type === 'fill') {
      return (q.blanks || []).map((b, i) => '第 ' + (i + 1) + ' 空：' + ((b.answers || [])[0] || '—')).join('；');
    }
    if (q.type === 'single' || q.type === 'judge') return correctLetters(q);
    if (q.type === 'multiple') return correctLetters(q);
    if (SUBJECTIVE.has(q.type)) return '见参考答案';
    return '—';
  }
  function formatUserAnswer(q, ans) {
    if (!ans) return '未作答';
    if (q.type === 'single') return isNum(ans.value) ? String.fromCharCode(65 + ans.value) : '未选择';
    if (q.type === 'multiple') return Array.isArray(ans.value) && ans.value.length ? lettersFor(ans.value) : '未选择';
    if (q.type === 'judge') return ans.value === true ? '正确' : (ans.value === false ? '错误' : '未选择');
    if (q.type === 'fill') return (q.blanks || []).map((b, i) => '第 ' + (i + 1) + ' 空：' + (String((ans.value && ans.value[i]) || '').trim() || '（空）')).join('；');
    if (SUBJECTIVE.has(q.type)) return ans.draft && ans.draft.trim() ? ans.draft.trim() : '未写草稿';
    return '—';
  }
  function difficultyHTML(level) {
    const n = clamp(Math.round(Number(level) || 1), 1, 3);
    return '<span class="q-diff" aria-label="难度：' + DIFF_LABEL[n] + '">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '<span class="q-diff-label">' + DIFF_LABEL[n] + '</span></span>';
  }
  function promptHTML(q) {
    if (q.type === 'fill') {
      let i = 0;
      return esc(q.prompt || '').replace(/_{4}/g, () => { i++; return '<span class="blank-inline" aria-label="第 ' + i + ' 空">（' + i + '）</span>'; }).replace(/\n/g, '<br>');
    }
    return esc(q.prompt || '').replace(/\n/g, '<br>');
  }
  function promptPlain(q) {
    return String(q.prompt || '').replace(/_{4}/g, '（　）').replace(/\s+/g, ' ').trim();
  }
  function referenceHTML(q) {
    const points = Array.isArray(q.reference) ? q.reference : [];
    return '<div class="reference-box"><div class="reference-head"><h3>参考答案</h3>' + (q.referenceLength ? '<span class="chip">' + esc(q.referenceLength) + '</span>' : '') + '</div>' +
      (points.length ? '<ol class="reference-points">' + points.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ol>' : '<p class="muted">暂无参考答案。</p>') +
      (q.quote ? '<blockquote class="reference-quote">' + esc(q.quote) + '</blockquote>' : '') +
    '</div>';
  }
  function quizFeedbackHTML(q, ans) {
    const ok = isCorrect(q, ans);
    const correct = formatCorrectAnswer(q);
    return '<div class="feedback-box' + (ok ? '' : ' is-bad') + '">' +
      '<div class="feedback-head"><p class="feedback-verdict">' + icon(ok ? 'check' : 'close') + (ok ? '回答正确' : '还差一点，再看一眼解析') + '</p>' +
        '<span class="chip ' + (ok ? 'chip-good' : 'chip-bad') + '">' + esc(typeShort(q.type)) + '</span></div>' +
      '<p class="feedback-answer">' + (ok ? '你的答案已记入学习档案。' : '你的作答：' + esc(formatUserAnswer(q, ans))) + (q.type !== 'fill' || ok ? '　<b>正确答案：' + esc(correct) + '</b>' : '') + '</p>' +
      (q.explanation ? '<p class="feedback-explain"><strong>解析 · </strong>' + esc(q.explanation) + '</p>' : '') +
      (q.examTip ? '<div class="feedback-extra"><b>答题提示：</b>' + esc(q.examTip) + '</div>' : '') +
    '</div>';
  }
  function quizCardHTML(session, q, ans, index) {
    const qctx = QUESTION_CTX.get(q.id);
    const subject = qctx.subject;
    const meta = subjectMeta(subject.id);
    const rec = getRecord(q.id);
    const favorable = !!(rec && rec.favorite);
    const graded = isGraded(q, ans);
    let body = '';
    if (q.type === 'single' || q.type === 'multiple') {
      const options = Array.isArray(q.options) ? q.options : [];
      const selected = q.type === 'multiple' ? (Array.isArray(ans.value) ? ans.value : []) : [ans.value];
      const correctIndices = q.type === 'multiple' ? (Array.isArray(q.answer) ? q.answer : []) : [q.answer];
      if (!ans.submitted) {
        body += '<div class="quiz-options" role="group" aria-label="题目选项">' + options.map((opt, i) => {
          const checked = selected.includes(i);
          return '<label class="quiz-option"><input type="' + (q.type === 'multiple' ? 'checkbox' : 'radio') + '" name="q-' + esc(q.id) + '" value="' + i + '"' + (checked ? ' checked' : '') + '><span class="opt-key">' + String.fromCharCode(65 + i) + '</span><span class="opt-text">' + esc(opt) + '</span></label>';
        }).join('') + '</div>';
      } else {
        body += '<div class="quiz-options" role="group" aria-label="选项与判分">' + options.map((opt, i) => {
          const isAns = correctIndices.includes(i);
          const isSel = selected.includes(i);
          let cls = 'quiz-option is-static';
          let mark = '';
          if (isAns) { cls += ' is-answer'; mark = isSel ? '✓ 选对' : '正确答案'; }
          else if (isSel) { cls += ' is-wrong'; mark = '✕ 你的选择'; }
          else cls += ' is-dim';
          return '<div class="' + cls + '"><span class="opt-key">' + String.fromCharCode(65 + i) + '</span><span class="opt-text">' + esc(opt) + '</span>' + (mark ? '<span class="opt-mark">' + mark + '</span>' : '') + '</div>';
        }).join('') + '</div>';
      }
    } else if (q.type === 'judge') {
      const opts = [{ value: true, key: '对', text: '正确' }, { value: false, key: '错', text: '错误' }];
      if (!ans.submitted) {
        body += '<div class="quiz-options" role="group" aria-label="选项">' + opts.map((o) => '<label class="quiz-option"><input type="radio" name="q-' + esc(q.id) + '" value="' + o.value + '"' + (ans.value === o.value ? ' checked' : '') + '><span class="opt-key">' + o.key + '</span><span class="opt-text">' + o.text + '</span></label>').join('') + '</div>';
      } else {
        body += '<div class="quiz-options" role="group" aria-label="选项与判分">' + opts.map((o) => {
          const isAns = o.value === !!q.answer;
          const isSel = ans.value === o.value;
          let cls = 'quiz-option is-static';
          let mark = '';
          if (isAns) { cls += ' is-answer'; mark = isSel ? '✓ 选对' : '正确答案'; }
          else if (isSel) { cls += ' is-wrong'; mark = '✕ 你的选择'; }
          else cls += ' is-dim';
          return '<div class="' + cls + '"><span class="opt-key">' + o.key + '</span><span class="opt-text">' + o.text + '</span>' + (mark ? '<span class="opt-mark">' + mark + '</span>' : '') + '</div>';
        }).join('') + '</div>';
      }
    } else if (q.type === 'fill') {
      body += '<div class="fill-form">' + (q.blanks || []).map((b, i) => {
        let cls = '';
        if (ans.submitted) {
          const given = normalizeFill(ans.value && ans.value[i]);
          const accepted = (b.answers || []).map(normalizeFill);
          cls = accepted.includes(given) ? ' is-correct' : ' is-wrong';
        }
        return '<div class="fill-row' + cls + '"><label class="fill-index" for="fill-' + i + '">第 ' + (i + 1) + ' 空</label><input id="fill-' + i + '" class="fill-input" type="text" autocomplete="off" data-fill-index="' + i + '" value="' + esc((ans.value && ans.value[i]) || '') + '" placeholder="在此填写" aria-label="第 ' + (i + 1) + ' 空"' + (ans.submitted ? ' disabled' : '') + '>' + (!ans.submitted && b.hint ? '<span class="fill-hint">' + esc(b.hint) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
      if (ans.submitted && q.blanks && q.blanks.length) {
        body += '<div class="fill-feedback">' + q.blanks.map((b, i) => {
          const given = normalizeFill(ans.value && ans.value[i]);
          const accepted = (b.answers || []).map(normalizeFill);
          const ok = accepted.includes(given);
          return '<div>第 ' + (i + 1) + ' 空：' + (ok ? '✓ 正确' : '✕ 应为 <b>' + esc((b.answers || [])[0] || '—') + '</b>') + '</div>';
        }).join('') + '</div>';
      }
    } else {
      const locked = !!ans.selfGrade;
      body += '<div class="quiz-subjective"><label class="sr-only" for="draftAnswer">你的答题草稿</label><textarea id="draftAnswer" placeholder="先写下关键词与思路，再对照参考答案…" spellcheck="false"' + (locked ? ' disabled' : '') + '>' + esc(ans.draft || '') + '</textarea><div class="draft-meta"><span>先在草稿中组织答案，不必逐字照抄。</span><span class="draft-count" id="draftCount">' + (ans.draft || '').replace(/\s/g, '').length + ' 字</span></div>' +
        '<div class="quiz-actions">' + (!ans.revealed ? '<button type="button" class="btn btn-primary btn-lg" data-action="reveal">' + icon('book') + '对照参考答案</button><span class="hint">先思考，再翻看</span>' : '') + '</div>' +
        (ans.revealed ? referenceHTML(q) + '<div class="self-assess">' +
          (ans.selfGrade ? '<div class="self-result' + (ans.selfGrade === 'review' ? ' is-review' : '') + '">' + icon(ans.selfGrade === 'mastered' ? 'check' : 'refresh') + (ans.selfGrade === 'mastered' ? '已自评：答出了要点，已记入掌握。' : '已自评：还需复习，已加入错题本。') + '</div>' : '<p>对照参考答案，诚实地给自己一个判断：</p><div class="self-assess-btns"><button type="button" class="btn btn-primary" data-action="self" data-grade="mastered">' + icon('check') + '我答出了要点</button><button type="button" class="btn btn-ghost" data-action="self" data-grade="review">' + icon('refresh') + '还需复习</button></div>') +
        '</div>' : '') + '</div>';
    }
    if (OBJECTIVE.has(q.type)) {
      if (!ans.submitted) {
        body += '<div class="quiz-actions"><button type="button" class="btn btn-primary btn-lg" data-action="submit">' + icon('check') + '提交答案</button><span class="hint">' + (q.type === 'multiple' ? '多选题：选出所有正确项' : (q.type === 'fill' ? '填写全部空格后提交' : '选定后提交，立即判分')) + '</span></div>';
      } else {
        body += quizFeedbackHTML(q, ans);
      }
    }
    return '<article class="quiz-card" id="quizCard">' +
      '<div class="quiz-meta"><span class="q-type-badge">' + esc(typeLabel(q.type)) + '</span>' + difficultyHTML(q.difficulty) + '<span class="q-section">对应笔记 · ' + esc(qctx.nodeCtx ? qctx.nodeCtx.node.title : '未分类') + '</span><span class="quiz-meta-spacer"></span>' +
        '<button type="button" class="fav-btn' + (favorable ? ' is-fav' : '') + '" data-fav="' + esc(q.id) + '" aria-pressed="' + (favorable ? 'true' : 'false') + '" title="' + (favorable ? '取消收藏' : '收藏本题') + '">' + icon('star') + '<span>' + (favorable ? '已收藏' : '收藏') + '</span></button>' +
      '</div>' +
      '<h2 class="quiz-prompt">' + promptHTML(q) + '</h2>' + body +
    '</article>';
  }
  function quizPageHTML(session) {
    const qid = session.qids[session.index];
    const q = Q_BY_ID.get(qid);
    const qctx = QUESTION_CTX.get(qid);
    const subject = qctx.subject;
    const meta = subjectMeta(subject.id);
    const ans = answerFor(session, qid);
    const graded = isGraded(q, ans);
    const total = session.qids.length;
    const index = session.index;
    const isLast = index === total - 1;
    const done = gradedCount(session);
    const pct = total ? Math.round((index + 1) / total * 100) : 0;
    const footerMid = CHOICE.has(q.type)
      ? '<span class="keycap">A–D</span> 选择　<span class="keycap">Enter</span> 提交 / 下一题'
      : (q.type === 'fill' ? '<span class="keycap">Enter</span> 提交 / 下一题' : '先思考，再对照参考答案');
    return '<div class="quiz-page ' + themeClass(subject.id) + '">' +
      '<div class="quiz-topline"><button type="button" class="quiz-exit" data-action="exit">' + icon('left') + '暂存并退出</button><span class="quiz-context">' + esc(meta.number) + ' · ' + esc(subject.name) + '</span></div>' +
      '<div class="quiz-title-row"><h1 class="quiz-title">' + esc(session.title) + '<small>' + esc(subject.name) + ' · 本科练习</small></h1><button type="button" class="btn btn-ghost btn-sm" data-action="sheet">' + icon('grid') + '答题卡 <span style="color:var(--ink-3);font-weight:400">' + done + ' / ' + total + '</span></button></div>' +
      '<div class="quiz-progress-wrap"><div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div><span class="quiz-progress-num"><b>' + (index + 1) + '</b> / ' + total + ' 题</span></div>' +
      quizCardHTML(session, q, ans, index) +
      '<div class="quiz-footer"><button type="button" class="btn btn-ghost" id="quiz-prev" data-action="prev"' + (index === 0 ? ' disabled' : '') + '>' + icon('left') + '上一题</button>' +
        '<div class="quiz-footer-mid">' + footerMid + '</div>' +
        '<button type="button" class="btn ' + (graded ? (isLast ? 'btn-dark' : 'btn-primary') : 'btn-ghost') + '" id="quiz-next" data-action="next">' + (isLast ? '查看结果' : '下一题') + ' ' + icon('right') + '</button></div>' +
      '<p class="quiz-session-note">进度自动保存在本机 · 已评 ' + done + ' / ' + total + ' 题' + (total - done > 0 ? ' · 剩余 ' + (total - done) + ' 题' : '') + '</p>' +
    '</div>';
  }
  function quizPageTitle(session) {
    const qid = session.qids[session.index];
    const ctx = QUESTION_CTX.get(qid);
    return (ctx ? ctx.subject.shortName + ' · ' : '') + session.title + ' · 文脉';
  }
  function renderQuizPage(opts) {
    const session = getActiveSession();
    if (!session) { renderNoSession('还没有正在进行的练习'); return; }
    if (session.completed) { renderResultBody(session); return; }
    const y = opts && opts.preserveScroll ? window.scrollY : 0;
    document.title = quizPageTitle(session);
    viewPaint(quizPageHTML(session));
    bindQuizHandlers();
    updateChrome();
    if (opts && opts.preserveScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function markCurrentAnswer(session, q, ans) {
    if (ans.submitted) return;
    ans.submitted = true;
    const correct = q.type === 'fill' ? fillIsCorrect(q, ans) : choiceIsCorrect(q, ans);
    ans.correct = correct;
    const result = recordAttempt(q.id, correct);
    saveState();
    if (result.resolvedWrong) toast('回答正确，已把这道题移出错题本。', 'success');
  }
  function submitCurrentAnswer() {
    const session = getActiveSession();
    if (!session || session.completed) return;
    const qid = session.qids[session.index];
    const q = Q_BY_ID.get(qid);
    if (!q || !OBJECTIVE.has(q.type)) return;
    const ans = answerFor(session, qid);
    if (ans.submitted) return;
    if (q.type === 'multiple') {
      if (!Array.isArray(ans.value) || !ans.value.length) { toast('多选题请至少选择一项。', 'warning'); return; }
    } else if (q.type === 'single' || q.type === 'judge') {
      if (ans.value === null || ans.value === undefined) { toast(q.type === 'judge' ? '请先判断正误。' : '请先选择一个选项。', 'warning'); return; }
    } else if (q.type === 'fill') {
      if (!Array.isArray(ans.value) || ans.value.some((v) => !String(v || '').trim())) { toast('请填写全部空格后再提交。', 'warning'); return; }
    }
    markCurrentAnswer(session, q, ans);
    renderQuizPage({ preserveScroll: true });
  }
  function revealCurrentReference() {
    const session = getActiveSession();
    if (!session) return;
    const qid = session.qids[session.index];
    const ans = answerFor(session, qid);
    if (!ans.revealed) { ans.revealed = true; saveState(); renderQuizPage({ preserveScroll: true }); }
  }
  function selfGradeCurrent(grade) {
    const session = getActiveSession();
    if (!session) return;
    const qid = session.qids[session.index];
    const q = Q_BY_ID.get(qid);
    const ans = answerFor(session, qid);
    if (ans.selfGrade || !ans.revealed) return;
    ans.selfGrade = grade === 'mastered' ? 'mastered' : 'review';
    const correct = grade === 'mastered';
    const result = recordAttempt(q.id, correct);
    saveState();
    if (!correct) toast('已加入错题本，稍后回来重练。', 'info');
    else if (result.resolvedWrong) toast('已自评掌握，本题已移出错题本。', 'success');
    renderQuizPage({ preserveScroll: true });
  }
  function revealOrGradeDone(session) {
    const s = session || getActiveSession();
    if (!s) return false;
    const qid = s.qids[s.index];
    const q = Q_BY_ID.get(qid);
    const ans = answerFor(s, qid);
    if (!q) return false;
    if (OBJECTIVE.has(q.type)) return !!ans.submitted;
    return !!(ans.revealed && ans.selfGrade);
  }
  function goQuizIndex(newIndex) {
    const s = getActiveSession();
    if (!s) return;
    s.index = clamp(newIndex, 0, s.qids.length - 1);
    saveState();
    renderQuizPage({ preserveScroll: false });
  }
  function nextQuizStep() {
    const s = getActiveSession();
    if (!s) return;
    if (s.index >= s.qids.length - 1) { finishSession(); return; }
    goQuizIndex(s.index + 1);
  }
  function finalizeSession(session) {
    session.completed = true;
    session.endedAt = Date.now();
    saveState();
    closeModal(true);
    go('#/result');
  }
  function finishSession() {
    const s = getActiveSession();
    if (!s) return;
    const out = sessionOutcome(s);
    if (out.unanswered > 0) {
      openConfirm('还有 ' + out.unanswered + ' 题未完成', '<p>本次共 ' + out.total + ' 题，目前已完成并评分 <b>' + out.graded + '</b> 题，还有 <b>' + out.unanswered + '</b> 题未作答或未自评。</p><p>可以先交卷查看当前结果，之后也能从成绩页回到练习继续完成。</p>', '仍然交卷', () => { finalizeSession(s); }, 'btn-primary');
    } else {
      finalizeSession(s);
    }
  }
  function handleQuizPrimaryAction() {
    const s = getActiveSession();
    if (!s || s.completed || document.getElementById('modalRoot').firstElementChild) return;
    const qid = s.qids[s.index];
    const q = Q_BY_ID.get(qid);
    if (!q) return;
    const ans = answerFor(s, qid);
    if (OBJECTIVE.has(q.type)) {
      if (!ans.submitted) submitCurrentAnswer(); else nextQuizStep();
    } else if (!ans.revealed) revealCurrentReference();
    else if (!ans.selfGrade) toast('请先对照参考答案完成自评。', 'info');
    else nextQuizStep();
  }
  function openAnswerSheet() {
    const s = getActiveSession();
    if (!s) return;
    const cells = s.qids.map((qid, i) => {
      const q = Q_BY_ID.get(qid);
      const ans = s.answers[qid];
      let cls = 'sheet-cell';
      let label = '未作答';
      if (q && ans) {
        if (isGraded(q, ans)) { cls += isCorrect(q, ans) ? ' is-correct' : ' is-wrong'; label = isCorrect(q, ans) ? '已答对' : '需复习'; }
        else if (SUBJECTIVE.has(q.type) && ans.revealed) { cls += ' is-pending'; label = '已看答案，待自评'; }
      }
      if (i === s.index) cls += ' is-current';
      return '<button type="button" class="' + cls + '" data-sheet-index="' + i + '" title="第 ' + (i + 1) + ' 题 · ' + esc(label) + '" aria-label="第 ' + (i + 1) + ' 题，' + esc(label) + (i === s.index ? '，当前题' : '') + '">' + (i + 1) + '</button>';
    }).join('');
    openModal({
      title: '答题卡', className: 'sheet-modal', body: '<div class="answer-sheet">' + cells + '</div><div class="sheet-legend"><span><i class="sheet-dot correct"></i>已答对</span><span><i class="sheet-dot wrong"></i>需复习</span><span><i class="sheet-dot pending"></i>待自评</span><span><i class="sheet-dot"></i>未作答</span><span><i class="sheet-dot current"></i>当前题</span></div><p class="sheet-tip">点击题号可直接跳题。已提交的题目会锁定本次作答，未完成的可以稍后继续。</p>',
      onMount: (dialog) => {
        dialog.addEventListener('click', (e) => {
          const cell = e.target.closest('[data-sheet-index]');
          if (!cell) return;
          closeModal(true);
          goQuizIndex(parseInt(cell.getAttribute('data-sheet-index'), 10));
        });
      }
    });
  }
  function bindQuizHandlers() {
    const view = document.getElementById('view');
    view.onclick = (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) {
        const qid = fav.getAttribute('data-fav');
        const on = toggleFavorite(qid);
        fav.classList.toggle('is-fav', on);
        fav.setAttribute('aria-pressed', on ? 'true' : 'false');
        fav.setAttribute('title', on ? '取消收藏' : '收藏本题');
        fav.innerHTML = icon('star') + '<span>' + (on ? '已收藏' : '收藏') + '</span>';
        toast(on ? '已收藏本题，可在「我的收藏」中回看。' : '已取消收藏。', 'success');
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const action = btn.getAttribute('data-action');
        if (action === 'submit') submitCurrentAnswer();
        else if (action === 'reveal') revealCurrentReference();
        else if (action === 'self') selfGradeCurrent(btn.getAttribute('data-grade'));
        else if (action === 'prev') goQuizIndex((getActiveSession() || { index: 0 }).index - 1);
        else if (action === 'next') nextQuizStep();
        else if (action === 'sheet') openAnswerSheet();
        else if (action === 'exit') {
          const s = getActiveSession();
          saveState();
          toast('已暂存本组练习，下次可继续。', 'info');
          if (s && s.subjectId) go('#/practice/' + encodeURIComponent(s.subjectId)); else go('#/practice');
        }
        return;
      }
    };
    view.onchange = (e) => {
      const input = e.target;
      if (!input || input.tagName !== 'INPUT') return;
      const s = getActiveSession();
      if (!s) return;
      const qid = s.qids[s.index];
      const q = Q_BY_ID.get(qid);
      if (!q) return;
      const ans = answerFor(s, qid);
      if (ans.submitted) return;
      if (q.type === 'single') ans.value = Number(input.value);
      else if (q.type === 'judge') ans.value = input.value === 'true';
      else if (q.type === 'multiple') {
        ans.value = Array.from(document.querySelectorAll('#quizCard input[type="checkbox"]:checked')).map((i) => Number(i.value)).sort((a, b) => a - b);
      }
      saveSoon();
    };
    view.oninput = (e) => {
      const s = getActiveSession();
      if (!s) return;
      const qid = s.qids[s.index];
      const q = Q_BY_ID.get(qid);
      if (!q) return;
      const ans = answerFor(s, qid);
      if (q.type === 'fill' && e.target.classList && e.target.classList.contains('fill-input')) {
        if (ans.submitted) return;
        const idx = parseInt(e.target.getAttribute('data-fill-index'), 10);
        ans.value[idx] = e.target.value;
        saveSoon();
      } else if (SUBJECTIVE.has(q.type) && e.target.id === 'draftAnswer') {
        if (ans.selfGrade) return;
        ans.draft = e.target.value;
        const counter = document.getElementById('draftCount');
        if (counter) counter.textContent = e.target.value.replace(/\s/g, '').length + ' 字';
        saveSoon();
      }
    };
  }
  function globalKeydown(e) {
    if (e.key === 'Escape') {
      if (document.getElementById('modalRoot').firstElementChild) { e.preventDefault(); closeModal(); return; }
      if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeSidebar(); return; }
    }
    if (document.getElementById('modalRoot').firstElementChild) return;
    const route = parseRoute();
    if (route.name !== 'quiz') return;
    const s = getActiveSession();
    if (!s || s.completed || e.ctrlKey || e.metaKey || e.altKey) return;
    const activeEl = document.activeElement;
    const tag = activeEl ? activeEl.tagName : '';
    const isTyping = tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && activeEl.type !== 'radio' && activeEl.type !== 'checkbox') || (activeEl && activeEl.isContentEditable);
    if (isTyping) {
      if (e.key === 'Enter' && tag === 'INPUT' && activeEl.classList.contains('fill-input')) {
        e.preventDefault();
        handleQuizPrimaryAction();
      }
      return;
    }
    if (tag === 'BUTTON' || tag === 'A') return;
    const qid = s.qids[s.index];
    const q = Q_BY_ID.get(qid);
    if (!q) return;
    const ans = answerFor(s, qid);
    const key = e.key.toLowerCase();
    if (/^[a-d]$/.test(key) && !ans.submitted && CHOICE.has(q.type)) {
      const inputs = Array.from(document.querySelectorAll('#quizCard .quiz-option input'));
      const idx = key.charCodeAt(0) - 97;
      if (inputs[idx]) { e.preventDefault(); inputs[idx].click(); }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      handleQuizPrimaryAction();
    }
  }

  /* =========================================================
     结果页
     ========================================================= */
  function resultTitle(accuracy, graded) {
    if (!graded) return '尚未落笔，从头开始';
    if (accuracy >= 85) return '脉络清晰，根基扎实';
    if (accuracy >= 70) return '骨架已成，细处再磨';
    if (accuracy >= 50) return '已入门径，错处回看';
    return '回到导图，重新串联';
  }
  function resultStatus(q, ans) {
    if (!ans) return { cls: 'skip', mark: '—', text: '未作答' };
    if (OBJECTIVE.has(q.type)) {
      if (!ans.submitted) return { cls: 'skip', mark: '—', text: '未作答' };
      return ans.correct ? { cls: 'ok', mark: '✓', text: '答对' } : { cls: 'no', mark: '✕', text: '答错' };
    }
    if (ans.selfGrade === 'mastered') return { cls: 'ok', mark: '✓', text: '已掌握' };
    if (ans.selfGrade === 'review') return { cls: 'no', mark: '✕', text: '需复习' };
    if (ans.revealed) return { cls: 'pending', mark: '待', text: '已看答案，待自评' };
    return { cls: 'skip', mark: '—', text: '未作答' };
  }
  function resultItemHTML(q, ans, idx, session) {
    const qctx = QUESTION_CTX.get(q.id);
    const subject = qctx.subject;
    const st = resultStatus(q, ans);
    const rec = getRecord(q.id);
    const fav = !!(rec && rec.favorite);
    let body = '';
    if (OBJECTIVE.has(q.type)) {
      const good = st.cls === 'ok';
      body += '<p class="your-answer ' + (st.cls === 'no' ? 'bad' : (good ? 'good' : '')) + '">你的作答：<b>' + esc(formatUserAnswer(q, ans || {})) + '</b>　｜　正确答案：<b>' + esc(formatCorrectAnswer(q)) + '</b></p>';
      if (q.explanation) body += '<p class="result-explain"><strong>解析：</strong>' + esc(q.explanation) + '</p>';
      if (q.examTip) body += '<p class="result-explain"><strong>提示：</strong>' + esc(q.examTip) + '</p>';
    } else {
      if (st.cls === 'pending') body += '<p class="your-answer">你已查看参考答案，还未自评。可点「继续作答」完成自评。</p>';
      else if (ans && ans.draft && ans.draft.trim() && ans.selfGrade) body += '<p class="your-answer">你的草稿：<b>' + esc(ans.draft.trim()) + '</b></p>';
      if (ans && ans.revealed) {
        body += '<p class="result-explain"><strong>参考答案：</strong></p><ol class="result-reference">' + (q.reference || []).map((p) => '<li>' + esc(p) + '</li>').join('') + '</ol>';
        if (q.quote) body += '<p class="result-explain"><strong>引文：</strong>' + esc(q.quote) + '</p>';
        if (q.examTip) body += '<p class="result-explain"><strong>提示：</strong>' + esc(q.examTip) + '</p>';
      } else {
        body += '<p class="your-answer">本题未作答。可点「继续作答」返回练习，先写思路再对参考答案。</p>';
      }
    }
    body += '<div class="result-item-foot"><a href="#/subject/' + encodeURIComponent(subject.id) + '?node=' + encodeURIComponent(q.section) + '">' + icon('book') + '回到对应笔记</a><button type="button" data-result-fav="' + esc(q.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '">' + icon('star') + '<span>' + (fav ? '已收藏' : '收藏本题') + '</span></button></div>';
    const subLabel = session.subjectId ? '' : subject.shortName + ' · ';
    return '<details class="result-item"><summary><span class="result-status ' + st.cls + '" title="' + esc(st.text) + '">' + st.mark + '</span><span class="result-item-prompt">' + (idx + 1) + '. ' + esc(truncate(promptPlain(q), 115)) + '<small>' + esc(subLabel) + esc(typeLabel(q.type)) + ' · ' + esc(st.text) + ' · ' + esc(qctx.nodeCtx ? qctx.nodeCtx.node.title : '未分类') + '</small></span><span class="result-item-chev">' + icon('down') + '</span></summary><div class="result-item-body">' + body + '</div></details>';
  }
  function renderResultBody(session) {
    if (!session.subjectId && !session.completed) {
      // An uncompleted mixed session can still be rendered if someone opens #/result directly.
    }
    const outcome = sessionOutcome(session);
    const theme = session.subjectId && SUBJECT_MAP.has(session.subjectId) ? session.subjectId : 'mixed';
    const themeMeta = theme === 'mixed' ? { glyph: '综', number: '复', kind: '综合复习' } : subjectMeta(theme);
    const subjName = theme === 'mixed' ? '综合复习' : SUBJECT_MAP.get(theme).name;
    document.title = '练习结果 · ' + session.title + ' · 文脉';
    const title = resultTitle(outcome.accuracy, outcome.graded);
    let desc;
    if (!outcome.graded) desc = '这一组还没有已评分的作答。回到导图把脉络再串一遍，然后回来写几题——先动笔，才知道哪里需要补。';
    else if (outcome.wrong === 0) desc = '本组已评 ' + outcome.graded + ' 道题全部答对。手感正好，可以再做一组，或回到导图把相邻的分支也连起来。';
    else desc = '本组已评 ' + outcome.graded + ' 题，答对 ' + outcome.correct + ' 题。需要巩固的题已收进错题本；把它们放回对应的导图节点，再练一次会记得更牢。';
    const types = [];
    for (const qid of session.qids) { const q = Q_BY_ID.get(qid); if (q && !types.includes(q.type)) types.push(q.type); }
    const typeStats = typeStatsFor(session.qids);
    const typeCards = types.map((t) => {
      const inf = typeStats[t] || { graded: 0, correct: 0 };
      const pct = inf.graded ? Math.round(inf.correct / inf.graded * 100) : 0;
      return '<div class="result-type-card"><div class="type-ring" style="--p:' + pct + '"><span>' + (inf.graded ? pct + '%' : '—') + '</span></div><div class="type-result-copy"><b>' + esc(typeLabel(t)) + '</b><span>' + (inf.graded ? '已评 ' + inf.graded + ' · 答对 ' + inf.correct : '尚未作答') + '</span></div></div>';
    }).join('');
    const details = session.qids.map((qid, i) => {
      const q = Q_BY_ID.get(qid);
      return q ? resultItemHTML(q, session.answers[qid], i, session) : '';
    }).join('');
    const actions = [];
    if (outcome.wrong > 0) actions.push('<button type="button" class="btn btn-primary" data-result-action="retry-wrong">' + icon('refresh') + '重练本次错题（' + outcome.wrong + '）</button>');
    if (outcome.unanswered > 0) actions.push('<button type="button" class="btn ' + (outcome.wrong > 0 ? 'btn-ghost' : 'btn-primary') + '" data-result-action="continue">' + icon('pen') + '继续作答</button>');
    actions.push('<a class="btn btn-ghost" href="#/practice">' + icon('edit') + '返回练习中心</a>');
    actions.push('<a class="btn btn-quiet" href="' + (session.subjectId ? '#/subject/' + encodeURIComponent(session.subjectId) : '#/') + '">' + icon('map') + (session.subjectId ? '回到导图' : '回到首页') + '</a>');
    viewPaint(
      '<div class="result-page theme-' + esc(theme) + '">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/practice">练习中心</a><span class="sep">/</span><span>练习结果</span></nav>' +
        '<section class="result-hero" data-glyph="' + esc(themeMeta.glyph) + '">' +
          '<div class="result-ring" style="--p:' + outcome.accuracy + '" role="img" aria-label="已评题目正确率 ' + outcome.accuracy + '%"><div class="result-ring-inner"><b>' + (outcome.graded ? outcome.accuracy + '%' : '—') + '</b><small>' + (outcome.graded ? '已评正确率' : '尚未作答') + '</small></div></div>' +
          '<div class="result-copy"><p class="kicker">' + esc(themeMeta.number) + ' · ' + esc(subjName) + ' · ' + esc(session.title) + '</p><h1>' + esc(title) + '</h1><p>' + esc(desc) + '</p></div>' +
        '</section>' +
        '<section class="result-summary" aria-label="成绩概览">' +
          '<div class="stat-tile"><span class="stat-icon">' + icon('book') + '</span><div class="stat-copy"><b>' + outcome.graded + ' <small style="font:500 11px var(--sans);color:var(--ink-3)">/ ' + outcome.total + '</small></b><span>已评题目</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-good">' + icon('check') + '</span><div class="stat-copy"><b>' + outcome.correct + '</b><span>答对 / 已掌握</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-bad">' + icon('close') + '</span><div class="stat-copy"><b>' + outcome.wrong + '</b><span>需要巩固</span></div></div>' +
          '<div class="stat-tile"><span class="stat-icon tone-gold">' + icon('clock') + '</span><div class="stat-copy"><b>' + outcome.unanswered + '</b><span>未完成' + (outcome.pending ? ' · 待自评 ' + outcome.pending : '') + '</span></div></div>' +
        '</section>' +
        '<div class="result-actions">' + actions.join('') + '</div>' +
        (typeCards ? '<section class="result-section"><div class="result-section-head"><h2>题型表现</h2><span>看看哪一类还需要多练</span></div><div class="result-type-grid">' + typeCards + '</div></section>' : '') +
        '<section class="result-section"><div class="result-section-head"><h2>逐题回看</h2><span>点击题目展开答案、解析与对应笔记</span></div><div class="result-list">' + details + '</div></section>' +
        '<footer class="page-foot">错题会自动收进错题本；重练答对后自动移出。</footer>' +
      '</div>'
    );
    const view = document.getElementById('view');
    view.onclick = (e) => {
      const fav = e.target.closest('[data-result-fav]');
      if (fav) {
        const qid = fav.getAttribute('data-result-fav');
        const on = toggleFavorite(qid);
        fav.setAttribute('aria-pressed', on ? 'true' : 'false');
        const span = fav.querySelector('span'); if (span) span.textContent = on ? '已收藏' : '收藏本题';
        toast(on ? '已收藏本题。' : '已取消收藏。', 'success');
        return;
      }
      const act = e.target.closest('[data-result-action]');
      if (!act) return;
      const action = act.getAttribute('data-result-action');
      if (action === 'retry-wrong') {
        if (!outcome.wrongList.length) return;
        const title = session.subjectId ? '错题重练 · ' + session.title : '错题重练 · 综合';
        startWithGuard({ subjectId: session.subjectId, qids: arrayShuffle(outcome.wrongList), title, mode: 'wrong' });
      } else if (action === 'continue') {
        if (!outcome.unansweredList.length) return;
        session.completed = false; session.endedAt = null;
        const firstIdx = session.qids.findIndex((qid) => {
          const q = Q_BY_ID.get(qid);
          return q && !isGraded(q, session.answers[qid]);
        });
        session.index = firstIdx >= 0 ? firstIdx : 0;
        saveState();
        go('#/quiz');
      }
    };
  }

  /* =========================================================
     错题本 / 收藏
     ========================================================= */
  let collectionFilter = 'all';
  function collectionKindName(kind) { return kind === 'wrong' ? '错题本' : '我的收藏'; }
  function renderCollection(kind) {
    const isWrong = kind === 'wrong';
    const allIds = isWrong ? wrongIds() : favoriteIds();
    const counts = { all: allIds.length };
    for (const s of SUBJECTS) counts[s.id] = (isWrong ? wrongIds(s.id) : favoriteIds(s.id)).length;
    if (collectionFilter !== 'all' && !counts[collectionFilter]) collectionFilter = 'all';
    const ids = allIds.filter((qid) => collectionFilter === 'all' || QUESTION_CTX.get(qid).subject.id === collectionFilter);
    ids.sort((a, b) => (state.records[b].lastAt || 0) - (state.records[a].lastAt || 0));
    document.title = collectionKindName(kind) + ' · 文脉';
    const pills = '<button type="button" class="filter-pill' + (collectionFilter === 'all' ? ' is-active' : '') + '" data-filter="all">全部 <small>' + counts.all + '</small></button>' + SUBJECTS.map((s) => '<button type="button" class="filter-pill' + (collectionFilter === s.id ? ' is-active' : '') + '" data-filter="' + esc(s.id) + '">' + esc(s.shortName || s.name) + ' <small>' + counts[s.id] + '</small></button>').join('');
    const cards = ids.map((qid) => {
      const q = Q_BY_ID.get(qid);
      const ctx = QUESTION_CTX.get(qid);
      const rec = state.records[qid];
      const themeid = ctx.subject.id;
      let answerHTML;
      if (SUBJECTIVE.has(q.type)) {
        answerHTML = '<b>参考答案</b><ol class="ref-list">' + (q.reference || []).map((p) => '<li>' + esc(p) + '</li>').join('') + '</ol>' + (q.examTip ? '<p style="margin:6px 0 0"><b>提示：</b>' + esc(q.examTip) + '</p>' : '');
      } else {
        answerHTML = '<b>正确答案：</b>' + esc(formatCorrectAnswer(q)) + (q.explanation ? '<br><b>解析：</b>' + esc(q.explanation) : '') + (q.examTip ? '<br><b>提示：</b>' + esc(q.examTip) : '');
      }
      const info = isWrong
        ? '累计答错 ' + rec.wrong + ' 次 · 上次作答 ' + formatRelative(rec.lastAt)
        : '上次作答 ' + formatRelative(rec.lastAt) + (rec.attempts ? ' · 已练 ' + rec.attempts + ' 次' : ' · 尚未作答');
      return '<article class="collection-card theme-' + esc(themeid) + '">' +
        '<div class="collection-top"><span class="q-type-badge">' + esc(typeLabel(q.type)) + '</span><span class="chip">' + esc(ctx.subject.shortName || ctx.subject.name) + '</span><span class="from">' + esc(ctx.nodeCtx ? ctx.nodeCtx.node.title : '未分类') + '</span><span class="time" style="margin-left:auto">' + esc(info) + '</span></div>' +
        '<p class="collection-prompt">' + esc(promptPlain(q)) + '</p>' +
        '<details><summary>查看答案与解析</summary><div class="collection-answer">' + answerHTML + '</div></details>' +
        '<div class="collection-actions"><button type="button" class="btn btn-primary" data-collection-one="' + esc(qid) + '">' + icon('play') + (isWrong ? '重练本题' : '练习本题') + '</button><button type="button" class="btn btn-ghost" data-collection-remove="' + esc(qid) + '">' + icon(isWrong ? 'check' : 'star') + (isWrong ? '移出错题本' : '取消收藏') + '</button><a class="text-link" style="margin-left:auto;font-size:11.5px" href="#/subject/' + encodeURIComponent(themeid) + '?node=' + encodeURIComponent(q.section) + '">' + icon('book') + '回看笔记</a></div>' +
      '</article>';
    }).join('');
    const kicker = isWrong ? '温故 · 错题本' : '温故 · 我的收藏';
    const title = isWrong ? '错题本' : '我的收藏';
    const sub = isWrong ? '错处不是污点，是下一次答对的入口。答对后会自动移出，也可以手动整理。' : '把反复要看的题留在这里，随时集中回看或单独练习。';
    const cta = ids.length ? '<div class="page-actions"><button type="button" class="btn btn-primary" data-collection-start>' + icon(isWrong ? 'refresh' : 'play') + (isWrong ? '重练当前 ' : '练习当前 ') + ids.length + ' 题</button></div>' : '';
    viewPaint(
      '<div class="collection-page">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>' + title + '</span></nav>' +
        '<header class="page-head collection-head"><div><p class="page-kicker">' + kicker + '</p><h1 class="page-title">' + title + '</h1><p class="page-sub">' + sub + '</p></div>' + cta + '</header>' +
        (allIds.length ? '<div class="collection-toolbar"><div class="filter-pills" role="group" aria-label="按科目筛选">' + pills + '</div></div>' : '') +
        (ids.length ? '<section class="collection-list" aria-label="题目列表">' + cards + '</section>' :
          '<section class="card empty-state"><div class="empty-glyph">' + icon(isWrong ? 'check' : 'star') + '</div><h3>' + (isWrong ? (allIds.length ? '这个科目暂时没有错题' : '错题本还是空的') : (allIds.length ? '这个科目暂时没有收藏' : '还没有收藏题目')) + '</h3><p>' + (isWrong ? '做错的题会自动出现在这里。先去做一组题，遇到了错题就回来重练。' : '在答题时点一下题目右上角的「收藏」，就能把想反复看的题留在这里。') + '</p><a class="btn btn-primary" href="#/practice">' + icon('edit') + '去练习中心</a></section>') +
        '<footer class="page-foot">' + (isWrong ? '重练答对后，题目会自动移出错题本。' : '收藏的题不会自动移出，可在本题取消收藏。') + '</footer>' +
      '</div>'
    );
    const view = document.getElementById('view');
    view.onclick = (e) => {
      const filter = e.target.closest('[data-filter]');
      if (filter) { collectionFilter = filter.getAttribute('data-filter'); renderCollection(kind); window.scrollTo(0, 0); return; }
      const one = e.target.closest('[data-collection-one]');
      if (one) {
        const qid = one.getAttribute('data-collection-one');
        const ctx = QUESTION_CTX.get(qid);
        startWithGuard({ subjectId: ctx.subject.id, qids: [qid], title: (isWrong ? '错题重练' : '收藏练习') + ' · ' + ctx.subject.shortName, mode: isWrong ? 'wrong' : 'favorite' });
        return;
      }
      const start = e.target.closest('[data-collection-start]');
      if (start) {
        if (!ids.length) return;
        const first = QUESTION_CTX.get(ids[0]);
        const singleSubject = ids.every((qid) => QUESTION_CTX.get(qid).subject.id === first.subject.id) ? first.subject.id : null;
        startWithGuard({ subjectId: singleSubject, qids: arrayShuffle(ids), title: isWrong ? (singleSubject ? '错题重练 · ' + first.subject.shortName : '错题重练 · 综合') : (singleSubject ? '收藏练习 · ' + first.subject.shortName : '收藏练习 · 综合'), mode: isWrong ? 'wrong' : 'favorite' });
        return;
      }
      const remove = e.target.closest('[data-collection-remove]');
      if (remove) {
        const qid = remove.getAttribute('data-collection-remove');
        const rec = getRecord(qid);
        if (!rec) return;
        if (isWrong) { rec.wrongActive = false; rec.resolvedAt = Date.now(); toast('已移出错题本。', 'success'); }
        else { rec.favorite = false; toast('已取消收藏。', 'success'); }
        saveState();
        renderCollection(kind);
        updateChrome();
      }
    };
  }

  /* =========================================================
     学习档案
     ========================================================= */
  function renderStats() {
    document.title = '学习档案 · 文脉';
    const o = overallStats();
    const subjRows = SUBJECTS.map((s) => {
      const meta = subjectMeta(s.id);
      const st = subjectStats(s.id);
      return '<a class="subject-progress-row theme-' + esc(s.id) + '" href="#/practice/' + encodeURIComponent(s.id) + '"><span class="subject-progress-mark">' + esc(meta.glyph) + '</span><div class="subject-progress-body"><div class="subject-progress-top"><b>' + esc(s.name) + '</b><small>已练 ' + st.answered + ' / ' + st.total + ' 题' + (st.accuracy != null ? ' · 正确率 ' + st.accuracy + '%' : '') + '</small></div><div class="progress-track"><span class="progress-fill" style="width:' + st.progress + '%"></span></div></div><div class="subject-progress-num">' + st.progress + '%<small>刷题进度</small></div></a>';
    }).join('');
    const typesByType = {};
    for (const q of ALL_QUESTIONS) {
      const rec = state.records[q.id];
      if (!rec || !rec.attempts) continue;
      if (!typesByType[q.type]) typesByType[q.type] = { attempts: 0, correct: 0 };
      typesByType[q.type].attempts += rec.attempts;
      typesByType[q.type].correct += rec.correct;
    }
    const masteryTypes = TYPE_ORDER.filter((t) => typesByType[t]);
    const masteryHTML = masteryTypes.length ? '<div class="type-mastery">' + masteryTypes.map((t) => {
      const inf = typesByType[t];
      const pct = Math.round(inf.correct / inf.attempts * 100);
      return '<div class="type-mastery-row"><span>' + esc(typeShort(t)) + '</span><div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div><span class="num"><b>' + inf.correct + ' / ' + inf.attempts + '</b> · ' + pct + '%</span></div>';
    }).join('') + '</div>' : '<div class="mini-empty">还没有作答记录。做完第一组题之后，这里会出现各题型的正确率，帮你找到下一步该补的地方。</div>';
    const recent = Object.entries(state.records).filter(([qid, rec]) => Q_BY_ID.has(qid) && rec.lastAt > 0).sort((a, b) => b[1].lastAt - a[1].lastAt).slice(0, 8);
    const recentHTML = recent.length ? '<ul class="activity-list">' + recent.map(([qid, rec]) => {
      const qctx = QUESTION_CTX.get(qid);
      const ok = rec.lastResult === true;
      return '<li class="activity-item"><span class="activity-dot' + (ok ? '' : ' is-bad') + '"></span><div class="activity-copy"><p><b>' + esc(qctx.subject.shortName || qctx.subject.name) + ' · ' + esc(typeShort(qctx.q.type)) + ' · ' + (ok ? '答对' : '需复习') + '</b>　' + esc(truncate(promptPlain(qctx.q), 35)) + '</p><time datetime="' + new Date(rec.lastAt).toISOString() + '">' + esc(formatRelative(rec.lastAt)) + ' · ' + esc(formatDateTime(rec.lastAt)) + '</time></div><a class="activity-link" href="#/subject/' + encodeURIComponent(qctx.subject.id) + '?node=' + encodeURIComponent(qctx.q.section) + '">回看笔记</a></li>';
    }).join('') + '</ul>' : '<div class="mini-empty">你的学习足迹会出现在这里：每一次提交、每一道重练，都会留下时间与结果。</div>';
    const intro = o.attempts ? '你已经完成 ' + o.attempts + ' 次作答，练过 ' + o.answered + ' 道不同的题。学习不是一次冲刺，把错了的地方补上，就是稳稳步入更深处。' : '还没有作答记录。先选一科翻翻导图，再从「快速自测」开始，让题目告诉你哪里已经会了、哪里还需要再看一眼。';
    viewPaint(
      '<div class="stats-page">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>学习档案</span></nav>' +
        '<header class="page-head"><div><p class="page-kicker">温故 · 知新</p><h1 class="page-title">学习档案</h1><p class="page-sub">慢慢来，比较快。这里记录你的练习进度、正确率与最近的学习足迹。</p></div></header>' +
        '<section class="overview-card"><div class="result-ring" style="--p:' + (o.accuracy || 0) + '" role="img" aria-label="累计作答正确率 ' + (o.accuracy == null ? '暂无' : o.accuracy + '%') + '"><div class="result-ring-inner"><b>' + (o.accuracy == null ? '—' : o.accuracy + '%') + '</b><small>累计正确率</small></div></div>' +
          '<div class="overview-copy"><h2>' + (o.attempts ? '每一次回看，都在把知识读薄。' : '第一页，从一张导图开始。') + '</h2><p>' + intro + '</p>' +
            '<div class="overview-bar-label"><span>全科刷题进度 · 已练 ' + o.answered + ' / ' + o.total + ' 题</span><b>' + o.progress + '%</b></div><div class="progress-track"><span class="progress-fill" style="width:' + o.progress + '%"></span></div>' +
            '<div class="overview-mini"><span>累计作答 <b>' + o.attempts + '</b> 次</span><span>累计答对 <b>' + o.correct + '</b> 次</span><span>错题待重练 <b>' + o.wrongActive + '</b> 道</span><span>收藏 <b>' + o.favorites + '</b> 道</span></div>' +
          '</div></section>' +
        '<div class="dashboard-grid">' +
          '<div class="dashboard-stack" style="display:grid;gap:17px">' +
            '<section class="card dashboard-card"><h2>分科进度</h2><p class="card-subline">四科分别走了多远</p><div class="subject-progress-list">' + subjRows + '</div></section>' +
            '<section class="card dashboard-card"><h2>题型掌握</h2><p class="card-subline">按累计作答次数统计各题型正确率</p>' + masteryHTML + '</section>' +
          '</div>' +
          '<section class="card dashboard-card"><h2>最近学习足迹</h2><p class="card-subline">最近 8 次作答记录</p>' + recentHTML + '</section>' +
        '</div>' +
        '<div class="data-guide-card"><p><b>关于你的数据：</b>所有学习记录仅保存在当前浏览器，不会上传到任何服务器。换设备或清理浏览器前，记得先导出备份。</p><a class="btn btn-ghost btn-sm" href="#/settings">' + icon('download') + '备份与设置</a></div>' +
      '</div>'
    );
  }

  /* =========================================================
     数据与设置
     ========================================================= */
  function downloadBackup() {
    const rec = window.WenmaiRecite && window.WenmaiRecite.available ? window.WenmaiRecite : null;
    const learn = window.WenmaiLearning && window.WenmaiLearning.available ? window.WenmaiLearning : null;
    const payload = { app: 'wenmai-study', version: 1, exportedAt: new Date().toISOString(), state: state, recite: rec ? rec.exportState() : null, learning: learn ? learn.exportState() : null };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    a.href = url;
    a.download = '文脉学习档案-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('已导出学习档案，请妥善保存。', 'success');
  }
  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        let candidate = null;
        if (parsed && parsed.app === 'wenmai-study' && parsed.state && typeof parsed.state === 'object') candidate = parsed.state;
        else if (parsed && parsed.state && typeof parsed.state === 'object' && parsed.state.records) candidate = parsed.state;
        else if (parsed && parsed.records && typeof parsed.records === 'object') candidate = parsed;
        if (!candidate) throw new Error('缺少学习记录结构');
        if (!candidate.records || typeof candidate.records !== 'object') throw new Error('缺少学习记录');
        const next = sanitizeState(candidate);
        if (!Object.keys(next.records).length && Object.keys(candidate.records).length) throw new Error('没有可识别的题目记录');
        const rec = window.WenmaiRecite && window.WenmaiRecite.available ? window.WenmaiRecite : null;
        const reciteCandidate = parsed.recite || (parsed.state && typeof parsed.state === 'object' ? parsed.state.recite : null);
        const learn = window.WenmaiLearning && window.WenmaiLearning.available ? window.WenmaiLearning : null;
        state = next;
        saveState();
        if (rec && reciteCandidate && typeof reciteCandidate === 'object') rec.importState(reciteCandidate);
        if (learn && parsed.learning && typeof parsed.learning === 'object') learn.importState(parsed.learning);
        toast('学习档案已导入，共恢复 ' + Object.keys(state.records).length + ' 道题的记录。', 'success');
        renderRoute();
      } catch (err) {
        toast('文件无法识别，请选择由「文脉」导出的学习档案。', 'warning');
      }
      const input = document.getElementById('importInput');
      if (input) input.value = '';
    };
    reader.onerror = () => toast('读取文件失败，请再试一次。', 'warning');
    reader.readAsText(file, 'utf-8');
  }
  function renderSettings() {
    document.title = '数据与设置 · 文脉';
    const o = overallStats();
    viewPaint(
      '<div class="settings-page">' +
        '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>数据与设置</span></nav>' +
        '<header class="page-head"><div><p class="page-kicker">案头 · 数据管理</p><h1 class="page-title">数据与设置</h1><p class="page-sub">你的学习记录只属于你。它们保存在当前浏览器里；可以导出备份，也可以换设备后导入。</p></div></header>' +
        '<div class="settings-layout">' +
          '<section class="card settings-card"><div class="local-save-pill"><span class="dot"></span>' + (storageOK ? '仅保存在此设备 · 不上传' : '当前浏览器未允许本地存储 · 进度仅在本页') + '</div><h2>' + icon('book') + '本机学习档案</h2><p>目前记录了 <b>' + Object.keys(state.records).length + '</b> 道题的收藏、错题与作答统计；已练 ' + o.answered + ' / ' + o.total + ' 题，错题待重练 ' + o.wrongActive + ' 道。</p>' +
            '<div class="settings-actions"><button type="button" class="btn btn-primary" data-settings-action="export">' + icon('download') + '导出学习档案</button><button type="button" class="btn btn-ghost" data-settings-action="import">' + icon('upload') + '导入学习档案</button><button type="button" class="btn btn-danger-soft" data-settings-action="reset">' + icon('trash') + '清除全部数据</button></div><input id="importInput" type="file" accept=".json,application/json" hidden>' +
            '<div class="settings-block"><h3>备份文件里有什么？</h3><ul class="settings-list"><li>答题记录、正确率、错题状态与收藏；</li><li>尚未完成的练习（含当前题号、答案草稿）；</li><li>导图的展开状态与最近选中的笔记节点；</li><li>外国文学史背诵馆的掌握度标记、上次位置与背诵模式；</li><li>四科精学馆的逐单元掌握度、学习位置、研读模式和单选题作答记录。</li></ul></div>' +
            '<div class="settings-block"><h3>怎样换浏览器或换电脑？</h3><p>在旧设备点击「导出学习档案」，得到一份 JSON 文件；在新设备打开本站，点「导入学习档案」选择这份文件即可。导入会替换本机现有记录，请先备份。</p></div>' +
          '</section>' +
          '<div class="settings-side" style="display:grid;gap:17px">' +
            '<section class="card settings-card"><h2>' + icon('info') + '离线使用说明</h2><ul class="settings-list"><li>本站不依赖网络、账号或 CDN。把整个网站文件夹保存在本机，双击 index.html 即可使用。</li><li>不要只移动或发送单独的 index.html，请连同同目录的 CSS、JS、favicon.svg、handbooks 与附册文件夹一起保存。四科精学馆还需要 learning-data.js、learning.js 与 learning.css。</li><li>Chrome、Edge、Firefox 等现代浏览器均可使用；手机浏览器也可以打开，布局会自动适配。精学馆可离线使用；原版 PDF 若未在页内显示，可点「新窗口打开 PDF」或直接下载。</li><li>若直接用 file:// 打开且浏览器禁用了本地存储，请先在数据页导出备份，或换用允许本地存储的浏览器。</li></ul></section>' +
          '<section class="card settings-card"><h2>' + icon('book') + '内容说明</h2><p>思维导图与题库只依据随附的讲义、笔记与考纲整理，不补写笔记之外的内容。外国文学史覆盖笔记所及的上古至十九世纪欧美文学及近代亚非文学，不纳入笔记范围之外的作家与流派。外国文学史背诵馆的 122 节、578 条要点按《答题要点手册》原文编排，只做原文提示、遮罩回忆和逐条核对，不改写要点，不编口诀或记忆术。</p><p>古代汉语的例句与题目引文均回到讲义原句核对，唯一例外是最后一题「标点并翻译」，依《古代汉语出题例题》原文设置。各科题型按笔记要求设置：选择题只保留单选，中国现代文学史的分析题只考《再别康桥》与《凤凰涅槃》。</p><p>四科精学馆把四份清爽背诵手册的内容按原文逐条转成可学、可练、可核对的互动单元：遮住原有粗体、先默答后核对、单项选择题判分并展示原稿辨析、古文原句今译对照。手册文字不改写、不缩写、不增补；普通字保持原样，加粗只沿用原稿标记。它和题库、原版 PDF 的进度各自独立。</p><p style="margin-bottom:0">「原版 PDF」保留四份清爽版排版文件，供对照版面与下载；四科精学馆的学习记录保存在本机，可随学习档案一并导出备份。</p></section>' +
          '</div>' +
        '</div>' +
        '<footer class="page-foot">文脉 · 四科文学研习站　|　学习复习工具，不替代原典与课堂</footer>' +
      '</div>'
    );
    const view = document.getElementById('view');
    view.onclick = (e) => {
      const btn = e.target.closest('[data-settings-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-settings-action');
      if (action === 'export') downloadBackup();
      else if (action === 'import') { const input = document.getElementById('importInput'); if (input) input.click(); }
      else if (action === 'reset') {
        openConfirm('清除全部学习记录？', '<p>这会删除本机上的所有答题记录、错题本、收藏、未完成的练习、外国文学史背诵馆的掌握标记，以及四科精学馆的逐单元学习进度与作答，<b>且无法撤销</b>。</p><p>如果还想留着，建议先点「再想想」，导出备份后再清除。</p>', '确认清空', () => {
          closeModal(true);
          clearTimeout(saveTimer);
          state = freshState();
          saveState();
          if (window.WenmaiRecite && window.WenmaiRecite.available) window.WenmaiRecite.reset();
          if (window.WenmaiLearning && window.WenmaiLearning.available) window.WenmaiLearning.reset();
          collectionFilter = 'all';
          toast('已清除全部学习记录。', 'success');
          renderRoute();
        }, 'btn-primary');
      }
    };
    view.onchange = (e) => { if (e.target && e.target.id === 'importInput') handleImportFile(e.target.files && e.target.files[0]); };
  }

  /* =========================================================
     无会话 / 404
     ========================================================= */
  function renderNoSession(message) {
    document.title = '暂无练习 · 文脉';
    viewPaint('<div class="page-head"><div><p class="page-kicker">练习中心</p><h1 class="page-title">还没有正在进行的练习</h1></div></div><section class="card empty-state"><div class="empty-glyph">' + icon('edit') + '</div><h3>' + esc(message || '先选一组题开始吧') + '</h3><p>去练习中心挑一科，做一组快速自测或章节精练；每一次作答都会自动暂存。</p><a class="btn btn-primary" href="#/practice">' + icon('edit') + '去练习中心</a></section>');
  }
  function renderNotFound() {
    document.title = '页面未找到 · 文脉';
    viewPaint('<section class="card empty-state" style="margin-top:30px"><div class="empty-glyph">' + icon('map') + '</div><h3>这一页没有找到</h3><p>可能是链接不太对。回到首页，重新选一科开始读吧。</p><a class="btn btn-primary" href="#/">' + icon('home') + '回到首页</a></section>');
  }

  /* =========================================================
     启动
     ========================================================= */
  function boot() {
    initShell();
    if (!SUBJECTS.length) {
      viewPaint('<section class="card empty-state" style="margin-top:30px"><h3>内容数据尚未加载</h3><p>请确认 data.js 与本页在同一目录且完整。</p></section>');
      return;
    }
    renderRoute();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
