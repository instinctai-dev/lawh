/* لوح — export: booklet PDF (JPEG pages) + ZIP package. No dependencies. */
(function () {
  'use strict';
  const L = window.LAWH;
  const { PAGE_W, PAGE_H, state, $, t } = L;

  const PT_W = 595.28;
  const PT_H = 841.89;
  const RENDER_SCALE = 2.2;

  /* ---------------- canvas helpers ---------------- */
  function makeCanvas(sf) {
    const c = document.createElement('canvas');
    c.width = Math.round(PAGE_W * sf);
    c.height = Math.round(PAGE_H * sf);
    const g = c.getContext('2d');
    g.scale(sf, sf);
    return { c, g };
  }

  function blobOf(c, type, q) {
    return new Promise((res, rej) => {
      c.toBlob((b) => (b ? res(b) : rej(new Error('blob failed'))), type, q);
    });
  }

  async function bytesOf(c, type, q) {
    const blob = await blobOf(c, type, q);
    return new Uint8Array(await blob.arrayBuffer());
  }

  /* ---------------- cover ---------------- */
  function wrapText(g, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((w) => {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function brandMark(g, cx, cy) {
    g.save();
    g.translate(cx, cy);
    g.strokeStyle = '#FBF6E9';
    g.lineWidth = 2.6;
    const r = 26;
    g.beginPath();
    g.moveTo(-r + 8, -r);
    g.arcTo(r, -r, r, r, 9);
    g.arcTo(r, r, -r, r, 9);
    g.arcTo(-r, r, -r, -r, 9);
    g.arcTo(-r, -r, r, -r, 9);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(-12, -3);
    g.lineTo(12, -3);
    g.moveTo(-12, 8);
    g.lineTo(2, 8);
    g.stroke();
    g.fillStyle = '#EF3F2B';
    g.beginPath();
    g.arc(14, 15, 4.4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function renderCover(lesson, sf) {
    const { c, g } = makeCanvas(sf);
    const ar = state.lang === 'ar';
    const bandH = 420;
    const xStart = ar ? PAGE_W - 70 : 70;
    const xEnd = ar ? 70 : PAGE_W - 70;
    const align = () => { g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = ar ? 'right' : 'left'; };

    g.fillStyle = '#FBF6E9';
    g.fillRect(0, 0, PAGE_W, PAGE_H);
    g.fillStyle = '#2B1F3B';
    g.fillRect(0, 0, PAGE_W, bandH);

    g.strokeStyle = 'rgba(255,253,246,.10)';
    g.lineWidth = 1;
    for (let y = bandH - 116; y < bandH; y += 23) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(PAGE_W, y + 0.5);
      g.stroke();
    }

    brandMark(g, ar ? 104 : PAGE_W - 104, 86);

    align();
    g.fillStyle = '#BFAEE0';
    g.font = '600 19px PlexAr, sans-serif';
    g.fillText(ar ? 'دفتر درس' : 'LESSON BOOK', xStart, 100);

    const quizzes = lesson.pages.filter((p) => p.quiz).length;
    const title = lesson.title || t('emptyTitlePh');
    let size = 56;
    g.font = `700 ${size}px PlexAr, sans-serif`;
    let lines = wrapText(g, title, PAGE_W - 150);
    if (lines.length > 2) {
      size = 44;
      g.font = `700 ${size}px PlexAr, sans-serif`;
      lines = wrapText(g, title, PAGE_W - 150);
    }
    lines = lines.slice(0, 3);
    g.fillStyle = '#FBF6E9';
    let ty = 196;
    lines.forEach((ln) => {
      g.font = `700 ${size}px PlexAr, sans-serif`;
      g.fillText(ln, xStart, ty);
      ty += size * 1.16;
    });

    g.font = '400 21px PlexAr, sans-serif';
    g.fillStyle = '#C9B8E6';
    const sub = ar
      ? `${lesson.pages.length} صفحة · ${quizzes} صفحة اختبار`
      : `${lesson.pages.length} pages · ${quizzes} quiz`;
    g.fillText(sub, xStart, Math.min(bandH - 34, ty + 6));

    const rows = [
      [ar ? 'الصفحات' : 'Pages', String(lesson.pages.length)],
      [ar ? 'صفحات الاختبار' : 'Quiz pages', String(quizzes)],
      [ar ? 'التاريخ' : 'Date', L.fmtDate(lesson.updatedAt)]
    ];
    let y = bandH + 92;
    rows.forEach(([k, v]) => {
      g.direction = ar ? 'rtl' : 'ltr';
      g.textAlign = ar ? 'right' : 'left';
      g.fillStyle = '#9C93A8';
      g.font = '400 19px PlexAr, sans-serif';
      g.fillText(k, xStart, y);
      g.textAlign = ar ? 'left' : 'right';
      g.fillStyle = '#241C2E';
      g.font = '600 22px PlexAr, sans-serif';
      g.fillText(v, xEnd, y);
      g.strokeStyle = '#E6DCCA';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(70, y + 26);
      g.lineTo(PAGE_W - 70, y + 26);
      g.stroke();
      y += 64;
    });

    y += 56;
    align();
    g.fillStyle = '#241C2E';
    g.font = '700 23px PlexAr, sans-serif';
    g.fillText(ar ? 'المحتوى' : 'Contents', xStart, y);
    y += 38;
    lesson.pages.slice(0, 12).forEach((p, i) => {
      align();
      g.fillStyle = p.quiz ? '#EF3F2B' : '#544A66';
      g.font = '400 19px PlexAr, sans-serif';
      const label = ar ? `صفحة ${i + 1}${p.quiz ? ' — اختبار' : ''}` : `Page ${i + 1}${p.quiz ? ' — quiz' : ''}`;
      g.fillText(label, xStart, y);
      y += 29;
    });
    if (lesson.pages.length > 12) {
      align();
      g.fillStyle = '#9C93A8';
      g.font = '400 18px PlexAr, sans-serif';
      g.fillText(ar ? `+ ${lesson.pages.length - 12} صفحة` : `+ ${lesson.pages.length - 12} more`, xStart, y);
    }

    align();
    g.fillStyle = '#9C93A8';
    g.font = '400 17px PlexAr, sans-serif';
    g.fillText(ar ? 'أُنشئ بـ لوح — سبورة الدروس' : 'Made with Lawh', xStart, PAGE_H - 64);

    return c;
  }

  /* ---------------- PDF writer ---------------- */
  function strBytes(s) {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
    return out;
  }

  function buildPdf(images) {
    const chunks = [];
    let pos = 0;
    const push = (u8) => { chunks.push(u8); pos += u8.length; };
    const write = (s) => push(strBytes(s));
    const offsets = [];

    write('%PDF-1.4\n');
    push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    const n = images.length;
    const total = 2 + n * 3;
    const kids = images.map((_, i) => `${3 + i * 3} 0 R`).join(' ');

    const startObj = (num) => { offsets[num] = pos; write(num + ' 0 obj\n'); };

    startObj(1);
    write('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    write(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>\nendobj\n`);

    images.forEach((img, i) => {
      const pageNum = 3 + i * 3;
      const contentNum = pageNum + 1;
      const imgNum = pageNum + 2;

      startObj(pageNum);
      write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT_W} ${PT_H}] ` +
        `/Resources << /XObject << /Im0 ${imgNum} 0 R >> /ProcSet [/PDF /ImageC] >> ` +
        `/Contents ${contentNum} 0 R >>\nendobj\n`);

      const content = `q\n${PT_W} 0 0 ${PT_H} 0 0 cm\n/Im0 Do\nQ\n`;
      startObj(contentNum);
      write(`<< /Length ${content.length} >>\nstream\n`);
      write(content);
      write('endstream\nendobj\n');

      startObj(imgNum);
      write(`<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`);
      push(img.bytes);
      write('\nendstream\nendobj\n');
    });

    const xrefPos = pos;
    write(`xref\n0 ${total + 1}\n`);
    write('0000000000 65535 f \n');
    for (let i = 1; i <= total; i++) {
      write(String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n');
    }
    write(`trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

    const out = new Uint8Array(pos);
    let off = 0;
    chunks.forEach((ch) => { out.set(ch, off); off += ch.length; });
    return out;
  }

  /* ---------------- ZIP writer (store) ---------------- */
  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function dosStamp(d) {
    const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() / 2) & 31);
    const date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
    return { time, date };
  }

  function buildZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const { time, date } = dosStamp(now);
    const locals = [];
    const centrals = [];
    let offset = 0;

    files.forEach((f) => {
      const nameBytes = enc.encode(f.name);
      const data = f.data;
      const crc = crc32(data);

      const lh = new Uint8Array(30 + nameBytes.length);
      const dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, time, true);
      dv.setUint16(12, date, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      dv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      locals.push(lh, data);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, time, true);
      cv.setUint16(14, date, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centrals.push(ch);

      offset += lh.length + data.length;
    });

    const centralSize = centrals.reduce((a, b) => a + b.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    const totalLen = offset + centralSize + 22;
    const out = new Uint8Array(totalLen);
    let p = 0;
    locals.forEach((u8) => { out.set(u8, p); p += u8.length; });
    centrals.forEach((u8) => { out.set(u8, p); p += u8.length; });
    out.set(eocd, p);
    return out;
  }

  /* ---------------- download ---------------- */
  function download(bytes, filename, mime) {
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 4000);
    return { url, size: blob.size };
  }

  function safeName(title, ext) {
    const base = (title || 'lesson')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, '-')
      .slice(0, 40) || 'lesson';
    const stamp = new Date().toISOString().slice(0, 10);
    return `lawh-${base}-${stamp}.${ext}`;
  }

  function busy(on, msg) {
    const el = $('#busy');
    el.classList.toggle('hidden', !on);
    if (msg) $('#busyText').textContent = msg;
  }

  /* ---------------- main export ---------------- */
  async function exportLesson(fmt, opts) {
    const lesson = state.lesson;
    if (!lesson) return;
    busy(true, t('exporting'));
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});

      const jpegs = [];
      if (opts.cover) {
        const cover = renderCover(lesson, RENDER_SCALE);
        jpegs.push({ bytes: await bytesOf(cover, 'image/jpeg', 0.94), w: cover.width, h: cover.height });
        await new Promise((r) => setTimeout(r, 0));
      }
      for (let i = 0; i < lesson.pages.length; i++) {
        const page = lesson.pages[i];
        const { c, g } = makeCanvas(RENDER_SCALE);
        L.renderPage(g, page, { quizBadge: true, pageNumber: opts.numbers ? i + 1 : 0 });
        jpegs.push({ bytes: await bytesOf(c, 'image/jpeg', 0.92), w: c.width, h: c.height });
        await new Promise((r) => setTimeout(r, 0));
      }

      const pdf = buildPdf(jpegs);

      if (fmt === 'pdf') {
        download(pdf, safeName(lesson.title, 'pdf'), 'application/pdf');
        L.toast(t('exportedPdf'));
      } else {
        const files = [{ name: 'booklet.pdf', data: pdf }];
        const meta = {
          app: 'lawh',
          version: 1,
          exportedAt: new Date().toISOString(),
          lesson: {
            title: lesson.title,
            rule: lesson.rule,
            createdAt: lesson.createdAt,
            updatedAt: lesson.updatedAt,
            pages: lesson.pages.map((p, i) => ({
              index: i + 1,
              quiz: !!p.quiz,
              strokes: p.strokes,
              texts: p.texts
            }))
          }
        };
        files.push({ name: 'lesson.json', data: new TextEncoder().encode(JSON.stringify(meta, null, 2)) });
        for (let i = 0; i < lesson.pages.length; i++) {
          const { c, g } = makeCanvas(1.7);
          L.renderPage(g, lesson.pages[i], { quizBadge: true, pageNumber: opts.numbers ? i + 1 : 0 });
          const png = await bytesOf(c, 'image/png');
          files.push({ name: `pages/page-${String(i + 1).padStart(2, '0')}.png`, data: png });
          await new Promise((r) => setTimeout(r, 0));
        }
        const readme = [
          `لوح — ${lesson.title}`,
          '',
          `صفحات: ${lesson.pages.length}`,
          `صفحات اختبار: ${lesson.pages.filter((p) => p.quiz).length}`,
          '',
          'booklet.pdf : الكتيّب كامل (غلاف + الصفحات)',
          'pages/      : كل صفحة كصورة PNG',
          'lesson.json : بيانات الدرس (الخطوط والنصوص) للرجوع إليها',
          '',
          `English: booklet.pdf is the whole booklet; pages/ holds each page as PNG; lesson.json holds the stroke data.`
        ].join('\n');
        files.push({ name: 'README.txt', data: new TextEncoder().encode(readme) });
        const zip = buildZip(files);
        download(zip, safeName(lesson.title, 'zip'), 'application/zip');
        L.toast(t('exportedZip'));
      }
    } catch (err) {
      console.error(err);
      L.toast(t('exportFailed'));
    } finally {
      busy(false);
    }
  }

  Object.assign(L, { exportLesson, buildPdf, buildZip, renderCover, crc32 });
})();
