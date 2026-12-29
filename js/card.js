/* رسم بطاقة المشاركة كصورة (دعاء / آية / صلاة على النبي ﷺ) */
(function () {
  'use strict';

  const BGS = [
    { id: 'navy', name: 'كحلي', g: ['#0f2442', '#2a5283'], fg: '#fbf6ec', accent: '#8fd6ca', pattern: 'arch' },
    { id: 'emerald', name: 'زمردي', g: ['#0b352d', '#1f6b5a'], fg: '#f4fbf8', accent: '#d5ecbd', pattern: 'stars' },
    { id: 'night', name: 'ليلي', g: ['#060a17', '#1c2850'], fg: '#f3f1ff', accent: '#c9d4ff', pattern: 'sky' },
    { id: 'dusk', name: 'غروب', g: ['#2a1c3c', '#b5645a'], fg: '#fff6ee', accent: '#ffd9b5', pattern: 'arch' },
    { id: 'sand', name: 'رملي', g: ['#f8f0e0', '#e4cfa6'], fg: '#3a2c18', accent: '#8a6a2f', pattern: 'stars' },
    { id: 'white', name: 'أبيض', g: ['#ffffff', '#e3efeb'], fg: '#17304f', accent: '#2b7a72', pattern: 'stars' }
  ];

  const SIZES = { story: [1080, 1920], square: [1080, 1080] };

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }

  // نجمة ثمانية (زخرفة إسلامية)
  function star8(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = Math.PI / 8 * i, rr = i % 2 ? r * 0.62 : r;
      ctx.lineTo(x + rr * Math.cos(ang), y + rr * Math.sin(ang));
    }
    ctx.closePath();
  }

  function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  function drawPattern(ctx, W, H, bg) {
    ctx.save();
    if (bg.pattern === 'stars') {
      ctx.strokeStyle = rgba(bg.accent, 0.10); ctx.lineWidth = 2;
      const step = 180;
      for (let y = -step / 2; y < H + step; y += step)
        for (let x = (y / step) % 2 ? step / 2 : 0; x < W + step; x += step) { star8(ctx, x, y, 46); ctx.stroke(); }
    } else if (bg.pattern === 'sky') {
      const rnd = seeded(7);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rgba('#ffffff', 0.15 + rnd() * 0.55);
        ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H * 0.8, rnd() * 2.6 + 0.6, 0, Math.PI * 2); ctx.fill();
      }
      // هلال
      const cx = W * 0.78, cy = H * 0.1, r = W * 0.075;
      ctx.fillStyle = rgba(bg.accent, 0.9);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(cx + r * 0.42, cy - r * 0.18, r * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (bg.pattern === 'arch') {
      ctx.strokeStyle = rgba(bg.accent, 0.14); ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        const m = 70 + k * 26, top = H * 0.12 + k * 26, w = W - m * 2;
        ctx.beginPath();
        ctx.moveTo(m, H - m);
        ctx.lineTo(m, top + w / 2);
        ctx.arc(W / 2, top + w / 2, w / 2, Math.PI, 0);
        ctx.lineTo(W - m, H - m);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function wrap(ctx, text, maxW) {
    const words = text.split(/\s+/), lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    return lines;
  }

  function ornament(ctx, x, y, color) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 170, y); ctx.lineTo(x - 28, y); ctx.moveTo(x + 28, y); ctx.lineTo(x + 170, y); ctx.stroke();
    star8(ctx, x, y, 16); ctx.fill();
    ctx.restore();
  }

  // باركود الموقع جاهز مسبقاً (٢٩×٢٩، كل صف رقم بأساس ٣٦) حتى لا نحمّل مكتبة كاملة لأجله
  const QR = {
    vercel: '8uaiyn 4j7qyp 6har19 6gl8wt 6h2jx9 4isda9 8tz2pr ddds 5jhkt3 797r5i 2q761g kwbx5 8rn0h 3j9zsv 3gm47p 7o0smt 270t9k 4r7n2u 85usvd 7oqcm4 8tzsvy zo60 8u7plk 4jjci9 6gz6k9 6h5ugx 6gaks7 4ipqv1 8u8mr4',
    github: '8tjptr 4ji6gx 6gwrj1 6gdavx 6ha44d 4j5xz5 8tz2pr 116o0 7br9me 69evrd 276wpq 7e26dy 8et80b 1jrd6o 5s0c3z 6ac9pm 7lbw6a 2in5gp 5wwwoj 1nawz 4sul10 nz13 8uaxci 4ij8da 6gjeur 6heijg 6ghtlp 4je3si 8tw7oa'
  };
  function drawQR(ctx, x, y, m, url) {
    const rows = (/github\.io/.test(url) ? QR.github : QR.vercel).split(' ').map(r => parseInt(r, 36)), n = 29;
    // بلا خلفية: أبيض فوق الداكن وكحلي فوق الفاتح، حسب ما تحته فعلاً، ليبقى مقروءاً
    const px = ctx.getImageData(x, y, n * m, n * m).data; let lum = 0;
    for (let i = 0; i < px.length; i += 4) lum += px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
    ctx.save();
    ctx.shadowBlur = 0; ctx.fillStyle = lum / (px.length / 4) > 140 ? '#0f2442' : '#ffffff';
    rows.forEach((r, j) => { for (let i = 0; i < n; i++) if (r >> (n - 1 - i) & 1) ctx.fillRect(x + i * m, y + j * m, m, m); });
    ctx.restore();
  }

  /* opts: { kind: 'dua'|'ayah'|'salawat', text, source, quran, bg, size, name, url, label } */
  // نص النشرة كما كتبه الأدمن: كل سطر جديد يبدأ سطراً، والسطر الفارغ مسافة بين الفقرات
  const POST_FONT = '"Noto Naskh Arabic", "Amiri", serif', POST_LH = 1.75, POST_GAP = 0.9;
  function postLines(ctx, text, maxW) {
    const out = [];
    for (const raw of text.replace(/\r/g, '').split('\n')) {
      const p = raw.replace(/[ \t]+/g, ' ').trim();
      if (!p) { if (out.length && !out[out.length - 1].gap) out.push({ gap: true }); continue; }
      for (const t of wrap(ctx, p, maxW)) out.push({ t });
    }
    while (out.length && out[out.length - 1].gap) out.pop();
    return out;
  }
  const postHeight = (lines, size) => lines.reduce((h, l) => h + size * (l.gap ? POST_GAP : POST_LH), 0);

  function draw(canvas, opts) {
    let [W, H] = SIZES[opts.size] || SIZES.story;
    const family = opts.quran ? '"Amiri Quran", "Amiri", serif' : '"Amiri", serif';
    const weight = opts.quran ? '400' : '700';
    const lhK = opts.quran ? 1.95 : 1.75;
    // النشرة: خط نسخ عادي بأسطرها وفقراتها، يُصغَّر حتى ٢٦، وإن لم يتسع تطول الصورة
    let fullFit = null;
    if (opts.full) {
      const m = document.createElement('canvas').getContext('2d'), maxW = W - 260, avail = 912;
      let size = 44, lines;
      for (; size >= 26; size -= 1) { m.font = `400 ${size}px ${POST_FONT}`; lines = postLines(m, opts.text, maxW); if (postHeight(lines, size) <= avail) break; }
      size = Math.max(size, 26);
      const need = postHeight(lines, size);
      if (need > avail) H += Math.ceil(need - avail);
      fullFit = { size, lines };
    }
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    let bg = BGS.find(b => b.id === opts.bg) || BGS[0];
    if (opts.image) bg = { ...bg, id: 'photo', fg: '#ffffff', accent: '#cfeee6', pattern: 'none' };
    const story = opts.size !== 'square';

    // الخلفية
    const grad = ctx.createLinearGradient(0, 0, W * 0.3, H);
    grad.addColorStop(0, bg.g[0]); grad.addColorStop(1, bg.g[1]);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, W * 0.8);
    glow.addColorStop(0, rgba('#ffffff', 0.08)); glow.addColorStop(1, rgba('#ffffff', 0));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    if (opts.image) {
      // صورة النشرة خلفية للكلام: تغطي البطاقة، مع تظليل خفيف فقط حتى يبقى الكلام واضحاً فوق الصور الفاتحة
      const im = opts.image, s = Math.max(W / im.width, H / im.height);
      ctx.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s);
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, 'rgba(8,18,32,.15)'); shade.addColorStop(0.5, 'rgba(8,18,32,.25)'); shade.addColorStop(1, 'rgba(8,18,32,.3)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
    }
    drawPattern(ctx, W, H, bg);

    // إطار داخلي (لا يُرسم فوق صورة الخلفية التي يرفعها الأدمن، فلها إطارها وتصميمها)
    if (!opts.image) {
      ctx.strokeStyle = rgba(bg.accent, 0.35); ctx.lineWidth = 3;
      const fm = story ? 48 : 40;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(fm, fm, W - fm * 2, H - fm * 2, 36); else ctx.rect(fm, fm, W - fm * 2, H - fm * 2);
      ctx.stroke();
    }

    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    // العنوان الصغير
    const labelY = story ? 384 : H * 0.12;
    if (fullFit) {
      // عنوان النشرة: أبيض عريض وتحته الزخرفة
      ctx.fillStyle = bg.fg; ctx.font = `700 46px ${POST_FONT}`;
      ctx.fillText(opts.label, W / 2, labelY);
      ornament(ctx, W / 2, labelY + 62, rgba(bg.accent, 0.7));
    } else {
      ctx.fillStyle = bg.accent;
      ctx.font = `700 ${story ? 50 : 44}px "Noto Naskh Arabic", "Amiri", serif`;
      ctx.fillText(opts.label, W / 2, labelY);
      ornament(ctx, W / 2, labelY + (story ? 62 : 52), rgba(bg.accent, 0.7));
    }

    // النص الرئيسي — يُصغَّر تلقائياً حتى يتسع
    // في الصورة الطويلة يبقى التذييل بنفس بعده عن الأسفل (H - 384)
    const footY = story ? H - 384 : H * 0.73;
    const top = labelY + (story ? 130 : 96), bottom = story ? footY - 192 : H * 0.6;
    const maxW = W - (story ? 200 : 170);
    let size = story ? 86 : 70, lines, lh;
    if (fullFit) {
      const ptop = labelY + 130, pbottom = footY - 140, h = postHeight(fullFit.lines, fullFit.size);
      let py = ptop + Math.max(0, (pbottom - ptop - h) / 2);
      ctx.font = `400 ${fullFit.size}px ${POST_FONT}`; ctx.fillStyle = bg.fg;
      for (const l of fullFit.lines) {
        if (l.gap) { py += fullFit.size * POST_GAP; continue; }
        ctx.fillText(l.t, W / 2, py + fullFit.size * POST_LH / 2); py += fullFit.size * POST_LH;
      }
    }
    else for (; size >= (opts.own ? 24 : 34); size -= 2) {
      ctx.font = `${weight} ${size}px ${family}`;
      // الدعاء الخاص: نحترم الأسطر كما كتبها صاحبها
      lines = opts.own ? opts.text.split('\n').filter(l => l.trim()).flatMap(l => wrap(ctx, l.trim(), maxW)) : wrap(ctx, opts.text, maxW);
      lh = size * lhK;
      if (lines.length * lh <= bottom - top && (!opts.own || lines.every(l => ctx.measureText(l).width <= maxW))) break;
    }
    let y = 0;
    if (!fullFit) {
      const textH = lines.length * lh;
      y = top + (bottom - top - textH) / 2 + lh / 2;
      ctx.fillStyle = bg.fg;
      ctx.shadowColor = rgba('#000000', bg.id === 'white' || bg.id === 'sand' ? 0 : 0.25); ctx.shadowBlur = 12;
      for (const ln of lines) { ctx.fillText(ln, W / 2, y); y += lh; }
      ctx.shadowBlur = 0;
    }

    // المصدر
    if (opts.source) {
      ctx.fillStyle = rgba(bg.fg, 0.78);
      ctx.font = `500 ${story ? 36 : 32}px "Noto Naskh Arabic", serif`;
      const srcLines = wrap(ctx, opts.source, maxW);
      let sy = Math.min(y + 10, bottom + (story ? 40 : 30));
      for (const s of srcLines) { ctx.fillText(s, W / 2, sy); sy += story ? 52 : 44; }
    }

    // التذييل: الاسم والرابط
    ornament(ctx, W / 2, footY, rgba(bg.accent, 0.7));
    ctx.fillStyle = rgba(bg.fg, 0.85);
    ctx.font = `500 ${story ? 36 : 30}px "Noto Naskh Arabic", serif`;
    ctx.fillText('صدقة جارية للوالد', W / 2, footY + (story ? 70 : 48));
    ctx.fillStyle = bg.fg;
    ctx.font = `700 ${story ? 52 : 42}px "Amiri", serif`;
    ctx.fillText(opts.name + ' — رحمه الله', W / 2, footY + (story ? 140 : 100));
    // الباركود يفتح المكتبة: في الزاوية اليسرى السفلى
    if (story) drawQR(ctx, 74, H - 219, 5, opts.url); else drawQR(ctx, 66, H - 182, 4, opts.url);
    ctx.direction = 'ltr';
    ctx.fillStyle = rgba(bg.accent, 0.95);
    // الرابط الطويل يُصغَّر حتى لا يلمس الباركود
    let us = story ? 30 : 26;
    do { ctx.font = `500 ${us}px "Noto Naskh Arabic", system-ui, sans-serif`; } while (ctx.measureText(opts.url).width > W - 500 && --us > 16);
    ctx.fillText(opts.url, W / 2, H - (story ? 110 : 82));
  }

  async function ready() {
    try {
      await Promise.all([
        document.fonts.load('700 60px "Amiri"'),
        document.fonts.load('400 60px "Amiri Quran"'),
        document.fonts.load('700 40px "Noto Naskh Arabic"'),
        document.fonts.load('500 40px "Noto Naskh Arabic"'),
        document.fonts.load('400 40px "Noto Naskh Arabic"')
      ]);
    } catch (e) { }
  }

  window.CardMaker = { BGS, draw, ready };
})();
