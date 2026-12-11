const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = '/downloads/lawh';
const OUT = path.join(ROOT, 'verify/out');
const SHOTS = path.join(OUT, 'shots');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

function serve(port) {
  return new Promise((res) => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        resp.writeHead(404); resp.end('nope'); return;
      }
      resp.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(resp);
    });
    srv.listen(port, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined ? '  :: ' + JSON.stringify(detail) : ''}`);
}

// ink = pixels that differ from the paper background
async function ink(page) {
  return page.evaluate(() => {
    const c = document.getElementById('canvas');
    const g = c.getContext('2d');
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
      if (lum < 165 && d[i + 3] > 40) n++;
    }
    return n;
  });
}

async function box(page) {
  return page.evaluate(() => {
    const r = document.getElementById('canvas').getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
}

async function model(page) {
  return page.evaluate(() => {
    const l = window.LAWH.state.lesson;
    return {
      title: l.title,
      current: window.LAWH.state.pageIndex,
      pages: l.pages.map((p) => ({
        strokes: p.strokes.length,
        texts: p.texts.map((x) => x.text),
        quiz: p.quiz,
        widths: p.strokes.map((s) => Math.round(s.w * 100) / 100),
        colors: [...new Set(p.strokes.map((s) => s.c))]
      }))
    };
  });
}

async function mouseDraw(page, pts, steps = 10) {
  const b = await box(page);
  const at = (p) => ({ x: b.x + b.w * p[0], y: b.y + b.h * p[1] });
  let start = at(pts[0]);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (let i = 1; i < pts.length; i++) {
    const to = at(pts[i]);
    for (let s = 1; s <= steps; s++) {
      await page.mouse.move(start.x + (to.x - start.x) * s / steps, start.y + (to.y - start.y) * s / steps);
    }
    start = to;
  }
  await page.mouse.up();
}

async function twoFingerSwipe(page, from, to, steps = 10) {
  const b = await box(page);
  const cdp = await page.context().newCDPSession(page);
  const p1 = { x: b.x + b.w * from[0], y: b.y + b.h * from[1] };
  const p2 = { x: b.x + b.w * (from[0] + 0.04), y: b.y + b.h * (from[1] + 0.12) };
  const q1 = { x: b.x + b.w * to[0], y: b.y + b.h * to[1] };
  const q2 = { x: b.x + b.w * (to[0] + 0.04), y: b.y + b.h * (to[1] + 0.12) };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p1.x, y: p1.y, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p1.x, y: p1.y, id: 1 }, { x: p2.x, y: p2.y, id: 2 }] });
  for (let i = 1; i <= steps; i++) {
    const f = i / steps;
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: p1.x + (q1.x - p1.x) * f, y: p1.y + (q1.y - p1.y) * f, id: 1 },
        { x: p2.x + (q2.x - p2.x) * f, y: p2.y + (q2.y - p2.y) * f, id: 2 }
      ]
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: q2.x, y: q2.y, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

async function touchDraw(page, pts, steps = 12, force = 0.55) {
  const b = await box(page);
  const cdp = await page.context().newCDPSession(page);
  const at = (p) => ({ x: b.x + b.w * p[0], y: b.y + b.h * p[1] });
  let s = at(pts[0]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: s.x, y: s.y, force }] });
  for (let i = 1; i < pts.length; i++) {
    const to = at(pts[i]);
    for (let k = 1; k <= steps; k++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: s.x + (to.x - s.x) * k / steps, y: s.y + (to.y - s.y) * k / steps, force }]
      });
    }
    s = to;
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

(async () => {
  const { srv: server, port } = await serve(0);
  const BASE = 'http://127.0.0.1:' + port + '/';
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  const errors = [];

  /* ================= DESKTOP ================= */
  const ctx = await browser.newContext({ viewport: { width: 1380, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('#library:not(.hidden)');
  await page.screenshot({ path: path.join(SHOTS, '01-library-empty.png') });
  check('empty library shows empty state', await page.isVisible('#emptyState'));

  // ---- create lesson
  await page.click('#newLessonBtn');
  await page.waitForSelector('#newDialog[open]');
  await page.fill('#newTitle', 'النحو — الفاعل والمفعول');
  await page.click('#quickPages button[data-n="4"]');
  await page.screenshot({ path: path.join(OUT, 'new-dialog.png') });
  await page.click('#createBtn');
  await page.waitForSelector('#editor:not(.hidden)');
  await page.waitForTimeout(700);
  let m = await model(page);
  check('lesson created with 4 pages', m.pages.length === 4, m.pages.length);
  check('title saved', m.title === 'النحو — الفاعل والمفعول', m.title);

  // ---- draw with mouse
  await mouseDraw(page, [[0.28, 0.30], [0.5, 0.22], [0.72, 0.30]]);
  await mouseDraw(page, [[0.3, 0.44], [0.72, 0.44]]);
  await mouseDraw(page, [[0.3, 0.50], [0.62, 0.50]]);
  await page.waitForTimeout(400);
  const inkA = await ink(page);
  m = await model(page);
  check('3 mouse strokes stored on page 1', m.pages[0].strokes === 3, m.pages[0].strokes);
  check('canvas shows ink after drawing', inkA > 300, inkA);

  // ---- colour + width
  await page.click('.sw[data-c="#3B45E8"]');
  await page.click('.w-dot[data-w="7.4"]');
  await mouseDraw(page, [[0.3, 0.60], [0.5, 0.66], [0.7, 0.60]]);
  await page.waitForTimeout(300);
  m = await model(page);
  check('stroke took the chosen colour', m.pages[0].colors.includes('#3B45E8'), m.pages[0].colors);
  check('stroke took the chosen width', Math.abs(m.pages[0].widths[m.pages[0].widths.length - 1] - 7.4) < 0.01, m.pages[0].widths);

  // ---- keyboard text
  await page.click('.tool[data-tool="text"]');
  const bb = await box(page);
  await page.mouse.click(bb.x + bb.w * 0.66, bb.y + bb.h * 0.86);
  await page.waitForSelector('#textInput:not(.hidden)');
  await page.type('#textInput', 'الفاعل مرفوع دائمًا');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  m = await model(page);
  check('typed text stored as a text object', m.pages[0].texts.length === 1 && m.pages[0].texts[0].includes('الفاعل'), m.pages[0].texts);

  await page.screenshot({ path: path.join(SHOTS, '02-editor-page1.png') });

  // ---- thicken tool
  const before = (await model(page)).pages[0].widths[0];
  await page.click('.tool[data-tool="thicken"]');
  const tb = await box(page);
  await page.mouse.click(tb.x + tb.w * 0.5, tb.y + tb.h * 0.225);
  await page.waitForTimeout(300);
  const after = (await model(page)).pages[0].widths[0];
  check('thicken tool widens a stroke', after > before * 1.2, { before, after });

  // ---- undo / redo
  await page.click('#undoBtn');
  await page.waitForTimeout(250);
  const undone = (await model(page)).pages[0].widths[0];
  await page.click('#redoBtn');
  await page.waitForTimeout(250);
  const redone = (await model(page)).pages[0].widths[0];
  check('undo restores previous width', Math.abs(undone - before) < 0.01, { undone, before });
  check('redo re-applies', Math.abs(redone - after) < 0.01, { redone, after });

  // ---- eraser
  await page.click('.tool[data-tool="eraser"]');
  const eb = await box(page);
  await page.mouse.move(eb.x + eb.w * 0.28, eb.y + eb.h * 0.50);
  await page.mouse.down();
  await page.mouse.move(eb.x + eb.w * 0.66, eb.y + eb.h * 0.50, { steps: 14 });
  await page.mouse.up();
  await page.waitForTimeout(350);
  const erasedStrokes = (await model(page)).pages[0].strokes;
  check('eraser removes the stroke it touches', erasedStrokes === 3, erasedStrokes);
  await page.click('#undoBtn');
  await page.waitForTimeout(300);
  check('undo brings the erased stroke back', (await model(page)).pages[0].strokes === 4, (await model(page)).pages[0].strokes);
  await page.click('.tool[data-tool="pen"]');

  // ---- page 2 (touch-free) + quiz mark
  await page.click('#nextBtn');
  await page.waitForTimeout(400);
  const inkEmpty2 = await ink(page);
  await mouseDraw(page, [[0.3, 0.28], [0.7, 0.42]]);
  await page.waitForTimeout(350);
  const inkP2 = await ink(page);
  check('page 2 starts blank', inkEmpty2 < 120, inkEmpty2);
  check('page 2 gets its own ink', inkP2 > 200, inkP2);
  await page.click('#quizBtn');
  await page.waitForTimeout(300);
  check('quiz badge shows on the page', await page.isVisible('#quizBadge'));
  await page.screenshot({ path: path.join(SHOTS, '03-quiz-page.png') });
  m = await model(page);
  check('quiz flag stored on page 2 only', m.pages[1].quiz === true && m.pages[0].quiz === false, m.pages.map((p) => p.quiz));

  // ---- page isolation: back to page 1
  await page.click('#prevBtn');
  await page.waitForTimeout(450);
  m = await model(page);
  const inkP1 = await ink(page);
  check('page 1 keeps its own strokes after switching', m.pages[0].strokes === 4 && inkP1 > 300, { strokes: m.pages[0].strokes, ink: inkP1 });
  check('progress chip tracks the page', (await page.textContent('#progressChip')).includes('1'), await page.textContent('#progressChip'));

  // ---- page 3 via strip + add page
  await page.click('.page-chip:nth-child(3)');
  await page.waitForTimeout(400);
  check('strip click moves to page 3', (await model(page)).current === 2, (await model(page)).current);
  await page.click('#addPageBtn');
  await page.waitForTimeout(400);
  m = await model(page);
  check('add page grows the lesson to 5', m.pages.length === 5 && m.current === 3, { n: m.pages.length, cur: m.current });
  await page.click('#delPageBtn');
  await page.waitForTimeout(400);
  check('delete page returns to 4', (await model(page)).pages.length === 4, (await model(page)).pages.length);

  // ---- reload & resume
  await page.click('.page-chip:nth-child(2)');
  await page.waitForTimeout(700);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1100);
  const resumed = await page.isVisible('#editor');
  const m2 = await model(page);
  const inkResumed = await ink(page);
  check('reload reopens the lesson', resumed);
  check('reload resumes on the page he left', m2.current === 1, m2.current);
  check('writing survived the reload', inkResumed > 200, inkResumed);
  await page.screenshot({ path: path.join(SHOTS, '04-resume.png') });

  // ---- export PDF
  await page.click('#exportBtn');
  await page.waitForSelector('#exportDialog[open]');
  await page.screenshot({ path: path.join(OUT, 'export-dialog.png') });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#exportGo')]);
  const pdfPath = path.join(OUT, 'booklet.pdf');
  await dl.saveAs(pdfPath);
  check('PDF downloaded', fs.statSync(pdfPath).size > 20000, { bytes: fs.statSync(pdfPath).size, name: dl.suggestedFilename() });

  // ---- export ZIP
  await page.waitForTimeout(400);
  await page.click('#exportBtn');
  await page.waitForSelector('#exportDialog[open]');
  await page.click('#exportOptions label.export-card:nth-child(2)');
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#exportGo')]);
  const zipPath = path.join(OUT, 'package.zip');
  await dl2.saveAs(zipPath);
  check('ZIP downloaded', fs.statSync(zipPath).size > 20000, { bytes: fs.statSync(zipPath).size, name: dl2.suggestedFilename() });

  // ---- library
  await page.click('#backBtn');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SHOTS, '05-library.png') });
  check('library lists the lesson', (await page.$$('.lesson-card')).length === 1);

  // ---- English
  await page.click('#langBtn');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SHOTS, '06-library-en.png') });
  const dir = await page.evaluate(() => document.documentElement.dir);
  check('language switch flips direction to ltr', dir === 'ltr', dir);
  await page.click('#langBtn');
  await page.waitForTimeout(400);
  check('switching back returns to rtl', (await page.evaluate(() => document.documentElement.dir)) === 'rtl');

  /* ================= MOBILE + TOUCH ================= */
  const mctx = await browser.newContext({
    viewport: { width: 430, height: 900 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    acceptDownloads: true
  });
  const mp = await mctx.newPage();
  mp.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
  await mp.goto(BASE, { waitUntil: 'networkidle' });
  await mp.waitForTimeout(900);
  // fresh context = empty storage: make a lesson for the touch test
  await mp.click('#newLessonBtn');
  await mp.waitForSelector('#newDialog[open]');
  await mp.fill('#newTitle', 'درس باللمس');
  await mp.click('#quickPages button[data-n="4"]');
  await mp.click('#createBtn');
  await mp.waitForSelector('#editor:not(.hidden)');
  await mp.waitForTimeout(800);
  await mp.screenshot({ path: path.join(SHOTS, '07-mobile.png') });

  await touchDraw(mp, [[0.25, 0.22], [0.45, 0.30], [0.7, 0.22]]);
  await touchDraw(mp, [[0.25, 0.42], [0.7, 0.48]]);
  await mp.waitForTimeout(500);
  const mInk = await ink(mp);
  const mm = await model(mp);
  check('touch drawing creates strokes', mm.pages[0].strokes === 2 && mInk > 200, { strokes: mm.pages[0].strokes, ink: mInk });
  check('touch strokes carry pressure', await mp.evaluate(() => {
    const s = window.LAWH.state.lesson.pages[0].strokes[0];
    return s.pts.some((p) => p[2] !== 0.5);
  }));
  await mp.screenshot({ path: path.join(SHOTS, '08-mobile-drawn.png') });

  // two-finger swipe turns the page and leaves no stroke behind
  const sw0 = await model(mp);
  await twoFingerSwipe(mp, [0.75, 0.6], [0.25, 0.6]);
  await mp.waitForTimeout(600);
  const sw1 = await model(mp);
  check('two-finger swipe turns the page', sw1.current === sw0.current + 1, { from: sw0.current, to: sw1.current });
  check('swipe leaves no stray stroke', sw1.pages[0].strokes === 2, sw1.pages[0].strokes);

  // edge swipe back
  await mp.evaluate(() => {
    const el = document.getElementById('edgePrev');
    el.style.pointerEvents = 'auto';
  });
  const ebx = await mp.evaluate(() => {
    const r = document.getElementById('paper').getBoundingClientRect();
    return { x: r.right - 10, y: r.y + r.height * 0.5 };
  });
  const cdp2 = await mp.context().newCDPSession(mp);
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: ebx.x, y: ebx.y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: ebx.x + i * 12, y: ebx.y }] });
  }
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp2.detach();
  await mp.waitForTimeout(500);
  check('edge swipe goes back a page', (await model(mp)).current === sw0.current, (await model(mp)).current);

  // finger-scroll mode: one finger swipe navigates, no ink
  await mp.click('#fingerBtn');
  await mp.waitForTimeout(200);
  const fnav = await mp.evaluate(() => window.LAWH.state.fingerNav);
  check('finger mode toggle works', fnav === true);
  const beforeNav = await model(mp);
  await touchDraw(mp, [[0.75, 0.4], [0.25, 0.4]], 8);
  await mp.waitForTimeout(500);
  const afterNav = await model(mp);
  check('one-finger swipe navigates in finger mode', afterNav.current === beforeNav.current + 1, { from: beforeNav.current, to: afterNav.current });
  check('no stroke drawn in finger mode', afterNav.pages[0].strokes === 2, afterNav.pages[0].strokes);
  await mp.click('#fingerBtn');
  await mp.waitForTimeout(200);

  // text on mobile
  await mp.click('.tool[data-tool="text"]');
  const mb = await box(mp);
  await mp.mouse.click(mb.x + mb.w * 0.6, mb.y + mb.h * 0.7);
  await mp.waitForSelector('#textInput:not(.hidden)');
  await mp.type('#textInput', 'سطر مكتوب بالكيبورد');
  await mp.keyboard.press('Enter');
  await mp.waitForTimeout(500);
  const mtext = await model(mp);
  check('mobile keyboard text lands on the current page', mtext.pages[mtext.current].texts.some((x) => x.includes('الكيبورد')), mtext.pages.map((p) => p.texts));
  await mp.screenshot({ path: path.join(SHOTS, '09-mobile-text.png') });

  // reload on mobile -> resume
  await mp.waitForTimeout(800);
  await mp.reload({ waitUntil: 'networkidle' });
  await mp.waitForTimeout(1100);
  const mm2 = await model(mp);
  check('mobile reload resumes the same lesson', mm2.title === 'درس باللمس', mm2.title);

  check('no runtime errors', errors.length === 0, errors);
  await browser.close();
  server.close();

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log('FAILED CHECKS:');
    failed.forEach((f) => console.log(' -', f.name, JSON.stringify(f.detail)));
    process.exitCode = 1;
  }
})().catch((e) => { console.error('HARNESS FAILED', e); process.exit(1); });
