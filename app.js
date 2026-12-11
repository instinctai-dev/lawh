/* لوح — smart whiteboard PWA
   core: storage, i18n, library, dialogs. No dependencies. */
(function () {
  'use strict';

  const PAGE_W = 794;
  const PAGE_H = 1123;
  const APP_VERSION = 'lawh-v1';

  /* ---------------- i18n ---------------- */
  const STRINGS = {
    ar: {
      appName: 'لوح',
      tagline: 'سبورة الدروس الذكية',
      newLesson: 'درس جديد',
      pickUp: 'متابعة من حيث توقفت',
      resume: 'استئناف',
      myLessons: 'دروسي',
      emptyTitle: 'لا يوجد درس بعد',
      emptyBody: 'ابدأ درسًا، حدّد عدد صفحاته، واكتب باللمس أو الكيبورد.',
      backToLessons: 'رجوع للدروس',
      fingerDraw: 'إصبع: رسم',
      fingerNav: 'إصبع: تنقّل',
      export: 'تصدير',
      quiz: 'اختبار',
      pen: 'قلم',
      highlighter: 'قلم تظليل',
      eraser: 'ممحاة',
      textTool: 'كتابة بالكيبورد',
      thickenTool: 'تخنين الخط',
      penShort: 'قلم',
      hlShort: 'تظليل',
      eraserShort: 'ممحاة',
      textShort: 'كتابة',
      thickenShort: 'تخنين',
      thickness: 'السماكة',
      color: 'اللون',
      font: 'الخط',
      fontPlain: 'عادي',
      fontNaskh: 'نسخ',
      undo: 'تراجع',
      redo: 'إعادة',
      markQuiz: 'علّم الصفحة كاختبار',
      addPage: 'إضافة صفحة',
      deletePage: 'حذف الصفحة',
      markQuizShort: 'اختبار',
      addPageShort: 'صفحة',
      deletePageShort: 'حذف',
      newLessonTitle: 'درس جديد',
      lessonName: 'اسم الدرس',
      lessonNamePh: 'مثال: النحو — الفاعل',
      pageCount: 'عدد صفحات الدرس',
      pageStyle: 'نمط الصفحة',
      ruled: 'مسطر',
      grid: 'مربعات',
      blank: 'فارغ',
      cancel: 'إلغاء',
      create: 'ابدأ الدرس',
      exportTitle: 'تصدير الدرس',
      booklet: 'كتيّب PDF',
      bookletDesc: 'غلاف + كل الصفحات بجودة طباعة، مع علامة على صفحات الاختبار.',
      package: 'حزمة كاملة (ZIP)',
      packageDesc: 'الكتيّب + كل صفحة صورة PNG + ملف البيانات للرجوع للدرس لاحقًا.',
      withCover: 'صفحة غلاف',
      withNumbers: 'أرقام الصفحات',
      download: 'تنزيل',
      exporting: 'جارٍ التصدير…',
      savedAll: 'محفوظ',
      saving: 'جارٍ الحفظ…',
      pageOf: (a, b) => `صفحة ${a} من ${b}`,
      pagesN: (n) => `${n} صفحات`,
      onePage: 'صفحة واحدة',
      newDefault: 'درس جديد',
      deleteConfirm: (t) => `تحذف درس «${t}»؟ لا يمكن الرجوع.`,
      deleted: 'تم حذف الدرس',
      quizMarked: 'الصفحة صارت اختبار',
      quizUnmarked: 'أُزيلت علامة الاختبار',
      pageAdded: 'أُضيفت صفحة',
      pageDeleted: 'حُذفت الصفحة',
      cantDeleteLast: 'لا يمكن حذف الصفحة الأخيرة',
      exportedPdf: 'تم تنزيل الكتيّب',
      exportedZip: 'تم تنزيل الحزمة',
      exportFailed: 'تعذّر التصدير',
      quizCount: (n) => (n === 1 ? 'صفحة اختبار واحدة' : `${n} صفحات اختبار`),
      lastEdited: (d) => `آخر تعديل ${d}`,
      progress: (a, b) => `الصفحة ${a} من ${b}`,
      lessonWord: 'درس',
      titleHint: 'اسم الدرس',
      emptyTitlePh: 'بلا اسم',
      storageNote: 'يُحفظ الدرس على جهازك تلقائيًا'
    },
    en: {
      appName: 'Lawh',
      tagline: 'A smart lesson whiteboard',
      newLesson: 'New lesson',
      pickUp: 'Pick up where you left off',
      resume: 'Resume',
      myLessons: 'My lessons',
      emptyTitle: 'No lessons yet',
      emptyBody: 'Start a lesson, choose how many pages it takes, then write by pen or keyboard.',
      backToLessons: 'Back to lessons',
      fingerDraw: 'Finger: draw',
      fingerNav: 'Finger: scroll',
      export: 'Export',
      quiz: 'Quiz',
      pen: 'Pen',
      highlighter: 'Highlighter',
      eraser: 'Eraser',
      textTool: 'Type with keyboard',
      thickenTool: 'Thicken stroke',
      penShort: 'Pen',
      hlShort: 'Marker',
      eraserShort: 'Erase',
      textShort: 'Type',
      thickenShort: 'Thicken',
      thickness: 'Thickness',
      color: 'Colour',
      font: 'Font',
      fontPlain: 'Plain',
      fontNaskh: 'Naskh',
      undo: 'Undo',
      redo: 'Redo',
      markQuiz: 'Mark page as quiz',
      addPage: 'Add a page',
      deletePage: 'Delete page',
      markQuizShort: 'Quiz',
      addPageShort: 'Page',
      deletePageShort: 'Delete',
      newLessonTitle: 'New lesson',
      lessonName: 'Lesson name',
      lessonNamePh: 'e.g. Grammar — the subject',
      pageCount: 'Pages in this lesson',
      pageStyle: 'Page style',
      ruled: 'Lined',
      grid: 'Grid',
      blank: 'Blank',
      cancel: 'Cancel',
      create: 'Start lesson',
      exportTitle: 'Export lesson',
      booklet: 'Booklet PDF',
      bookletDesc: 'Cover plus every page at print quality, with quiz pages marked.',
      package: 'Full package (ZIP)',
      packageDesc: 'The booklet plus each page as a PNG and the lesson data file.',
      withCover: 'Cover page',
      withNumbers: 'Page numbers',
      download: 'Download',
      exporting: 'Exporting…',
      savedAll: 'Saved',
      saving: 'Saving…',
      pageOf: (a, b) => `Page ${a} of ${b}`,
      pagesN: (n) => `${n} pages`,
      onePage: '1 page',
      newDefault: 'New lesson',
      deleteConfirm: (t) => `Delete “${t}”? This cannot be undone.`,
      deleted: 'Lesson deleted',
      quizMarked: 'Page marked as quiz',
      quizUnmarked: 'Quiz mark removed',
      pageAdded: 'Page added',
      pageDeleted: 'Page deleted',
      cantDeleteLast: 'The last page cannot be deleted',
      exportedPdf: 'Booklet downloaded',
      exportedZip: 'Package downloaded',
      exportFailed: 'Export failed',
      quizCount: (n) => (n === 1 ? '1 quiz page' : `${n} quiz pages`),
      lastEdited: (d) => `Edited ${d}`,
      progress: (a, b) => `Page ${a} of ${b}`,
      lessonWord: 'lesson',
      titleHint: 'Lesson name',
      emptyTitlePh: 'Untitled',
      storageNote: 'Saved on this device automatically'
    }
  };

  const state = {
    lang: 'ar',
    lessons: [],
    lesson: null,
    pageIndex: 0,
    tool: 'pen',
    color: '#241C2E',
    width: 4.2,
    font: 'plex',
    fingerNav: false,
    lastLessonId: null,
    lastPage: 0
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const t = (key, ...args) => {
    const dict = STRINGS[state.lang] || STRINGS.ar;
    const v = dict[key];
    if (typeof v === 'function') return v(...args);
    return v != null ? v : (STRINGS.ar[key] != null ? STRINGS.ar[key] : key);
  };

  /* ---------------- tiny IndexedDB wrapper ---------------- */
  const DB = (function () {
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        const req = indexedDB.open('lawh', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('lessons')) db.createObjectStore('lessons', { keyPath: 'id' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbp;
    }
    function tx(mode) {
      return open().then((db) => db.transaction('lessons', mode).objectStore('lessons'));
    }
    return {
      put(lesson) {
        return tx('readwrite').then((store) => new Promise((res, rej) => {
          const r = store.put(lesson);
          r.onsuccess = () => res(true);
          r.onerror = () => rej(r.error);
        }));
      },
      all() {
        return tx('readonly').then((store) => new Promise((res, rej) => {
          const r = store.getAll();
          r.onsuccess = () => res(r.result || []);
          r.onerror = () => rej(r.error);
        }));
      },
      get(id) {
        return tx('readonly').then((store) => new Promise((res, rej) => {
          const r = store.get(id);
          r.onsuccess = () => res(r.result || null);
          r.onerror = () => rej(r.error);
        }));
      },
      del(id) {
        return tx('readwrite').then((store) => new Promise((res, rej) => {
          const r = store.delete(id);
          r.onsuccess = () => res(true);
          r.onerror = () => rej(r.error);
        }));
      }
    };
  })();

  /* ---------------- helpers ---------------- */
  function uid() {
    return 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function newPage(rule) {
    return { id: uid(), strokes: [], texts: [], quiz: false, thumb: null, rule: rule || 'ruled', undo: [], redo: [] };
  }
  function newLesson(title, pages, rule) {
    const list = [];
    for (let i = 0; i < pages; i++) list.push(newPage(rule));
    return {
      id: uid(),
      title: title || t('newDefault'),
      rule: rule || 'ruled',
      pages: list,
      currentPage: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }
  function fmtDate(ts) {
    const d = new Date(ts);
    const loc = state.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    try {
      return d.toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }
  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  /* ---------------- language ---------------- */
  function applyLang(lang) {
    state.lang = lang;
    localStorage.setItem('lawh.lang', lang);
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (STRINGS[lang] && STRINGS[lang][key] !== undefined) {
        const v = STRINGS[lang][key];
        el.textContent = typeof v === 'function' ? v() : v;
      }
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (STRINGS[lang] && STRINGS[lang][key]) el.placeholder = STRINGS[lang][key];
    });
    $$('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (STRINGS[lang] && STRINGS[lang][key]) el.title = STRINGS[lang][key];
    });
    $('#fingerBtn span').textContent = t(state.fingerNav ? 'fingerNav' : 'fingerDraw');
    $('#lessonTitle').placeholder = t('titleHint');
    renderLibrary();
    if (state.lesson) {
      $('#progressChip').textContent = t('progress', state.pageIndex + 1, state.lesson.pages.length);
      renderStrip();
      renderQuizState();
      renderExportSummary();
      drawCurrentPage();
    }
  }

  /* ---------------- library ---------------- */
  function renderLibrary() {
    const grid = $('#lessonGrid');
    const empty = $('#emptyState');
    grid.innerHTML = '';
    const list = state.lessons.slice().sort((a, b) => b.updatedAt - a.updatedAt);
    $('#lessonCount').textContent = list.length ? t('pagesN', list.length) : '';
    if (!list.length) {
      empty.classList.remove('hidden');
      grid.classList.add('hidden');
    } else {
      empty.classList.add('hidden');
      grid.classList.remove('hidden');
    }
    list.forEach((lesson) => {
      const card = document.createElement('button');
      card.className = 'lesson-card';
      card.type = 'button';
      card.dataset.id = lesson.id;

      const cover = document.createElement('div');
      cover.className = 'lesson-cover';
      const first = lesson.pages[0];
      if (first && first.thumb) {
        const img = document.createElement('img');
        img.src = first.thumb;
        img.alt = '';
        cover.appendChild(img);
      } else {
        const fb = document.createElement('span');
        fb.className = 'fallback';
        fb.textContent = 'لوح';
        cover.appendChild(fb);
      }

      const body = document.createElement('div');
      body.className = 'card-body';
      const title = document.createElement('span');
      title.className = 'card-title';
      title.textContent = lesson.title || t('emptyTitlePh');

      const meta = document.createElement('span');
      meta.className = 'card-meta';
      const quizzes = lesson.pages.filter((p) => p.quiz).length;
      meta.innerHTML = '';
      const pagesTxt = lesson.pages.length === 1 ? t('onePage') : t('pagesN', lesson.pages.length);
      meta.appendChild(document.createTextNode(pagesTxt));
      const sep = document.createElement('i');
      sep.className = 'dot-sep';
      meta.appendChild(sep);
      meta.appendChild(document.createTextNode(fmtDate(lesson.updatedAt)));
      if (quizzes) {
        const sep2 = document.createElement('i');
        sep2.className = 'dot-sep';
        meta.appendChild(sep2);
        const q = document.createElement('span');
        q.className = 'quiz-tag';
        q.textContent = t('quizCount', quizzes);
        meta.appendChild(q);
      }

      const track = document.createElement('div');
      track.className = 'progress-track';
      const fill = document.createElement('i');
      const done = Math.min(lesson.pages.length, (lesson.currentPage || 0) + 1);
      fill.style.width = Math.round((done / lesson.pages.length) * 100) + '%';
      track.appendChild(fill);

      body.append(title, meta, track);
      card.append(cover, body);

      const del = document.createElement('span');
      del.className = 'card-del';
      del.setAttribute('role', 'button');
      del.setAttribute('aria-label', 'delete');
      del.innerHTML = '<svg class="i"><use href="#i-trash"/></svg>';
      del.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        if (!confirm(t('deleteConfirm', lesson.title))) return;
        await DB.del(lesson.id);
        state.lessons = state.lessons.filter((l) => l.id !== lesson.id);
        if (state.lastLessonId === lesson.id) {
          state.lastLessonId = null;
          localStorage.removeItem('lawh.last');
        }
        renderLibrary();
        toast(t('deleted'));
      });
      card.appendChild(del);

      card.addEventListener('click', () => openLesson(lesson.id));
      grid.appendChild(card);
    });
    renderResume();
  }

  function renderResume() {
    const card = $('#resumeCard');
    const lesson = state.lessons.find((l) => l.id === state.lastLessonId);
    if (!lesson) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    const thumb = $('#resumeThumb');
    thumb.innerHTML = '';
    const page = lesson.pages[Math.min(state.lastPage, lesson.pages.length - 1)];
    if (page && page.thumb) {
      const img = document.createElement('img');
      img.src = page.thumb;
      img.alt = '';
      thumb.appendChild(img);
    }
    $('#resumeTitle').textContent = lesson.title;
    $('#resumeMeta').textContent =
      t('pageOf', Math.min(state.lastPage, lesson.pages.length - 1) + 1, lesson.pages.length) +
      ' · ' + t('lastEdited', fmtDate(lesson.updatedAt));
    $('#resumeBtn').onclick = () => openLesson(lesson.id, state.lastPage);
  }

  /* ---------------- navigation between screens ---------------- */
  function showScreen(name) {
    $('#library').classList.toggle('hidden', name !== 'library');
    $('#editor').classList.toggle('hidden', name !== 'editor');
    document.body.dataset.screen = name;
  }

  async function refreshLessons() {
    state.lessons = await DB.all();
    renderLibrary();
  }

  async function openLesson(id, pageIndex) {
    const lesson = await DB.get(id);
    if (!lesson) return;
    lesson.pages.forEach((p) => {
      p.undo = [];
      p.redo = [];
    });
    state.lesson = lesson;
    state.pageIndex = Math.max(0, Math.min(pageIndex != null ? pageIndex : (lesson.currentPage || 0), lesson.pages.length - 1));
    state.lastLessonId = lesson.id;
    localStorage.setItem('lawh.last', JSON.stringify({ id: lesson.id, page: state.pageIndex }));
    $('#lessonTitle').value = lesson.title;
    showScreen('editor');
    await window.LAWH.mountCanvas();
    window.LAWH.goToPage(state.pageIndex, true);
  }

  function closeLesson() {
    window.LAWH.flushSave();
    state.lesson = null;
    showScreen('library');
    refreshLessons();
  }

  /* ---------------- dialogs ---------------- */
  function initNewDialog() {
    const dlg = $('#newDialog');
    const pagesInput = $('#newPages');
    const setPages = (n) => {
      n = Math.max(1, Math.min(40, Number(n) || 1));
      pagesInput.value = n;
      $$('#quickPages button').forEach((b) => b.classList.toggle('active', Number(b.dataset.n) === n));
    };
    $('#newLessonBtn').addEventListener('click', () => {
      $('#newTitle').value = '';
      setPages(6);
      $$('#rulePicker .rule-opt').forEach((b) => b.classList.toggle('active', b.dataset.rule === 'ruled'));
      dlg.showModal();
      setTimeout(() => $('#newTitle').focus(), 60);
    });
    $('#emptyNewBtn').addEventListener('click', () => $('#newLessonBtn').click());
    $('#pagesMinus').addEventListener('click', () => setPages(Number(pagesInput.value) - 1));
    $('#pagesPlus').addEventListener('click', () => setPages(Number(pagesInput.value) + 1));
    pagesInput.addEventListener('input', () => setPages(pagesInput.value));
    $$('#quickPages button').forEach((b) => b.addEventListener('click', () => setPages(b.dataset.n)));
    $$('#rulePicker .rule-opt').forEach((b) => b.addEventListener('click', () => {
      $$('#rulePicker .rule-opt').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    }));
    dlg.addEventListener('close', async () => {
      if (dlg.returnValue !== 'create') return;
      const rule = ($('#rulePicker .rule-opt.active') || {}).dataset ? $('#rulePicker .rule-opt.active').dataset.rule : 'ruled';
      const lesson = newLesson($('#newTitle').value.trim(), Number(pagesInput.value), rule);
      await DB.put(lesson);
      state.lessons.push(lesson);
      state.lastPage = 0;
      openLesson(lesson.id, 0);
    });
  }

  function initExportDialog() {
    const dlg = $('#exportDialog');
    const opts = $$('.export-card');
    opts.forEach((card) => {
      card.addEventListener('click', () => {
        opts.forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        card.querySelector('input').checked = true;
        renderExportSummary();
      });
    });
    $('#exportBtn').addEventListener('click', () => {
      renderExportSummary();
      dlg.showModal();
    });
    $('#exportClose').addEventListener('click', () => dlg.close());
    $('#exportCancel').addEventListener('click', () => dlg.close());
    $('#optCover').addEventListener('change', renderExportSummary);
    $('#optNumbers').addEventListener('change', renderExportSummary);
    $('#exportGo').addEventListener('click', async () => {
      const fmt = ($('input[name="expfmt"]:checked') || {}).value || 'pdf';
      dlg.close();
      await window.LAWH.exportLesson(fmt, {
        cover: $('#optCover').checked,
        numbers: $('#optNumbers').checked
      });
    });
  }

  function renderExportSummary() {
    if (!state.lesson) return;
    const n = state.lesson.pages.length;
    const quizzes = state.lesson.pages.filter((p) => p.quiz).length;
    const cover = $('#optCover').checked ? 1 : 0;
    const total = n + cover;
    $('#exportSummary').textContent =
      (state.lang === 'ar'
        ? `${total} صفحة في الملف${quizzes ? ' · ' + t('quizCount', quizzes) : ''}`
        : `${total} pages in the file${quizzes ? ' · ' + t('quizCount', quizzes) : ''}`);
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    state.lang = localStorage.getItem('lawh.lang') || 'ar';
    try {
      const last = JSON.parse(localStorage.getItem('lawh.last') || 'null');
      if (last && last.id) {
        state.lastLessonId = last.id;
        state.lastPage = last.page || 0;
      }
    } catch (e) { /* ignore */ }

    initNewDialog();
    initExportDialog();

    $('#langBtn').addEventListener('click', () => applyLang(state.lang === 'ar' ? 'en' : 'ar'));
    $('#backBtn').addEventListener('click', closeLesson);
    $('#lessonTitle').addEventListener('input', () => {
      if (!state.lesson) return;
      state.lesson.title = $('#lessonTitle').value;
      window.LAWH.scheduleSave();
    });

    await refreshLessons();
    applyLang(state.lang);
    showScreen('library');
    window.LAWH.initEditor();

    // resume the lesson he was last writing in
    if (state.lastLessonId && state.lessons.some((l) => l.id === state.lastLessonId)) {
      await openLesson(state.lastLessonId, state.lastPage || 0);
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  window.LAWH = window.LAWH || {};
  Object.assign(window.LAWH, {
    PAGE_W, PAGE_H, APP_VERSION,
    state, t, $, $$, uid, newPage, newLesson, clone, toast, fmtDate, DB,
    applyLang, renderLibrary, renderResume, showScreen, refreshLessons,
    openLesson, closeLesson, renderStrip: () => {}, renderQuizState: () => {},
    renderExportSummary, drawCurrentPage: () => {}, scheduleSave: () => {}, flushSave: () => {},
    mountCanvas: async () => {}, goToPage: () => {}, initEditor: () => {}
  });

  document.addEventListener('DOMContentLoaded', boot);
})();
/* لوح — canvas engine, tools, paging, persistence */
(function () {
  'use strict';
  const L = window.LAWH;
  const { PAGE_W, PAGE_H, state, $, $$, t, clone, toast } = L;

  let canvas, ctx, scale = 1, dpr = 1;
  let drawing = null;
  let textBox = null;
  let saveTimer = null;
  let thumbTimer = null;
  let lastSaveOk = true;
  let wired = false;

  const FONT_MAP = { plex: 'PlexAr', amiri: 'Amiri' };
  const RTL_RE = /[\u0600-\u06FF\u0750-\u077F]/;

  /* ---------------- page model helpers ---------------- */
  const cur = () => (state.lesson ? state.lesson.pages[state.pageIndex] : null);

  function pushUndo(page) {
    page.undo.push(clone({ strokes: page.strokes, texts: page.texts }));
    if (page.undo.length > 40) page.undo.shift();
    page.redo = [];
    updateUndoButtons();
  }

  /* ---------------- paper + strokes ---------------- */
  function drawPaperBg(c, rule) {
    c.save();
    c.fillStyle = '#FFFDF6';
    c.fillRect(0, 0, PAGE_W, PAGE_H);

    if (rule === 'ruled' || rule === 'grid') {
      c.strokeStyle = '#DED5C2';
      c.lineWidth = 1;
      const gap = 40;
      const top = 132;
      c.beginPath();
      for (let y = top; y < PAGE_H - 40; y += gap) {
        c.moveTo(60, y + 0.5);
        c.lineTo(PAGE_W - 60, y + 0.5);
      }
      if (rule === 'grid') {
        for (let x = 60; x < PAGE_W - 60; x += gap) {
          c.moveTo(x + 0.5, top);
          c.lineTo(x + 0.5, PAGE_H - 40);
        }
      }
      c.stroke();

      // margin rule (RTL: right side)
      c.strokeStyle = '#E9B3A8';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(PAGE_W - 84, top - 24);
      c.lineTo(PAGE_W - 84, PAGE_H - 40);
      c.stroke();
    } else if (rule === 'blank') {
      // nothing but paper
    }
    c.restore();
  }

  function drawStroke(c, s) {
    const pts = s.pts;
    if (!pts || !pts.length) return;
    const hl = s.t === 'hl';
    c.save();
    c.strokeStyle = s.c;
    c.fillStyle = s.c;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (hl) {
      c.globalAlpha = 0.26;
      c.lineWidth = s.w * 3.4;
      if (pts.length === 1) {
        c.beginPath();
        c.arc(pts[0][0], pts[0][1], s.w * 1.6, 0, Math.PI * 2);
        c.fill();
      } else {
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke();
      }
    } else if (pts.length === 1) {
      const p = pts[0][2] || 0.5;
      c.beginPath();
      c.arc(pts[0][0], pts[0][1], Math.max(0.6, s.w * 0.5 * (0.45 + 1.0 * p)), 0, Math.PI * 2);
      c.fill();
    } else {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const p = ((a[2] || 0.5) + (b[2] || 0.5)) / 2;
        c.lineWidth = Math.max(0.5, s.w * (0.42 + 1.06 * p));
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.lineTo(b[0], b[1]);
        c.stroke();
      }
    }
    c.restore();
  }

  function drawTextObj(c, o) {
    const rtl = RTL_RE.test(o.text);
    c.save();
    c.fillStyle = o.c;
    c.textBaseline = 'top';
    c.direction = rtl ? 'rtl' : 'ltr';
    c.textAlign = rtl ? 'right' : 'left';
    c.font = `${o.weight || 400} ${o.size}px ${FONT_MAP[o.font] || 'PlexAr'}, sans-serif`;
    const lines = String(o.text).split('\n');
    const lh = o.size * 1.42;
    lines.forEach((line, i) => c.fillText(line, o.x, o.y + i * lh));
    c.restore();
  }

  function drawQuizBadge(c) {
    const label = state.lang === 'ar' ? 'اختبار' : 'QUIZ';
    const ar = state.lang === 'ar';
    c.save();
    c.font = '700 19px PlexAr, sans-serif';
    const w = c.measureText(label).width + 30;
    c.fillStyle = '#EF3F2B';
    const x = ar ? PAGE_W - 44 - w : 44;
    const y = 40;
    const r = 11;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + 30, r);
    c.arcTo(x + w, y + 30, x, y + 30, r);
    c.arcTo(x, y + 30, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.fill();
    c.fillStyle = '#fff';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.direction = 'rtl';
    c.fillText(label, x + w / 2, y + 16);
    c.restore();
  }

  function renderPage(c, page, opts) {
    opts = opts || {};
    drawPaperBg(c, page.rule || (state.lesson && state.lesson.rule) || 'ruled');
    (page.strokes || []).forEach((s) => drawStroke(c, s));
    (page.texts || []).forEach((o) => drawTextObj(c, o));
    if (opts.quizBadge && page.quiz) drawQuizBadge(c);
    if (opts.pageNumber) {
      c.save();
      c.fillStyle = '#9C93A8';
      c.font = '400 18px PlexAr, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.direction = 'ltr';
      c.fillText(String(opts.pageNumber), PAGE_W / 2, PAGE_H - 34);
      c.restore();
    }
  }

  /* ---------------- canvas sizing ---------------- */
  function sizeCanvas() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    scale = canvas.width / PAGE_W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawCurrentPage();
  }

  function drawCurrentPage() {
    const page = cur();
    if (!page || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    renderPage(ctx, page, {});
    syncOverlay();
  }

  /* ---------------- pointer -> page coords ---------------- */
  function toPage(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * PAGE_W,
      y: ((ev.clientY - rect.top) / rect.height) * PAGE_H
    };
  }

  /* ---------------- tools ---------------- */
  function startStroke(pt, pressure, type) {
    const page = cur();
    pushUndo(page);
    const s = {
      t: type,
      c: state.color,
      w: state.width,
      pts: [[Math.round(pt.x * 10) / 10, Math.round(pt.y * 10) / 10, Math.round(pressure * 100) / 100]]
    };
    page.strokes.push(s);
    drawing = { stroke: s, last: pt };
    return s;
  }

  function extendStroke(pt, pressure) {
    const s = drawing.stroke;
    const last = s.pts[s.pts.length - 1];
    const dx = pt.x - last[0];
    const dy = pt.y - last[1];
    if (dx * dx + dy * dy < 1.4) return;
    const p = Math.round(pressure * 100) / 100;
    s.pts.push([Math.round(pt.x * 10) / 10, Math.round(pt.y * 10) / 10, p]);
    // incremental paint
    const a = [last[0], last[1]];
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = s.c;
    if (s.t === 'hl') {
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = s.w * 3.4;
    } else {
      ctx.lineWidth = Math.max(0.5, s.w * (0.42 + 1.06 * ((a[2] + p) / 2)));
    }
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
  }

  function cancelCurrentStroke() {
    const page = cur();
    if (!page) return;
    if (drawing && page.strokes[page.strokes.length - 1] === drawing.stroke) {
      page.strokes.pop();
      page.undo.pop();
    }
    drawing = null;
    drawCurrentPage();
  }

  function strokeHit(s, pt, radius) {
    const r2 = radius * radius;
    for (let i = 0; i < s.pts.length; i++) {
      const dx = s.pts[i][0] - pt.x;
      const dy = s.pts[i][1] - pt.y;
      if (dx * dx + dy * dy <= r2) return true;
    }
    // segment proximity for sparse points
    for (let i = 1; i < s.pts.length; i++) {
      const a = s.pts[i - 1], b = s.pts[i];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const wx = pt.x - a[0], wy = pt.y - a[1];
      const len2 = vx * vx + vy * vy || 1;
      let tt = (wx * vx + wy * vy) / len2;
      tt = Math.max(0, Math.min(1, tt));
      const px = a[0] + vx * tt - pt.x, py = a[1] + vy * tt - pt.y;
      if (px * px + py * py <= r2) return true;
    }
    return false;
  }

  function textHit(o, pt, pad) {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${o.weight || 400} ${o.size}px ${FONT_MAP[o.font] || 'PlexAr'}, sans-serif`;
    const lines = String(o.text).split('\n');
    let w = 0;
    lines.forEach((ln) => { w = Math.max(w, c.measureText(ln).width); });
    const h = lines.length * o.size * 1.42;
    const rtl = RTL_RE.test(o.text);
    const x0 = rtl ? o.x - w : o.x;
    return pt.x >= x0 - pad && pt.x <= x0 + w + pad && pt.y >= o.y - pad && pt.y <= o.y + h + pad;
  }

  function eraseAt(pt) {
    const page = cur();
    const radius = 20;
    let changed = false;
    const keep = [];
    page.strokes.forEach((s) => {
      if (strokeHit(s, pt, radius + (s.w || 2) / 2)) changed = true;
      else keep.push(s);
    });
    page.strokes = keep;
    const keepT = [];
    page.texts.forEach((o) => {
      if (textHit(o, pt, radius * 0.6)) changed = true;
      else keepT.push(o);
    });
    page.texts = keepT;
    if (changed) {
      drawCurrentPage();
      scheduleSave();
      scheduleThumb();
    }
    return changed;
  }

  function thickenAt(pt) {
    const page = cur();
    let best = null, bestD = Infinity;
    page.strokes.forEach((s) => {
      for (let i = 0; i < s.pts.length; i++) {
        const dx = s.pts[i][0] - pt.x, dy = s.pts[i][1] - pt.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = s; }
      }
    });
    if (best && bestD < 55 * 55) {
      best.w = Math.min(26, best.w * 1.35);
      drawCurrentPage();
      scheduleSave();
      scheduleThumb();
      return true;
    }
    return false;
  }

  /* ---------------- text box ---------------- */
  function openTextBox(clientPt, existing) {
    const box = $('#textInput');
    const rect = canvas.getBoundingClientRect();
    const tapX = clientPt.clientX - rect.left;
    const tapY = clientPt.clientY - rect.top;
    const pt = existing ? { x: existing.x, y: existing.y } : toPage(clientPt);
    const cssScale = rect.width / PAGE_W;
    const size = existing ? existing.size : 34;
    const ar = state.lang === 'ar';
    const maxW = Math.min(320, rect.width - 16);
    let leftCss, widthCss;
    if (ar) {
      leftCss = Math.max(0, Math.min(tapX - maxW, rect.width - 120));
      widthCss = Math.max(120, Math.min(maxW, tapX - leftCss + 4));
      if (existing) { leftCss = Math.max(0, pt.x * cssScale - maxW); widthCss = maxW; }
    } else {
      leftCss = Math.max(0, Math.min(tapX, rect.width - 120));
      widthCss = Math.max(120, Math.min(maxW, rect.width - leftCss - 6));
    }
    box.classList.remove('hidden');
    box.value = existing ? existing.text : '';
    box.style.fontSize = (size * cssScale) + 'px';
    box.style.fontFamily = (existing ? existing.font : state.font) === 'amiri' ? "'Amiri', serif" : "'PlexAr', sans-serif";
    box.style.lineHeight = '1.42';
    box.style.left = leftCss + 'px';
    box.style.top = (existing ? pt.y * cssScale : tapY) + 'px';
    box.style.width = widthCss + 'px';
    box.style.height = 'auto';
    box.dir = ar ? 'rtl' : 'ltr';
    box.style.textAlign = ar ? 'right' : 'left';
    textBox = {
      x: existing ? existing.x : pt.x,
      y: existing ? existing.y : pt.y,
      size,
      leftCss,
      topCss: existing ? pt.y * cssScale : tapY,
      font: existing ? existing.font : state.font,
      editing: existing ? existing.index : -1
    };
    setTimeout(() => box.focus(), 30);
    growBox();
    box.setSelectionRange(box.value.length, box.value.length);
  }

  function growBox() {
    const box = $('#textInput');
    box.style.height = 'auto';
    box.style.height = Math.max(34, box.scrollHeight) + 'px';
  }

  function commitTextBox() {
    const box = $('#textInput');
    if (!textBox) return;
    const value = box.value.replace(/\s+$/g, '');
    const info = textBox;
    textBox = null;
    box.classList.add('hidden');
    box.value = '';
    const page = cur();
    if (!page) return;
    pushUndo(page);
    if (info.editing >= 0) page.texts.splice(info.editing, 1);
    if (value.trim()) {
      page.texts.push({
        text: value,
        x: info.x,
        y: info.y,
        size: info.size,
        c: state.color,
        font: info.font || state.font,
        weight: 400
      });
    }
    drawCurrentPage();
    scheduleSave();
    scheduleThumb();
  }

  function cancelTextBox() {
    textBox = null;
    const box = $('#textInput');
    box.classList.add('hidden');
    box.value = '';
  }

  function syncOverlay() {
    if (!textBox) return;
    const rect = canvas.getBoundingClientRect();
    const box = $('#textInput');
    const cssScale = rect.width / PAGE_W;
    box.style.left = (textBox.leftCss != null ? textBox.leftCss : textBox.x * cssScale) + 'px';
    box.style.top = (textBox.topCss != null ? textBox.topCss : textBox.y * cssScale) + 'px';
    box.style.fontSize = (textBox.size * cssScale) + 'px';
  }

  /* ---------------- persistence ---------------- */
  function scheduleSave() {
    if (!state.lesson) return;
    setSaveState(false);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 450);
  }

  async function saveNow() {
    if (!state.lesson) return;
    state.lesson.updatedAt = Date.now();
    state.lesson.currentPage = state.pageIndex;
    try {
      await L.DB.put(state.lesson);
      setSaveState(true);
    } catch (e) {
      setSaveState(false);
    }
  }

  function flushSave() {
    clearTimeout(saveTimer);
    if (state.lesson) saveNow();
  }

  function setSaveState(ok) {
    lastSaveOk = ok;
    const el = $('#saveState');
    if (!el) return;
    el.textContent = ok ? t('savedAll') : t('saving');
    el.classList.toggle('saving', !ok);
  }

  function makeThumb(page, w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.scale(w / PAGE_W, h / PAGE_H);
    renderPage(g, page, {});
    return c.toDataURL('image/jpeg', 0.72);
  }

  function scheduleThumb() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => {
      const page = cur();
      if (!page) return;
      page.thumb = makeThumb(page, 120, Math.round(120 * PAGE_H / PAGE_W));
      const idx = state.pageIndex;
      const chip = $$('.page-chip')[idx];
      if (chip) {
        const img = chip.querySelector('img');
        if (img) img.src = page.thumb;
      }
      renderStrip();
    }, 700);
  }

  /* ---------------- strip + pager ---------------- */
  function renderStrip() {
    const strip = $('#strip');
    if (!strip || !state.lesson) return;
    strip.innerHTML = '';
    state.lesson.pages.forEach((page, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'page-chip' + (i === state.pageIndex ? ' active' : '') + (page.quiz ? ' is-quiz' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === state.pageIndex ? 'true' : 'false');
      b.title = t('pageOf', i + 1, state.lesson.pages.length);
      if (page.thumb) {
        const img = document.createElement('img');
        img.src = page.thumb;
        img.alt = '';
        b.appendChild(img);
      }
      const num = document.createElement('span');
      num.textContent = String(i + 1);
      b.appendChild(num);
      b.addEventListener('click', () => goToPage(i));
      strip.appendChild(b);
    });
    const active = strip.querySelector('.page-chip.active');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    $('#prevBtn').disabled = state.pageIndex === 0;
    $('#nextBtn').disabled = state.pageIndex >= state.lesson.pages.length - 1;
    $('#progressChip').textContent = t('progress', state.pageIndex + 1, state.lesson.pages.length);
  }

  function goToPage(i, immediate) {
    if (!state.lesson) return;
    const total = state.lesson.pages.length;
    const next = Math.max(0, Math.min(total - 1, i));
    if (next === state.pageIndex && !immediate) return;
    commitTextBox();
    const dir = next > state.pageIndex ? 'turn-next' : 'turn-prev';
    state.pageIndex = next;
    state.lesson.currentPage = next;
    localStorage.setItem('lawh.last', JSON.stringify({ id: state.lesson.id, page: next }));
    drawCurrentPage();
    renderStrip();
    renderQuizState();
    setSaveState(false);
    scheduleSave();
    if (!immediate) {
      const paper = $('#paper');
      paper.classList.remove('turn-next', 'turn-prev');
      void paper.offsetWidth;
      paper.classList.add(dir);
    }
    scheduleThumb();
  }

  function renderQuizState() {
    const page = cur();
    const on = !!(page && page.quiz);
    $('#quizBadge').classList.toggle('hidden', !on);
    $('#quizBtn').classList.toggle('active', on);
    const label = $('#quizBtn span');
    if (label) label.textContent = on ? t('quiz') : t('markQuizShort');
  }

  function updateUndoButtons() {
    const page = cur();
    const u = $('#undoBtn'), r = $('#redoBtn');
    if (!u) return;
    u.disabled = !page || !page.undo.length;
    r.disabled = !page || !page.redo.length;
  }

  /* ---------------- wiring ---------------- */
  function setTool(tool) {
    state.tool = tool;
    $$('.tool[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    canvas.classList.toggle('tool-text', tool === 'text');
    canvas.classList.toggle('tool-eraser', tool === 'eraser');
    canvas.style.cursor = tool === 'text' ? 'text' : (tool === 'eraser' ? 'cell' : 'crosshair');
  }

  function setWidth(w) {
    state.width = w;
    $$('.w-dot').forEach((b) => b.classList.toggle('active', Math.abs(Number(b.dataset.w) - w) < 0.01));
  }

  function setColor(c) {
    state.color = c;
    $$('.sw[data-c]').forEach((b) => b.classList.toggle('active', b.dataset.c.toLowerCase() === c.toLowerCase()));
    $('#customColor').value = c;
  }

  function setFont(f) {
    state.font = f;
    $$('.font-chip').forEach((b) => b.classList.toggle('active', b.dataset.font === f));
  }

  function initEditor() {
    if (wired) return;
    wired = true;
    canvas = $('#canvas');
    ctx = canvas.getContext('2d');

    setTool('pen');
    setWidth(4.2);
    setColor('#241C2E');
    setFont('plex');

    $$('.tool[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
    $$('.w-dot').forEach((b) => b.addEventListener('click', () => setWidth(Number(b.dataset.w))));
    $$('.sw[data-c]').forEach((b) => b.addEventListener('click', () => setColor(b.dataset.c)));
    $$('.font-chip').forEach((b) => b.addEventListener('click', () => setFont(b.dataset.font)));
    $('#customColor').addEventListener('input', (e) => setColor(e.target.value));

    $('#undoBtn').addEventListener('click', () => {
      const page = cur();
      if (!page || !page.undo.length) return;
      page.redo.push(clone({ strokes: page.strokes, texts: page.texts }));
      const snap = page.undo.pop();
      page.strokes = snap.strokes;
      page.texts = snap.texts;
      drawCurrentPage();
      updateUndoButtons();
      scheduleSave();
      scheduleThumb();
    });
    $('#redoBtn').addEventListener('click', () => {
      const page = cur();
      if (!page || !page.redo.length) return;
      page.undo.push(clone({ strokes: page.strokes, texts: page.texts }));
      const snap = page.redo.pop();
      page.strokes = snap.strokes;
      page.texts = snap.texts;
      drawCurrentPage();
      updateUndoButtons();
      scheduleSave();
      scheduleThumb();
    });

    $('#quizBtn').addEventListener('click', () => {
      const page = cur();
      if (!page) return;
      page.quiz = !page.quiz;
      renderQuizState();
      renderStrip();
      scheduleSave();
      toast(page.quiz ? t('quizMarked') : t('quizUnmarked'));
    });

    $('#addPageBtn').addEventListener('click', () => {
      if (!state.lesson) return;
      const page = L.newPage(state.lesson.rule);
      state.lesson.pages.splice(state.pageIndex + 1, 0, page);
      goToPage(state.pageIndex + 1);
      scheduleSave();
      toast(t('pageAdded'));
    });

    $('#delPageBtn').addEventListener('click', () => {
      if (!state.lesson) return;
      if (state.lesson.pages.length <= 1) {
        toast(t('cantDeleteLast'));
        return;
      }
      const page = cur();
      const hasInk = (page.strokes && page.strokes.length) || (page.texts && page.texts.length);
      if (hasInk && !confirm(t('deleteConfirm', t('pageOf', state.pageIndex + 1, state.lesson.pages.length)))) return;
      state.lesson.pages.splice(state.pageIndex, 1);
      state.pageIndex = Math.max(0, state.pageIndex - 1);
      drawCurrentPage();
      renderStrip();
      renderQuizState();
      scheduleSave();
      toast(t('pageDeleted'));
    });

    $('#prevBtn').addEventListener('click', () => goToPage(state.pageIndex - 1));
    $('#nextBtn').addEventListener('click', () => goToPage(state.pageIndex + 1));

    $('#fingerBtn').addEventListener('click', () => {
      state.fingerNav = !state.fingerNav;
      $('#fingerBtn').setAttribute('aria-pressed', state.fingerNav ? 'true' : 'false');
      $('#fingerBtn span').textContent = t(state.fingerNav ? 'fingerNav' : 'fingerDraw');
    });

    /* --- drawing --- */
    canvas.addEventListener('pointerdown', (ev) => {
      if (!state.lesson || ev.button === 2) return;
      if (textBox) { commitTextBox(); }
      const pt = toPage(ev);
      const isTouch = ev.pointerType === 'touch';

      if (isTouch) {
        touchCount++;
        if (state.fingerNav) {
          swipe = { x: ev.clientX, y: ev.clientY };
          return;
        }
        if (touchCount >= 2) {
          cancelCurrentStroke();
          multi = { x: ev.clientX, y: ev.clientY };
          return;
        }
      }
      canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);

      if (state.tool === 'pen' || state.tool === 'hl') {
        const pressure = ev.pressure && ev.pressure > 0 ? ev.pressure : (ev.pointerType === 'pen' ? 0.5 : 0.55);
        startStroke(pt, pressure, state.tool);
      } else if (state.tool === 'eraser') {
        pushUndo(cur());
        eraseAt(pt);
      } else if (state.tool === 'thicken') {
        pushUndo(cur());
        if (!thickenAt(pt)) cur().undo.pop();
      } else if (state.tool === 'text') {
        const hitIndex = cur().texts.findIndex((o) => textHit(o, pt, 4));
        if (hitIndex >= 0) {
          openTextBox({ clientX: ev.clientX, clientY: ev.clientY }, Object.assign({ index: hitIndex }, cur().texts[hitIndex]));
        } else {
          openTextBox({ clientX: ev.clientX, clientY: ev.clientY });
        }
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (swipe || multi) return;
      if (!drawing) return;
      const events = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      const pressure = ev.pressure && ev.pressure > 0 ? ev.pressure : (ev.pointerType === 'pen' ? 0.5 : 0.55);
      events.forEach((e) => {
        const pt = toPage(e);
        extendStroke(pt, e.pressure && e.pressure > 0 ? e.pressure : pressure);
      });
    });

    function endStroke(ev) {
      if (ev.pointerType === 'touch') touchCount = Math.max(0, touchCount - 1);
      if (multi) {
        const dx = ev.clientX - multi.x;
        if (Math.abs(dx) > 50) {
          multi = null;
          goToPage(state.pageIndex + (dx > 0 ? -1 : 1));
          return;
        }
        if (touchCount === 0) multi = null;
        return;
      }
      if (swipe) {
        const dx = ev.clientX - swipe.x;
        const dy = ev.clientY - swipe.y;
        const st = swipe;
        swipe = null;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          goToPage(state.pageIndex + (dx > 0 ? -1 : 1));
        }
        return;
      }
      if (!drawing) return;
      drawing = null;
      drawCurrentPage();
      updateUndoButtons();
      scheduleSave();
      scheduleThumb();
    }
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    canvas.addEventListener('pointerleave', (ev) => { if (drawing && ev.buttons === 0) endStroke(ev); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    /* --- edge swipes (coarse pointers) --- */
    let edgeSwipe = null;
    ['#edgeNext', '#edgePrev'].forEach((sel) => {
      const el = $(sel);
      el.addEventListener('pointerdown', (ev) => { edgeSwipe = { x: ev.clientX }; });
      el.addEventListener('pointermove', (ev) => {
        if (!edgeSwipe) return;
        const dx = ev.clientX - edgeSwipe.x;
        if (Math.abs(dx) > 34) {
          edgeSwipe = null;
          goToPage(state.pageIndex + (dx > 0 ? -1 : 1));
        }
      });
      el.addEventListener('pointerup', () => { edgeSwipe = null; });
      el.addEventListener('pointercancel', () => { edgeSwipe = null; });
    });

    /* --- wheel navigation --- */
    let wheelLock = 0;
    $('#paperWrap').addEventListener('wheel', (ev) => {
      if (Math.abs(ev.deltaY) < 8) return;
      const now = Date.now();
      if (now < wheelLock) { ev.preventDefault(); return; }
      wheelLock = now + 320;
      ev.preventDefault();
      goToPage(state.pageIndex + (ev.deltaY > 0 ? 1 : -1));
    }, { passive: false });

    /* --- text overlay --- */
    const box = $('#textInput');
    box.addEventListener('input', growBox);
    box.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && !ev.shiftKey) {
        ev.preventDefault();
        commitTextBox();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        cancelTextBox();
      }
      ev.stopPropagation();
    });
    box.addEventListener('blur', () => { if (textBox) commitTextBox(); });

    /* --- keyboard --- */
    document.addEventListener('keydown', (ev) => {
      if (document.body.dataset.screen !== 'editor') return;
      const tag = (ev.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (document.querySelector('dialog[open]')) return;
      const rtl = document.documentElement.dir === 'rtl';
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') {
        ev.preventDefault();
        (ev.shiftKey ? $('#redoBtn') : $('#undoBtn')).click();
        return;
      }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); goToPage(state.pageIndex + (rtl ? 1 : -1)); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); goToPage(state.pageIndex + (rtl ? -1 : 1)); }
      else if (ev.key === 'PageDown') { ev.preventDefault(); goToPage(state.pageIndex + 1); }
      else if (ev.key === 'PageUp') { ev.preventDefault(); goToPage(state.pageIndex - 1); }
      else if (ev.key === 'p' || ev.key === 'P') setTool('pen');
      else if (ev.key === 'e' || ev.key === 'E') setTool('eraser');
      else if (ev.key === 't' || ev.key === 'T') setTool('text');
      else if (ev.key === 'h' || ev.key === 'H') setTool('hl');
    });

    /* --- resize + lifecycle --- */
    const ro = new ResizeObserver(() => sizeCanvas());
    ro.observe($('#paper'));
    window.addEventListener('orientationchange', () => setTimeout(sizeCanvas, 250));
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); });
    window.addEventListener('pagehide', flushSave);
    window.addEventListener('beforeunload', flushSave);
  }

  let swipe = null;
  let multi = null;
  let touchCount = 0;

  async function mountCanvas() {
    await document.fonts.ready.catch(() => {});
    initEditor();
    sizeCanvas();
    updateUndoButtons();
    renderQuizState();
    renderStrip();
  }

  /* redraw once fonts arrive so canvas text uses the real faces */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (state.lesson) drawCurrentPage(); }).catch(() => {});
  }

  Object.assign(L, {
    initEditor, mountCanvas, goToPage, drawCurrentPage, renderPage, renderStrip,
    renderQuizState, scheduleSave, flushSave, saveNow, makeThumb, setTool, setWidth, setColor, setFont,
    drawPaperBg, drawStroke, drawTextObj, PAGE_RENDER: renderPage
  });
})();
