const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = '/downloads/lawh';
const SHOTS = path.join(ROOT, 'screenshots');
const OUT = path.join(ROOT, 'verify/out');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((r) => {
    const s = http.createServer((q, p) => {
      let u = decodeURIComponent(q.url.split('?')[0]);
      if (u === '/') u = '/index.html';
      const f = path.join(ROOT, u);
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { p.writeHead(404); p.end(); return; }
      p.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(p);
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

const boxOf = (page) => page.evaluate(() => {
  const r = document.getElementById('canvas').getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
});

async function stroke(page, pts, steps = 14) {
  const b = await boxOf(page);
  const at = (p) => ({ x: b.x + b.w * p[0], y: b.y + b.h * p[1] });
  let s = at(pts[0]);
  await page.mouse.move(s.x, s.y);
  await page.mouse.down();
  for (let i = 1; i < pts.length; i++) {
    const t = at(pts[i]);
    for (let k = 1; k <= steps; k++) {
      await page.mouse.move(s.x + (t.x - s.x) * k / steps, s.y + (t.y - s.y) * k / steps);
    }
    s = t;
  }
  await page.mouse.up();
}

async function squiggle(page, x0, y0, x1, y1, amp = 0.006, waves = 3) {
  const pts = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    pts.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + Math.sin(f * Math.PI * 2 * waves) * amp]);
  }
  await stroke(page, pts, 3);
}

async function type(page, x, y, text, font) {
  await page.click('.tool[data-tool="text"]');
  if (font) {
    const chip = await page.$(`.font-chip[data-font="${font}"]`);
    if (chip && await chip.isVisible()) await chip.click();
  }
  const b = await boxOf(page);
  await page.mouse.click(b.x + b.w * x, b.y + b.h * y);
  await page.waitForSelector('#textInput:not(.hidden)');
  await page.type('#textInput', text);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(220);
}

(async () => {
  const { s, port } = await serve();
  const BASE = 'http://127.0.0.1:' + port + '/';
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 920 }, acceptDownloads: true });
  const page = await ctx.newPage();

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  // ---- lesson
  await page.click('#newLessonBtn');
  await page.waitForSelector('#newDialog[open]');
  await page.fill('#newTitle', 'البلاغة — الاستعارة');
  await page.click('#quickPages button[data-n="8"]');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, '02-new-lesson.png') });
  await page.click('#createBtn');
  await page.waitForSelector('#editor:not(.hidden)');
  await page.waitForTimeout(900);

  // ---- page 1: a real-looking explanation
  await type(page, 0.72, 0.10, 'الاستعارة: تشبيه حُذف أحد طرفيه');
  await page.click('.sw[data-c="#241C2E"]');
  await page.click('.w-dot[data-w="4.2"]');
  await page.click('.tool[data-tool="pen"]');
  await stroke(page, [[0.30, 0.135], [0.55, 0.128], [0.78, 0.137]]);   // underline of the title
  await type(page, 0.72, 0.24, 'مثال: قال الشاعر «أسدٌ يزأر»');
  // highlight the key phrase
  await page.click('.tool[data-tool="hl"]');
  await page.click('.sw[data-c="#F2A20C"]');
  await page.click('.w-dot[data-w="7.4"]');
  await stroke(page, [[0.30, 0.272], [0.62, 0.272]]);
  // diagram: two circles + arrow
  await page.click('.tool[data-tool="pen"]');
  await page.click('.sw[data-c="#3B45E8"]');
  await page.click('.w-dot[data-w="4.2"]');
  const circle = (cx, cy, r) => {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = (Math.PI * 2 * i) / 30;
      pts.push([cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 1.15]);
    }
    return stroke(page, pts, 2);
  };
  await circle(0.63, 0.42, 0.055);
  await circle(0.33, 0.42, 0.055);
  await stroke(page, [[0.55, 0.42], [0.41, 0.42]]);
  await stroke(page, [[0.44, 0.412], [0.41, 0.42], [0.44, 0.428]]);
  await type(page, 0.42, 0.345, 'المشبّه');
  await type(page, 0.72, 0.345, 'المشبّه به');
  // handwritten-style notes in the naskh face
  await page.click('.sw[data-c="#241C2E"]');
  await type(page, 0.70, 0.545, 'الاستعارة التصريحية: يُصرَّح فيها بالمشبّه به', 'amiri');
  await type(page, 0.70, 0.63, 'والمكنية: تُحذف ويُرمز لها بصفةٍ في المشبّه', 'amiri');
  await type(page, 0.70, 0.75, 'سؤال: ما الفرق بينها وبين الكناية؟', 'amiri');
  await page.click('.font-chip[data-font="plex"]');
  await page.click('.tool[data-tool="pen"]');
  await squiggle(page, 0.30, 0.705, 0.62, 0.712, 0.004, 5);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, '01-editor.png') });

  // ---- page 2: shorter notes
  await page.click('#nextBtn');
  await page.waitForTimeout(500);
  await type(page, 0.72, 0.11, 'أنواعها: تصريحية — مكنية');
  await page.click('.font-chip[data-font="amiri"]');
  await type(page, 0.70, 0.22, 'التصريحية أوضح، والمكنية أدقّ وأبلغ', 'amiri');
  await page.click('.font-chip[data-font="plex"]');
  await page.click('.tool[data-tool="pen"]');
  await squiggle(page, 0.30, 0.32, 0.62, 0.327, 0.004, 5);
  await stroke(page, [[0.30, 0.33], [0.45, 0.40], [0.60, 0.33]]);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SHOTS, '03-editor-page2.png') });

  // ---- quiz page
  await page.click('#nextBtn');
  await page.waitForTimeout(450);
  await type(page, 0.72, 0.10, 'اختبار قصير');
  await page.click('.font-chip[data-font="amiri"]');
  await type(page, 0.70, 0.20, '١) استخرج الاستعارة من البيت السابق', 'amiri');
  await type(page, 0.70, 0.29, '٢) بيّن نوعها وسرّ جمالها', 'amiri');
  await page.click('.font-chip[data-font="plex"]');
  await page.click('.tool[data-tool="pen"]');
  await page.click('#quizBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, '04-quiz-page.png') });

  // ---- export dialog
  await page.click('#exportBtn');
  await page.waitForSelector('#exportDialog[open]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '05-export.png') });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('#exportGo')]);
  await dl.saveAs(path.join(OUT, 'demo.pdf'));
  await page.waitForTimeout(500);

  // ---- library
  await page.click('#backBtn');
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(SHOTS, '06-library.png') });

  // ---- english ui
  await page.click('#langBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, '07-library-en.png') });
  await page.click('#langBtn');
  await page.waitForTimeout(300);

  // ---- mobile with content
  const mctx = await browser.newContext({ viewport: { width: 420, height: 880 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  await mp.goto(BASE, { waitUntil: 'networkidle' });
  await mp.waitForTimeout(800);
  await mp.click('#newLessonBtn');
  await mp.waitForSelector('#newDialog[open]');
  await mp.fill('#newTitle', 'درس تجريبي');
  await mp.click('#quickPages button[data-n="8"]');
  await mp.click('#createBtn');
  await mp.waitForSelector('#editor:not(.hidden)');
  await mp.waitForTimeout(800);
  await type(mp, 0.70, 0.12, 'المفعول به منصوب');
  await mp.evaluate(() => window.LAWH.setFont('amiri'));
  await type(mp, 0.68, 0.22, 'ينصب بالفتحة الظاهرة', 'amiri');
  await type(mp, 0.68, 0.31, 'أو المقدرة للتعذر', 'amiri');
  await mp.evaluate(() => window.LAWH.setFont('plex'));
  await mp.click('.tool[data-tool="pen"]');
  await mp.click('.tool[data-tool="pen"]');
  await mp.waitForTimeout(400);
  await mp.screenshot({ path: path.join(SHOTS, '08-mobile.png') });

  await browser.close();
  s.close();
  console.log('demo shots done');
})().catch((e) => { console.error(e); process.exit(1); });
