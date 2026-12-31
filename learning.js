/* 文脉 · 四科精学馆
 * 将四份《背诵手册》的原有行文逐条转成可遮罩、可核对、可自测的学习单元。
 * 原文只在构建阶段做排版分层；本模块不改写、不缩写、不补写手册内容。
 */
(function () {
  'use strict';

  var DATA = window.WENMAI_LEARNING || null;
  var RAW_SUBJECTS = DATA && Array.isArray(DATA.subjects) ? DATA.subjects : [];
  var STORAGE_KEY = 'wenmai-learning-state-v1';
  var DISPLAY_ORDER = ['gudai-hanyu', 'gudai-wenxue', 'xiandai-wenxue', 'waiguo-wenxue'];
  var SUBJECTS = [];
  var SUBJECT_MAP = new Map();
  var CARD_INDEX = new Map();
  var directoryState = { query: '', section: 'all' };

  var LOOK = {
    'gudai-hanyu': { glyph: '汉', ordinal: '壹', kicker: '语言学 · 小学' },
    'gudai-wenxue': { glyph: '古', ordinal: '贰', kicker: '中国文学 · 上古至南北朝' },
    'xiandai-wenxue': { glyph: '现', ordinal: '叁', kicker: '中国文学 · 五四至新月派' },
    'waiguo-wenxue': { glyph: '外', ordinal: '肆', kicker: '世界文学 · 欧美主线' }
  };
  var KINDS = {
    cloze: { mark: '遮', label: '遮住重点', hint: '先回忆粗体的核心采分点，再逐处点开核对原文。' },
    qa: { mark: '答', label: '先想后看', hint: '合上答案，先按题面组织要点，再对照原文。' },
    mcq: { mark: '辨', label: '单项选择', hint: '选一个答案，立即判分，并读原稿的逐项辨析。' },
    translation: { mark: '译', label: '古文今译', hint: '先逐字直译原句，再看原稿今译。' },
    recitation: { mark: '诵', label: '背诵篇目', hint: '借篇名回忆全篇，读原文时留意原稿加粗的名句。' },
    guide: { mark: '读', label: '使用说明', hint: '先读使用说明，知道这一册怎样用、重点在哪里。' },
    reference: { mark: '览', label: '备查资料', hint: '这类原文供理解与备查，先完整读一遍，再回到对应题块。' }
  };
  var STATUS = {
    again: { label: '还没记住', short: '待巩固', tone: 'again' },
    vague: { label: '有点模糊', short: '待巩固', tone: 'vague' },
    known: { label: '已经掌握', short: '已掌握', tone: 'known' }
  };
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5V5.5Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    eye: '<path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 9a7 7 0 0 1 11.6-2L20 9M4 15l2.3 2A7 7 0 0 0 18 15"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>'
  };

  function ico(name, cls) {
    return '<svg class="ln-ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function clamp(s, n) { s = clean(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function keyOf(sid, cid) { return sid + ':' + cid; }
  function pageText(pages) {
    var ps = Array.from(new Set((pages || []).filter(function (p) { return Number.isFinite(Number(p)); }).map(Number))).sort(function (a, b) { return a - b; });
    if (!ps.length) return '';
    if (ps.length === 1) return 'p.' + ps[0];
    return 'p.' + ps[0] + '–' + ps[ps.length - 1];
  }
  function viewPaint(html) { document.getElementById('view').innerHTML = html; }
  function currentSubject(sid) { return SUBJECT_MAP.get(sid) || null; }
  function cardOf(sid, cid) { return CARD_INDEX.get(keyOf(sid, cid)) || null; }

  /* ---------- 建立只读索引 ---------- */
  RAW_SUBJECTS.forEach(function (raw) {
    var s = Object.assign({}, raw);
    s._look = LOOK[s.id] || { glyph: (s.name || '文').slice(0, 1), ordinal: '·', kicker: '' };
    s._byId = new Map();
    s._all = [];
    function decorate(card, sec, group) {
      var c = Object.assign({}, card);
      c._sid = s.id;
      c._key = keyOf(s.id, c.id);
      c._section = sec;
      c._group = group || null;
      c._order = s._all.length;
      c._pages = pageText(c.lines.map(function (l) { return l.p; }));
      c._search = [c.title, c.stem || '', sec.title, group && group.title || '', (c.lines || []).map(function (l) { return l.text; }).join(' ')].join(' ').toLowerCase();
      s._all.push(c);
      s._byId.set(c.id, c);
      CARD_INDEX.set(c._key, c);
      return c;
    }
    var introSec = { id: 'intro', title: '使用说明', kind: 'guide', tip: '先读使用说明，知道这一册怎样用、重点在哪里。', lines: [], _groups: [] };
    var introGroup = { id: 'intro', title: '', _cards: [] };
    (s.intro || []).forEach(function (card) { introGroup._cards.push(decorate(card, introSec, introGroup)); });
    introSec._groups.push(introGroup);
    s._introSection = introSec;
    s._sections = (s.sections || []).map(function (rawSec) {
      var sec = Object.assign({}, rawSec);
      sec._groups = (rawSec.groups || []).map(function (rawGroup, gi) {
        var group = Object.assign({}, rawGroup, { _cards: [] });
        (rawGroup.cards || []).forEach(function (card) { group._cards.push(decorate(card, sec, group)); });
        return group;
      });
      return sec;
    });
    s._dirSections = [introSec].concat(s._sections);
    s._theme = 'theme-' + s.id;
    if (!SUBJECT_MAP.has(s.id)) {
      SUBJECTS.push(s);
      SUBJECT_MAP.set(s.id, s);
    }
  });
  SUBJECTS.sort(function (a, b) { return DISPLAY_ORDER.indexOf(a.id) - DISPLAY_ORDER.indexOf(b.id); });
  var AVAILABLE = SUBJECTS.length > 0 && SUBJECTS.every(function (s) { return s._all.length > 0; });

  /* ---------- 学习档案 ---------- */
  function freshState() { return { version: 1, status: {}, last: {}, mode: 'recall', answers: {}, attempts: {} }; }
  function normalizeState(raw) {
    var base = freshState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.mode === 'study') base.mode = 'study';
    if (raw.last && typeof raw.last === 'object') {
      Object.keys(raw.last).forEach(function (sid) {
        var s = currentSubject(sid);
        if (s && typeof raw.last[sid] === 'string' && s._byId.has(raw.last[sid])) base.last[sid] = raw.last[sid];
      });
    }
    if (raw.status && typeof raw.status === 'object') {
      Object.keys(raw.status).forEach(function (k) {
        if (CARD_INDEX.has(k) && STATUS[raw.status[k]]) base.status[k] = raw.status[k];
      });
    }
    if (raw.answers && typeof raw.answers === 'object') {
      Object.keys(raw.answers).forEach(function (k) {
        var c = CARD_INDEX.get(k);
        var a = raw.answers[k];
        if (!c || !a || typeof a !== 'object') return;
        var keys = (c.options || []).map(function (o) { return o.key; });
        if (c.kind === 'mcq' && keys.indexOf(a.choice) >= 0) {
          base.answers[k] = { choice: a.choice, attempts: Math.max(1, Number(a.attempts) || 1) };
          base.attempts[k] = base.answers[k].attempts;
        }
      });
    }
    if (raw.attempts && typeof raw.attempts === 'object') {
      Object.keys(raw.attempts).forEach(function (k) {
        var c = CARD_INDEX.get(k);
        var n = Number(raw.attempts[k]);
        if (c && c.kind === 'mcq' && Number.isFinite(n) && n >= 1) base.attempts[k] = Math.max(base.attempts[k] || 0, Math.floor(n));
      });
    }
    return base;
  }
  var state = freshState();
  try {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (stored) state = normalizeState(JSON.parse(stored));
  } catch (err) { state = freshState(); }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 隐私模式下仅本次会话有效 */ }
    document.dispatchEvent(new CustomEvent('wenmai-learning-change'));
  }

  function statusOf(card) { return STATUS[state.status[card._key]] ? state.status[card._key] : 'new'; }
  function subjectStats(s) {
    var out = { total: s._all.length, new: 0, again: 0, vague: 0, known: 0, seen: 0, pct: 0, masteryPct: 0 };
    s._all.forEach(function (c) {
      var st = statusOf(c);
      out[st] += 1;
    });
    out.seen = out.total - out.new;
    out.pct = out.total ? Math.round(out.seen / out.total * 100) : 0;
    out.masteryPct = out.total ? Math.round(out.known / out.total * 100) : 0;
    return out;
  }
  function overallProgress() {
    var out = { total: 0, new: 0, again: 0, vague: 0, known: 0, seen: 0, pct: 0, masteryPct: 0 };
    SUBJECTS.forEach(function (s) {
      var t = subjectStats(s);
      ['total', 'new', 'again', 'vague', 'known', 'seen'].forEach(function (k) { out[k] += t[k]; });
    });
    out.pct = out.total ? Math.round(out.seen / out.total * 100) : 0;
    out.masteryPct = out.total ? Math.round(out.known / out.total * 100) : 0;
    return out;
  }
  function lastCardOf(s) {
    var id = state.last[s.id];
    return id ? s._byId.get(id) || null : null;
  }
  function resumeCard(s) {
    return lastCardOf(s) || s._all.find(function (c) { return statusOf(c) === 'new'; }) || s._all[0];
  }
  function cardHref(s, c) { return '#/learn/' + encodeURIComponent(s.id) + '/' + encodeURIComponent(c.id); }

  function typeMeta(kind) { return kind === 'choice' ? KINDS.mcq : (KINDS[kind] || KINDS.guide); }
  function isGenericCloze(card) { return card.kind === 'cloze' && /^(选择填空|填空题)\s*\d+$/.test(card.title); }
  function cardTitle(card) {
    if (card.kind === 'mcq') return '单项选择题 ' + card.no;
    return clean(card.title);
  }
  function shortLabel(card) {
    if (card.kind === 'translation') {
      var m = card.title.match(/第\s*\d+\s*句/);
      return m ? m[0].replace(/\s+/g, ' ') : clean(card.title);
    }
    if (card.kind === 'mcq') return '单项选择 ' + card.no;
    if (card.kind === 'guide') return '使用说明';
    return clamp(card.title, 26);
  }
  function maskedTextOfLine(line) {
    if (!line || !Array.isArray(line.segments)) return (line && line.text) || '';
    return line.segments.map(function (seg) { return seg.bold ? '____' : seg.text; }).join('');
  }
  function directoryTitle(card) {
    if (isGenericCloze(card)) {
      var ln = (card.lines || []).find(function (l) { return l.bold; }) || (card.lines || [])[0];
      var raw = clean(ln && ln.text || '');
      if (card.no) {
        var no = String(card.no).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        raw = raw.replace(new RegExp('^\\s*' + no + '\\s*[、.．:：]?\\s*'), '');
      } else {
        raw = raw.replace(/^\s*\d+\s*[、.．:：]?\s*/, '');
      }
      var excerpt = clamp(raw, 37);
      return excerpt ? clean(card.title) + '　' + excerpt : clean(card.title);
    }
    if (card.kind === 'mcq') {
      return '第 ' + card.no + ' 题｜' + clamp((card.stem || '').replace(/^\s*\d+\s*[　\s]*/, '').replace(/（\s*）/g, '（　）'), 48);
    }
    return clean(card.title);
  }
  function lineHtml(line) { return line && line.html ? line.html : esc(line && line.text || ''); }
  function renderLines(lines) {
    return (lines || []).map(function (l) {
      return '<p class="ln-para">' + lineHtml(l) + '</p>';
    }).join('');
  }
  function progressRing(pct, label) {
    return '<div class="ln-ring" style="--p:' + Math.max(0, Math.min(100, pct)) + '" role="img" aria-label="' + esc(label) + ' ' + pct + '%"><div class="ln-ring-in"><b>' + pct + '<small>%</small></b></div></div>';
  }

  /* ---------- 首页入口 ---------- */
  function homePortal() {
    if (!AVAILABLE) return '';
    var p = overallProgress();
    var lastS = SUBJECTS.find(function (s) { return !!lastCardOf(s); });
    var href = '#/learn';
    var mainLabel = '进入四科精学馆';
    if (lastS) {
      var lc = lastCardOf(lastS);
      href = cardHref(lastS, lc);
      mainLabel = '继续上次精学';
    }
    var rows = SUBJECTS.map(function (s) {
      var t = subjectStats(s);
      var target = cardHref(s, resumeCard(s));
      return '<a class="ln-home-row ' + s._theme + '" href="' + target + '" title="进入' + esc(s.name) + '精学">' +
        '<span class="ln-home-glyph">' + esc(s._look.glyph) + '</span>' +
        '<span class="ln-home-row-main"><span class="ln-home-row-top"><b>' + esc(s.name) + '</b><small>' + (t.seen ? '已学 ' + t.seen + '/' + t.total : t.total + ' 个学习单元') + '</small></span>' +
        '<span class="ln-home-bar"><i style="width:' + t.pct + '%"></i></span></span>' +
        '<span class="ln-home-arrow">' + ico('arrow') + '</span></a>';
    }).join('');
    return '<section class="ln-home" aria-labelledby="lnHomeTitle">' +
      '<div class="ln-home-copy">' +
        '<p class="ln-home-eyebrow"><span>四科 · 精学馆</span><i>互动背诵</i><em>新板块</em></p>' +
        '<h2 id="lnHomeTitle">把书放轻，把每个采分点<em>真正练会</em>。</h2>' +
        '<p class="ln-home-desc">四份清爽手册已逐条转成可学、可练、可核对的互动单元：<b>遮重点、默答题、练单选、对照今译</b>。原文一句不删，粗体只留最核心的采分点；先想，再核对，最后如实标记。</p>' +
        '<div class="ln-home-facts"><span>' + ico('layers') + '<b>' + p.total + '</b> 个精学单元</span><span>' + ico('eye') + '<b>5</b> 种练习方式</span><span>' + ico('book') + '原文零改写</span></div>' +
        '<div class="ln-home-actions"><a class="ln-btn ln-btn-gold" href="' + href + '">' + ico('book') + mainLabel + ico('arrow') + '</a><a class="ln-home-link" href="#/learn">查看四科进度 ' + ico('arrow') + '</a></div>' +
      '</div>' +
      '<div class="ln-home-board" aria-label="四科学习进度">' +
        '<div class="ln-home-board-head"><div><span>四科学习进度</span><strong>' + p.pct + '<small>%</small></strong></div><p>已学 ' + p.seen + ' / ' + p.total + ' · 已掌握 ' + p.known + '</p></div>' +
        '<div class="ln-home-rows">' + rows + '</div>' +
        '<div class="ln-home-board-foot"><span><i class="ln-legend-dot is-known"></i>已掌握 ' + p.known + '</span><span><i class="ln-legend-dot is-learning"></i>学习中 ' + p.seen + '</span><span>还在等你翻开的 ' + p.new + '</span></div>' +
      '</div>' +
    '</section>';
  }

  /* ---------- 总览 ---------- */
  function renderLibrary() {
    if (!AVAILABLE) { viewPaint('<section class="ln-card ln-empty"><h1>精学数据尚未加载</h1><p>请确认 learning-data.js 与本页在同一目录且完整。</p></section>'); return; }
    document.title = '四科精学馆 · 文脉';
    var p = overallProgress();
    var lastS = SUBJECTS.find(function (s) { return !!lastCardOf(s); });
    var startHref = lastS ? cardHref(lastS, lastCardOf(lastS)) : cardHref(SUBJECTS[0], SUBJECTS[0]._all[0]);
    var cards = SUBJECTS.map(function (s) {
      var t = subjectStats(s);
      var next = resumeCard(s);
      var continueLabel = lastCardOf(s) ? '继续上次精学' : (t.seen ? '接着往下精学' : '开始逐条精学');
      var chips = s._dirSections.map(function (sec) {
        var count = sec._groups.reduce(function (n, g) { return n + g._cards.length; }, 0);
        return '<span>' + esc(sec.title.replace(/^[一二三四五六七八九十]+、/, '')) + ' <b>' + count + '</b></span>';
      }).join('');
      return '<article class="ln-subj ' + s._theme + '">' +
        '<div class="ln-subj-watermark" aria-hidden="true">' + esc(s._look.glyph) + '</div>' +
        '<div class="ln-subj-head"><span class="ln-subj-glyph">' + esc(s._look.glyph) + '</span>' +
          '<div class="ln-subj-title"><p>' + esc(s._look.ordinal) + ' · ' + esc(s._look.kicker) + '</p><h2>' + esc(s.name) + '</h2><span>' + esc(s.blurb) + '</span></div>' +
          '<div class="ln-subj-ring">' + progressRing(t.pct, '已学进度') + '<small>已学 ' + t.seen + '/' + t.total + '</small></div>' +
        '</div>' +
        '<p class="ln-subj-note">' + esc(s.note) + '</p>' +
        '<div class="ln-subj-chips">' + chips + '</div>' +
        '<div class="ln-subj-progress"><div><span>已学进度</span><b>' + t.pct + '%</b></div><div class="ln-bar"><i style="width:' + t.pct + '%"></i></div><p>' + (t.seen ? '已学 ' + t.seen + ' 个单元，已掌握 ' + t.known + ' 个' : '还没开始，从第一张翻开') + '</p></div>' +
        '<div class="ln-subj-actions"><a class="ln-btn ln-btn-solid" href="' + cardHref(s, next) + '">' + ico('book') + continueLabel + ico('arrow') + '</a><a class="ln-text-link" href="#/learn/' + encodeURIComponent(s.id) + '">查看全部 ' + t.total + ' 个单元 ' + ico('arrow') + '</a></div>' +
        '<div class="ln-subj-foot"><span>' + s.pages + ' 页原稿 · ' + s.coverage.lines + ' 行原文</span><a href="#/handbooks/' + encodeURIComponent(s.id) + '" target="_blank" rel="noopener">对照排版版 PDF ' + ico('arrow') + '</a></div>' +
      '</article>';
    }).join('');
    viewPaint('<div class="ln-page ln-library">' +
      '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>四科精学馆</span></nav>' +
      '<header class="ln-lib-hero">' +
        '<div class="ln-lib-hero-copy"><p class="ln-kicker">四科 · 互动背诵</p><h1>把手册学成<em>自己的答案。</em></h1><p>四份清爽背诵手册，全部拆成可操作的回忆练习。遮住原稿粗体、先默答再核对、用单选检查辨析、按原句练今译——<b>不删一句原文</b>，也不再只是把 PDF 摆在这里。</p>' +
          '<div class="ln-lib-hero-actions"><a class="ln-btn ln-btn-paper" href="' + startHref + '">' + ico('book') + (lastS ? '继续上次精学' : '从第一张开始') + ico('arrow') + '</a><span>进度自动保存在本机</span></div></div>' +
        '<aside class="ln-overall-card" aria-label="全馆学习概况"><div class="ln-overall-top">' + progressRing(p.pct, '四科已学进度') + '<div><p>全馆学习进度</p><strong>' + p.seen + '<span> / ' + p.total + '</span></strong><small>个学习单元已学 · ' + p.known + ' 个已掌握</small></div></div>' +
          '<div class="ln-overall-rows">' + SUBJECTS.map(function (s) { var t = subjectStats(s); return '<a href="#/learn/' + encodeURIComponent(s.id) + '" class="' + s._theme + '"><span>' + esc(s.name) + '</span><div class="ln-bar"><i style="width:' + t.pct + '%"></i></div><b>' + t.pct + '%</b></a>'; }).join('') + '</div>' +
        '</aside>' +
      '</header>' +
      '<div class="ln-section-title"><div><p class="ln-kicker">四册 · 全展开</p><h2>每一科，都知道自己走到哪</h2></div><p>学习记录按册保存；第一次使用从任意一科开始都可以。</p></div>' +
      '<section class="ln-subjects" aria-label="四科精学手册">' + cards + '</section>' +
      '<div class="ln-library-note"><span class="ln-note-seal">学</span><div><b>原文是底线，不是装饰。</b><p>四册共 ' + p.total + ' 个学习单元全部来自所附清爽手册：普通字保持原样，加粗只保留原稿最核心的采分点。这里的“遮罩、析题、自评”只是在帮你想起来；题目和原文的最终依据仍是原手册。</p></div></div>' +
      '<footer class="page-foot">文脉 · 四科精学馆　|　原文逐条来自所附四份清爽背诵手册，不改写、不删减、不增补</footer>' +
    '</div>');
  }

  /* ---------- 科目目录 ---------- */
  function filteredCards(s, query, sectionId) {
    var terms = clean(query).toLowerCase().split(/\s+/).filter(Boolean);
    var out = [];
    s._dirSections.forEach(function (sec) {
      if (sectionId !== 'all' && sec.id !== sectionId) return;
      sec._groups.forEach(function (g) {
        g._cards.forEach(function (c) {
          if (terms.every(function (term) { return c._search.indexOf(term) >= 0; })) out.push(c);
        });
      });
    });
    return out;
  }
  function directoryHTML(s, query, sectionId) {
    var terms = clean(query).toLowerCase().split(/\s+/).filter(Boolean);
    var totalFound = 0;
    var html = s._dirSections.map(function (sec) {
      if (sectionId !== 'all' && sec.id !== sectionId) return '';
      var cards = [];
      sec._groups.forEach(function (g) {
        g._cards.forEach(function (c) { if (terms.every(function (term) { return c._search.indexOf(term) >= 0; })) cards.push(c); });
      });
      if (!cards.length) return '';
      totalFound += cards.length;
      var groupsHTML = '';
      var lastGroup = null;
      var bucket = [];
      function flush() {
        if (!bucket.length) return;
        var named = lastGroup && lastGroup.title && lastGroup.title !== sec.title ? lastGroup : null;
        var groupTitle = named ? named.title : sec.title;
        var groupLines = named && named.lines ? named.lines : [];
        var groupNotes = groupLines.slice(1).map(function (l) { return '<p class="ln-dir-group-note">' + lineHtml(l) + '</p>'; }).join('');
        groupsHTML += '<div class="ln-dir-group"><div class="ln-dir-group-title"><span>' + (groupLines.length ? lineHtml(groupLines[0]) : esc(groupTitle)) + '</span><i></i><small>' + bucket.length + ' 项</small></div>' + groupNotes + '<div class="ln-dir-grid">' + bucket.map(cardLinkHTML).join('') + '</div></div>';
        bucket = [];
      }
      cards.forEach(function (c) {
        if (c._group !== lastGroup) { flush(); lastGroup = c._group; }
        bucket.push(c);
      });
      flush();
      // 同一分组内如果被搜索拆开，上面的按组聚拢已经足够；未搜索结果按原顺序。
      return '<section class="ln-dir-sec" data-ln-section="' + esc(sec.id) + '">' +
        '<header class="ln-dir-head"><div class="ln-dir-heading"><span class="ln-dir-mark">' + typeMeta(sec.kind).mark + '</span><div><p class="ln-kicker">' + sec._groups.length + ' 个分组 · ' + sec._groups.reduce(function (n, g) { return n + g._cards.length; }, 0) + ' 个单元</p><h2>' + lineHtml(sec.lines && sec.lines[0]) + '</h2>' +
          ((sec.lines || []).slice(1).map(function (l) { return '<p class="ln-dir-original">' + lineHtml(l) + '</p>'; }).join('')) +
        '</div></div>' + (sec.tip ? '<p class="ln-dir-tip">' + ico('eye') + '<span>' + esc(sec.tip) + '</span></p>' : '') + '</header>' + groupsHTML + '</section>';
    }).join('');
    return { html: html, count: totalFound };
  }
  function cardLinkHTML(c) {
    var k = typeMeta(c.kind);
    var st = statusOf(c);
    var dotTitle = st === 'new' ? '未标记' : STATUS[st].label;
    var tag = c.kind === 'mcq' ? '单选题' : c.kind === 'translation' ? '原句今译' : c.kind === 'recitation' ? '背诵篇目' : k.label;
    return '<a class="ln-dir-card ' + 'ln-k-' + c.kind + '" href="' + cardHref(currentSubject(c._sid), c) + '" data-ln-dir-card="' + esc(c.id) + '">' +
      '<span class="ln-dir-icon">' + k.mark + '</span><span class="ln-dir-copy"><span class="ln-dir-label">' + esc(tag) + (c._pages ? ' · 原稿 ' + esc(c._pages) : '') + '</span><strong>' + esc(directoryTitle(c)) + '</strong></span>' +
      '<span class="ln-dot is-' + st + '" title="' + esc(dotTitle) + '" aria-label="' + esc(dotTitle) + '"></span></a>';
  }
  function renderSubject(sid) {
    var s = currentSubject(sid);
    if (!s) { renderMissing('这一科的精学手册暂未找到'); return; }
    directoryState = { query: '', section: 'all' };
    document.title = s.name + ' · 精学手册 · 文脉';
    var t = subjectStats(s);
    var next = resumeCard(s);
    var sections = s._dirSections.map(function (sec) {
      var count = sec._groups.reduce(function (n, g) { return n + g._cards.length; }, 0);
      return '<button type="button" class="ln-filter-chip' + (sec.id === 'all' ? ' is-active' : '') + '" data-ln-section="' + esc(sec.id) + '" aria-pressed="' + (sec.id === 'all' ? 'true' : 'false') + '">' + esc(sec.title.replace(/^[一二三四五六七八九十]+、/, '')) + '<small>' + count + '</small></button>';
    }).join('');
    viewPaint('<div class="ln-page ln-subject ' + s._theme + '">' +
      '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/learn">四科精学馆</a><span class="sep">/</span><span>' + esc(s.name) + '</span></nav>' +
      '<header class="ln-subj-hero">' +
        '<div class="ln-subj-hero-main"><span class="ln-subj-glyph">' + esc(s._look.glyph) + '</span><div><p class="ln-kicker">' + esc(s._look.ordinal) + ' · ' + esc(s._look.kicker) + '</p><h1>' + esc(s.name) + '<span>精学手册</span></h1><p class="ln-subj-tagline">' + esc(s.blurb) + '</p><p class="ln-subj-orig-note">' + esc(s.note) + '</p><div class="ln-meta-tags"><span>' + s.pages + ' 页原稿</span><span>' + t.total + ' 个学习单元</span><span>' + s._sections.length + ' 个题型板块</span><span>' + s.coverage.lines + ' 行原文</span></div></div></div>' +
        '<aside class="ln-subj-hero-side"><p>本册学习进度</p><div>' + progressRing(t.pct, '已学进度') + '<dl><dt>已学</dt><dd>' + t.seen + ' <small>/ ' + t.total + '</small></dd><dt>已掌握</dt><dd>' + t.known + '</dd><dt>待复习</dt><dd>' + (t.again + t.vague) + '</dd></dl></div></aside>' +
      '</header>' +
      '<div class="ln-subj-actionbar"><a class="ln-btn ln-btn-solid ln-btn-lg" href="' + cardHref(s, next) + '">' + ico('book') + (lastCardOf(s) ? '继续上次：' + esc(shortLabel(lastCardOf(s))) : '从「' + esc(shortLabel(next)) + '」开始') + ico('arrow') + '</a><a class="ln-btn ln-btn-ghost" href="#/handbooks/' + encodeURIComponent(s.id) + '" target="_blank" rel="noopener">' + ico('file') + '打开原版 PDF</a><span class="ln-subj-action-note">先学原文，再用遮罩与自评巩固</span></div>' +
      '<section class="ln-method" aria-label="这个馆怎样学"><div class="ln-method-head"><p class="ln-kicker">怎么用精学馆</p><h2>原文不是摆设，<br>逐条陪你真正学会。</h2></div><ol>' +
        '<li><i>01</i><div><b>先读原文</b><p>点开任一单元，先看原稿怎样写；“原文研读”会完整展开所有内容。</p></div></li>' +
        '<li><i>02</i><div><b>遮住再回忆</b><p>切到“先想后看”：粗体要点、答题原文、今译和选择题答案先收起。</p></div></li>' +
        '<li><i>03</i><div><b>核对再评级</b><p>逐点点开、默答后对照、答完单选题看辨析；最后如实标记掌握度。</p></div></li>' +
      '</ol></section>' +
      '<section class="ln-directory" aria-labelledby="lnDirTitle">' +
        '<div class="ln-dir-top"><div><p class="ln-kicker">本册目录 · 覆盖全部原文</p><h2 id="lnDirTitle">从哪一张开始？</h2></div><p class="ln-dir-total">' + t.total + ' 个学习单元，按原手册顺序排列</p></div>' +
        '<div class="ln-dir-tools"><label class="ln-search">' + ico('search') + '<input id="lnDirSearch" type="search" autocomplete="off" spellcheck="false" placeholder="搜索题面、术语、人物或关键词…" aria-label="搜索本册学习单元"></label></div>' +
        '<div class="ln-filter-row" id="lnFilters" aria-label="按板块筛选"><button type="button" class="ln-filter-chip is-active" data-ln-section="all" aria-pressed="true">全部<small>' + t.total + '</small></button>' + sections + '</div>' +
        '<div class="ln-filter-summary"><span id="lnDirCount">共 ' + t.total + ' 个学习单元</span><span><i class="ln-dot is-new"></i>未学 <i class="ln-dot is-known"></i>已掌握 <i class="ln-dot is-again"></i>待巩固</span></div>' +
        '<div id="lnDirBody">' + directoryHTML(s, '', 'all').html + '</div>' +
        '<div class="ln-empty ln-empty-filter" id="lnDirEmpty" hidden><span class="ln-empty-mark">寻</span><h3>这个关键词暂时没有找到对应单元</h3><p>换一个更短的词，或者切回“全部”看看。</p></div>' +
      '</section>' +
      '<footer class="page-foot">文脉 · ' + esc(s.name) + '精学手册　|　共 ' + t.total + ' 个学习单元，原文逐条来自所附清爽版 PDF</footer>' +
    '</div>');
    bindSubjectEvents(s);
  }
  function bindSubjectEvents(s) {
    var view = document.getElementById('view');
    var input = document.getElementById('lnDirSearch');
    var body = document.getElementById('lnDirBody');
    var count = document.getElementById('lnDirCount');
    var empty = document.getElementById('lnDirEmpty');
    var filters = document.getElementById('lnFilters');
    function refresh() {
      var out = directoryHTML(s, directoryState.query, directoryState.section);
      if (body) body.innerHTML = out.html;
      if (count) count.textContent = (clean(directoryState.query) || directoryState.section !== 'all' ? '找到 ' : '共 ') + out.count + ' 个学习单元';
      if (empty) empty.hidden = out.count > 0;
      if (body) body.hidden = out.count === 0;
    }
    view.oninput = function (e) {
      if (e.target && e.target.id === 'lnDirSearch') { directoryState.query = e.target.value; refresh(); }
    };
    view.onclick = function (e) {
      var chip = e.target.closest('.ln-filter-chip');
      if (!chip) return;
      directoryState.section = chip.getAttribute('data-ln-section') || 'all';
      if (filters) {
        Array.prototype.forEach.call(filters.querySelectorAll('.ln-filter-chip'), function (b) {
          var on = b.getAttribute('data-ln-section') === directoryState.section;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      refresh();
    };
  }

  /* ---------- 单张学习卡 ---------- */
  function outlineHTML(s, card) {
    var sec = card._section;
    var desktopOpen = typeof window !== 'undefined' && window.innerWidth >= 1060;
    var body = sec._groups.map(function (g) {
      if (!g._cards.length) return '';
      var heading = g.title && g.title !== sec.title ? '<p class="ln-ol-group">' + esc(g.title) + '</p>' : '';
      return heading + g._cards.map(function (c) {
        var st = statusOf(c);
        return '<a class="ln-ol-link' + (c._key === card._key ? ' is-current' : '') + '" href="' + cardHref(s, c) + '"' + (c._key === card._key ? ' aria-current="page"' : '') + '><span class="ln-ol-no">' + esc(c.no != null ? String(c.no).padStart(2, '0') : typeMeta(c.kind).mark) + '</span><span class="ln-ol-label">' + esc(shortLabel(c)) + '</span><i class="ln-dot is-' + st + '"></i></a>';
      }).join('');
    }).join('');
    var count = sec._groups.reduce(function (n, g) { return n + g._cards.length; }, 0);
    return '<details class="ln-outline" ' + (desktopOpen ? 'open' : '') + '><summary><span><small>本' + (sec.id === 'intro' ? '册' : '板块') + '目录</small><strong>' + esc(sec.title) + '</strong></span><em>' + count + ' 张</em></summary><div class="ln-outline-body">' + body + '</div></details>';
  }
  function answerAreaHTML(card, studyMode) {
    var p = Number(card.prompt) || 0;
    var lines = card.lines || [];
    var promptLines = lines.slice(0, p);
    var answerLines = lines.slice(p);
    var k = typeMeta(card.kind);
    if (card.kind === 'guide' || card.kind === 'reference') {
      return '<div class="ln-reading ln-original">' + renderLines(lines) + '</div>' + (card.kind === 'reference' ? '<div class="ln-reading-note">' + ico('book') + '<span>' + esc(k.hint) + '</span></div>' : '');
    }
    var promptHTML = promptLines.length ? renderLines(promptLines) : '<p class="ln-para ln-para-title">' + esc(cardTitle(card)) + '</p>';
    var showLabel = card.kind === 'translation' ? '核对原文今译' : card.kind === 'recitation' ? '核对原文背诵' : '核对原文答案';
    var hideLabel = card.kind === 'translation' ? '先收起今译' : card.kind === 'recitation' ? '先遮住原文' : '先遮住原文';
    var recitationMarked = answerLines.some(function (l) { return /<strong>/.test(l.html || ''); });
    var answerLabel = card.kind === 'translation' ? '原稿今译 · 紧贴原句' : card.kind === 'recitation' ? (recitationMarked ? '原文 · 加粗为原稿核心名句' : '原文 · 原稿未标粗体，逐字核对') : card.kind === 'qa' ? '原文答题要点 · 按原稿逐点核对' : '原文答案';
    var promptLabel = card.kind === 'translation' ? '原文 · 先逐字自译' : card.kind === 'recitation' ? '篇目 · 先独立背诵全篇' : card.kind === 'qa' ? '题面 · 先自己想' : '提示';
    return '<section class="ln-prompt"><div class="ln-block-label"><span>' + promptLabel + '</span></div><div class="ln-original ln-prompt-text' + (card.kind === 'translation' ? ' ln-classical' : '') + '">' + promptHTML + '</div></section>' +
      '<div class="ln-answer-tools"><button type="button" class="ln-btn ln-btn-reveal" data-ln-toggle-answer data-show-label="' + esc(showLabel) + '" data-hide-label="' + esc(hideLabel) + '" aria-expanded="' + (studyMode ? 'true' : 'false') + '" aria-controls="lnAnswerBody">' + ico('eye') + '<span>' + esc(studyMode ? hideLabel : showLabel) + '</span></button><small>' + (studyMode ? '现在可以完整研读；也可以先遮住，试着自己答。' : '先在脑中或纸上作答，再点开核对；没想起来就如实标记。') + '</small></div>' +
      '<section class="ln-answer-body" id="lnAnswerBody"' + (studyMode ? '' : ' hidden') + '><div class="ln-block-label"><span>' + answerLabel + '</span><i>逐字原稿</i></div><div class="ln-original ln-answer-text' + (card.kind === 'translation' ? ' ln-translation-text' : '') + '">' + renderLines(answerLines) + '</div></section>';
  }
  function clozeHTML(card, studyMode) {
    var k = typeMeta(card.kind);
    var html = '';
    var blanks = 0;
    var totalBlanks = (card.lines || []).reduce(function (n, l) {
      return n + ((l.html || '').match(/<strong>/g) || []).length;
    }, 0);
    (card.lines || []).forEach(function (l) {
      var raw = lineHtml(l);
      if (studyMode) { html += '<p class="ln-para">' + raw + '</p>'; return; }
      var masked = raw.replace(/<strong>([\s\S]*?)<\/strong>/g, function (all, inner) {
        blanks += 1;
        var visible = inner.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, 'x').length;
        var dots = '·'.repeat(Math.max(2, Math.min(14, Math.ceil(visible * 0.6))));
        return '<button type="button" class="ln-blank" data-ln-blank aria-expanded="false" aria-label="第 ' + blanks + ' 处采分点：点击核对原文"><span class="ln-blank-dots">' + dots + '</span><span class="ln-blank-value">' + inner + '</span></button>';
      });
      html += '<p class="ln-para">' + masked + '</p>';
    });
    if (studyMode) {
      return '<div class="ln-cloze-note">' + ico('book') + '<span>' + (totalBlanks ? esc(k.hint) + ' 加粗处为原稿保留的最核心采分点。' : '此条原稿没有加粗标记；以下仍是完整原文，可直接研读并自评。') + '</span></div><div class="ln-reading ln-original">' + html + '</div>';
    }
    if (!totalBlanks) {
      return '<div class="ln-cloze-note">' + ico('eye') + '<span>此条原稿没有加粗标记。先整条回忆，再展开核对；原文一字未改。</span></div>' +
        '<div class="ln-cloze-toolbar"><span>整条回忆 · 本册原稿未标粗体</span><button type="button" class="ln-btn ln-btn-ghost ln-btn-sm" data-ln-toggle-whole aria-expanded="false" aria-controls="lnWholeRecall">' + ico('eye') + '<span>先回忆，再展开原文</span></button></div>' +
        '<div class="ln-reading ln-original ln-cloze-body" id="lnWholeRecall" hidden>' + html + '</div>';
    }
    return '<div class="ln-cloze-note">' + ico('eye') + '<span>' + esc(k.hint) + ' 你看到的是原稿的 ' + blanks + ' 处遮罩，别处一字未删。</span></div>' +
      (blanks ? '<div class="ln-cloze-toolbar"><span>已核对 <b id="lnClozeCount">0</b> / ' + blanks + ' 处</span><button type="button" class="ln-btn ln-btn-ghost ln-btn-sm" data-ln-toggle-cloze>显示全部要点</button></div>' : '') +
      '<div class="ln-reading ln-original ln-cloze-body">' + html + '</div>';
  }
  function mcqHTML(card) {
    var k = typeMeta(card.kind);
    var saved = state.answers[card._key] || null;
    var chosen = saved ? saved.choice : null;
    var answered = !!chosen;
    var studyMode = state.mode === 'study';
    var showSolution = answered || studyMode;
    var correct = card.correct;
    var isRight = answered && chosen === correct;
    var opts = (card.options || []).map(function (o) {
      var cls = 'ln-option';
      if (showSolution && o.key === correct) cls += ' is-correct';
      if (answered && o.key === chosen) cls += ' is-picked';
      if (answered && o.key === chosen && o.key !== correct) cls += ' is-wrong';
      if (answered && o.key !== chosen && o.key !== correct) cls += ' is-dim';
      var mark = '';
      if (showSolution && o.key === correct) mark = '<span class="ln-option-mark" aria-label="正确项">' + ico('check') + '</span>';
      else if (answered && o.key === chosen) mark = '<span class="ln-option-mark" aria-label="你的选择">你选</span>';
      return '<button type="button" class="' + cls + '" data-ln-opt="' + esc(o.key) + '"' + (answered ? ' disabled' : '') + ' aria-pressed="' + (o.key === chosen ? 'true' : 'false') + '"><span class="ln-opt-key">' + esc(o.key) + '</span><span class="ln-opt-text">' + esc(o.text) + '</span>' + mark + '</button>';
    }).join('');
    var verdict = '';
    if (answered) {
      verdict = '<div class="ln-verdict ' + (isRight ? 'is-right' : 'is-wrong') + '" role="status"><span class="ln-verdict-icon">' + (isRight ? ico('check') : '×') + '</span><div><strong>' + (isRight ? '答对了，辨析记住了。' : '这次没答对，回原稿看一眼。') + '</strong><p>正确答案：<b>' + esc(correct) + '</b>　你的选择：<b>' + esc(chosen) + '</b>' + (saved && saved.attempts > 1 ? '　已作答 ' + saved.attempts + ' 次' : '') + '</p><small>' + (isRight ? '别只记选项字母，把原稿的“正解／排除”理由也读一遍。' : '读下面的原稿逐项辨析，找出是哪一项被干扰了，再点“再答一次”。') + '</small></div></div>';
    } else if (studyMode) {
      verdict = '<div class="ln-verdict is-study" role="status"><span class="ln-verdict-icon">' + ico('eye') + '</span><div><strong>研读模式 · 原稿答案：' + esc(correct) + '</strong><p>正确项已用绿色标出，完整解析在下方。</p><small>读完可切回“先想后看”，把这道题再做一遍。</small></div></div>';
    } else {
      verdict = '<div class="ln-mcq-wait"><span>' + ico('eye') + '</span><p>从 A–D 中选一个。选定后立即判定，并显示原稿对四项的辨析。</p></div>';
    }
    return '<section class="ln-mcq-stem"><div class="ln-block-label"><span>单项选择 · 第 ' + esc(String(card.no)) + ' 题</span><i>选后立即判分</i></div><p>' + esc((card.stem || '').replace(/^\s*\d+\s*[　\s]*/, '')) + '</p></section>' +
      '<div class="ln-options" role="group" aria-label="选项">' + opts + '</div>' + verdict +
      (answered ? '<div class="ln-mcq-retry"><button type="button" class="ln-btn ln-btn-ghost ln-btn-sm" data-ln-retry>' + ico('refresh') + '再答一次</button><span>重做只清空本题选择，不会清除你的掌握度标记。</span></div>' : '') +
      '<section class="ln-analysis"' + (showSolution ? '' : ' hidden') + ' id="lnMcqAnalysis"><div class="ln-block-label"><span>原稿逐项辨析 · 含正解与排除理由</span><i>逐字原文</i></div><div class="ln-original">' + renderLines(card.lines || []) + '</div></section>';
  }
  function assessHTML(card) {
    var st = statusOf(card);
    var desc = { again: '想不起来，需要回头再看', vague: '能说大意，细节还不稳', known: '能脱离原文完整说清' };
    var buttons = Object.keys(STATUS).map(function (k) {
      return '<button type="button" class="ln-assess-btn is-' + k + (st === k ? ' is-active' : '') + '" data-ln-status="' + k + '" aria-pressed="' + (st === k ? 'true' : 'false') + '"><i class="ln-dot is-' + k + '"></i><span><b>' + STATUS[k].label + '</b><small>' + desc[k] + '</small></span></button>';
    }).join('');
    var note = st === 'new' ? '学完一张，按真实情况给自己一个标记。' : '当前已标记为「' + STATUS[st].label + '」' + (card.kind === 'mcq' && state.answers[card._key] ? '；本题已作答 ' + state.answers[card._key].attempts + ' 次' : '') + '。标记自动保存在本机。';
    return '<section class="ln-assess" aria-labelledby="lnAssessTitle"><p class="ln-kicker">第三步 · 学得怎么样，自己说了算</p><h2 id="lnAssessTitle">这一张，现在掌握到什么程度？</h2><div class="ln-assess-btns">' + buttons + '</div><p class="ln-assess-note">' + esc(note) + '</p></section>';
  }
  function pagerHTML(s, card) {
    var prev = s._all[card._order - 1];
    var next = s._all[card._order + 1];
    function link(c, side) {
      if (!c) return '<span class="ln-pager is-disabled"><small>' + (side === 'prev' ? '已是第一张' : '已是最后一张') + '</small><strong>' + (side === 'prev' ? '前面没有更多了' : '这一册到此读完') + '</strong></span>';
      return '<a class="ln-pager is-' + side + '" href="' + cardHref(s, c) + '"><small>' + (side === 'prev' ? '← 上一张' : '下一张 →') + '</small><strong>' + esc(shortLabel(c)) + '</strong></a>';
    }
    return '<nav class="ln-pager-row" aria-label="上一张与下一张">' + link(prev, 'prev') + link(next, 'next') + '</nav>';
  }
  function renderCard(sid, cid) {
    var s = currentSubject(sid);
    if (!s) { renderMissing('这一科的精学手册暂未找到'); return; }
    var card = cardOf(sid, cid);
    if (!card) { renderMissing('这个学习单元暂未找到，可能链接不完整'); return; }
    document.title = cardTitle(card) + ' · ' + s.name + '精学 · 文脉';
    var studyMode = state.mode === 'study';
    var k = typeMeta(card.kind);
    var st = statusOf(card);
    var statusText = st === 'new' ? '尚未标记' : STATUS[st].label;
    var section = card._section;
    var body = '';
    if (card.kind === 'cloze') body = clozeHTML(card, studyMode);
    else if (card.kind === 'mcq') body = mcqHTML(card);
    else body = answerAreaHTML(card, studyMode);
    var crumbs = '<nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/learn">四科精学馆</a><span class="sep">/</span><a href="#/learn/' + encodeURIComponent(s.id) + '">' + esc(s.name) + '</a><span class="sep">/</span><span>' + esc(cardTitle(card)) + '</span></nav>';
    viewPaint('<div class="ln-page ln-cardpage ' + s._theme + '">' + crumbs +
      '<header class="ln-card-head">' +
        '<div class="ln-card-head-main"><p class="ln-kicker"><span class="ln-card-kind">' + k.mark + ' ' + esc(k.label) + '</span>' + esc(section.title) + '<i>·</i>第 ' + (card._order + 1) + ' / ' + s._all.length + ' 张</p><h1>' + esc(cardTitle(card)) + '</h1>' +
          '<div class="ln-card-meta"><span>' + ico('book') + s.name + '</span><span>' + (card._pages || '原稿') + '</span>' + (card.no != null && card.kind !== 'mcq' ? '<span>序号 ' + esc(String(card.no)) + '</span>' : '') + '<span class="ln-st-pill is-' + st + '"><i class="ln-dot is-' + st + '"></i>' + statusText + '</span></div></div>' +
        '<div class="ln-card-head-side"><div class="ln-mode" role="group" aria-label="学习模式"><button type="button" data-ln-mode="recall" class="' + (!studyMode ? 'is-active' : '') + '" aria-pressed="' + (!studyMode ? 'true' : 'false') + '"><span>先想后看</span><small>遮住要点，先回忆</small></button><button type="button" data-ln-mode="study" class="' + (studyMode ? 'is-active' : '') + '" aria-pressed="' + (studyMode ? 'true' : 'false') + '"><span>原文研读</span><small>完整展开，逐字读</small></button></div><p class="ln-mode-hint">' + (studyMode ? '原文研读：先读通，再切回“先想后看”自测。' : '先想后看：先回忆，再点开原文核对。') + '</p></div>' +
      '</header>' +
      '<div class="ln-work">' + outlineHTML(s, card) +
        '<main class="ln-study"><article class="ln-study-card ln-kind-' + card.kind + '">' +
          '<div class="ln-card-ribbon"><span>' + esc(k.label) + '</span><i>' + esc(k.hint) + '</i><em>' + (studyMode ? '研读' : '自测') + '</em></div>' +
          '<div class="ln-card-body">' + body + '</div>' +
          (card.kind !== 'mcq' && card.kind !== 'guide' && card.kind !== 'reference' ? '<div class="ln-card-source"><span>' + ico('book') + '原文页码：' + esc(card._pages || '见原稿') + '</span><span>加粗＝原稿标记，其他文字未改</span></div>' : '') +
        '</article>' +
        assessHTML(card) +
        '<aside class="ln-related"><div><p class="ln-kicker">想对照排版版？</p><p>网页里已经按原文逐条展开；如需看字距、表格与原版版面，可打开原版 PDF。</p></div><a class="ln-btn ln-btn-ghost ln-btn-sm" href="#/handbooks/' + encodeURIComponent(s.id) + '" target="_blank" rel="noopener">' + ico('file') + '原版 PDF</a></aside>' +
        pagerHTML(s, card) +
        '<p class="ln-card-footnote">' + ico('book') + ' ' + esc(s.name) + ' · 原文以清爽版 PDF 为准；这个单元不改写、不缩写、不增补。</p>' +
        '</main>' +
      '</div>' +
    '</div>');
    bindCardEvents(s, card);
    if (state.last[s.id] !== card.id) {
      state.last[s.id] = card.id;
      persist();
    }
  }
  function bindCardEvents(s, card) {
    var view = document.getElementById('view');
    function rerender(keepY) {
      var y = window.scrollY;
      renderCard(s.id, card.id);
      if (keepY) window.scrollTo(0, y);
    }
    view.onclick = function (e) {
      var modeBtn = e.target.closest('[data-ln-mode]');
      if (modeBtn) {
        var mode = modeBtn.getAttribute('data-ln-mode');
        if (mode !== state.mode) {
          state.mode = mode;
          persist();
          rerender(true);
        }
        return;
      }
      var statusBtn = e.target.closest('[data-ln-status]');
      if (statusBtn) {
        var wanted = statusBtn.getAttribute('data-ln-status');
        if (state.status[card._key] === wanted) delete state.status[card._key];
        else state.status[card._key] = wanted;
        persist();
        rerender(true);
        return;
      }
      var opt = e.target.closest('[data-ln-opt]');
      if (opt && card.kind === 'mcq') {
        if (state.answers[card._key]) return;
        var choice = opt.getAttribute('data-ln-opt');
        var totalAttempts = (Number(state.attempts[card._key]) || 0) + 1;
        state.attempts[card._key] = totalAttempts;
        state.answers[card._key] = { choice: choice, attempts: totalAttempts };
        persist();
        rerender(true);
        return;
      }
      var retry = e.target.closest('[data-ln-retry]');
      if (retry && card.kind === 'mcq') {
        delete state.answers[card._key];
        persist();
        rerender(true);
        return;
      }
      var reveal = e.target.closest('[data-ln-toggle-answer]');
      if (reveal) {
        var target = document.getElementById('lnAnswerBody');
        if (!target) return;
        target.hidden = !target.hidden;
        var shown = !target.hidden;
        reveal.setAttribute('aria-expanded', shown ? 'true' : 'false');
        var label = reveal.querySelector('span');
        if (label) label.textContent = reveal.getAttribute(shown ? 'data-hide-label' : 'data-show-label');
        return;
      }
      var whole = e.target.closest('[data-ln-toggle-whole]');
      if (whole) {
        var wholeBox = document.getElementById('lnWholeRecall');
        if (!wholeBox) return;
        wholeBox.hidden = !wholeBox.hidden;
        var wholeShown = !wholeBox.hidden;
        whole.setAttribute('aria-expanded', wholeShown ? 'true' : 'false');
        var wholeLabel = whole.querySelector('span');
        if (wholeLabel) wholeLabel.textContent = wholeShown ? '重新遮住整条' : '先回忆，再展开原文';
        return;
      }
      var blank = e.target.closest('[data-ln-blank]');
      if (blank) {
        blank.classList.toggle('is-open');
        blank.setAttribute('aria-expanded', blank.classList.contains('is-open') ? 'true' : 'false');
        syncClozeToolbar();
        return;
      }
      var allBlank = e.target.closest('[data-ln-toggle-cloze]');
      if (allBlank) {
        var blanks = Array.prototype.slice.call(document.querySelectorAll('[data-ln-blank]'));
        var allOpen = blanks.length > 0 && blanks.every(function (b) { return b.classList.contains('is-open'); });
        blanks.forEach(function (b) { b.classList.toggle('is-open', !allOpen); b.setAttribute('aria-expanded', !allOpen ? 'true' : 'false'); });
        syncClozeToolbar();
      }
    };
    function syncClozeToolbar() {
      var blanks = Array.prototype.slice.call(document.querySelectorAll('[data-ln-blank]'));
      var opened = blanks.filter(function (b) { return b.classList.contains('is-open'); }).length;
      var allOpen = blanks.length > 0 && opened === blanks.length;
      var count = document.getElementById('lnClozeCount');
      if (count) count.textContent = String(opened);
      var btn = document.querySelector('[data-ln-toggle-cloze]');
      if (btn) btn.textContent = allOpen ? '重新遮住全部' : '显示全部要点';
    }
  }
  function renderMissing(message) {
    document.title = '未找到 · 文脉';
    viewPaint('<div class="ln-page"><nav class="crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><a href="#/learn">四科精学馆</a></nav><section class="ln-card ln-empty"><span class="ln-empty-mark">寻</span><h1>' + esc(message || '这个页面没有找到') + '</h1><p>回到四科精学馆重新选一科，或直接打开目录定位。</p><a class="ln-btn ln-btn-solid" href="#/learn">' + ico('book') + '返回四科精学馆</a></section></div>');
  }

  window.WenmaiLearning = {
    available: AVAILABLE,
    homePortal: homePortal,
    renderLibrary: renderLibrary,
    renderSubject: renderSubject,
    renderCard: renderCard,
    progress: function () { return overallProgress(); },
    subjectProgress: function (sid) { var s = currentSubject(sid); return s ? subjectStats(s) : null; },
    exportState: function () { return JSON.parse(JSON.stringify(state)); },
    importState: function (raw) { state = normalizeState(raw); persist(); },
    reset: function () { state = freshState(); persist(); },
    getState: function () { return state; }
  };
})();
