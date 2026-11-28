/* حساب أوقات الصلاة محلياً على الجهاز (بدون إنترنت) — خوارزمية PrayTimes الفلكية القياسية
   الطريقة الافتراضية: أم القرى (الفجر ١٨٫٥°، العشاء ٩٠ دقيقة بعد المغرب و١٢٠ في رمضان) */
(function () {
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const acot = x => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  const METHODS = {
    UmmAlQura: { label: 'أم القرى', fajr: 18.5, ishaMin: 90 },
    Kuwait:    { label: 'الكويت', fajr: 18, isha: 17.5 },
    Qatar:     { label: 'قطر', fajr: 18, ishaMin: 90 },
    Dubai:     { label: 'دبي', fajr: 18.2, isha: 18.2 },
    Egypt:     { label: 'الهيئة المصرية', fajr: 19.5, isha: 17.5 },
    Jordan:    { label: 'الأردن', fajr: 18, isha: 18 },
    MWL:       { label: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 }
  };
  const COUNTRY_METHOD = { SA: 'UmmAlQura', KW: 'Kuwait', QA: 'Qatar', BH: 'UmmAlQura', AE: 'Dubai', OM: 'MWL', EG: 'Egypt', JO: 'Jordan', YE: 'UmmAlQura' };
  const methodFor = country => (country && COUNTRY_METHOD[country]) || (country ? 'MWL' : 'UmmAlQura');

  function sunPosition(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  /* يرجع أوقات اليوم كـ Date حقيقية (UTC) — فتُعرض بأي منطقة زمنية بدقة */
  function compute(y, m, d, lat, lng, methodKey, isRamadan) {
    const M = METHODS[methodKey] || METHODS.UmmAlQura;
    const jd0 = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5;
    const jDate = jd0 - lng / (15 * 24);
    const midDay = t => fix(12 - sunPosition(jDate + t).eqt, 24);
    const angleTime = (angle, t, ccw) => {
      const decl = sunPosition(jDate + t).decl;
      const T = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return midDay(t) + (ccw ? -T : T);
    };
    const asrTime = (factor, t) => {
      const decl = sunPosition(jDate + t).decl;
      return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t);
    };
    // تخمين أولي ثم تكرار مرتين لزيادة الدقة
    let h = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = k => h[k] / 24;
      h = {
        fajr: angleTime(M.fajr, p('fajr'), true),
        sunrise: angleTime(0.833, p('sunrise'), true),
        dhuhr: midDay(p('dhuhr')),
        asr: asrTime(1, p('asr')),
        maghrib: angleTime(0.833, p('maghrib')),
        isha: M.ishaMin ? null : angleTime(M.isha, p('isha'))
      };
      if (M.ishaMin) h.isha = h.maghrib + (M.ishaMin + (isRamadan && methodKey === 'UmmAlQura' ? 30 : 0)) / 60;
    }
    const base = Date.UTC(y, m - 1, d);
    const out = {};
    for (const k in h) {
      let hrs = h[k] - lng / 15; // من التوقيت الشمسي المحلي إلى UTC
      if (!isFinite(hrs)) { out[k] = null; continue; }
      const ms = base + hrs * 3600000;
      // تقريب لأقرب دقيقة، والعصر للأعلى (مطابق لتقويم أم القرى)
      out[k] = new Date((k === 'asr' ? Math.ceil(ms / 60000) : Math.round(ms / 60000)) * 60000);
    }
    return out;
  }

  /* تاريخ اليوم (سنة/شهر/يوم) في منطقة زمنية معيّنة */
  function ymdIn(date, tz) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const g = t => +parts.find(p => p.type === t).value;
    return { y: g('year'), m: g('month'), d: g('day') };
  }

  function hijri(date, tz) {
    try {
      const f = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' });
      const n = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: tz, day: 'numeric', month: 'numeric' }).formatToParts(date);
      return { text: f.format(date).replace(/\s?هـ$/, '') + ' هـ', day: +n.find(p => p.type === 'day').value, month: +n.find(p => p.type === 'month').value };
    } catch (e) { return { text: '', day: 0, month: 0 }; }
  }

  /* أوقات يوم كامل بالنسبة لموقع */
  function forDay(loc, date) {
    const { y, m, d } = ymdIn(date, loc.tz);
    const h = hijri(date, loc.tz);
    const method = loc.method || methodFor(loc.country);
    return { ...compute(y, m, d, loc.lat, loc.lng, method, h.month === 9), method, methodLabel: (METHODS[method] || METHODS.UmmAlQura).label };
  }

  const ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };

  /* الصلاة القادمة — تعتمد على الوقت الفعلي (مهما كانت منطقة الجوال الزمنية) */
  function next(loc, now) {
    const today = forDay(loc, now);
    for (const k of ORDER) {
      if (k === 'sunrise') continue;
      if (today[k] && today[k] > now) return { key: k, name: NAMES[k], at: today[k] };
    }
    const tomorrow = forDay(loc, new Date(now.getTime() + 86400000));
    return { key: 'fajr', name: NAMES.fajr, at: tomorrow.fajr };
  }
  function current(loc, now) {
    const t = forDay(loc, now);
    let cur = null;
    for (const k of ORDER) if (k !== 'sunrise' && t[k] && t[k] <= now) cur = k;
    return cur || 'isha';
  }

  /* منتصف الليل والثلث الأخير: الليل من المغرب إلى الفجر التالي */
  function night(loc, now) {
    const DAY = 86400000;
    let start = forDay(loc, now).maghrib, end = forDay(loc, new Date(now.getTime() + DAY)).fajr;
    const todayFajr = forDay(loc, now).fajr;
    if (now < todayFajr) { start = forDay(loc, new Date(now.getTime() - DAY)).maghrib; end = todayFajr; }
    const len = end - start;
    const r = ms => new Date(Math.round(ms / 60000) * 60000);
    return { midnight: r(start.getTime() + len / 2), lastThird: r(start.getTime() + len * 2 / 3), end };
  }

  /* اتجاه القبلة بالدرجات من الشمال */
  function qibla(lat, lng) {
    const kLat = 21.4225, kLng = 39.8262;
    const dL = rad(kLng - lng);
    const b = Math.atan2(Math.sin(dL), Math.cos(rad(lat)) * Math.tan(rad(kLat)) - Math.sin(rad(lat)) * Math.cos(dL));
    return fix(deg(b), 360);
  }
  function distanceKm(a, b, c, d) {
    const R = 6371, x = rad(c - a), y = rad(d - b);
    const h = Math.sin(x / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(y / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  window.Prayer = { compute, forDay, next, current, night, qibla, hijri, ymdIn, distanceKm, methodFor, ORDER, NAMES, METHODS };
})();
