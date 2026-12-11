# لوح — Lawh

**سبورة ذكية للدروس: صفحات مسطرة، اكتب بالقلم أو الكيبورد، كل صفحة محفوظة لوحدها، وتصدير الدرس ككتيّب.**

An offline-first smart whiteboard for lessons: lined pages, pen/stylus or keyboard writing, per-page saving so a lesson can be left and resumed, and a booklet export.

![محرر لوح](screenshots/01-editor.png)

---

## ما يعمله (ومقابله من طلبك)

| طلبك | في لوح |
| --- | --- |
| صفحات مسطّرة | ثلاثة أنماط: مسطر / مربعات / فارغ، بهوامش حمراء على اليمين |
| الكتابة بقلم أو ستايلس | Canvas + Pointer Events، مع ضغط القلم (`pressure`) فتتغير سماكة الخط حسب الضغط |
| الكتابة بالكيبورد | أداة «كتابة»: اضغط على الصفحة واكتب؛ النص العربي يُرسم باتجاه RTL مع التشكيل، وبخطَّين: عادي (IBM Plex Sans Arabic) أو نسخ (Amiri) |
| تغيير الألوان | ٦ ألوان + منتقي لون حر، وقلم تظليل شفاف |
| وضع الدرس بعدد صفحات | عند إنشاء الدرس تحدد عدد صفحاته (١–٤٠)، وتقدر تزيد أو تحذف صفحات بعدين |
| حفظ كل صفحة والرجوع لها | كل صفحة كائن مستقل (خطوط + نصوص + علامة اختبار + صورة مصغرة) محفوظ في IndexedDB؛ التطبيق يفتح على آخر درس وآخر صفحة كنت فيها |
| التنقل باللمس أو الأسهم | أسهم، شريط مصغّرات، أسهم الكيبورد، سحب بإصبعين، سحب من حافة الصفحة، وفي وضع «إصبع: تنقّل» سحب بإصبع واحد |
| التعديل والمسح والتخنين | ممحاة (تمسح الخط أو النص)، أداة «تخنين» تزيد سماكة الخط الملموس، تراجع/إعادة لكل صفحة، ونقر نص موجود بالكيبورد يفتحه للتعديل |
| تعليم صفحة كاختبار | زر «اختبار» يضع شارة حمراء على الصفحة وفي الشريط، وتظهر في الكتيّب وفهرس الغلاف |
| التصدير ككتيّب أو حزمة | كتيّب PDF (غلاف + كل الصفحات بجودة طباعة + أرقام صفحات) أو حزمة ZIP (الكتيّب + صورة PNG لكل صفحة + `lesson.json` ببيانات الخطوط) |
| PWA تعمل بدون نت | Service Worker يخزّن كل الملفات والخطوط محليًا؛ قابلة للتثبيت على الشاشة الرئيسية |
| عربي RTL أولًا + إنجليزي | زر تبديل اللغة يقلب الواجهة والاتجاه بالكامل |

![صفحة اختبار](screenshots/04-quiz-page.png)

---

## التشغيل

لا يحتاج بناء ولا تثبيت حزم:

```bash
cd lawh
python3 -m http.server 8080     # أو أي سيرفر ستاتيك
# افتح http://localhost:8080
```

الـ Service Worker يحتاج `localhost` أو HTTPS. من الجوال على نفس الشبكة: `http://<ip>:8080`.

## بنية المشروع

```
index.html            الواجهة (مكتبة الدروس + المحرر + النوافذ)
styles.css            الهوية البصرية (كريمي + برقوقي + أزرق كهربي + أحمر ريسو)
app.js                الحالة، التخزين (IndexedDB)، محرك الرسم على الكانفس، الأدوات، التنقل
export.js             مولّد PDF (JPEG صفحات) ومولّد ZIP — بدون أي مكتبة خارجية
sw.js                 الكاش الكامل للعمل أوفلاين
manifest.webmanifest  بيانات التثبيت
fonts/                IBM Plex Sans Arabic (400/600/700) + Amiri
icons/                أيقونات ١٩٢/٥١٢/ماسكابل
verify/               سكربتات التحقق (Playwright) — ليست جزءًا من التطبيق
```

## نموذج البيانات

```js
lesson = {
  id, title, rule: 'ruled'|'grid'|'blank',
  currentPage, createdAt, updatedAt,
  pages: [{
    id, quiz: false, thumb: 'data:image/jpeg;…',
    strokes: [{ t: 'pen'|'hl', c: '#241C2E', w: 4.2, pts: [[x, y, pressure], …] }],
    texts:   [{ text, x, y, size, c, font: 'plex'|'amiri', weight }]
  }]
}
```

الإحداثيات كلها في فضاء الصفحة (٧٩٤×١١٢٣)، فالرسم نفسه يظهر بنفس الشكل على الجوال وعلى سطح المكتب وفي ملف الـ PDF.

## التحقق (ما تم فعليًا)

سكربت Playwright يشغّل التطبيق في Chrome حقيقي ويرسم بفأرة ولمس حقيقي:

```bash
cd verify && npm i playwright && node run.js    # ٤١ فحصًا
node demo.js                                     # صور الشاشة
```

**٤١/٤١ فحصًا نجحت**، منها:

