/* 文脉 · 四科手册馆
 * 四份清爽版 PDF 的书架和在线阅读器。
 * 只读取 WENMAI_HANDBOOKS；不参与、也不改写刷题与背诵馆的本地进度。
 */
(function () {
  'use strict';

  const HB = window.WENMAI_HANDBOOKS;
  if (!HB || !Array.isArray(HB.books) || !HB.books.length) {
    window.WenmaiHandbooks = { available: false };
    return;
  }

  const BOOKS = HB.books;
  const pad = (n) => String(n).padStart(2, '0');

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function icon(name, extra) {
    const paths = {
      arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      arrowLeft: '<path d="M19 12H5m6 6-6-6 6-6"/>',
      download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14"/>',
      open: '<path d="M14 4h6v6M20 4l-9 9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
      book: '<path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5m0-1A2.5 2.5 0 0 1 6.5 17H20M8 7h8M8 11h5"/>'
    };
    return '<svg class="hb-ic' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || '') + '</svg>';
  }

  function hashForBook(id) {
    return '#/handbooks/' + encodeURIComponent(id);
  }

  function findBook(id) {
    return BOOKS.find((book) => book.id === id) || null;
  }

  function pageNumber(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const n = Number(value);
    return Number.isInteger(n) ? n : fallback;
  }

  function crumbHTML(current) {
    return '<nav class="crumbs hb-crumbs" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span>' +
      (current
        ? '<a href="#/handbooks">四科手册馆</a><span class="sep">/</span><span aria-current="page">' + esc(current) + '</span>'
        : '<span aria-current="page">四科手册馆</span>') +
      '</nav>';
  }

  /* ---------- 首页入口 ---------- */
  function homePortal() {
    const shelf = BOOKS.map((book) =>
      '<a class="hb-mini hb-mini-' + esc(book.id) + '" href="' + hashForBook(book.id) + '" title="在线阅读《' + esc(book.fullTitle) + '》" aria-label="在线阅读' + esc(book.fullTitle) + '">' +
        '<img src="' + esc(book.cover) + '" alt="" width="536" height="758" loading="lazy" decoding="async">' +
      '</a>'
    ).join('');
    return '<section class="hb-home" aria-labelledby="hb-home-title">' +
      '<div class="hb-home-copy">' +
        '<p class="hb-home-kicker"><span>四科 · 清爽手册</span><i>新上架</i></p>' +
        '<h2 id="hb-home-title">把书放轻，<em>把采分点留下。</em></h2>' +
        '<p class="hb-home-desc">四份新整理的清爽背诵版已放进手册馆：按题型合编，原文保留，粗体只标最核心的采分点。可以就在馆里逐页读，也能把 PDF 存下来自己批注。</p>' +
        '<div class="hb-home-facts"><span><b>' + BOOKS.length + '</b> 份手册</span><span><b>' + HB.totalPages + '</b> 页原文</span><span>科目专属书架 · 在线阅读</span></div>' +
        '<div class="hb-home-actions"><a class="hb-gold-btn" href="#/handbooks">' + icon('book') + '进入四科手册馆' + icon('arrowRight') + '</a><a class="hb-home-link" href="#/handbooks/waiguo-wenxue">翻开外国文学史 ' + icon('arrowRight') + '</a></div>' +
      '</div>' +
      '<div class="hb-home-shelf" aria-label="四份清爽手册">' +
        '<span class="hb-shelf-glow" aria-hidden="true"></span><div class="hb-shelf-books">' + shelf + '</div>' +
        '<p class="hb-shelf-caption">原文放在纸上，重点留给自己。</p>' +
      '</div>' +
    '</section>';
  }

  /* ---------- 手册馆书目 ---------- */
  function cardHTML(book) {
    const href = hashForBook(book.id);
    const topics = book.topics.map((topic) => '<span>' + esc(topic) + '</span>').join('');
    return '<article class="hb-card hb-tone-' + esc(book.id) + '">' +
      '<a class="hb-card-cover" href="' + href + '" aria-label="在线阅读《' + esc(book.fullTitle) + '》">' +
        '<img src="' + esc(book.cover) + '" alt="《' + esc(book.fullTitle) + '》封面" width="536" height="758" loading="lazy" decoding="async">' +
        '<span class="hb-card-order">' + esc(book.order) + '</span>' +
      '</a>' +
      '<div class="hb-card-main">' +
        '<p class="hb-card-kicker">' + esc(book.kicker) + '</p>' +
        '<h3><a href="' + href + '">' + esc(book.title) + '</a><span>' + esc(book.subtitle) + '</span></h3>' +
        '<p class="hb-card-tagline">' + esc(book.tagline) + '</p>' +
        '<p class="hb-card-blurb">' + esc(book.blurb) + '</p>' +
        '<div class="hb-card-topics" aria-label="题型与内容">' + topics + '</div>' +
        '<div class="hb-card-foot">' +
          '<span class="hb-card-pages">' + esc(book.pages) + '<small>页 · 原版 PDF</small></span>' +
          '<div class="hb-card-actions">' +
            '<a class="hb-card-read" href="' + href + '">在线阅读 ' + icon('arrowRight') + '</a>' +
            '<a class="hb-card-download" href="' + esc(book.file) + '" download title="保存《' + esc(book.fullTitle) + '》到本机">' + icon('download') + '下载</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderList() {
    document.title = '四科手册馆 · 文脉';
    const view = document.getElementById('view');
    view.innerHTML =
      '<div class="hb-page hb-list-page">' +
        crumbHTML('') +
        '<header class="hb-hero">' +
          '<div class="hb-hero-copy">' +
            '<p class="hb-kicker">研习 · 四科手册馆</p>' +
            '<h1>四科清爽<span>背诵手册</span></h1>' +
            '<p class="hb-lead">四份原版排版的 PDF 已放进这座小馆：按题型合编，原文保留，粗体只留给最核心的采分点。无需下载即可在线阅读；想圈点批注，也可以把原文件存到本机慢慢翻。</p>' +
            '<div class="hb-hero-stats"><span><b>' + BOOKS.length + '</b> 册手册</span><span><b>' + HB.totalPages + '</b> 页原文</span><span><b>4</b> 个科目各一册</span></div>' +
          '</div>' +
          '<aside class="hb-hero-tips" aria-label="阅读建议">' +
            '<p class="hb-tips-title">这一柜怎么用？</p>' +
            '<ol>' +
              '<li><i>01</i><div><b>先选一册</b><p>按科目进入；每册先列题型目录，可以点着跳读。</p></div></li>' +
              '<li><i>02</i><div><b>遮住粗体，先回忆</b><p>把核心采分点遮住，试着补出来，再连成完整一句。</p></div></li>' +
              '<li><i>03</i><div><b>读完回到原文</b><p>在 PDF 里直接核对；需要动笔时，再打开或保存原文件。</p></div></li>' +
            '</ol>' +
          '</aside>' +
        '</header>' +
        '<div class="hb-section-head"><div><p class="hb-kicker">四册书架 · SHELF</p><h2>今天从哪一册翻起？</h2></div><p class="hb-section-note">在线阅读直接定位到第一板块 · 原 PDF 可下载</p></div>' +
        '<section class="hb-grid" aria-label="四册清爽背诵手册">' + BOOKS.map(cardHTML).join('') + '</section>' +
        '<aside class="hb-librarian-note"><span class="hb-stamp" aria-hidden="true">笺</span><div><b>馆员小笺</b><p>手册里的粗体是回忆路标，不是让你逐字硬背整页。能看着标题说出要点，再回到原文核对，才算真正记住。</p></div></aside>' +
        '<footer class="page-foot">文脉 · 四科手册馆　|　四份手册按原文排版收录，与站内导图、题库各自独立</footer>' +
      '</div>';
  }

  /* ---------- 单册在线阅读 ---------- */
  function outlineButton(book, section, index, compact) {
    if (compact) {
      return '<button type="button" class="hb-chip-btn" data-hb-page="' + esc(section.page) + '">' +
        '<span>' + esc(section.title) + '</span><i>p.' + esc(section.page) + '</i>' +
      '</button>';
    }
    return '<button type="button" class="hb-outline-btn" data-hb-page="' + esc(section.page) + '">' +
      '<span class="hb-outline-no">' + pad(index + 1) + '</span>' +
      '<span class="hb-outline-copy"><b>' + esc(section.title) + '</b><small>p.' + esc(section.page) + ' · ' + esc(section.note) + '</small></span>' +
    '</button>';
  }

  function renderReader(id, query) {
    const book = findBook(id);
    const view = document.getElementById('view');
    if (!book) {
      document.title = '未找到这册手册 · 文脉';
      view.innerHTML = '<section class="card empty-state" style="margin-top:30px"><div class="empty-glyph">' + icon('book') + '</div><h3>书架上没有这一册</h3><p>回到四科手册馆，看看四份清爽背诵手册。</p><a class="hb-btn hb-btn-solid" href="#/handbooks">' + icon('arrowLeft') + '返回四科手册馆</a></section>';
      return;
    }

    document.title = book.fullTitle + ' · 四科手册馆 · 文脉';
    const firstPage = book.sections[0] ? book.sections[0].page : 1;
    const requested = query && typeof query.get === 'function' ? pageNumber(query.get('p'), firstPage) : firstPage;
    const startPage = Math.min(Math.max(requested, 1), book.pages);
    const startIndex = book.sections.findIndex((section) => section.page === startPage);
    const startSection = startIndex >= 0 ? book.sections[startIndex] : null;
    const startTitle = startSection ? startSection.title : (startPage === 1 ? '封面与使用说明' : '正文');
    const startNote = startSection ? startSection.note : (startPage === 1 ? '先读封面上的使用说明，再按题型开始。' : '继续阅读本册原文。');
    const pdfStart = book.file + '#page=' + startPage + '&view=FitH';

    const desktopOutline = book.sections.map((section, index) => '<li>' + outlineButton(book, section, index, false) + '</li>').join('');
    const mobileOutline = book.sections.map((section, index) => outlineButton(book, section, index, true)).join('');
    const facts = book.facts.map((fact) => '<span>' + esc(fact) + '</span>').join('');

    view.innerHTML =
      '<div class="hb-page hb-reader hb-tone-' + esc(book.id) + '">' +
        crumbHTML(book.fullTitle) +
        '<header class="hb-reader-hero">' +
          '<div class="hb-reader-id">' +
            '<a class="hb-reader-cover" href="#/handbooks" title="返回四科手册馆" aria-label="返回四科手册馆"><img src="' + esc(book.cover) + '" alt="《' + esc(book.fullTitle) + '》封面" width="536" height="758"></a>' +
            '<div class="hb-reader-copy">' +
              '<p class="hb-kicker">四科手册馆 · 第 ' + esc(book.order) + ' 册</p>' +
              '<h1>' + esc(book.title) + '<span>' + esc(book.subtitle) + '</span></h1>' +
              '<p class="hb-reader-tagline">' + esc(book.tagline) + '</p>' +
              '<p class="hb-reader-blurb">' + esc(book.blurb) + '</p>' +
              '<div class="hb-chips">' + facts + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hb-reader-actions">' +
            '<a class="hb-btn hb-btn-solid" href="' + esc(book.file) + '" target="_blank" rel="noopener noreferrer">' + icon('open') + '新窗口打开 PDF</a>' +
            '<a class="hb-btn hb-btn-plain" href="' + esc(book.file) + '" download>' + icon('download') + '下载原文件</a>' +
            '<a class="hb-backlink" href="#/handbooks">' + icon('arrowLeft') + '返回四科手册馆</a>' +
          '</div>' +
        '</header>' +
        '<div class="hb-mobile-toc" aria-label="本册目录"><span>跳到板块</span><div class="hb-mobile-scroll">' + mobileOutline + '</div></div>' +
        '<div class="hb-reader-layout">' +
          '<aside class="hb-outline" aria-label="本册目录">' +
            '<div class="hb-outline-top"><span>本册目录</span><i>' + pad(book.sections.length) + ' 个板块</i></div>' +
            '<h2>从哪一板块读起？</h2>' +
            '<p class="hb-outline-lead">点一个标题，右侧直接翻到对应页。PDF 内可以继续自由滚动。</p>' +
            '<ol class="hb-outline-list">' + desktopOutline + '</ol>' +
            '<p class="hb-outline-foot">原 PDF 共 ' + esc(book.pages) + ' 页<br>所标页码为原文件内实际页码</p>' +
          '</aside>' +
          '<section class="hb-desk" aria-label="在线阅读区">' +
            '<div class="hb-desk-head">' +
              '<div class="hb-desk-title"><p>本册原文 · 在线阅读</p><h2 id="hb-section-title">' + esc(startTitle) + '</h2><p id="hb-section-note">' + esc(startNote) + '</p></div>' +
              '<div class="hb-pager" aria-label="板块翻页">' +
                '<button type="button" class="hb-pager-btn" data-hb-step="-1" aria-label="上一板块">' + icon('arrowLeft') + '<span>上一板块</span></button>' +
                '<div class="hb-pager-pos"><b id="hb-page-display">第 ' + esc(startPage) + ' 页</b><span id="hb-section-index">' + (startIndex >= 0 ? pad(startIndex + 1) + ' / ' + pad(book.sections.length) : esc(book.pages) + ' 页') + '</span></div>' +
                '<button type="button" class="hb-pager-btn" data-hb-step="1" aria-label="下一板块"><span>下一板块</span>' + icon('arrowRight') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="hb-pdf-shell"><iframe id="hb-pdf-frame" title="《' + esc(book.fullTitle) + '》在线阅读" src="' + esc(pdfStart) + '"></iframe></div>' +
            '<div class="hb-desk-foot"><p><span class="hb-pulse" aria-hidden="true"></span>正在读 <b id="hb-foot-pos">' + esc(startTitle) + ' · 第 ' + esc(startPage) + ' 页</b><small>若内嵌 PDF 没有显示，请点右侧在新窗口打开。</small></p><a id="hb-open-here" href="' + esc(pdfStart) + '" target="_blank" rel="noopener noreferrer">在新窗口打开这一页 ' + icon('open') + '</a></div>' +
          '</section>' +
        '</div>' +
        '<footer class="page-foot">文脉 · 四科手册馆　|　《' + esc(book.fullTitle) + '》· 原文版式以 PDF 为准</footer>' +
      '</div>';

    let currentPage = startPage;
    const pdfFrame = document.getElementById('hb-pdf-frame');
    const prevBtn = view.querySelector('[data-hb-step="-1"]');
    const nextBtn = view.querySelector('[data-hb-step="1"]');

    function sectionIndexAt(page) {
      return book.sections.findIndex((section) => section.page === page);
    }

    function setPage(page, options) {
      const opts = options || {};
      const safePage = Math.min(Math.max(pageNumber(page, 1), 1), book.pages);
      currentPage = safePage;
      const index = sectionIndexAt(safePage);
      const section = index >= 0 ? book.sections[index] : null;
      const hasSection = index >= 0;
      const title = section ? section.title : (safePage === 1 ? '封面与使用说明' : '正文');
      const note = section ? section.note : (safePage === 1 ? '先读封面上的使用说明，再按题型开始。' : '继续阅读本册原文。');
      // Chrome's native PDF viewer keeps its old page when only the #page
      // fragment changes on an existing iframe. A query key forces a fresh
      // same-origin load so toolbar navigation and the rendered PDF stay in sync.
      const url = book.file + '?page=' + safePage + '#page=' + safePage + '&view=FitH';

      if (pdfFrame.getAttribute('src') !== url) pdfFrame.setAttribute('src', url);
      document.getElementById('hb-section-title').textContent = title;
      document.getElementById('hb-section-note').textContent = note;
      document.getElementById('hb-page-display').textContent = '第 ' + safePage + ' 页';
      document.getElementById('hb-section-index').textContent = hasSection ? pad(index + 1) + ' / ' + pad(book.sections.length) : book.pages + ' 页';
      document.getElementById('hb-foot-pos').textContent = title + ' · 第 ' + safePage + ' 页';
      document.getElementById('hb-open-here').setAttribute('href', url);
      prevBtn.disabled = !book.sections.some((item) => item.page < safePage);
      nextBtn.disabled = !book.sections.some((item) => item.page > safePage);
      view.querySelectorAll('[data-hb-page]').forEach((btn) => {
        const isCurrent = Number(btn.getAttribute('data-hb-page')) === safePage;
        btn.classList.toggle('is-current', isCurrent);
        if (isCurrent) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
        if (isCurrent && btn.classList.contains('hb-chip-btn')) {
          const scroller = btn.parentElement;
          const rect = btn.getBoundingClientRect();
          if (scroller && rect.width > 0 && scroller.clientWidth > 0) {
            const scrollerRect = scroller.getBoundingClientRect();
            const center = (rect.left + rect.width / 2) - (scrollerRect.left + scrollerRect.width / 2);
            scroller.scrollLeft = Math.max(0, scroller.scrollLeft + center);
          }
        }
      });

      const canonical = hashForBook(book.id) + (safePage === firstPage ? '' : '?p=' + safePage);
      if (location.hash !== canonical) history.replaceState(null, '', canonical);

      if (opts.reveal) {
        const desk = view.querySelector('.hb-desk');
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: desk.getBoundingClientRect().top + window.scrollY - 16, behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    setPage(startPage, { reveal: false });

    view.onclick = function (e) {
      const target = e.target.closest('[data-hb-page], [data-hb-step]');
      if (!target) return;
      if (target.hasAttribute('data-hb-page')) {
        setPage(Number(target.getAttribute('data-hb-page')), { reveal: true });
        return;
      }
      const step = Number(target.getAttribute('data-hb-step'));
      const destination = step > 0
        ? book.sections.find((item) => item.page > currentPage)
        : [...book.sections].reverse().find((item) => item.page < currentPage);
      if (destination) setPage(destination.page, { reveal: false });
    };
  }

  window.WenmaiHandbooks = {
    available: true,
    data: HB,
    homePortal: homePortal,
    renderList: renderList,
    renderReader: renderReader
  };
})();