- إنشاء درس بـ٤ صفحات، والتحقق من العنوان والعدد في قاعدة البيانات.
- رسم ٣ خطوط بالفأرة → ٣ strokes مخزنة + حبر ظاهر على الكانفس.
- احترام اللون والسماكة المختارين (`#3B45E8`، ٧.٤).
- كتابة نص عربي بالكيبورد → يُخزَّن كنص داخل الصفحة.
- أداة التخنين تزيد السماكة (٤.٢ → ٥.٦٧)، والتراجع يعيدها، والإعادة تطبّقها.
- الممحاة تحذف الخط الملموس، والتراجع يرجّعه.
- الصفحة ٢ تبدأ فارغة، ولكل صفحة حبرها الخاص، وعلامة الاختبار تُخزَّن على صفحتها وحدها.
- إضافة/حذف صفحة، والتنقل بالشريط، ومؤشر «الصفحة ١ من ٤».
- **إعادة تحميل الصفحة**: التطبيق يعود للدرس نفسه وعلى نفس الصفحة، والكتابة سليمة (حبر ١٠٣٢ بكسل).
- تنزيل PDF وZIP من الواجهة نفسها.
- تبديل اللغة يقلب الاتجاه RTL/LTR ذهابًا وإيابًا.
- على الجوال (٤٣٠×٩٠٠، لمس حقيقي عبر CDP): الرسم بالإصبع ينتج خطوطًا، والضغط يُخزَّن في النقاط، والسحب بإصبعين يقلب الصفحة **بدون** أن يترك خطًا، والسحب من الحافة يرجع صفحة، ووضع «إصبع: تنقّل» يجعل السحب بإصبع واحد ينقّل، والكتابة بالكيبورد تنزل على الصفحة الحالية، وإعادة التحميل تستأنف الدرس.
- صفر أخطاء JavaScript في الكونسول خلال الجلسة كلها.

**ملف الـ PDF نفسه** فُحص بـ PyMuPDF خارج المتصفح: عدد الصفحات = الغلاف + صفحات الدرس، وكل صفحة فيها حبر فعلي (مثال: صفحة ١ ‏٤٦٩٩ بكسل داكن، صفحة ٢ ‏٢٣٠٥، والصفحات الفارغة ٠)، والغلاف والعنوان والشارة الحمراء ظاهرة. الحزمة ZIP تُفتح سليمة: `booklet.pdf` + `pages/page-01.png…` + `lesson.json` + `README.txt`، وبيانات JSON تطابق ما رُسم (عدد الخطوط والنصوص وعلامة الاختبار لكل صفحة).

![الغلاف](screenshots/09-pdf-cover.png)
![صفحة من الكتيّب](screenshots/10-pdf-page.png)

## لقطات

| | |
| --- | --- |
| إنشاء درس | ![درس جديد](screenshots/02-new-lesson.png) |
| صفحة ٢ | ![صفحة ٢](screenshots/03-editor-page2.png) |
| التصدير | ![تصدير](screenshots/05-export.png) |
| المكتبة | ![المكتبة](screenshots/06-library.png) |
| إنجليزي | ![English](screenshots/07-library-en.png) |
| جوال | ![جوال](screenshots/08-mobile.png) |

## حدود معروفة

- الحفظ محلي على الجهاز (IndexedDB) — لا مزامنة بين الأجهزة، ومسح بيانات المتصفح يمسح الدروس.
- صفحات الـ PDF صور بدقة ٢.٢× (‏١٧٤٧×٢٤٧٠ بكسل للصفحة) وليست خطوطًا متجهة؛ سببها أن النص العربي يحتاج تضمين خط وتشكيلًا كاملًا، والصورة تضمن ظهور النص كما كُتب بالحرف.
- علامة «اختبار» تعليم بصري فقط (شارة + فهرس)؛ لا يوجد تصحيح تلقائي.
- الحد الأقصى ٤٠ صفحة للدرس، والأداء مُختبَر حتى ٨ صفحات.
- على الجوال شريط الأدوات يلتفّ على ٣ صفوف؛ خط «نسخ» متاح على الشاشات الكبيرة فقط.

---

## English summary

Lawh is a local-first PWA whiteboard for lessons. Lined, grid or blank pages; draw with mouse, finger or stylus (pressure changes stroke width), or type with the keyboard in an Arabic UI font or a Naskh face. A lesson is created with a fixed page count; every page keeps its own strokes, text, quiz mark and thumbnail in IndexedDB, so closing the app and coming back resumes the same lesson on the same page. Navigate with arrows, the thumbnail strip, keyboard, a two-finger swipe or a page-edge swipe. Erase, thicken a stroke, undo/redo, and tap existing text to edit it. Mark a page as a quiz. Export a booklet PDF (cover, print-quality pages, page numbers, quiz tags) or a ZIP package (booklet + one PNG per page + `lesson.json`). Arabic RTL first with an English switch. No build step, no dependencies.

Verified in headless Chrome with real mouse and touch input: 41 checks covering drawing, colours, widths, keyboard text, thicken, erase, undo/redo, per-page isolation, add/delete page, reload-and-resume, PDF/ZIP download, language switch and mobile gestures. The exported PDF was re-checked with PyMuPDF (page count and ink per page).
