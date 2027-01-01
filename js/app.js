(function () {
  'use strict';
  const S = window.SITE, P = window.Prayer;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('ar-SA');
  const N = n => nf.format(n);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  // اهتزاز خفيف: أندرويد عبر navigator.vibrate، والآيفون (لا يدعمها) عبر لمسة مفتاح مخفي يعطي اهتزازاً في سفاري (iOS 18 فأحدث)
  // الآيفون من iOS 26.5 لا يهتز إلا إذا لمس المستخدم بنفسه مفتاحاً حقيقياً، فنضع فوق زر العدّ طبقة شفافة فيها مفتاح مخفي تستقبل اللمسة
  const hapOn = () => store.get('haptics', true);
  const hapHTML = (forId = '') => (!navigator.vibrate && hapOn()) ? `<label class="hap" aria-hidden="true"${forId ? ` data-for="${forId}"` : ''}><input type="checkbox" switch tabindex="-1"></label>` : '';
  const vibrate = p => { try { if (hapOn() && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }

  const ICON = {
    chevDown: '<svg class="cd" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    gps: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/></svg>',
    lamp: '<svg viewBox="0 0 24 24"><path d="M12 2v3M8 5h8l-1 3H9zM7 8h10l2 8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M10 19v3h4v-3"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M12 7v14M3 18V4h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6v14h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    sunrise: '<svg viewBox="0 0 24 24"><path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/></svg>',
    sunset: '<svg viewBox="0 0 24 24"><path d="M17 18a5 5 0 0 0-10 0M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4 4-4-4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>',
    stars: '<svg viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/><path d="M17 3l.7 1.6L19.3 5l-1.6.7L17 7.3l-.7-1.6L14.7 5l1.6-.4z"/></svg>',
    mosque: '<svg viewBox="0 0 24 24"><path d="M12 2c2 3 5 4 5 8v1H7v-1c0-4 3-5 5-8zM5 11h14v10H5zM10 21v-4a2 2 0 0 1 4 0v4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="M14.45 13.39l5.05-4.69C20.2 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.8-1.84.28.28 0 0 1-.4 0A2.75 2.75 0 0 0 11 5.75c0 1.2.8 2.25 1.5 2.95L16 11.95"/><path d="M2 15l6 6M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91"/></svg>',
    beads: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 18v4"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" class="chev"><path d="M9 6l6 6-6 6"/></svg>',
    fast: '<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V10l7-6 7 6v11"/><path d="M12 14a2 2 0 1 0 0-4"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 2.7s6 6.3 6 11.3a6 6 0 0 1-12 0c0-5 6-11.3 6-11.3z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" class="inline-ico"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    dotsV: '<svg viewBox="0 0 24 24" class="inline-ico"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>',
    dotsH: '<svg viewBox="0 0 24 24" class="inline-ico"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
    iosShare: '<svg viewBox="0 0 24 24" class="inline-ico"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    orn: '<svg viewBox="0 0 24 24" class="orn"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" class="heart-fill"><path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 15 12 20.5 12 20.5z"/></svg>',
    news: '<svg viewBox="0 0 24 24"><path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2"/><path d="M7.5 8h6M7.5 12h6M7.5 16h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M15 14l4-4-4-4"/><path d="M19 10h-9a5 5 0 0 0 0 10h1"/></svg>',
    gauge: '<svg viewBox="0 0 24 24"><path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13" r="1.3" fill="currentColor"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    speakerOn: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><rect x="16" y="8" width="2.4" height="8" rx="1" fill="currentColor" stroke="none"/><rect x="19.6" y="8" width="2.4" height="8" rx="1" fill="currentColor" stroke="none"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    radio: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M7 9l10-5"/><circle cx="15.5" cy="15" r="2.5"/><path d="M6.5 13h4M6.5 17h4"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.8.8a4 4 0 0 1-2.3-2.3l.8-.8-1-2z"/></svg>'
  };
  const PRAYER_ICON = { fajr: 'stars', sunrise: 'sunrise', dhuhr: 'sun', asr: 'sun', maghrib: 'sunset', isha: 'moon' };

  /* ====================== الموقع وأوقات الصلاة ====================== */
  const DEVICE_TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Riyadh'; } catch (e) { return 'Asia/Riyadh'; } })();
  const RIYADH = window.CITIES[0];
  const DEFAULT_LOC = { name: RIYADH.name, lat: RIYADH.lat, lng: RIYADH.lng, country: 'SA', tz: 'Asia/Riyadh', source: 'default' };
  let loc = store.get('loc', null) || DEFAULT_LOC;
  let geoStatus = 'idle'; // idle | ask | locating | ok | denied | unavailable | timeout | unsupported | insecure
  const inApp = /FBAN|FBAV|Instagram|Snapchat|Line\/|TikTok|musical_ly|Twitter|WhatsApp|LinkedIn/i.test(navigator.userAgent);
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  function setLoc(l) { loc = l; store.set('loc', l); refreshAll(); if (notifyState().on) syncNotifySoon(); }

  function nearestCity(lat, lng) {
    let best = null, bd = Infinity;
    for (const c of window.CITIES) { const d = P.distanceKm(lat, lng, c.lat, c.lng); if (d < bd) { bd = d; best = c; } }
    return { city: best, km: bd };
  }

  async function placeName(lat, lng) {
    const near = nearestCity(lat, lng);
    if (near.km <= 20) return { name: near.city.name, country: near.city.country };
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5000);
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&localityLanguage=ar`, { signal: ctl.signal });
      clearTimeout(t);
      const j = await r.json();
      const name = j.city || j.locality || j.principalSubdivision;
      if (name) return { name, country: j.countryCode || near.city.country };
    } catch (e) { }
    if (near.km <= 60) return { name: 'قرب ' + near.city.name, country: near.city.country };
    return { name: 'موقعك الحالي', country: near.km < 400 ? near.city.country : '' };
  }

  function requestGPS(userInitiated) {
    if (!window.isSecureContext && location.hostname !== 'localhost') { geoStatus = 'insecure'; refreshAll(); return; }
    if (!('geolocation' in navigator)) { geoStatus = 'unsupported'; refreshAll(); return; }
    geoStatus = 'locating'; refreshAll();
    navigator.geolocation.getCurrentPosition(async pos => {
      const { latitude: lat, longitude: lng } = pos.coords;
      const prev = loc;
      // اعرض الأوقات فوراً بالإحداثيات، ثم حدّث الاسم
      const quick = nearestCity(lat, lng);
      geoStatus = 'ok';
      setLoc({ name: prev.source === 'gps' && P.distanceKm(lat, lng, prev.lat, prev.lng) < 3 ? prev.name : (quick.km <= 20 ? quick.city.name : 'جارٍ تحديد المدينة…'), lat, lng, country: quick.km < 400 ? quick.city.country : '', tz: DEVICE_TZ, source: 'gps', ts: Date.now() });
      const place = await placeName(lat, lng);
      if (loc.source === 'gps' && loc.lat === lat) setLoc({ ...loc, name: place.name, country: place.country || loc.country });
      if (userInitiated) toast('تم تحديث الأوقات حسب ' + place.name);
    }, err => {
      geoStatus = err.code === 1 ? 'denied' : err.code === 3 ? 'timeout' : 'unavailable';
      refreshAll();
      if (userInitiated && geoStatus === 'denied') openLocationSheet();
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: userInitiated ? 0 : 2 * 60 * 1000 });
  }

  let geoSuggest = null; // موقع جديد بعيد عن المدينة المختارة يدوياً
  async function geoPermission() {
    try { if (navigator.permissions) return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) { }
    return 'unknown';
  }
  // اختار مدينة بنفسه: لا نغيّرها، لكن إن كان الإذن ممنوحاً ووجدناه بعيداً عنها نقترح التحديث
  async function checkAwayFromManual() {
    if (loc.source !== 'manual' || (await geoPermission()) !== 'granted') return;
    navigator.geolocation.getCurrentPosition(async pos => {
      const { latitude: lat, longitude: lng } = pos.coords;
      if (P.distanceKm(lat, lng, loc.lat, loc.lng) < 25) { if (geoSuggest) { geoSuggest = null; refreshAll(); } return; }
      const place = await placeName(lat, lng);
      geoSuggest = { name: place.name }; refreshAll();
    }, () => { }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 });
  }
  async function initLocation() {
    const saved = store.get('loc', null);
    if (saved && saved.source === 'manual') { checkAwayFromManual(); return; }
    // نافذة «السماح بالموقع» تظهر تلقائياً مرة واحدة فقط في أول زيارة. الآيفون لا يحفظ الإذن للمواقع،
    // فلو طلبناه عند كل فتح لظهرت النافذة كل مرة. بعدها نستخدم الموقع المحفوظ، ونحدّثه بصمت إن كان الإذن ممنوحاً
    const perm = await geoPermission();
    if (perm === 'granted') { requestGPS(false); return; }
    if (saved && saved.source === 'gps') return;
    if (perm === 'denied') { geoStatus = 'denied'; refreshAll(); return; }
    if (store.get('geoAsked', false)) { geoStatus = 'ask'; refreshAll(); return; }
    store.set('geoAsked', true); requestGPS(false);
  }
  // عند الرجوع للموقع أو كل ١٥ دقيقة وهو مفتوح: نتحقق من الموقع من جديد
  async function recheckLocation(force) {
    if (loc.source === 'gps' && (force || Date.now() - (loc.ts || 0) > 5 * 60000)) { if ((await geoPermission()) === 'granted') requestGPS(false); }
    else if (loc.source === 'manual') checkAwayFromManual();
  }

  const fmtTime = (d, tz) => d ? new Intl.DateTimeFormat('ar-SA', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).format(d) : '—';
  const fmtGreg = (d, tz) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(d);
  const weekday = (d, tz) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz }).format(d));
  function fmtCountdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const pad = n => N(n).padStart(2, '٠');
    return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
  }

  function countdownWords(ms) {
    const total = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(total / 60), m = total % 60;
    const unit = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? N(n) + ' ' + few : N(n) + ' ' + many;
    const parts = [];
    if (h) parts.push(unit(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
    if (m) parts.push(unit(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'));
    return parts.length ? 'بعد ' + parts.join(' و') : 'خلال أقل من دقيقة';
  }

  function locLabel() {
    if (geoStatus === 'locating' && loc.source !== 'gps') return 'جارٍ تحديد موقعك…';
    return loc.name;
  }
  function geoNoteHTML() {
    if (loc.source === 'manual' && geoSuggest) return `<div class="geo-note"><span>يبدو أنك الآن في ${esc(geoSuggest.name)}، والأوقات المعروضة حسب ${esc(loc.name)}.</span><button class="btn sm" data-act="gps">حدّث حسب موقعي</button></div>`;
    if (loc.source === 'gps' && loc.tz && loc.tz !== DEVICE_TZ && geoStatus !== 'locating') return `<div class="geo-note"><span>يبدو أنك مسافر: توقيت جوالك تغيّر، والأوقات المعروضة حسب ${esc(loc.name)}.</span><button class="btn sm" data-act="gps">حدّث موقعي</button></div>`;
    if (loc.source === 'gps' || loc.source === 'manual') return '';
    if (geoStatus === 'locating' || geoStatus === 'idle') return '';
    const msg = {
      ask: 'الأوقات حالياً حسب الرياض. حدّد مدينتك مرة واحدة وتُحفظ.',
      denied: 'إذن الموقع مرفوض، فالأوقات حالياً حسب الرياض.',
      timeout: 'تعذّر تحديد موقعك، فالأوقات حالياً حسب الرياض.',
      unavailable: 'تعذّر تحديد موقعك، فالأوقات حالياً حسب الرياض.',
      unsupported: 'المتصفح لا يدعم تحديد الموقع، فالأوقات حالياً حسب الرياض.',
      insecure: 'تحديد الموقع يحتاج رابطاً آمناً (https).'
    }[geoStatus] || '';
    return `<div class="geo-note"><span>${msg}</span><button class="btn sm" data-act="loc-sheet">اختر مدينتك</button></div>`;
  }

  /* ====================== سنن هذا الوقت ====================== */
  function sunnahNow(now) {
    const t = P.forDay(loc, now), tz = loc.tz, items = [];
    const wd = weekday(now, tz); // 0 = الأحد
    const h = P.hijri(now, tz);
    const after = k => t[k] && now >= t[k];
    const before = k => t[k] && now < t[k];
    const add = (icon, title, sub, href) => items.push({ icon, title, sub, href });
    const friday = (wd === 5 && before('maghrib')) || (wd === 4 && after('maghrib'));
    if (friday) add('book', 'سورة الكهف', 'من قرأها يوم الجمعة أضاء له من النور ما بين الجمعتين', '#/mushaf?s=18&w=18');
    if (wd === 5 && after('asr') && before('maghrib')) add('heart', 'ساعة الإجابة', 'آخر ساعة بعد عصر الجمعة — ادعُ له فيها');
    if (friday) add('heart', 'الإكثار من الصلاة على النبي ﷺ', 'في ليلة الجمعة ويومها', '#/tasbeeh?p=8');
    if (after('fajr') && before('dhuhr')) {
      add('sun', 'أذكار الصباح', 'حصنك اليومي', '#/adhkar?c=morning');
      if (t.sunrise && now >= new Date(t.sunrise.getTime() + 15 * 60000) && now < new Date(t.dhuhr.getTime() - 10 * 60000)) add('sunrise', 'صلاة الضحى', 'تجزئ عن الصدقة على كل مفصل — ركعتان فأكثر');
    } else if (after('asr') && before('maghrib')) {
      add('sunset', 'أذكار المساء', 'من العصر إلى المغرب', '#/adhkar?c=evening');
    } else if (after('maghrib') && before('isha')) {
      add('sunset', 'أذكار المساء', 'ما زال وقتها', '#/adhkar?c=evening');
    } else if (after('isha') || before('fajr')) {
      add('book', 'سورة الملك', '«هي المانعة، تنجي من عذاب القبر»', '#/mushaf?s=67&w=67');
      add('moon', 'أذكار النوم والوتر', 'اختم يومك بالذكر وصلاة الوتر', '#/adhkar?c=sleep');
    } else if (after('dhuhr') && before('asr')) {
      add('mosque', 'أذكار بعد الصلاة', 'التسبيح والتحميد والتكبير ٣٣', '#/adhkar?c=prayer');
    }
    const tomorrowFast = (wd === 0 || wd === 3) && after('maghrib');
    if (tomorrowFast) add('fast', 'صيام الغد', wd === 0 ? 'غداً الإثنين — تُعرض فيه الأعمال' : 'غداً الخميس — تُعرض فيه الأعمال');
    if (h.day >= 12 && h.day <= 14 && after('maghrib')) add('moon', 'الأيام البيض', 'صيام ١٣ و١٤ و١٥ من الشهر الهجري');
    if (!items.length) add('heart', 'ادعُ له', 'دعوةٌ في ظهر الغيب أعظم ما يُهدى للمؤمن', '#/duas');
    return items.slice(0, 3);
  }

  /* ====================== المكوّنات ====================== */
  function prayerHero(full) {
    const now = new Date();
    const nx = P.next(loc, now), t = withNextFajr(P.forDay(loc, now), nx);
    const shown = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const h = P.hijri(now, loc.tz);
    return `
    <section class="sea fade-in" aria-label="أوقات الصلاة">
      <div class="sea-top">
        <span>${full ? 'الصلاة القادمة' : 'أوقات الصلاة'}</span>
        <button class="loc-pill" data-act="loc-sheet" aria-label="تغيير الموقع">${ICON.pin}<span data-bind="loc">${esc(locLabel())}</span></button>
      </div>
      <p class="next-label center">تبقّى على أذان <b data-bind="next-name">${pName(nx.key, nx.at)}</b></p>
      <p class="countdown center" data-countdown aria-live="off">${fmtCountdown(nx.at - now)}</p>
      <p class="countdown-words" data-countdown-words>${countdownWords(nx.at - now)}</p>
      <p class="next-time center num" data-bind="next-time">${fmtTime(nx.at, loc.tz)}</p>
      <div class="dates"><span>${esc(h.text)}</span><span>•</span><span>${fmtGreg(now, loc.tz)}</span></div>
      ${full ? '' : `<div class="mini-times">${shown.map(k => `<div class="${nx.key === k ? 'now' : ''}">${pName(k, t[k])}<b class="num">${fmtTime(t[k], loc.tz).replace(/\s?[صم]$/, '')}</b></div>`).join('')}</div>`}
      ${geoNoteHTML()}
      <button class="notify-btn ${notifyState().on ? 'on' : ''}" data-act="notify-sheet">${ICON.bell}<span>${notifyState().on ? 'تنبيهات الأذان مفعّلة — تعديل' : 'فعّل تنبيهات الأذان'}</span></button>
    </section>`;
  }

  function sectionDivider(plain) { return plain ? '<div class="divider plain" aria-hidden="true"></div>' : `<div class="divider" aria-hidden="true">${ICON.orn}</div>`; }

  function shareCard() {
    return `
    <section class="card center">
      <h2>شارك الصفحة</h2>
      <p class="muted small">الدالّ على الخير كفاعله — شارك الصفحة لتعمّ الفائدة.</p>
      <div class="share-btns">
        <a class="btn gold-btn" href="#/card">${ICON.image} شارك كصورة</a>
        <button class="btn" data-act="share">${ICON.share} مشاركة</button>
        <a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('مكتبة ' + S.name + ' رحمه الله\nصدقة جارية: علمٌ يُنتفع به، وأجرٌ نرجو أن يمتدّ إليه.\n' + location.origin + location.pathname)}">${ICON.whatsapp} واتساب</a>
      </div>
      <div class="divider" aria-hidden="true">${ICON.orn}</div>
      <h3>أضِف الصفحة كتطبيق على جوالك</h3>
      <div id="installArea"></div>
      <div class="chips" style="justify-content:center;margin-top:10px">
        <button class="chip ${isIOS ? 'active' : ''}" data-install="ios">آيفون</button>
        <button class="chip ${!isIOS ? 'active' : ''}" data-install="android">أندرويد</button>
      </div>
      <ol class="install-steps" style="text-align:start" id="installSteps">${installSteps(isIOS ? 'ios' : 'android')}</ol>
    </section>`;
  }
  function installSteps(k) {
    return k === 'ios'
      ? '<li>افتح الصفحة في متصفح Safari.</li><li>اضغط زر المشاركة ' + ICON.iosShare + ' أسفل الشاشة.</li><li>اختر «إضافة إلى الشاشة الرئيسية».</li><li>اضغط «إضافة».</li>'
      : '<li>افتح الصفحة في متصفح Chrome.</li><li>اضغط قائمة النقاط ' + ICON.dotsV + ' في الأعلى.</li><li>اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</li><li>اضغط «إضافة».</li>';
  }

  /* ====================== الصفحات ====================== */
  const pages = {};

  pages.home = () => {
    const items = sunnahNow(new Date());
    return `
    <header class="hero fade-in">
      <h1>مكتبة ${esc(S.name)}</h1>
      <p class="rahimahu">رحمه الله وأسكنه فسيح جناته</p>
      <p class="ayah">${S.ayah}</p>
    </header>
    <div class="stack" style="margin-top:22px">
      <div data-region="hero">${prayerHero(false)}</div>
      <a class="feature-link" href="#/duas">${ICON.heart}<span><h3>ادعُ له</h3><p>دعوةٌ في ظهر الغيب أعظم ما يُهدى للمؤمن</p></span>${ICON.chev}</a>
      <div data-region="post">${postCardHTML(store.get('activePost', null))}</div>
      <section class="card" data-region="sunnah">
        <h2 style="font-size:21px;margin-bottom:12px">سنن هذا الوقت</h2>
        ${items.map(i => `<${i.href ? `a href="${i.href}" ${i.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}` : 'div'} class="sunnah-item"><span class="ico">${ICON[i.icon]}</span><span><b>${i.title}</b><span>${i.sub}</span></span></${i.href ? 'a' : 'div'}>`).join('')}
      </section>
      <nav class="tiles" aria-label="الأقسام">
        <a class="tile" href="#/quran">${ICON.book}القرآن</a>
        <a class="tile" href="#/adhkar">${ICON.sun}الأذكار</a>
        <a class="tile" href="#/tasbeeh">${ICON.beads}المسبحة</a>
      </nav>
      <section class="sea donate">
        <p class="gold" style="margin:0;color:var(--on-sea-accent)">صدقة جارية</p>
        <h2 style="color:#fbf6ec">أثرٌ يبقى، وأجرٌ يمتد</h2>
        <p class="small" style="opacity:.9;margin:6px 0 0">ساهم في صدقة جارية يجري أجرها ما بقي الناس ينتفعون بها.</p>
        <div class="box"><b>صدقة جارية للوالد ${esc(S.name)}<br>رحمه الله</b><div class="small" style="opacity:.75">${esc(S.donateLabel)}</div></div>
        <div class="donate-options">
          <a class="donate-opt" href="${S.waterUrl}" target="_blank" rel="noopener">${ICON.drop}<b>سقيا الماء</b><span>تبرّع الآن</span></a>
          <a class="donate-opt" href="${S.mosqueUrl}" target="_blank" rel="noopener">${ICON.mosque}<b>العناية بالمساجد</b><span>تبرّع الآن</span></a>
        </div>
      </section>
    </div>
    ${sectionDivider(true)}
    <blockquote class="center" style="margin:0">
      <p style="font-family:var(--font-display);font-size:22px;line-height:2;color:var(--primary);margin:0">«اللهم اجعل قبره روضةً من رياض الجنة»</p>
    </blockquote>
    ${sectionDivider(true)}
    ${shareCard()}
    <p class="foot">صدقة جارية للوالد ${esc(S.name)} — رحمه الله<br>
    <button class="link-btn" data-act="intro">عن الصفحة</button></p>`;
  };

  pages.prayer = () => {
    const now = new Date();
    const t = P.forDay(loc, now), nx = P.next(loc, now);
    const q = Math.round(P.qibla(loc.lat, loc.lng));
    return `
    <div class="page-head"><h2>الصلاة</h2><p class="muted small">أوقات دقيقة حسب موقعك — تُحسب على جهازك وتعمل بدون إنترنت</p></div>
    <div class="stack">
      <div data-region="hero">${prayerHero(true)}</div>
      <section class="card times-list" data-region="times">${timesList(t, nx, now)}</section>
      <p class="rawatib-note"><b>السنن الرواتب المؤكّدة ${N(12)} ركعة</b>«ما من عبدٍ مسلمٍ يصلّي لله كلَّ يومٍ ثنتي عشرة ركعةً تطوّعاً غير فريضةٍ إلا بنى الله له بيتاً في الجنة»<small>رواه مسلم (٧٢٨)</small></p>
      <section class="card">
        <div class="row between"><h3>${ICON.pin.replace('<svg', '<svg style="color:var(--gold);vertical-align:middle"')} الموقع</h3><span class="xs muted">طريقة الحساب: ${t.methodLabel}</span></div>
        <p style="margin:8px 0 2px"><b data-bind="loc">${esc(locLabel())}</b></p>
        <p class="xs muted" style="margin:0" data-bind="loc-src">${loc.source === 'gps' ? 'محفوظ من موقع جوالك. إذا سافرت اضغط «حدّث حسب موقعي»' : loc.source === 'manual' ? 'مدينة اخترتها بنفسك' : 'افتراضي — لم يُحدَّد موقعك بعد'}</p>
        <div class="row" style="margin-top:14px;flex-wrap:wrap">
          <button class="btn sm" data-act="gps">${ICON.gps} حدّث حسب موقعي</button>
          <button class="btn sm ghost" data-act="loc-sheet">اختيار مدينة</button>
        </div>
      </section>
      <section class="card">
        <h3>اتجاه القبلة</h3>
        <div class="qibla" style="margin-top:12px">
          <div class="dial" id="dial"><span class="n">ش</span><div class="rose" id="rose"><div class="needle" style="transform:rotate(${q}deg)"></div></div><span class="dot"></span></div>
          <div>
            <p style="margin:0">القبلة على <b class="num">${N(q)}°</b> من الشمال باتجاه عقارب الساعة.</p>
            <button class="btn sm ghost" style="margin-top:10px" data-act="compass">تفعيل البوصلة</button>
            <p class="xs muted" id="compassNote" style="margin:6px 0 0"></p>
          </div>
        </div>
      </section>
      <section>
        <h3 style="margin-bottom:4px">سنن أخرى يومية</h3>
        <p class="small muted" style="margin:0 0 10px">غير مرتبطة بصلاة مفروضة بعينها</p>
        <div class="card times-list">${window.DAILY_SUNNAH.map(d => sunnahRow(d.id, 'time-row', `<span class="name">${ICON[d.icon]}<span>${d.name}<small>${d.sum}</small></span></span>`, d.items)).join('')}</div>
      </section>
    </div>`;
  };
  // بعد العشاء يكون الفجر القادم فجر الغد، فنعرض وقته هو بدل فجر اليوم الذي مضى
  // بعد العشاء تُعرض أوقات الغد كلها (منتصف الليل والثلث الأخير لا يتغيران إلا بعد الفجر)
  // الظهر يوم الجمعة يظهر باسم «الجمعة»
  const isFri = d => !!d && weekday(d, loc.tz) === 5;
  const pName = (k, at) => k === 'dhuhr' && isFri(at) ? 'الجمعة' : P.NAMES[k];
  function withNextFajr(t, nx) { return (nx.key === 'fajr' && t.isha && nx.at > t.isha) ? P.forDay(loc, new Date(nx.at.getTime())) : t; }
  function timesList(t, nx, now) {
    t = withNextFajr(t, nx);
    return P.ORDER.map(k => {
      const info = window.PRAYER_SUNNAH[k === 'dhuhr' && isFri(t[k]) ? 'jumuah' : k];
      const cls = `time-row ${nx.key === k && t[k] && t[k] > now ? 'next' : ''} ${t[k] && t[k] <= now ? 'passed' : ''}`;
      const name = `<span class="name">${ICON[PRAYER_ICON[k]]}<span>${pName(k, t[k])}<span class="badge">القادمة</span>${info ? `<small>${info.sum}</small>` : ''}</span></span><span class="t">${fmtTime(t[k], loc.tz)}</span>`;
      return info ? sunnahRow(k, cls, name, info.items) : `<div class="${cls}">${name}</div>`;
    }).join('') + nightRows(now);
  }
  // صف يفتح تفاصيل السنّة تحته. يبقى مفتوحاً عند تحديث الصفحة التلقائي
  let openSunnah = '';
  const sunnahRow = (id, cls, name, items) => `<button class="${cls} more" data-sunnah="${id}" aria-expanded="${openSunnah === id}" aria-controls="sn-${id}">${name}${ICON.chevDown}</button>
      <div class="sunnah-more" id="sn-${id}" ${openSunnah === id ? '' : 'hidden'}>${items.map(i => `<div><p class="sn-h"><b>${i.t}</b><span class="sn-tag ${i.sure ? 'sure' : ''}">${i.sure ? 'مؤكّدة' : 'مستحبّة'}</span></p>${i.at ? `<p class="sn-at">${i.at}</p>` : ''}<p class="sn-q">${i.q}</p><p class="xs muted">${i.s}</p></div>`).join('')}</div>`;
  function toggleSunnah(id) {
    openSunnah = openSunnah === id ? '' : id;
    $$('[data-sunnah]').forEach(b => {
      const on = b.dataset.sunnah === openSunnah;
      b.setAttribute('aria-expanded', on); $('#sn-' + b.dataset.sunnah).hidden = !on;
    });
  }
  function nightRows(now) {
    const n = P.night(loc, now);
    // منتصف الليل لحظة: يبهت بعد مروره. الثلث الأخير فترة تمتد لأذان الفجر: يظهر «الآن» طوالها
    const lastThirdNow = now >= n.lastThird && now < n.end;
    const row = (icon, name, at, state) => `
      <div class="time-row ${state}">
        <span class="name">${ICON[icon]}${name}${state === 'next' ? '<span class="badge">الآن</span>' : ''}</span>
        <span class="t">${fmtTime(at, loc.tz)}</span>
      </div>`;
    return row('moon', 'منتصف الليل', n.midnight, n.midnight <= now ? 'passed' : '')
      + row('stars', 'الثلث الأخير من الليل', n.lastThird, lastThirdNow ? 'next' : n.end <= now ? 'passed' : '');
  }

  // النص متصل كصفحة المصحف: نجمة بين الأدعية، و«اللهم» ملوّنة، والصلاة على النبي ﷺ في سطر وحدها
  function khatmDuaHTML() {
    const star = '<svg class="k-star" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14"/><rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="3"/></svg>';
    const d = window.KHATM_DUA.map(p => p.replace(/\.$/, '').replace(/اللَّهُمَّ|^رَبَّنَا/g, '<b>$&</b>'));
    return `<p>${d.slice(0, -1).map((p, i) => i < d.length - 2 ? p.replace(/\S+$/, `<span class="k-end">$& ${star}</span>`) : p).join(' ')}</p><p>${d[d.length - 1]}</p>`;
  }
  // يُفتح بعد صفحة ٦٠٤، أو عند اكتمال الأجزاء الثلاثين (done)
  pages.khatma = (params) => `
    <div class="page-head">${params.done ? `<div class="khatm-done"><h2>تقبّل الله منك</h2><p class="muted">أتممت ختم القرآن الكريم، جعله الله شفيعاً لك ونوراً</p></div>` : '<h2>دعاء ختم القرآن</h2>'}</div>
    <div class="stack">
      <section class="card khatm-dua">
        ${params.done ? '<h3 class="center">دعاء ختم القرآن</h3>' : ''}
        ${khatmDuaHTML()}
      </section>
      <p class="khatm-note"><span>من جوامع الدعاء، ولم يثبت عن الرسول ﷺ</span> <span>دعاءٌ مخصوصٌ للختمة، فادعُ بما شئت.</span></p>
      <div class="khatm-btns">
        <button class="btn" data-act="khatm-copy">نسخ الدعاء</button>
        ${params.done ? '<a class="btn ghost" href="#/quran">رجوع للقرآن</a>' : '<a class="btn ghost" href="#/mushaf?p=604">رجوع للمصحف</a>'}
      </div>
      ${params.done ? '' : '<a class="khatm-new" href="#/mushaf?p=1">ابدأ من سورة الفاتحة</a>'}
    </div>`;

  pages.quran = () => {
    const juz = store.get('juz', []), khatmat = store.get('khatmat', 0);
    const mPageNow = store.get('mushafPage', null), mSurahNow = store.get('mushafPageSurah', null), mMarkNow = store.get('mushafMark', null);
    return `
    <div class="page-head"><h2>القرآن الكريم</h2></div>
    <a class="radio-link" href="${S.radioUrl}" target="_blank" rel="noopener">${ICON.radio}<span><b>إذاعة القرآن الكريم</b><small>بث مباشر</small></span><span class="live-dot" aria-hidden="true"></span></a>
    <div class="stack">
      ${mPageNow ? `<a class="feature-link" href="#/mushaf?p=${mPageNow}">${ICON.book}<span><h3>أكمل القراءة</h3><p>صفحة ${N(mPageNow)}${mSurahNow ? ' — سورة ' + window.SURAHS[mSurahNow - 1] : ''}</p></span>${ICON.chev}</a>` : `<a class="feature-link" href="#/mushaf?p=1">${ICON.book}<span><h3>افتح المصحف</h3><p>مصحف المدينة — يعمل بدون إنترنت</p></span>${ICON.chev}</a>`}
      ${mMarkNow ? `<a class="feature-link" href="#/mushaf?p=${mMarkNow.p}">${BOOKMARK}<span><h3>العلامة</h3><p>${ayahLabel(mMarkNow.k)}</p></span>${ICON.chev}</a>` : ''}
      <section>
        <h3 style="margin-bottom:10px">سور مختارة</h3>
        <div class="surah-grid featured">${window.FEATURED_SURAHS.map(f => surahLink(f.n, f.why, true)).join('')}</div>
      </section>
      <section class="card">
        <div class="row between"><h3>ختمة القرآن</h3><span class="small muted">الختمات المكتملة: <b class="num">${N(khatmat)}</b></span></div>
        <p class="small muted" style="margin:4px 0 12px">اضغط على رقم الجزء لقراءته، أو لتحديده جزءاً مقروءاً.</p>
        <div class="progress" style="margin-bottom:12px"><i style="width:${juz.length / 30 * 100}%"></i></div>
        <div class="juz-grid">${Array.from({ length: 30 }, (_, i) => `<button class="juz ${juz.includes(i + 1) ? 'done' : ''}" data-juz="${i + 1}" aria-label="الجزء ${i + 1}">${N(i + 1)}</button>`).join('')}</div>
        ${juz.length ? `<button class="btn ghost block" style="margin-top:14px" data-act="khatma-reset">${ICON.reset} ابدأ ختمة جديدة</button>` : ''}
      </section>
      <section>
        <h3 style="margin-bottom:10px">فهرس السور</h3>
        <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input class="field" id="surahSearch" type="search" placeholder="ابحث عن سورة…" aria-label="ابحث عن سورة"></div>
        <div class="surah-grid" id="surahList" style="margin-top:12px">${window.SURAHS.map((_, i) => surahLink(i + 1)).join('')}</div>
      </section>
    </div>`;
  };
  // نسبة آيات السورة الواقعة في أجزاء مقروءة (٠–١٠٠)
  let SURAH_JUZ = null;
  function surahJuzMap() {
    if (SURAH_JUZ) return SURAH_JUZ;
    const starts = window.JUZ_STARTS, ay = window.SURAH_AYAHS;
    SURAH_JUZ = ay.map((count, si) => {
      const s = si + 1, per = {};
      for (let a = 1; a <= count; a++) {
        let j = 0;
        while (j + 1 < starts.length && (starts[j + 1][0] < s || (starts[j + 1][0] === s && starts[j + 1][1] <= a))) j++;
        per[j + 1] = (per[j + 1] || 0) + 1;
      }
      return per;
    });
    return SURAH_JUZ;
  }
  function surahReadPct(n) {
    const done = store.get('juz', []); if (!done.length) return 0;
    const per = surahJuzMap()[n - 1], total = window.SURAH_AYAHS[n - 1];
    let read = 0; for (const j in per) if (done.includes(+j)) read += per[j];
    return Math.round(read / total * 100);
  }
  function surahLink(n, why, side) {
    const pct = surahReadPct(n);
    return `<a class="surah ${pct >= 100 ? 'read-full' : pct ? 'read-part' : ''}" style="--p:${pct}%" title="${pct ? 'مقروء ' + pct + '٪' : ''}" href="#/mushaf?s=${n}${side ? '&w=' + n : ''}" data-surah="${n}" data-name="${window.SURAHS[n - 1]}"><span class="no">${N(n)}</span><span><b>${window.SURAHS[n - 1]}</b>${why ? `<small>${why}</small>` : ''}</span></a>`;
  }

  function defaultAdhkarCat() {
    const now = new Date(), t = P.forDay(loc, now);
    if (now >= t.fajr && now < t.asr) return 'morning';
    if (now >= t.asr && now < new Date(t.isha.getTime() + 60 * 60000)) return 'evening';
    return 'sleep';
  }
  const todayKey = () => P.ymdIn(new Date(), loc.tz);
  function adhkarState(cat) {
    const k = todayKey(), key = `adhkar:${cat}`, saved = store.get(key, null);
    const items = window.ADHKAR[cat].items;
    if (saved && saved.d === `${k.y}-${k.m}-${k.d}` && saved.r.length === items.length) return saved;
    return { d: `${k.y}-${k.m}-${k.d}`, r: items.map(i => i.n) };
  }
  pages.adhkar = (params) => {
    const cat = window.ADHKAR[params.c] ? params.c : defaultAdhkarCat();
    const st = adhkarState(cat), items = window.ADHKAR[cat].items;
    const total = items.reduce((a, i) => a + i.n, 0), left = st.r.reduce((a, b) => a + b, 0);
    return `
    <div class="page-head"><h2>الأذكار</h2><p class="muted small">اضغط على الذكر للعدّ — يُحفظ تقدّمك لليوم</p></div>
    ${dhikrButtonHTML()}
    <div class="chips" role="tablist">${Object.entries(window.ADHKAR).map(([k, v]) => `<a role="tab" aria-selected="${k === cat}" class="chip ${k === cat ? 'active' : ''}" href="#/adhkar?c=${k}">${v.label}</a>`).join('')}</div>
    <div class="row between" style="margin:12px 0 6px"><span class="small muted"><span data-bind="adhkar-done">${N(items.filter((_, i) => st.r[i] === 0).length)}</span> من ${N(items.length)}</span><button class="link-btn" data-act="adhkar-reset" data-cat="${cat}">${'إعادة'}</button></div>
    ${cat === 'ruqyah' ? playerCardHTML() : ''}
    ${cat === 'morning' || cat === 'evening' ? speakBtnHTML(cat) : ''}
    ${window.ADHKAR[cat].note ? `<p class="adhkar-note small">${window.ADHKAR[cat].note}</p>` : ''}
    <div class="progress"><i data-bind="adhkar-bar" style="width:${(1 - left / total) * 100}%"></i></div>
    <div class="focus-toggle"><span><b>عرض ذكر واحد بخط كبير</b><span class="small muted" style="display:block">ينتقل تلقائياً للذكر التالي</span></span><button class="switch" role="switch" aria-checked="${focusOn()}" aria-label="عرض ذكر واحد" data-act="focus-toggle"></button></div>
    <div class="stack ${focusOn() ? 'focus-mode' : ''}" style="margin-top:16px" data-cat="${cat}">
      ${items.map((it, i) => `
      <article class="card dhikr ${st.r[i] === 0 ? 'done' : ''} ${i === st.r.findIndex(x => x > 0) ? 'current' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="ذكر ${i + 1}، المتبقي ${st.r[i]}">
        ${it.title ? `<div class="title">${it.title}</div>` : ''}
        <p class="text ${it.t.includes('﴿') ? 'q' : ''}">${it.t}</p>
        ${it.f ? `<p class="fadl">${it.f}</p>` : ''}
        <div class="counter"><span class="small muted">${it.n > 1 ? `التكرار ${N(it.n)} مرات` : 'مرة واحدة'}</span><span class="counter-actions"><button class="undo-btn" data-act="dhikr-undo" aria-label="تراجع" title="تراجع" ${i === 0 && st.r[i] === it.n ? 'hidden' : ''}>${ICON.undo}</button><span class="count-btn" data-count>${st.r[i] === 0 ? ICON.check : N(st.r[i])}</span></span></div>
        ${hapHTML()}
      </article>`).join('')}
      <div class="card done-banner" data-bind="adhkar-finish" ${left === 0 ? '' : 'hidden'}>
        <div class="big">${ICON.heartFill}</div><h3>تقبّل الله منك</h3><p class="muted small">جعلها الله في ميزان حسناتك</p>
      </div>
    </div>`;
  };

  pages.tasbeeh = (params) => {
    const st = store.get('tasbeeh', { p: 0, target: 33, c: 0, rounds: 0, total: 0 });
    if (params.p != null && window.TASBEEH[+params.p]) { st.p = +params.p; st.c = 0; st.rounds = 0; store.set('tasbeeh', st); }
    return `
    <div class="page-head"><h2>المسبحة</h2><p class="muted small">اضغط على الدائرة للتسبيح</p></div>
    <div class="tasbeeh-stage">
      <select class="field" id="tPhrase" aria-label="الذكر">${window.TASBEEH.map((p, i) => `<option value="${i}" ${i === st.p ? 'selected' : ''}>${p}</option>`).join('')}</select>
      <div class="tasbeeh-phrase" id="tText">${window.TASBEEH[st.p]}</div>
      <div class="bead-wrap">${hapHTML('bead')}<button class="bead-btn" id="bead" aria-label="سبّح">
        <svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" id="ring" cx="50" cy="50" r="46" stroke-dasharray="289" stroke-dashoffset="289"/></svg>
        <span><span class="c" id="tCount">${N(st.c)}</span><span class="of" id="tOf" style="display:block">${st.target ? 'من ' + N(st.target) : 'بلا حد'}</span></span>
      </button></div>
      <div class="chips" style="justify-content:center">${[33, 100, 1000, 0].map(n => `<button class="chip ${st.target === n ? 'active' : ''}" data-target="${n}">${n ? N(n) : '∞'}</button>`).join('')}</div>
      <div class="stat"><div>الدورات<b id="tRounds">${N(st.rounds)}</b></div><div>مجموع تسبيحك<b id="tTotal">${N(st.total)}</b></div></div>
      <button class="btn ghost sm" data-act="t-reset">${ICON.reset} تصفير العدّاد</button>
    </div>`;
  };

  pages.duas = () => {
    const count = store.get('duaCount', 0);
    return `
    <div class="page-head"><h2>ادعُ له</h2><p class="muted small">دعوةٌ في ظهر الغيب أعظم ما يُهدى للمؤمن</p></div>
    <div class="stack">
      <section class="card dua-counter">
        <div><b>دعوتَ له</b><div class="small muted"><span class="num" id="duaCount">${N(count)}</span> مرة من هذا الجهاز</div></div>
        <button class="btn heart-btn" data-act="dua-plus">${ICON.heart} دعوتُ له</button>
      </section>
      <h3 class="dua-group">من القرآن والسنة</h3>
      ${duaCards(d => !d.g)}
      <h3 class="dua-group">أدعية عامة للأموات</h3>
      <p class="small muted" style="margin:-6px 0 0">أدعية صحيحة المعنى يُدعى بها للميت، وليست أحاديث بلفظها.</p>
      ${duaCards(d => d.g)}
    </div>`;
  };
  function duaCards(filter) {
    return window.DUAS.map((d, i) => filter(d) ? `
      <article class="card dua">
        <p class="text">${esc(d.t)}</p>
        <div class="meta"><span class="src">${d.s ? esc(d.s) : ''}</span>
          <span class="acts"><button data-copy="${i}" aria-label="نسخ الدعاء">${ICON.copy}<span>نسخ</span></button><button data-share-dua="${i}" aria-label="مشاركة الدعاء">${ICON.share}<span>مشاركة</span></button><a href="#/card?t=dua&i=${i}" class="act-link" aria-label="مشاركة الدعاء كصورة">${ICON.image}<span>صورة</span></a></span>
        </div>
      </article>` : '').join('');
  };

  /* ====================== المشغّل الصوتي (الرقية وأذكار الصباح والمساء) — يستمر بين الصفحات وفي الخلفية ====================== */
  const TRACKS = {
    ruqyah: { src: S.ruqyahAudio, title: 'الرقية الشرعية', dur: S.ruqyahDuration, cat: 'ruqyah' },
    morning: { src: 'audio/morning.m4a', title: 'أذكار الصباح', dur: 239, cat: 'morning' },
    evening: { src: 'audio/evening.m4a', title: 'أذكار المساء', dur: 220, cat: 'evening' }
  };
  const player = { a: null, track: null, closed: false };
  const fmtDur = s => { s = Math.max(0, Math.floor(s || 0)); const p = n => N(n).padStart(2, '٠'); return `${p(Math.floor(s / 60))}:${p(s % 60)}`; };
  function audioEl(track) {
    track = track || player.track || 'ruqyah';
    if (!player.a) {
      const a = new Audio(); a.preload = 'none';
      ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'waiting', 'playing'].forEach(ev => a.addEventListener(ev, updatePlayerUI));
      a.addEventListener('ended', () => { a.currentTime = 0; });
      player.a = a;
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.setActionHandler('play', () => player.a.play());
          navigator.mediaSession.setActionHandler('pause', () => player.a.pause());
          navigator.mediaSession.setActionHandler('seekbackward', () => seekBy(-15));
          navigator.mediaSession.setActionHandler('seekforward', () => seekBy(15));
          navigator.mediaSession.setActionHandler('seekto', d => { player.a.currentTime = d.seekTime; });
        } catch (e) { }
      }
    }
    if (player.track !== track) {
      player.a.pause(); player.a.src = TRACKS[track].src; player.track = track;
      if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: TRACKS[track].title, artist: 'مكتبة ' + S.name, artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch (e) { } }
      const mt = $('#miniPlayer .mini-title'); if (mt) { mt.href = '#/adhkar?c=' + TRACKS[track].cat; $('b', mt).textContent = TRACKS[track].title; }
    }
    return player.a;
  }
  const RATES = [1, 1.5, 2];
  const curRate = () => { const r = +store.get('audioRate', 1); return RATES.includes(r) ? r : 1; };
  const rateLabel = () => '×' + N(curRate());
  const rateBtnHTML = () => `<button class="rate-btn" data-act="track-rate" aria-label="سرعة التشغيل ${rateLabel()}">${ICON.gauge}<span>${rateLabel()}</span></button>`;
  function cycleRate() {
    const next = RATES[(RATES.indexOf(curRate()) + 1) % RATES.length];
    store.set('audioRate', next);
    if (player.a) { player.a.playbackRate = next; player.a.defaultPlaybackRate = next; }
    $$('[data-act="track-rate"]').forEach(b => { $('span', b).textContent = rateLabel(); b.setAttribute('aria-label', 'سرعة التشغيل ' + rateLabel()); });
    toast('سرعة التشغيل ' + rateLabel());
  }
  function togglePlay(track) {
    track = track || 'ruqyah';
    if (M.playKey) mStop();
    const switching = player.track !== track;
    const a = audioEl(track); player.closed = false;
    a.defaultPlaybackRate = curRate(); a.playbackRate = curRate();
    if (a.paused || switching) a.play().then(() => { a.playbackRate = curRate(); }).catch(() => toast('تعذّر التشغيل — تحقق من الإنترنت'));
    else a.pause();
    updatePlayerUI();
  }
  const curDur = () => (player.a && isFinite(player.a.duration) && player.a.duration) || (player.track ? TRACKS[player.track].dur : S.ruqyahDuration);
  function seekBy(d) { const a = audioEl(); a.currentTime = Math.max(0, Math.min(curDur(), a.currentTime + d)); updatePlayerUI(); }
  function closePlayer() { if (player.a) { player.a.pause(); player.a.currentTime = 0; } player.closed = true; updatePlayerUI(); }
  function playerCardHTML() {
    return `<div class="audio-card" data-track="ruqyah">
      <button class="play-btn" data-act="player-toggle" data-track="ruqyah" aria-label="تشغيل الرقية"></button>
      <div class="audio-info">
        <b>استمع للرقية الشرعية</b>
        <input type="range" min="0" max="1000" value="0" data-player-seek aria-label="موضع التشغيل">
        <span class="audio-times">
          <span data-player-cur>٠٠:٠٠</span>
          <span class="audio-ctl"><span class="skip-group dark" role="group" aria-label="تقديم وترجيع ١٥ ثانية"><button data-act="player-fwd" aria-label="تقديم ١٥ ثانية">+</button><span class="skip-num">${N(15)}</span><button data-act="player-back" aria-label="ترجيع ١٥ ثانية">−</button></span>${rateBtnHTML()}</span>
          <span data-player-dur>${fmtDur(S.ruqyahDuration)}</span>
        </span>
      </div>
    </div>`;
  }
  // زر السماعة لأذكار الصباح والمساء: ضغطة تشغّل، وضغطة توقف
  function speakBtnHTML(cat) {
    return `<div class="speak-row"><button class="speak-btn" data-act="player-toggle" data-track="${cat}" aria-label="استمع إلى ${TRACKS[cat].title}"></button><span class="speak-label" data-speak-label="${cat}">استمع</span><span class="speak-skip"><span class="skip-group" role="group" aria-label="تقديم وترجيع ١٥ ثانية"><button data-act="track-seek" data-track="${cat}" data-d="15" aria-label="تقديم ١٥ ثانية">+</button><span class="skip-num">${N(15)}</span><button data-act="track-seek" data-track="${cat}" data-d="-15" aria-label="ترجيع ١٥ ثانية">−</button></span>${rateBtnHTML()}</span></div>`;
  }
  function updatePlayerUI() {
    const a = player.a, playing = a && !a.paused, track = player.track;
    const dur = curDur(), cur = a ? a.currentTime : 0;
    $$('[data-act="player-toggle"]').forEach(b => {
      const t = b.dataset.track || 'ruqyah', on = playing && t === track;
      if (b.classList.contains('speak-btn')) { b.innerHTML = on ? ICON.speakerOn : ICON.speaker; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'إيقاف الاستماع' : 'استمع إلى ' + TRACKS[t].title); }
      else { b.innerHTML = on ? ICON.pause : ICON.play; b.setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'تشغيل'); }
    });
    $$('[data-speak-label]').forEach(e => { const on = playing && e.dataset.speakLabel === track; e.textContent = on ? fmtDur(cur) : 'استمع'; });
    const card = $('.audio-card');
    if (card) {
      const mine = track === 'ruqyah', c = mine ? cur : 0, d = mine ? dur : S.ruqyahDuration;
      $$('[data-player-cur]', card).forEach(e => e.textContent = fmtDur(c));
      $$('[data-player-dur]', card).forEach(e => e.textContent = fmtDur(d));
      $$('[data-player-seek]', card).forEach(e => { if (document.activeElement !== e) e.value = Math.round(c / d * 1000); });
    }
    $$('#miniPlayer [data-player-cur]').forEach(e => e.textContent = fmtDur(cur));
    $$('[data-player-bar]').forEach(e => e.style.width = (cur / dur * 100) + '%');
    const pageCat = route.name === 'adhkar' && $('[data-cat]') ? $('[data-cat]').dataset.cat : null;
    const showMini = a && !player.closed && (playing || cur > 0) && pageCat !== (track && TRACKS[track].cat);
    $('#miniPlayer').hidden = !showMini;
    document.body.classList.toggle('has-mini', !!showMini);
    if ('mediaSession' in navigator && a) { try { navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) { } }
  }

  /* ====================== تنبيهات الأذان والأذكار ====================== */
  const NOTIFY_DEFAULT = { prayers: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], offsets: [0], morning: true, evening: true, kahf: true, night: false };
  const DHIKR_DEFAULT = { on: false, every: 3, from: 8, to: 22, types: ['tasbih', 'tahmid', 'salawat'], custom: [], hajj: true };
  function notifyState() { const s = store.get('notify', {}); return { on: !!s.on, prefs: Object.assign({}, NOTIFY_DEFAULT, s.prefs || {}), dhikr: Object.assign({}, DHIKR_DEFAULT, s.dhikr || {}) }; }
  // ما يُرسل للخادم: تنبيهات الصلاة (إن كانت مفعّلة) + تذكير الذكر (إن كان مفعّلاً)
  function serverPrefs(st) {
    const base = st.on ? st.prefs : { prayers: [], offsets: [0], morning: false, evening: false, kahf: false, night: false };
    return Object.assign({}, base, { dhikr: st.dhikr.on ? st.dhikr : null });
  }
  function setNotifyState(s) { store.set('notify', s); }
  const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  function b64ToBytes(b64) { const p = '='.repeat((4 - b64.length % 4) % 4); const s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); }
  async function pushApi(path, body) {
    const r = await fetch(S.pushApi.replace(/\/$/, '') + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('api ' + r.status);
    return r.json();
  }
  async function getRegistration() {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) reg = await navigator.serviceWorker.register('sw.js');
    return navigator.serviceWorker.ready;
  }
  async function currentSub() { try { const reg = await navigator.serviceWorker.getRegistration(); return reg ? reg.pushManager.getSubscription() : null; } catch (e) { return null; } }
  async function syncNotify() {
    const st = notifyState(); if (!(st.on || st.dhikr.on) || !S.pushApi) return;
    const reg = await getRegistration();
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(S.vapidPublicKey) });
    await pushApi('/subscribe', { sub: sub.toJSON(), loc: { lat: loc.lat, lng: loc.lng, tz: loc.tz, country: loc.country || '', name: loc.name || '' }, prefs: serverPrefs(st) });
  }
  let syncT;
  function syncNotifySoon() { clearTimeout(syncT); syncT = setTimeout(() => syncNotify().catch(() => toast('تعذّر حفظ إعدادات التنبيه — تحقق من الإنترنت')), 600); }
  function updateNotifyPrefs(fn) {
    const st = notifyState(); fn(st.prefs); setNotifyState(st);
    renderNotifySheet();
    if (st.on || st.dhikr.on) syncNotifySoon();
  }
  let notifyBusy = false;
  async function toggleNotify() {
    if (notifyBusy) return;
    const st = notifyState();
    notifyBusy = true; renderNotifySheet();
    try {
      if (!st.on) {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') { toast('لم يُسمح بالإشعارات — فعّلها من إعدادات الجوال'); return; }
        st.on = true; setNotifyState(st);
        await syncNotify();
        toast('تم تفعيل التنبيهات');
      } else {
        st.on = false; setNotifyState(st);
        if (st.dhikr.on) await syncNotify(); else await dropSubscription();
        toast('تم إيقاف تنبيهات الأذان');
      }
    } catch (e) {
      const cur = notifyState(); cur.on = false; setNotifyState(cur);
      toast('تعذّر تفعيل التنبيهات — حاول مرة أخرى');
    } finally { notifyBusy = false; renderNotifySheet(); refreshAll(); }
  }
  async function dropSubscription() {
    const sub = await currentSub();
    if (sub) { try { await pushApi('/unsubscribe', { endpoint: sub.endpoint }); } catch (e) { } try { await sub.unsubscribe(); } catch (e) { } }
  }

  /* ---------- تذكير الذكر الدوري ---------- */
  const DHIKR_TYPES = [['tasbih', 'التسبيح'], ['tahmid', 'التحميد'], ['tahlil', 'التهليل'], ['takbir', 'التكبير'], ['istighfar', 'الاستغفار'], ['salawat', 'الصلاة على النبي ﷺ'], ['hawqala', 'لا حول ولا قوة إلا بالله']];
  const EVERY_LABEL = { 1: 'كل ساعة', 2: 'كل ساعتين', 3: 'كل ٣ ساعات', 4: 'كل ٤ ساعات', 6: 'كل ٦ ساعات' };
  const hourLabel = h => { const hh = h % 24, p = hh < 12 ? 'ص' : 'م', d = hh % 12 || 12; return h === 24 ? '١٢ منتصف الليل' : `${N(d)} ${p}`; };
  function pushGateHTML() {
    if (!pushSupported()) return `<div class="notify-msg">${isIOS ? 'جهازك أو متصفحك لا يدعم الإشعارات. حدّث نظام الآيفون (iOS 16.4 أو أحدث) ثم أضف الموقع للشاشة الرئيسية.' : 'متصفحك لا يدعم الإشعارات. جرّب متصفح Chrome.'}</div>`;
    if (isIOS && !isStandalone()) return `<div class="notify-msg"><b>خطوة واحدة قبل التفعيل</b><br>في الآيفون تعمل التنبيهات بعد إضافة الموقع للشاشة الرئيسية:<ol class="install-steps">${installSteps('ios')}</ol>ثم افتح الموقع من الأيقونة الجديدة وفعّل التذكير من هنا.</div>`;
    if (!S.pushApi) return `<div class="notify-msg">خدمة التنبيهات قيد التجهيز، وستعمل قريباً بإذن الله.</div>`;
    return '';
  }
  function dhikrSheetHTML() {
    const st = notifyState(), d = st.dhikr;
    const head = `<h2 id="sheetTitle" class="center">تذكير بالذكر</h2>
      <p class="center muted small" style="margin:4px 0 14px">إشعار لطيف بذكرٍ وفضله، يصلك حتى لو كان الموقع مغلقاً</p>`;
    const gate = pushGateHTML(); if (gate) return head + gate;
    const denied = Notification.permission === 'denied';
    const chip = (attr, val, on, label) => `<button class="chip ${on ? 'active' : ''}" ${attr}="${val}" aria-pressed="${on}">${label}</button>`;
    const hours = (sel, from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i).map(h => `<option value="${h}" ${h === sel ? 'selected' : ''}>${hourLabel(h)}</option>`).join('');
    return head + `
      <div class="notify-row main"><span><b>تفعيل التذكير بالذكر</b><span class="small muted" style="display:block">${d.on ? `مفعّل — ${EVERY_LABEL[d.every]}` : 'متوقف'}</span></span>
        <button class="switch" role="switch" aria-checked="${d.on}" aria-label="تفعيل التذكير بالذكر" data-act="dhikr-toggle" ${notifyBusy ? 'disabled' : ''}></button></div>
      ${denied ? '<div class="notify-msg">الإشعارات محظورة لهذا الموقع. فعّلها من إعدادات المتصفح أو الجوال ثم ارجع هنا.</div>' : ''}
      <div class="${d.on ? '' : 'notify-off'}">
        <h3 class="notify-h">الفاصل بين التذكيرات</h3>
        <div class="chips wrap">${[1, 2, 3, 4, 6].map(n => chip('data-dhikr-every', n, d.every === n, EVERY_LABEL[n])).join('')}</div>
        <h3 class="notify-h">أوقات التذكير خلال اليوم</h3>
        <div class="row" style="flex-wrap:wrap">
          <label class="small">من <select class="field time-sel" id="dFrom">${hours(d.from, 0, 23)}</select></label>
          <label class="small">إلى <select class="field time-sel" id="dTo">${hours(d.to, 1, 24)}</select></label>
        </div>
        <p class="xs muted" style="margin:6px 0 0">لا يصلك تذكير خارج هذا الوقت، ولا يتزامن مع وقت الأذان.</p>
        <h3 class="notify-h">نوع الذكر</h3>
        <div class="chips wrap">${DHIKR_TYPES.map(([k, l]) => chip('data-dhikr-type', k, d.types.includes(k), l)).join('')}</div>
        <h3 class="notify-h">ذكرك الخاص</h3>
        ${d.custom.length ? `<div class="own-list">${d.custom.map((c, i) => `<div class="own-item"><span>${esc(c)}</span><button data-dhikr-del="${i}" aria-label="حذف: ${esc(c)}">حذف</button></div>`).join('')}</div>` : ''}
        ${d.custom.length < CUSTOM_MAX ? `<div class="m-go"><input class="field" id="dOwn" data-nofocus maxlength="120" autocomplete="off" enterkeyhint="done" placeholder="اكتب ذكراً أو دعاءً" aria-label="ذكرك الخاص"><button class="btn sm" data-act="dhikr-add">إضافة</button></div>` : `<p class="xs muted" style="margin:6px 0 0">وصلت للحد الأعلى (${N(CUSTOM_MAX)} أذكار). احذف واحداً لتضيف غيره.</p>`}
        <p class="xs muted" style="margin:6px 0 0">يصلك ضمن التنبيهات بالتناوب مع الأذكار التي اخترتها. يُحفظ في خدمة التنبيهات لإرساله إلى جهازك.</p>
        <p class="xs muted" style="margin:6px 0 0">تتناوب التذكيرات بين الأذكار التي اخترتها، ويُرفَق بكل تذكير فضلُه من السنة النبوية.</p>
        <div class="notify-row" style="margin-top:12px"><span><b>تكبيرات عشر ذي الحجة</b><span class="small muted" style="display:block">من ١ إلى ١٣ ذي الحجة يصبح التذكير بالتكبير تلقائياً</span></span>
          <button class="switch" role="switch" aria-checked="${!!d.hajj}" aria-label="تكبيرات عشر ذي الحجة" data-dhikr-hajj></button></div>
        ${d.on ? `<button class="btn ghost block" style="margin-top:16px" data-act="notify-test">${ICON.bell} أرسل تنبيهاً تجريبياً</button>` : ''}
      </div>`;
  }
  const CUSTOM_MAX = 5;
  function addDhikr() {
    const v = ($('#dOwn').value || '').replace(/\s+/g, ' ').trim();
    if (!v) { toast('اكتب الذكر أولاً'); return; }
    if (notifyState().dhikr.custom.includes(v)) { toast('هذا الذكر مضاف من قبل'); return; }
    updateDhikr(d => { d.custom = d.custom.concat(v).slice(0, CUSTOM_MAX); });
    toast('أُضيف ذكرك إلى التنبيهات');
  }
  function renderDhikrSheet() { const sh = $('#sheet'); if (sh && !sh.hidden && sh.dataset.kind === 'dhikr') { const y = sh.scrollTop; sh.innerHTML = '<div class="grip"></div>' + dhikrSheetHTML(); sh.scrollTop = y; } }
  function openDhikrSheet() { openSheet(dhikrSheetHTML()); $('#sheet').dataset.kind = 'dhikr'; }
  function updateDhikr(fn) {
    const st = notifyState(); fn(st.dhikr); setNotifyState(st);
    renderDhikrSheet(); refreshDhikrButton();
    if (st.dhikr.on) syncNotifySoon();
  }
  function dhikrButtonHTML() {
    const d = notifyState().dhikr;
    return `<button class="dhikr-remind ${d.on ? 'on' : ''}" data-act="dhikr-sheet">${ICON.bell}<span>${d.on ? `تذكير الذكر مفعّل — ${EVERY_LABEL[d.every]}` : 'ذكّرني بالذكر خلال اليوم'}</span></button>`;
  }
  function refreshDhikrButton() { const b = $('.dhikr-remind'); if (b) b.outerHTML = dhikrButtonHTML(); }
  async function toggleDhikr() {
    if (notifyBusy) return;
    const st = notifyState();
    notifyBusy = true; renderDhikrSheet();
    try {
      if (!st.dhikr.on) {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') { toast('لم يُسمح بالإشعارات — فعّلها من إعدادات الجوال'); return; }
        st.dhikr.on = true; setNotifyState(st);
        await syncNotify();
        toast('تم تفعيل تذكير الذكر');
      } else {
        st.dhikr.on = false; setNotifyState(st);
        if (st.on) await syncNotify(); else await dropSubscription();
        toast('تم إيقاف تذكير الذكر');
      }
    } catch (e) {
      // نقرأ الإعدادات من جديد حتى لا يضيع ما أضافه الشخص أثناء الانتظار
      const cur = notifyState(); cur.dhikr.on = false; setNotifyState(cur);
      toast('تعذّر تفعيل التذكير — حاول مرة أخرى');
    } finally { notifyBusy = false; renderDhikrSheet(); refreshDhikrButton(); }
  }

  async function testNotify() {
    const sub = await currentSub(); if (!sub) return;
    try { const r = await pushApi('/test', { endpoint: sub.endpoint }); toast(r.ok ? 'أُرسل تنبيه تجريبي — سيصلك خلال ثوانٍ' : 'تعذّر إرسال التنبيه التجريبي'); }
    catch (e) { toast('تعذّر إرسال التنبيه التجريبي'); }
  }
  function notifySheetHTML() {
    const st = notifyState(), p = st.prefs;
    const head = `<h2 id="sheetTitle" class="center">تنبيهات الأذان والأذكار</h2>
      <p class="center muted small" style="margin:4px 0 14px">تصلك في وقتها حتى لو كان الموقع مغلقاً — حسب موقعك: <b>${esc(loc.name)}</b></p>`;
    if (!pushSupported()) return head + `<div class="notify-msg">${isIOS ? 'جهازك أو متصفحك لا يدعم الإشعارات. حدّث نظام الآيفون (iOS 16.4 أو أحدث) ثم أضف الموقع للشاشة الرئيسية.' : 'متصفحك لا يدعم الإشعارات. جرّب متصفح Chrome.'}</div>`;
    if (isIOS && !isStandalone()) return head + `<div class="notify-msg"><b>خطوة واحدة قبل التفعيل</b><br>في الآيفون تعمل التنبيهات بعد إضافة الموقع للشاشة الرئيسية:
      <ol class="install-steps">${installSteps('ios')}</ol>ثم افتح الموقع من الأيقونة الجديدة وفعّل التنبيهات من هنا.</div>`;
    if (!S.pushApi) return head + `<div class="notify-msg">خدمة التنبيهات قيد التجهيز، وستعمل قريباً بإذن الله.</div>`;
    const denied = 'Notification' in window && Notification.permission === 'denied';
    const chip = (attr, val, on, label) => `<button class="chip ${on ? 'active' : ''}" ${attr}="${val}" aria-pressed="${on}">${label}</button>`;
    const sw = (key, label, sub) => `<div class="notify-row"><span><b>${label}</b>${sub ? `<span class="small muted" style="display:block">${sub}</span>` : ''}</span><button class="switch" role="switch" aria-checked="${!!p[key]}" aria-label="${label}" data-notify-extra="${key}"></button></div>`;
    return head + `
      <div class="notify-row main"><span><b>تفعيل التنبيهات</b><span class="small muted" style="display:block">${st.on ? 'مفعّلة على هذا الجهاز' : 'متوقفة'}</span></span>
        <button class="switch" role="switch" aria-checked="${st.on}" aria-label="تفعيل التنبيهات" data-act="notify-toggle" ${notifyBusy ? 'disabled' : ''}></button></div>
      ${denied ? '<div class="notify-msg">الإشعارات محظورة لهذا الموقع. فعّلها من إعدادات المتصفح أو الجوال ثم ارجع هنا.</div>' : ''}
      <div class="${st.on ? '' : 'notify-off'}">
        <h3 class="notify-h">توقيت التنبيه</h3>
        <div class="chips wrap">${chip('data-notify-offset', -5, p.offsets.includes(-5), 'قبل الأذان بـ ٥ دقائق')}${chip('data-notify-offset', 0, p.offsets.includes(0), 'مع الأذان')}${chip('data-notify-offset', 10, p.offsets.includes(10), 'بعد الأذان بـ ١٠ دقائق')}</div>
        <p class="xs muted" style="margin:6px 0 0">يمكنك اختيار أكثر من توقيت.</p>
        <h3 class="notify-h">الصلوات</h3>
        <div class="chips wrap">${['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => chip('data-notify-prayer', k, p.prayers.includes(k), P.NAMES[k])).join('')}</div>
        <h3 class="notify-h">تذكيرات أخرى</h3>
        ${sw('morning', 'أذكار الصباح', 'بعد الفجر بنصف ساعة')}
        ${sw('evening', 'أذكار المساء', 'بعد العصر بنصف ساعة')}
        ${sw('kahf', 'سورة الكهف', 'صباح كل جمعة')}
        ${st.on ? `<button class="btn ghost block" style="margin-top:16px" data-act="notify-test">${ICON.bell} أرسل تنبيهاً تجريبياً</button>` : ''}
      </div>`;
  }
  function renderNotifySheet() { const sh = $('#sheet'); if (sh && !sh.hidden && sh.dataset.kind === 'notify') { const y = sh.scrollTop; sh.innerHTML = '<div class="grip"></div>' + notifySheetHTML(); sh.scrollTop = y; } }
  function openNotifySheet() { openSheet(notifySheetHTML()); $('#sheet').dataset.kind = 'notify'; }

  /* ====================== روافد ====================== */
  pages.rawafid = () => {
    const r = S.rifqa;
    const tile = (href, icon, title, sub, ext) => `<a class="rf-tile" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ICON[icon]}<b>${title}</b><span>${sub}</span></a>`;
    return `
    <div class="page-head"><h2>روافد</h2><p class="muted small">روافد خيرٍ تعينك على الطاعة</p></div>
    <section class="rifqa-card">
      <div class="rifqa-head">
        <img src="${r.logo}" alt="" width="64" height="64">
        <div><h3>${r.name}</h3><p>${r.about}</p></div>
      </div>
      <ul class="rifqa-feats">${r.features.map(f => `<li>${ICON.check}${f}</li>`).join('')}</ul>
      <div class="rifqa-stores">
        <a class="btn" href="${r.ios}" target="_blank" rel="noopener">حمّل للآيفون</a>
        <a class="btn ghost" href="${r.android}" target="_blank" rel="noopener">حمّل للأندرويد</a>
      </div>
    </section>
    <h3 class="rf-sec">المحتوى</h3>
    <div class="rf-grid">
      ${tile('#/posts', 'news', 'النشرات السابقة', 'كل المقالات')}
      ${tile('#/duas', 'heart', 'ادعُ له', 'أدعية للميت')}
      ${tile('#/adhkar?c=ruqyah', 'mosque', 'الرقية الشرعية', 'نص وصوت')}
      ${tile(S.radioUrl, 'radio', 'إذاعة القرآن', 'بث مباشر', true)}
    </div>
    <h3 class="rf-sec">شارك واعرف أكثر</h3>
    <div class="rf-grid">
      ${tile('#/card', 'image', 'شارك كصورة', 'دعاء أو آية')}
      <button class="rf-tile" data-act="intro">${ICON.book}<b>عن الصفحة</b><span>الصدقة الجارية</span></button>
    </div>`;
  };

  /* ====================== النشرات ====================== */
  const API = () => (S.pushApi || '').replace(/\/$/, '');
  const fmtDay = ms => new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
  const fmtBody = t => esc(t).replace(/\n/g, '<br>');
  const bgOf = id => (window.CardMaker.BGS.find(b => b.id === id) || window.CardMaker.BGS[0]);
  async function apiGet(path) { const r = await fetch(API() + path); if (!r.ok) throw new Error(r.status); return r.json(); }

  function postCardHTML(p, full) {
    if (!p) return '';
    const g = bgOf(p.bg).g;
    const long = !full && p.body.length > 260;
    // صورة النشرة خلفية لصورة المشاركة فقط، ولا تُعرض فوق النشرة في الصفحة
    const media = `<div class="post-band" style="background:linear-gradient(160deg, ${g[0]}, ${g[1]})"></div>`;
    return `<article class="post-card ${full ? 'full' : ''}">
      ${media}
      <div class="post-content">
        <span class="post-tag">${ICON.news} نشرة</span>
        <h3>${esc(p.title)}</h3>
        <p class="post-text ${long ? 'clamp' : ''}">${fmtBody(p.body)}</p>
        <div class="post-foot">
          <span class="xs muted">${fmtDay(p.start_at)}</span>
          <span class="post-actions">
            ${long ? `<a class="link-btn" href="#/post/${p.id}">اقرأ المزيد</a>` : ''}
            <button class="post-share" data-post-share="${p.id}" aria-label="مشاركة النشرة كصورة" title="مشاركة كصورة">${ICON.share}</button>
          </span>
        </div>
      </div>
    </article>
    ${full ? '' : `<p class="center" style="margin:8px 0 0"><a class="link-btn" href="#/posts">النشرات السابقة</a></p>`}`;
  }
  const postCache = {};
  async function loadActivePost() {
    if (!API()) return;
    try {
      const { post } = await apiGet('/posts/active');
      const prev = store.get('activePost', null);
      store.set('activePost', post);
      if (post) postCache[post.id] = post;
      const reg = $('[data-region="post"]');
      if (reg && JSON.stringify(prev) !== JSON.stringify(post)) reg.innerHTML = postCardHTML(post);
      if (post) preparePostShare(post);
    } catch (e) { }
  }
  pages.post = (params) => `<div class="page-head"><h2>نشرة</h2></div><div data-region="post-full"><p class="center muted">جارٍ التحميل…</p></div>
    <p class="center"><a class="link-btn" href="#/posts">كل النشرات</a></p>`;
  async function loadPostPage(id) {
    const box = $('[data-region="post-full"]'); if (!box) return;
    try {
      const post = postCache[id] || (await apiGet('/posts/' + id)).post;
      postCache[id] = post;
      box.innerHTML = postCardHTML(post, true);
      $('#topbarTitle').textContent = post.title;
      preparePostShare(post);
    } catch (e) { box.innerHTML = '<p class="center muted">النشرة غير متاحة.</p>'; }
  }
  pages.posts = () => `<div class="page-head"><h2>النشرات</h2></div><div data-region="archive"><p class="center muted">جارٍ التحميل…</p></div>`;
  async function loadArchive() {
    const box = $('[data-region="archive"]'); if (!box) return;
    try {
      const [{ post }, { posts }] = await Promise.all([apiGet('/posts/active'), apiGet('/posts/archive')]);
      const item = p => `<a class="archive-item" href="#/post/${p.id}"><b>${esc(p.title)}</b><span class="small muted">${fmtDay(p.start_at)}</span><span class="archive-excerpt">${esc(p.body.slice(0, 120))}${p.body.length > 120 ? '…' : ''}</span></a>`;
      [post, ...posts].filter(Boolean).forEach(p => postCache[p.id] = p);
      box.innerHTML = (post ? `<h3 class="dua-group" style="margin-top:0">النشرة الحالية</h3>${postCardHTML(post, true)}` : '')
        + `<h3 class="dua-group">النشرات السابقة</h3>`
        + (posts.length ? `<div class="stack">${posts.map(item).join('')}</div>` : '<p class="center muted">لا توجد نشرات سابقة بعد.</p>');
    } catch (e) { box.innerHTML = '<p class="center muted">تعذّر تحميل النشرات — تحقق من الإنترنت.</p>'; }
  }

  // مشاركة النشرة كصورة: تُجهَّز الصورة مسبقاً لتفتح المشاركة فوراً عند الضغط
  const postBlobs = {};
  async function buildPostBlob(p) {
    await window.CardMaker.ready();
    let img = null;
    if (p.image) img = await new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = API() + p.image; });
    const c = document.createElement('canvas');
    const label = p.title.length > 34 ? p.title.slice(0, 33) + '…' : p.title;
    // النص كاملاً بأسطره: تُصغَّر الكتابة، وإذا طال كثيراً تطول الصورة حتى يظهر كله
    window.CardMaker.draw(c, { kind: 'post', label, text: p.body.trim(), full: true, quran: false, source: '', bg: p.bg, size: 'story', name: S.name, url: (location.host + location.pathname).replace(/\/$/, ''), image: img });
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  function preparePostShare(p) { if (!postBlobs[p.id]) postBlobs[p.id] = buildPostBlob(p).catch(() => null); }
  async function sharePost(id) {
    const p = postCache[id] || store.get('activePost', null); if (!p) return;
    preparePostShare(p);
    const blob = await postBlobs[id]; if (!blob) { toast('تعذّر تجهيز الصورة'); return; }
    const file = new File([blob], 'نشرة.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    saveBlob(blob);
  }

  /* ---------- لوحة الأدمن ---------- */
  const adminToken = () => { const t = store.get('adminToken', null); return t && t.exp > Date.now() ? t.token : null; };
  async function adminApi(path, opts = {}) {
    const r = await fetch(API() + path, Object.assign({}, opts, { headers: Object.assign({ authorization: 'Bearer ' + adminToken() }, opts.headers || {}) }));
    if (r.status === 401) { store.set('adminToken', null); render(false); throw new Error('unauthorized'); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || r.status);
    return data;
  }
  pages.admin = () => adminToken()
    ? `<div class="page-head"><h2>لوحة التحكم</h2><p class="muted small">إدارة النشرات</p></div>
       <div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn" data-act="admin-new">${ICON.news} نشرة جديدة</button><button class="btn ghost sm" data-act="admin-logout">تسجيل الخروج</button></div>
       <div data-region="admin-list" style="margin-top:18px"><p class="center muted">جارٍ التحميل…</p></div>`
    : `<div class="page-head"><h2>لوحة التحكم</h2><p class="muted small">خاصة بمن يضيف النشرات</p></div>
       <section class="card admin-login">
         <div class="center gold">${ICON.lock}</div>
         <label class="field-label" for="adminPass">كلمة المرور</label>
         <input class="field" id="adminPass" type="password" autocomplete="current-password">
         <button class="btn block" style="margin-top:14px" data-act="admin-login">دخول</button>
         <p class="xs muted center" id="adminMsg" style="margin:10px 0 0"></p>
       </section>`;
  async function adminLogin() {
    const pass = $('#adminPass') && $('#adminPass').value; const msg = $('#adminMsg');
    if (!pass) return;
    try {
      const r = await fetch(API() + '/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 429) { msg.textContent = 'محاولات كثيرة — حاول مجدداً بعد ربع ساعة'; return; }
      if (!r.ok) { msg.textContent = 'كلمة المرور غير صحيحة'; return; }
      store.set('adminToken', { token: d.token, exp: Date.now() + (d.days || 30) * 86400000 - 60000 });
      render(false);
    } catch (e) { msg.textContent = 'تعذّر الاتصال — تحقق من الإنترنت'; }
  }
  let adminPosts = [];
  function postStatus(p, now) {
    if (p.hidden) return ['مخفية', 'st-hidden'];
    if (p.start_at > now) return ['مجدولة', 'st-scheduled'];
    if (p.end_at <= now) return ['منتهية', 'st-ended'];
    return ['معروضة الآن', 'st-active'];
  }
  async function loadAdmin() {
    const box = $('[data-region="admin-list"]'); if (!box) return;
    try {
      const { posts, now } = await adminApi('/admin/posts');
      adminPosts = posts;
      box.innerHTML = posts.length ? `<div class="stack">${posts.map(p => { const [st, cls] = postStatus(p, now); return `
        <article class="card admin-post">
          <div class="row between"><b>${esc(p.title)}</b><span class="st ${cls}">${st}</span></div>
          <p class="small muted" style="margin:6px 0">من ${fmtDay(p.start_at)} إلى ${fmtDay(p.end_at)}${p.notified ? ' • أُرسل إشعار' : ''}</p>
          <div class="admin-actions">
            <button class="btn sm ghost" data-post-edit="${p.id}">تعديل</button>
            <button class="btn sm ghost" data-post-hide="${p.id}">${p.hidden ? 'إظهار' : 'إخفاء'}</button>
            <button class="btn sm ghost danger" data-post-del="${p.id}">حذف</button>
          </div>
        </article>`; }).join('')}</div>` : '<p class="center muted">لا توجد نشرات بعد — اضغط «نشرة جديدة».</p>';
    } catch (e) { if (e.message !== 'unauthorized') box.innerHTML = '<p class="center muted">تعذّر التحميل — تحقق من الإنترنت.</p>'; }
  }
  let editing = {};
  const toLocalInput = ms => { const d = new Date(ms); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  function openPostEditor(id) {
    const p = id ? adminPosts.find(x => x.id === id) : null;
    editing = p ? { id: p.id, image_id: p.image_id, bg: p.bg, days: Math.round((p.end_at - p.start_at) / 86400000), hidden: p.hidden, notified: p.notified }
      : { id: 0, image_id: null, bg: 'navy', days: 14, hidden: 0 };
    openSheet(`<h2 id="sheetTitle" class="center">${p ? 'تعديل النشرة' : 'نشرة جديدة'}</h2>
      <div class="admin-form">
        <label class="field-label" for="pTitle">العنوان</label>
        <input class="field" id="pTitle" maxlength="140" value="${p ? esc(p.title) : ''}">
        <label class="field-label" for="pBody">نص المقال</label>
        <textarea class="field" id="pBody" rows="8">${p ? esc(p.body) : ''}</textarea>
        <label class="field-label">خلفية صورة المشاركة (اختياري) — يُكتب نص النشرة فوقها عند المشاركة</label>
        <div id="pImageBox"></div>
        <input type="file" id="pImage" accept="image/*" class="field" style="padding-top:10px">
        <label class="field-label">الخلفية (تُستخدم في صورة المشاركة وإذا ما فيه صورة)</label>
        <div class="bg-swatches">${window.CardMaker.BGS.map(b => `<button class="swatch ${b.id === editing.bg ? 'active' : ''}" data-post-bg="${b.id}" style="background:linear-gradient(160deg, ${b.g[0]}, ${b.g[1]})" aria-label="خلفية ${b.name}"><span>${b.name}</span></button>`).join('')}</div>
        <label class="field-label" for="pStart">تبدأ في</label>
        <input class="field" id="pStart" type="datetime-local" value="${toLocalInput(p ? p.start_at : Date.now())}">
        <label class="field-label">مدة العرض</label>
        <div class="chips wrap">${[3, 7, 14, 30].map(d => `<button class="chip ${editing.days === d ? 'active' : ''}" data-post-days="${d}">${N(d)} أيام</button>`).join('')}</div>
        <div class="row" style="margin-top:8px"><input class="field" id="pDays" type="number" min="1" max="365" value="${editing.days}" style="max-width:110px"><span class="small muted">يوم</span></div>
        ${p && p.notified ? '<p class="small muted">أُرسل إشعار لهذه النشرة من قبل.</p>' : `<label class="check-row"><input type="checkbox" id="pNotify"> أرسل إشعاراً للمشتركين عند بدء النشرة</label>`}
        <button class="btn block" style="margin-top:16px" data-act="admin-save">${p ? 'حفظ التعديل' : 'نشر'}</button>
        <button class="btn ghost block" style="margin-top:8px" data-act="close-sheet">إلغاء</button>
        <p class="xs muted center" id="pMsg" style="margin:8px 0 0"></p>
      </div>`);
    renderEditorImage();
  }
  function renderEditorImage() {
    const box = $('#pImageBox'); if (!box) return;
    const src = editing.blob ? URL.createObjectURL(editing.blob) : editing.image_id ? API() + '/img/' + editing.image_id : null;
    box.innerHTML = src ? `<div class="img-preview"><img src="${src}" alt=""><button class="btn sm ghost" data-act="admin-remove-image">إزالة الصورة</button></div>` : '';
  }
  async function resizeImage(file) {
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
    const max = 1280, s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    for (const q of [0.85, 0.75, 0.65, 0.55, 0.45]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < 900 * 1024) return b; }
    throw new Error('too_large');
  }
  async function pickImage(file) {
    const msg = $('#pMsg');
    try { msg.textContent = 'جارٍ تجهيز الصورة…'; editing.blob = await resizeImage(file); editing.image_id = null; msg.textContent = ''; renderEditorImage(); }
    catch (e) { msg.textContent = 'تعذّر قراءة الصورة — جرّب صورة أخرى'; }
  }
  async function savePost() {
    const msg = $('#pMsg'), btn = $('[data-act="admin-save"]');
    const title = $('#pTitle').value.trim(), body = $('#pBody').value.trim();
    if (!title || !body) { msg.textContent = 'اكتب العنوان والنص'; return; }
    const start = new Date($('#pStart').value).getTime();
    if (!isFinite(start)) { msg.textContent = 'حدّد تاريخ البداية'; return; }
    btn.disabled = true; msg.textContent = 'جارٍ الحفظ…';
    try {
      if (editing.blob) {
        const up = await adminApi('/admin/upload', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: editing.blob });
        editing.image_id = up.id; editing.blob = null;
      }
      const notify = !!($('#pNotify') && $('#pNotify').checked);
      await adminApi('/admin/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: editing.id, title, body, image_id: editing.image_id, bg: editing.bg, start_at: start, days: editing.days, hidden: editing.hidden, notify }) });
      closeSheet(); toast(editing.id ? 'تم حفظ التعديل' : (start > Date.now() ? 'تمت جدولة النشرة' : 'تم نشر النشرة'));
      store.set('activePost', null); loadAdmin();
    } catch (e) { msg.textContent = 'تعذّر الحفظ — حاول مرة أخرى'; btn.disabled = false; }
  }
  async function togglePostHidden(id) {
    const p = adminPosts.find(x => x.id === id); if (!p) return;
    try {
      await adminApi('/admin/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, title: p.title, body: p.body, image_id: p.image_id, bg: p.bg, start_at: p.start_at, days: Math.round((p.end_at - p.start_at) / 86400000), hidden: !p.hidden }) });
      toast(p.hidden ? 'أصبحت النشرة ظاهرة' : 'تم إخفاء النشرة'); loadAdmin();
    } catch (e) { toast('تعذّر التعديل'); }
  }
  async function deletePost(id) {
    const p = adminPosts.find(x => x.id === id); if (!p) return;
    if (!confirm('حذف النشرة «' + p.title + '» نهائياً؟')) return;
    try { await adminApi('/admin/posts/' + id, { method: 'DELETE' }); toast('تم حذف النشرة'); loadAdmin(); } catch (e) { toast('تعذّر الحذف'); }
  }

  /* ====================== شارك كصورة ====================== */
  const CARD_KINDS = {
    dua: { label: 'دعاء', tab: 'دعاء', list: () => window.DUAS },
    ayah: { label: 'قال الله تعالى', tab: 'آية', list: () => window.CARD_AYAT },
    salawat: { label: 'صلّوا على النبي ﷺ', tab: 'الصلاة على النبي ﷺ', list: () => window.CARD_SALAWAT },
    own: { label: 'دعاء', tab: 'دعاؤك الخاص', list: () => [{ t: store.get('cardOwn', '') }] }
  };
  function cardState() {
    const st = Object.assign({ kind: 'dua', i: window.DUAS.findIndex(d => d.t.startsWith('اللهم اجعل قبره روضةً')), bg: 'navy', size: 'story' }, store.get('card', {}));
    if (!CARD_KINDS[st.kind]) st.kind = 'dua';
    const list = CARD_KINDS[st.kind].list();
    if (!(st.i >= 0 && st.i < list.length)) st.i = 0;
    return st;
  }
  const OWN_MAX = 300;
  const shortText = t => { const c = t.replace(/[﴿﴾]/g, ''); return c.length > 60 ? c.slice(0, 60) + '…' : c; };
  pages.card = (params) => {
    if (params.t && CARD_KINDS[params.t]) { const st = cardState(); st.kind = params.t; st.i = +params.i || 0; store.set('card', st); }
    const st = cardState(), list = CARD_KINDS[st.kind].list();
    return `
    <div class="page-head"><h2>شارك كصورة</h2><p class="muted small">اختر النص والخلفية، ثم شارك البطاقة في الحالة أو القصص</p></div>
    <div class="card-preview"><canvas id="cardCanvas" aria-label="معاينة البطاقة" role="img"></canvas></div>
    <div class="stack" style="margin-top:18px">
      <div class="chips wrap" role="tablist" aria-label="نوع النص">${Object.entries(CARD_KINDS).map(([k, v]) => `<button class="chip ${k === st.kind ? 'active' : ''}" data-card-kind="${k}">${v.tab}</button>`).join('')}</div>
      ${st.kind === 'own' ? `<div><textarea class="field own-dua" id="cardOwn" rows="4" maxlength="${OWN_MAX}" placeholder="اكتب دعاءك هنا، ويظهر على الصورة مباشرة" aria-label="دعاؤك الخاص">${esc(list[0].t)}</textarea>
        <p class="xs muted" style="margin:6px 0 0">يبقى محفوظاً في جهازك فقط، ولا يراه أحد إلا إذا شاركت الصورة.</p></div>`
      : `<select class="field" id="cardText" aria-label="النص">${list.map((d, i) => `<option value="${i}" ${i === st.i ? 'selected' : ''}>${esc(shortText(d.t))}</option>`).join('')}</select>`}
      <div>
        <p class="small muted" style="margin:0 0 8px">الخلفية</p>
        <div class="bg-swatches">${window.CardMaker.BGS.map(b => `<button class="swatch ${b.id === st.bg ? 'active' : ''}" data-card-bg="${b.id}" style="background:linear-gradient(160deg, ${b.g[0]}, ${b.g[1]})" aria-label="خلفية ${b.name}"><span>${b.name}</span></button>`).join('')}</div>
      </div>
      <div class="chips" aria-label="المقاس">
        <button class="chip ${st.size === 'story' ? 'active' : ''}" data-card-size="story">طولي (للحالة والقصص)</button>
        <button class="chip ${st.size === 'square' ? 'active' : ''}" data-card-size="square">مربّع</button>
      </div>
      <div class="share-btns" style="margin-top:4px">
        <button class="btn gold-btn" data-act="card-share">${ICON.share} مشاركة الصورة</button>
        <button class="btn ghost" data-act="card-save">${ICON.download} حفظ الصورة</button>
      </div>
      ${isIOS ? '<p class="xs muted center" style="margin:0">عند الحفظ اختر «حفظ الصورة» (Save Image) لتنزل في ألبوم الصور</p>' : ''}
    </div>`;
  };
  async function drawCard() {
    const c = $('#cardCanvas'); if (!c) return;
    const st = cardState(), item = CARD_KINDS[st.kind].list()[st.i];
    await window.CardMaker.ready();
    const quran = st.kind !== 'own' && (st.kind === 'ayah' || !!item.q || /^﴿/.test(item.t));
    window.CardMaker.draw(c, {
      kind: st.kind, label: CARD_KINDS[st.kind].label,
      text: st.kind === 'own' ? item.t.trim() || 'اكتب دعاءك…' : item.t.replace(/[﴿﴾]/g, '').trim(), quran, own: st.kind === 'own',
      source: item.s || '', bg: st.bg, size: st.size,
      name: S.name, url: (location.host + location.pathname).replace(/\/$/, '')
    });
    prepareCardBlob();
  }
  function setCard(patch) { store.set('card', Object.assign(cardState(), patch)); render(false); }
  // نجهّز ملف الصورة بعد كل رسم: الآيفون يرفض فتح قائمة المشاركة إذا تأخرت عن الضغطة
  let cardBlobP = null, cardBlobT;
  function cardBlob() { return cardBlobP || (cardBlobP = new Promise(r => $('#cardCanvas').toBlob(r, 'image/png'))); }
  function prepareCardBlob() { cardBlobP = null; clearTimeout(cardBlobT); cardBlobT = setTimeout(() => { if ($('#cardCanvas')) cardBlob(); }, 250); }
  // الموقع لا يستطيع الحفظ في ألبوم الآيفون مباشرة: نفتح قائمة المشاركة وفيها «حفظ الصورة»،
  // وإن تعذّرت نعرض الصورة نفسها ليضغط عليها مطوّلاً، بدل صفحة الملف
  function imageSheet(blob) {
    const u = URL.createObjectURL(blob);
    openSheet(`<h2 id="sheetTitle" class="center">حفظ الصورة</h2><p class="center muted small" style="margin:4px 0 12px">اضغط على الصورة مطوّلاً، ثم اختر «حفظ في الصور» (Save to Photos)</p><img class="save-img" src="${u}" alt="الصورة الجاهزة للحفظ">`);
  }
  async function saveImage(blob) {
    if (!isIOS) return saveBlob(blob);
    const file = new File([blob], 'صدقة-جارية.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    imageSheet(blob);
  }
  const ownEmpty = () => { if (!$('#cardOwn') || $('#cardOwn').value.trim()) return false; toast('اكتب دعاءك أولاً'); $('#cardOwn').focus(); return true; };
  function saveBlob(blob) {
    if (isIOS) return imageSheet(blob);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'صدقة-جارية.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم حفظ الصورة');
  }
  async function shareCardImage() {
    if (ownEmpty()) return;
    const blob = await cardBlob(); if (!blob) return;
    const file = new File([blob], 'صدقة-جارية.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    saveBlob(blob);
  }

  /* ====================== المصحف (مصحف المدينة — يعمل بدون إنترنت) ====================== */
  const RECITERS = [
    { id: 'Alafasy_128kbps', name: 'مشاري العفاسي' },
    { id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبدالرحمن السديس' },
    { id: 'Saood_ash-Shuraym_128kbps', name: 'سعود الشريم' },
    { id: 'Maher_AlMuaiqly_64kbps', name: 'ماهر المعيقلي' },
    { id: 'Yasser_Ad-Dussary_128kbps', name: 'ياسر الدوسري' },
    { id: 'Husary_128kbps', name: 'محمود خليل الحصري' },
    { id: 'Minshawy_Murattal_128kbps', name: 'محمد صديق المنشاوي' },
    { id: 'Abdul_Basit_Murattal_192kbps', name: 'عبدالباسط عبدالصمد' }
  ];
  const MUSHAF_CACHE = 'mushaf-v1';
  const M = { page: 1, data: null, idx: null, cache: {}, fonts: {}, sel: null, audio: null, playKey: null, queue: null, fit: 20, dl: null };
  const pad3 = n => String(n).padStart(3, '0');
  const toLatinDigits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const BOOKMARK = '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';
  const mIndex = () => M.idx ? Promise.resolve(M.idx) : fetch('data/mushaf/index.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => (M.idx = d));
  function mPageData(p) {
    if (M.cache[p]) return Promise.resolve(M.cache[p]);
    return fetch(`data/mushaf/${pad3(p)}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => (M.cache[p] = d));
  }
  function mFont(name, url) {
    if (!M.fonts[name]) M.fonts[name] = new FontFace(name, `url(${url})`, { display: 'block' }).load()
      .then(f => { document.fonts.add(f); return f; }).catch(e => { delete M.fonts[name]; throw e; });
    return M.fonts[name];
  }
  const mPageFont = p => mFont('qcf' + p, `fonts/qcf/p${p}.woff2`);
  const mBaseFonts = () => Promise.all([mFont('qcfbsml', 'fonts/bsml.ttf'), mFont('surahnames', 'fonts/surah-names.woff2')]);
  // ٠ = مثل المصحف الورقي (١٥ سطراً)، وما فوقه تكبير تنساب فيه الكلمات
  const mZoom = () => Math.max(0, Math.min(3, +store.get('mushafZoom', 0) || 0));
  function mSetZoom(d) {
    if (M.wide) { toast('الصفحة الآن بأكبر عرض — التكبير يعمل والجوال واقف'); return; }
    const z = Math.max(0, Math.min(3, mZoom() + d)); if (z === mZoom()) return;
    store.set('mushafZoom', z); vibrate(10); mDraw(); mZoomUI();
    toast(z ? 'تكبير ' + N(z) + ' من ' + N(3) : 'الحجم الأساسي — مثل المصحف الورقي');
  }
  function mZoomUI() {
    $$('[data-act="m-zoom"]').forEach(b => b.disabled = +b.dataset.d < 0 ? mZoom() === 0 : mZoom() === 3);
    if (route.name === 'mushaf') { $('#fontLevel').textContent = mZoom() ? 'تكبير ' + N(mZoom()) : 'مثل المصحف'; $('#fontMinus').disabled = mZoom() === 0; $('#fontPlus').disabled = mZoom() === 3; }
  }
  const ZOOMS = [1, 1.3, 1.6, 1.95];
  const surahOfKey = k => +k.split(':')[0];
  const ayahLabel = k => { const [s, a] = k.split(':').map(Number); return `سورة ${window.SURAHS[s - 1]} — الآية ${N(a)}`; };

  const M_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  // عنوان الشريط العلوي في المصحف: السورة وتحتها الجزء والحزب، والضغط عليه يفتح الفهرس
  const M_TOP = `<button class="m-top" data-act="m-index"><b><span data-m="surah">المصحف</span>${M_DOWN}</b><small><span data-m="juz"></span> · <span data-m="hizb"></span></small></button>`;
  pages.mushaf = (params) => {
    const p = Math.max(1, Math.min(604, +params.p || store.get('mushafPage', 1)));
    M.page = p;
    const mine = store.get('mushafPage', null);
    return `<div class="mushaf" id="mushaf">
      ${params.w && mine ? `<button class="m-keep" data-act="m-mine">${BOOKMARK}<span>موضع قراءتك محفوظ: صفحة ${N(mine)}</span><b>ارجع له</b></button>` : ''}
      <div class="m-bar"><span data-m="juz"></span><button class="m-title" data-act="m-index"><b data-m="surah">المصحف</b>${M_DOWN}</button></div>
      <div class="m-sheet" id="mPage"><div class="m-empty">جارٍ فتح الصفحة…</div></div>
      <div class="m-nav">
        <button class="m-navbtn" data-act="m-prev" aria-label="الصفحة السابقة"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>السابقة</button>
        <b data-m="pno" aria-label="صفحة ${N(p)}">${N(p)}</b>
        <button class="m-navbtn" data-act="m-next" aria-label="الصفحة التالية"><span data-m="next">التالية</span><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      </div>
      <div class="m-player" id="mPlayer" hidden></div>
    </div>`;
  };
  async function mOpen(params) {
    let p = +params.p || 0;
    if (!p && params.w) p = sidePlace(+params.w);
    if (!p && (params.s || params.j)) {
      try { const idx = await mIndex(); p = params.s ? idx.s[+params.s - 1] : idx.j[+params.j - 1]; } catch (e) { }
    }
    mShow(p || store.get('mushafPage', 1));
    mPlayerUI();
  }
  // قراءة جانبية (w = رقم السورة): سور الوقت كالكهف والملك والسور المختارة
  // لها موضعها الخاص، ولا تغيّر موضع «أكمل القراءة»
  function sidePlace(n) {
    const x = store.get('mushafSide', {})[n];
    // البقرة وآل عمران تُقرآن على أيام، وغيرها يبدأ من أوله في المرة التالية
    return x && Date.now() - x.at < (n === 2 || n === 3 ? 30 * 24 : 12) * 3600000 ? x.p : 0;
  }
  async function saveSide(n, p) {
    let idx; try { idx = await mIndex(); } catch (e) { return; }
    const v = idx.v[n - 1]; if (!v) return;
    const all = store.get('mushafSide', {});
    if (p > v[0] && p < v[v.length - 1]) all[n] = { p, at: Date.now() }; else delete all[n];
    store.set('mushafSide', all);
  }
  // own: انتقال مقصود (الفهرس أو العلامة أو رقم صفحة) يرجع للقراءة الأساسية
  async function mShow(p, own) {
    p = Math.max(1, Math.min(604, p | 0)); M.page = p;
    const side = own ? 0 : +route.params.w || 0;
    if (route.name === 'mushaf') {
      route.params = side ? { p: String(p), w: String(side) } : { p: String(p) };
      history.replaceState(null, '', '#/mushaf?p=' + p + (side ? '&w=' + side : ''));
    }
    if (!side && $('.m-keep')) $('.m-keep').remove();
    const box = $('#mPage'); if (!box) return;
    mZoomUI();
    try {
      const [d] = await Promise.all([mPageData(p), mPageFont(p), mBaseFonts()]);
      if (M.page !== p || !$('#mPage')) return;
      M.data = d; mDraw();
      if (side) saveSide(side, p);
      else { store.set('mushafPage', p); store.set('mushafPageSurah', surahOfKey(d.k[0])); }
      const top = $('#mushaf').getBoundingClientRect().top + window.scrollY - 70;
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
      M.top = 0;
      [p + 1, p - 1].filter(x => x >= 1 && x <= 604).forEach(x => { mPageData(x).catch(() => { }); mPageFont(x).catch(() => { }); });
    } catch (e) {
      if (M.page === p && $('#mPage')) $('#mPage').innerHTML = `<div class="m-empty">تعذّر فتح الصفحة. تحتاج الصفحة اتصالاً بالإنترنت أول مرة، ثم تُحفظ للقراءة بدونه.<button class="btn sm" data-act="m-retry">إعادة المحاولة</button></div>`;
    }
  }
  function mDraw() {
    const d = M.data, box = $('#mPage'); if (!d || !box) return;
    const p = d.p, z = M.wide ? 0 : mZoom();
    M.w = window.innerWidth;
    const put = (m, s) => $$(`[data-m="${m}"]`).forEach(e => { e.textContent = s; });
    put('juz', 'الجزء ' + N(d.j));
    put('surah', 'سورة ' + window.SURAHS[surahOfKey(d.k[0]) - 1]);
    const last = p === 604 && !route.params.w;
    put('next', last ? 'دعاء الختم' : 'التالية'); $('.m-nav [data-act="m-next"]').setAttribute('aria-label', last ? 'دعاء ختم القرآن' : 'الصفحة التالية');
    put('pno', N(p)); $('.m-nav [data-m="pno"]').setAttribute('aria-label', 'صفحة ' + N(p));
    const q = ((d.r || 1) - 1) % 4;
    put('hizb', (['', 'ربع ', 'نصف ', 'ثلاثة أرباع '][q]) + 'الحزب ' + N(d.hz));
    const word = ([c, vi]) => `<span class="w" data-vi="${vi}">${c}</span>`;
    const head = n => `<div class="m-head" role="heading" aria-level="3" aria-label="سورة ${window.SURAHS[n - 1]}"><span class="m-frame" aria-hidden="true">&#xFC20;</span><span class="m-sname" aria-hidden="true">${pad3(n)}</span></div>`;
    const bas = '<div class="m-bas" aria-label="بسم الله الرحمن الرحيم">&#xFC21;</div>';
    const pno = `<div class="m-pno">${N(p)}</div>`;
    box.style.fontFamily = `"qcf${p}"`;
    // أولاً: الصفحة كما في المصحف الورقي، ونقيس أطول سطر لنحسب الحجم المناسب للشاشة
    box.className = 'm-sheet' + (p <= 2 ? ' opening' : '');
    box.style.fontSize = '20px';
    box.innerHTML = d.l.map(l => l[0] === 'h' ? head(l[1]) : l[0] === 'b' ? bas : `<div class="m-line">${l.map(word).join('')}</div>`).join('') + pno;
    const cs = getComputedStyle(box), inner = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const lines = $$('.m-line', box);
    // مسافة ثابتة بين الكلمات (٠٫١٥ من حجم الخط) كما في quran.com
    const widths = lines.map(l => [...l.children].reduce((s, c) => s + c.getBoundingClientRect().width, 0) + (l.children.length - 1) * 20 * 0.15);
    const widest = Math.max(1, ...widths);
    M.fit = Math.min(M.wide ? 90 : 42, 20 * (inner - 4) / widest);
    if (z === 0) {
      lines.forEach((l, i) => l.classList.toggle('c', p <= 2 || widths[i] < widest * 0.8));
      box.style.fontSize = M.fit + 'px';
    } else {
      // تكبير: نفس رسم المصحف، والكلمات تنساب على أسطر أكثر
      let html = '', buf = [];
      const flush = () => { if (buf.length) html += `<div class="m-flow">${buf.join(' ')}</div>`; buf = []; };
      d.l.forEach(l => { if (l[0] === 'h') { flush(); html += head(l[1]); } else if (l[0] === 'b') { flush(); html += bas; } else buf.push(...l.map(word)); });
      flush();
      box.className = 'm-sheet flow';
      box.style.fontSize = (M.fit * ZOOMS[Math.min(z, ZOOMS.length - 1)]) + 'px';
      box.innerHTML = html + pno;
    }
    // إطار عنوان السورة بعرض الصفحة
    // نرسمه على لوحة بمقاس حبره الحقيقي حتى لا يُقصّ شيء من أطرافه
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = '100px qcfbsml'; meas.direction = 'ltr'; meas.textAlign = 'left';
    const m = meas.measureText('ﰠ');
    const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    $$('.m-head', box).forEach(h => {
      const w = h.clientWidth, k = w / inkW, H = Math.ceil(inkH * k) + 2, dpr = window.devicePixelRatio || 1;
      const c = document.createElement('canvas');
      c.className = 'm-frame'; c.setAttribute('aria-hidden', 'true');
      c.width = Math.round(w * dpr); c.height = Math.round(H * dpr); c.style.width = w + 'px'; c.style.height = H + 'px';
      const x = c.getContext('2d');
      x.scale(dpr * k, dpr * k); x.font = '100px qcfbsml'; x.direction = 'ltr'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      x.fillStyle = getComputedStyle(h).getPropertyValue('--m-frame').trim() || '#2b7a72';
      x.fillText('ﰠ', m.actualBoundingBoxLeft, m.actualBoundingBoxAscent + 1 / k);
      $('.m-frame', h).replaceWith(c);
      h.style.height = H + 'px';
      $('.m-sname', h).style.fontSize = (100 * k * 0.8) + 'px';
    });
    mMark();
  }
  function mMark() {
    const d = M.data; if (!d) return;
    const mark = (store.get('mushafMark', null) || {}).k;
    $$('#mPage .w').forEach(w => { const k = d.k[+w.dataset.vi]; w.classList.toggle('marked', k === mark); w.classList.toggle('sel', k === M.sel); w.classList.toggle('play', k === M.playKey && !!M.audio && !M.audio.paused); });
    // تظليل العلامة متصل: نملأ الفراغ بين كل كلمتين متجاورتين على نفس السطر
    const ms = $$('#mPage .w.marked'), box = ms.map(w => w.getBoundingClientRect()), same = i => i > 0 && i < ms.length && Math.abs(box[i].top - box[i - 1].top) < 4;
    ms.forEach((w, i) => {
      w.style.setProperty('--gap', same(i) ? Math.max(0, box[i - 1].left - box[i].right) + 0.5 + 'px' : '0px');
      w.classList.toggle('mk-a', !same(i)); w.classList.toggle('mk-z', !same(i + 1));
    });
  }
  function mAyahSheet(key) {
    M.sel = key; mMark();
    const d = M.data, text = d.t[d.k.indexOf(key)];
    const mark = store.get('mushafMark', null), marked = mark && mark.k === key;
    openSheet(`<h2 id="sheetTitle" class="center">${ayahLabel(key)}</h2>
      <p class="m-ayah-text">${esc(text)}</p>
      <div class="m-actions">
        <button class="btn" data-act="m-play" data-key="${key}">${ICON.play} استمع من هنا</button>
        <button class="btn ghost" data-act="m-tafsir" data-key="${key}">${ICON.book} التفسير الميسر</button>
        <button class="btn ghost" data-act="m-copy" data-key="${key}">${ICON.copy} نسخ الآية</button>
        <button class="btn ghost" data-act="m-mark" data-key="${key}">${BOOKMARK} ${marked ? 'إزالة العلامة' : 'ضع علامة هنا'}</button>
      </div>
      <div id="mTafsir"></div>`);
    $('#sheet').dataset.kind = 'ayah';
  }
  async function mTafsir(key) {
    const box = $('#mTafsir'); if (!box) return;
    box.innerHTML = '<p class="muted small center">جارٍ تحميل التفسير…</p>';
    try {
      const r = await fetch(`https://api.quran.com/api/v4/tafsirs/16/by_ayah/${key}`);
      if (!r.ok) throw 0;
      const j = await r.json();
      const txt = new DOMParser().parseFromString(j.tafsir.text || '', 'text/html').body.textContent.trim();
      if ($('#mTafsir')) $('#mTafsir').innerHTML = `<div class="m-tafsir"><b>التفسير الميسر</b><p>${esc(txt)}</p></div>`;
    } catch (e) { if ($('#mTafsir')) $('#mTafsir').innerHTML = '<p class="muted small center">التفسير يحتاج اتصالاً بالإنترنت.</p>'; }
  }
  const ayahPlain = key => { const d = M.data; return d.t[d.k.indexOf(key)].replace(/[ \s]*[٠-٩]+$/, '').trim(); };

  // التلاوة: آية آية مع تظليلها، وتنتقل الصفحة تلقائياً
  const mReciter = () => RECITERS.find(r => r.id === store.get('reciter')) || RECITERS[0];
  const mUrl = (s, a) => `https://everyayah.com/data/${mReciter().id}/${pad3(s)}${pad3(a)}.mp3`;
  function mAudio() {
    if (!M.audio) {
      const a = new Audio(); a.preload = 'auto';
      a.addEventListener('ended', () => { if (M.queue) { const k = M.queue; M.queue = null; mPlayFile(k); } else mNextAyah(); });
      ['play', 'pause', 'playing', 'waiting'].forEach(ev => a.addEventListener(ev, () => { mPlayerUI(); mMark(); }));
      a.addEventListener('error', () => { if (M.playKey) { toast('تعذّر تشغيل التلاوة — تحقق من الإنترنت'); mStop(); } });
      M.audio = a;
    }
    return M.audio;
  }
  function mPlayFile(key, basmala) {
    const [s, a] = key.split(':').map(Number), au = mAudio();
    M.playKey = key; M.queue = basmala ? key : null;
    au.src = basmala ? mUrl(1, 1) : mUrl(s, a);
    au.play().catch(() => toast('تعذّر التشغيل — تحقق من الإنترنت'));
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: ayahLabel(key), artist: mReciter().name, album: 'مكتبة ' + S.name, artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
        navigator.mediaSession.setActionHandler('play', () => (M.playKey ? M.audio : player.a)?.play());
        navigator.mediaSession.setActionHandler('pause', () => (M.playKey ? M.audio : player.a)?.pause());
        navigator.mediaSession.setActionHandler('nexttrack', () => { if (M.playKey) mNextAyah(); });
      } catch (e) { }
    }
    mPlayerUI(); mMark();
  }
  // يبدأ من آية: مع البسملة إن كانت أول السورة (عدا الفاتحة والتوبة)
  function mStart(key) {
    if (player.a && !player.a.paused) player.a.pause();
    const [s, a] = key.split(':').map(Number);
    mPlayFile(key, a === 1 && s !== 1 && s !== 9);
  }
  async function mNextAyah() {
    if (!M.playKey) return;
    const [s, a] = M.playKey.split(':').map(Number);
    let idx; try { idx = await mIndex(); } catch (e) { mStop(); return; }
    let ns = s, na = a + 1;
    if (na > idx.v[s - 1].length) { ns = s + 1; na = 1; }
    if (ns > 114) { mStop(); toast('صدق الله العظيم'); return; }
    const key = ns + ':' + na, pg = idx.v[ns - 1][na - 1];
    if (route.name === 'mushaf' && pg !== M.page) await mShow(pg);
    mStart(key);
  }
  function mStop() { if (M.audio) { M.audio.pause(); M.audio.removeAttribute('src'); M.audio.load(); } M.playKey = null; M.queue = null; mPlayerUI(); mMark(); }
  function mPlayerUI() {
    const el = $('#mPlayer'); if (!el) return;
    if (!M.playKey) { el.hidden = true; el.innerHTML = ''; return; }
    const playing = M.audio && !M.audio.paused;
    el.hidden = false;
    el.innerHTML = `<button class="m-pbtn" data-act="m-ptoggle" aria-label="${playing ? 'إيقاف مؤقت' : 'تشغيل'}">${playing ? ICON.pause : ICON.play}</button>
      <span class="m-pinfo"><b>${ayahLabel(M.playKey)}</b><button class="m-reciter" data-act="m-reciters">${esc(mReciter().name)}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></span>
      <button class="m-pclose" data-act="m-stop" aria-label="إيقاف التلاوة">×</button>`;
  }
  function mRecitersSheet() {
    const cur = mReciter().id;
    openSheet(`<h2 id="sheetTitle" class="center">اختر القارئ</h2>
      <div class="m-list">${RECITERS.map(r => `<button class="m-row ${r.id === cur ? 'active' : ''}" data-reciter="${r.id}"><b>${r.name}</b>${r.id === cur ? ICON.check : ''}</button>`).join('')}</div>`);
  }

  // الفهرس والتنقل والتنزيل الكامل
  async function mIndexSheet(tab) {
    tab = tab || 'surah';
    let idx; try { idx = await mIndex(); } catch (e) { toast('الفهرس يحتاج اتصالاً بالإنترنت أول مرة'); return; }
    const mark = store.get('mushafMark', null);
    const row = (no, name, pg) => `<button class="m-row" data-mgo="${pg}"><span class="no">${N(no)}</span><b>${name}</b><small>صفحة ${N(pg)}</small></button>`;
    const list = tab === 'surah'
      ? window.SURAHS.map((n, i) => row(i + 1, 'سورة ' + n, idx.s[i])).join('')
      : idx.j.map((pg, i) => row(i + 1, 'الجزء ' + N(i + 1), pg)).join('');
    openSheet(`<h2 id="sheetTitle" class="center">فهرس المصحف</h2>
      ${mark ? `<button class="btn gold-btn block" data-mgo="${mark.p}">${BOOKMARK} العلامة: ${ayahLabel(mark.k)}</button>` : ''}
      <div class="m-go"><input class="field" id="mGoPage" inputmode="numeric" autocomplete="off" placeholder="رقم الصفحة (١–٦٠٤)" aria-label="رقم الصفحة"><button class="btn sm" data-act="m-go">اذهب</button></div>
      <div class="chips m-tabs"><button class="chip ${tab === 'surah' ? 'active' : ''}" data-act="m-index" data-tab="surah">السور</button><button class="chip ${tab === 'juz' ? 'active' : ''}" data-act="m-index" data-tab="juz">الأجزاء</button></div>
      <div class="m-list">${list}</div>
      <button class="btn ghost block" style="margin-top:12px" data-act="m-dlsheet">${ICON.download} تحميل للقراءة بدون إنترنت</button>`);
  }
  // صفحات السورة من أول آية إلى آخر آية
  const surahPages = (idx, n) => { const v = idx.v[n - 1], a = []; for (let p = v[0]; p <= v[v.length - 1]; p++) a.push(p); return a; };
  const pageFiles = p => [`data/mushaf/${pad3(p)}.json`, `fonts/qcf/p${p}.woff2`];
  const BASE_FILES = ['data/mushaf/index.json', 'fonts/bsml.ttf', 'fonts/surah-names.woff2', 'fonts/hafs.woff2'];
  const savedSurahs = () => store.get('mushafSurahs', []);
  function mDlHTML() {
    if (store.get('mushafAll', false)) return `<p class="small muted center">${ICON.check} المصحف محفوظ كاملاً في جهازك للقراءة بدون إنترنت</p>`;
    if (M.dl) return `<p class="small center">${esc(M.dl.label)}… ${N(Math.floor(M.dl.done / M.dl.total * 100))}٪</p><div class="progress"><i style="width:${M.dl.done / M.dl.total * 100}%"></i></div>`;
    return `<button class="btn gold-btn block" data-act="m-download">${ICON.download} حمّل المصحف كاملاً (١٠٠ ميجا تقريباً)</button>`;
  }
  async function mDlSheet() {
    if (!('caches' in window)) { toast('المتصفح لا يدعم الحفظ بدون إنترنت'); return; }
    let idx; try { idx = await mIndex(); } catch (e) { toast('التحميل يحتاج اتصالاً بالإنترنت'); return; }
    const done = savedSurahs(), all = store.get('mushafAll', false);
    openSheet(`<h2 id="sheetTitle" class="center">القراءة بدون إنترنت</h2>
      <p class="small muted center" style="margin:0 0 10px">الصفحات التي تفتحها تُحفظ تلقائياً. ويمكنك تحميل سورة بعينها أو المصحف كاملاً.</p>
      <div class="m-dl" id="mDl">${mDlHTML()}</div>
      <h3 style="margin:16px 0 8px;font-size:16px">أو حمّل سورة سورة</h3>
      <div class="m-list" id="mDlList">${window.SURAHS.map((n, i) => {
        const ok = all || done.includes(i + 1), pg = surahPages(idx, i + 1).length;
        return `<button class="m-row ${ok ? 'saved' : ''}" data-dl-surah="${i + 1}" ${ok ? 'aria-disabled="true"' : ''}><span class="no">${N(i + 1)}</span><b>سورة ${n}</b><small>${ok ? ICON.check + ' محفوظة' : (pg === 1 ? 'صفحة واحدة' : pg === 2 ? 'صفحتان' : N(pg) + (pg <= 10 ? ' صفحات' : ' صفحة'))}</small>${ok ? '' : ICON.download}</button>`;
      }).join('')}</div>`);
  }
  async function mFetchFiles(files, label) {
    const cache = await caches.open(MUSHAF_CACHE);
    M.dl = { done: 0, total: files.length, label };
    const ui = () => { const b = $('#mDl'); if (b) b.innerHTML = mDlHTML(); };
    ui();
    let i = 0, fail = 0;
    const worker = async () => {
      while (i < files.length) {
        const f = files[i++];
        try { if (!(await cache.match(f))) { const r = await fetch(f); if (r.ok) await cache.put(f, r); else fail++; } } catch (e) { fail++; }
        M.dl.done++; if (M.dl.done % 6 === 0 || M.dl.done === M.dl.total) ui();
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    M.dl = null; ui();
    return !fail;
  }
  async function mDownloadAll() {
    if (M.dl || !('caches' in window)) return;
    const files = BASE_FILES.slice(); for (let p = 1; p <= 604; p++) files.push(...pageFiles(p));
    if (await mFetchFiles(files, 'جارٍ تحميل المصحف')) { store.set('mushafAll', true); store.set('mushafSurahs', window.SURAHS.map((_, i) => i + 1)); toast('تم حفظ المصحف كاملاً'); if ($('#mDlList')) mDlSheet(); }
    else toast('لم يكتمل التحميل — تحقق من الإنترنت وأعد المحاولة');
  }
  async function mDownloadSurah(n) {
    if (M.dl) { toast('انتظر حتى يكتمل التحميل الحالي'); return; }
    if (!('caches' in window)) return;
    const idx = await mIndex(), files = BASE_FILES.slice();
    surahPages(idx, n).forEach(p => files.push(...pageFiles(p)));
    const row = $(`[data-dl-surah="${n}"] small`); if (row) row.textContent = 'جارٍ التحميل…';
    if (await mFetchFiles(files, 'جارٍ تحميل سورة ' + window.SURAHS[n - 1])) {
      store.set('mushafSurahs', Array.from(new Set(savedSurahs().concat(n))));
      toast('حُفظت سورة ' + window.SURAHS[n - 1] + ' للقراءة بدون إنترنت');
    } else toast('لم يكتمل التحميل — تحقق من الإنترنت');
    if ($('#mDlList')) { const y = $('#mDlList').scrollTop; await mDlSheet(); $('#mDlList').scrollTop = y; }
  }
  function mGo() {
    const v = +toLatinDigits(($('#mGoPage') || {}).value || '').trim();
    if (!(v >= 1 && v <= 604)) { toast('اكتب رقم صفحة من ١ إلى ٦٠٤'); return; }
    closeSheet(); mShow(v, true);
  }
  function mTurn(d) {
    if (route.name !== 'mushaf') return;
    if (d > 0 && M.page === 604 && !route.params.w) { location.hash = '#/khatma'; return; }
    mShow(M.page + d);
  }
  let mTouch = null;
  document.addEventListener('touchstart', e => {
    if (route.name !== 'mushaf' || !e.target.closest('#mPage') || e.touches.length > 1) { mTouch = null; return; }
    const t = e.touches[0]; mTouch = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!mTouch) return;
    const t = e.changedTouches[0], dx = t.clientX - mTouch.x, dy = t.clientY - mTouch.y; mTouch = null;
    // السحب لليمين يفتح الصفحة التالية، كتقليب المصحف الورقي
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { M.swiped = Date.now(); mTurn(dx > 0 ? 1 : -1); }
  }, { passive: true });
  // الجوال على جنب: نفس أسطر المصحف بعرض الشاشة كاملاً، والنزول بالسحب
  const WIDE = window.matchMedia('(orientation: landscape) and (max-height: 540px) and (min-width: 560px)');
  function mWide() {
    const on = route.name === 'mushaf' && WIDE.matches;
    if (on === !!M.wide) return;
    M.wide = on; document.body.classList.toggle('m-wide', on);
    if (on) { M.wasFull = document.body.classList.contains('m-full'); mFull(true); }
    else if (route.name === 'mushaf') mFull(!!M.wasFull);
  }
  // أول كلمة ظاهرة، حتى يبقى القارئ عند نفس السطر بعد لفّ الجوال
  let mScrollT;
  window.addEventListener('scroll', () => {
    if (route.name !== 'mushaf') return;
    clearTimeout(mScrollT);
    mScrollT = setTimeout(() => { if (window.innerWidth === M.w) M.top = $$('#mPage .w').findIndex(w => w.getBoundingClientRect().top >= -8); }, 80);
  }, { passive: true });
  function mKeepPlace(i) {
    const w = $$('#mPage .w')[i]; if (!w) return;
    const y = w.getBoundingClientRect().top + window.scrollY, h = w.offsetHeight;
    window.scrollTo({ top: i < 1 || y + h < window.innerHeight * 0.8 ? 0 : y - 8, behavior: 'instant' });
  }
  let mResizeT;
  window.addEventListener('resize', () => {
    clearTimeout(mResizeT);
    mResizeT = setTimeout(() => {
      if (route.name !== 'mushaf' || window.innerWidth === M.w) return;
      const i = M.top || 0; mWide(); mDraw(); mKeepPlace(i); M.top = i;
    }, 150);
  });
  function mClick(t) {
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act, key = act.dataset.key;
      if (a === 'm-next') mTurn(1);
      else if (a === 'm-prev') mTurn(-1);
      else if (a === 'm-zoom') mSetZoom(+act.dataset.d);
      else if (a === 'm-index') mIndexSheet(act.dataset.tab);
      else if (a === 'm-go') mGo();
      else if (a === 'm-retry') mShow(M.page);
      else if (a === 'm-mine') mShow(store.get('mushafPage', 1), true);
      else if (a === 'm-download') mDownloadAll();
      else if (a === 'm-dlsheet') mDlSheet();
      else if (a === 'm-play') { closeSheet(); mStart(key); }
      else if (a === 'm-tafsir') mTafsir(key);
      else if (a === 'm-copy') copy(`﴿${ayahPlain(key)}﴾\n${ayahLabel(key)}`, 'تم نسخ الآية');
      else if (a === 'm-mark') {
        const m = store.get('mushafMark', null);
        if (m && m.k === key) { store.set('mushafMark', null); toast('أُزيلت العلامة'); }
        else { store.set('mushafMark', { k: key, p: M.page }); toast('وُضعت العلامة على ' + ayahLabel(key)); }
        closeSheet(); mMark();
      }
      else if (a === 'm-ptoggle') { const au = mAudio(); if (au.paused) au.play().catch(() => toast('تعذّر التشغيل — تحقق من الإنترنت')); else au.pause(); }
      else if (a === 'm-stop') mStop();
      else if (a === 'm-reciters') mRecitersSheet();
      else return false;
      return true;
    }
    const ds = t.closest('[data-dl-surah]');
    if (ds) { if (ds.getAttribute('aria-disabled') !== 'true') mDownloadSurah(+ds.dataset.dlSurah); return true; }
    const rc = t.closest('[data-reciter]');
    if (rc) { store.set('reciter', rc.dataset.reciter); closeSheet(); toast('القارئ: ' + mReciter().name); if (M.playKey) mStart(M.playKey); return true; }
    const go = t.closest('[data-mgo]');
    if (go) { closeSheet(); if (route.name !== 'mushaf') location.hash = '#/mushaf?p=' + go.dataset.mgo; else mShow(+go.dataset.mgo, true); return true; }
    const w = t.closest('#mPage .w');
    if (w && M.data && !(M.swiped && Date.now() - M.swiped < 400)) { mAyahSheet(M.data.k[+w.dataset.vi]); return true; }
    // الضغط على الصفحة خارج الكلمات يخفي الأشرطة ويُبقي صفحة المصحف وحدها، والضغط مرة ثانية يُرجعها
    const full = document.body.classList.contains('m-full');
    if (route.name === 'mushaf' && !(M.swiped && Date.now() - M.swiped < 400)
        && !t.closest('a,button,input,.sheet,.m-player') && (full || t.closest('#mPage'))) { mFull(!full); return true; }
    return false;
  }
  function mFull(on) {
    document.body.classList.toggle('m-full', on);
    if (on && !store.get('mushafFullHint', false)) { store.set('mushafFullHint', true); toast('اضغط على الصفحة مرة ثانية لإظهار الأزرار'); }
  }

  /* ====================== التوجيه ====================== */
  const TITLES = { home: '', prayer: 'الصلاة', quran: 'القرآن الكريم', adhkar: 'الأذكار', tasbeeh: 'المسبحة', duas: 'ادعُ له', card: 'شارك كصورة', post: 'نشرة', posts: 'النشرات', admin: 'لوحة التحكم', rawafid: 'روافد', mushaf: 'المصحف', khatma: 'دعاء الختم' };
  let route = { name: 'home', params: {} };
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const params = {};
    (qs || '').split('&').filter(Boolean).forEach(p => { const [k, v] = p.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    const pm = path.match(/^post\/(\d+)$/); if (pm) return { name: 'post', params: Object.assign(params, { id: pm[1] }) };
    return { name: pages[path] ? path : 'home', params };
  }
  function render(scrollTop = true) {
    route = parseHash();
    const main = $('#main');
    main.innerHTML = pages[route.name](route.params);
    $$('.tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === route.name || (route.name === 'duas' && a.dataset.tab === 'home') || ((route.name === 'mushaf' || route.name === 'khatma') && a.dataset.tab === 'quran')));
    $('#main').style.zoom = route.name === 'mushaf' ? 1 : SCALES[fontLevel()];
    document.body.classList.toggle('in-mushaf', route.name === 'mushaf');
    if (route.name !== 'mushaf') document.body.classList.remove('m-full');
    if (route.name === 'mushaf') { if (!$('#topbarTitle .m-top')) $('#topbarTitle').innerHTML = M_TOP; }
    else $('#topbarTitle').textContent = TITLES[route.name];
    mWide();
    if (route.name === 'mushaf') mOpen(route.params); else if (M.playKey) mStop();
    applyScale();
    $('#backBtn').hidden = route.name === 'home';
    document.title = (TITLES[route.name] ? TITLES[route.name] + ' — ' : '') + 'مكتبة ' + S.name;
    if (scrollTop) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (route.name === 'tasbeeh') updateRing();
    if (route.name === 'card') drawCard();
    $('#rawafidBtn').classList.toggle('current', route.name === 'rawafid');
    if (route.name === 'home') loadActivePost();
    if (route.name === 'post') loadPostPage(route.params.id);
    if (route.name === 'posts') loadArchive();
    if (route.name === 'admin') loadAdmin();
    updatePlayerUI();
    // إظهار التصنيف المختار داخل شريطه أفقياً فقط — بدون تحريك الصفحة
    $$('.chips').forEach(row => { const c = $('.chip.active', row); if (c && row.scrollWidth > row.clientWidth) row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; });
    if (deferredInstall) showInstallBtn();
    onScroll();
  }
  function refreshAll() {
    // تحديث الأجزاء التي تعتمد على الموقع بدون فقدان مكان التمرير
    const now = new Date();
    if (route.name === 'home' || route.name === 'prayer') {
      const hero = $('[data-region="hero"]'); if (hero) hero.innerHTML = prayerHero(route.name === 'prayer');
      if (route.name === 'prayer') render(false);
      if (route.name === 'home') {
        const s = $('[data-region="sunnah"]');
        if (s) { const tmp = document.createElement('div'); tmp.innerHTML = pages.home(); const ns = $('[data-region="sunnah"]', tmp); if (ns) s.innerHTML = ns.innerHTML; }
      }
    }
    $$('[data-bind="loc"]').forEach(e => e.textContent = locLabel());
    void now;
  }

  /* ====================== المؤقّت ====================== */
  let lastMinute = -1, lastDay = '';
  function tick() {
    const now = new Date();
    const els = $$('[data-countdown]');
    if (els.length) {
      const nx = P.next(loc, now);
      els.forEach(e => e.textContent = fmtCountdown(nx.at - now));
      $$('[data-countdown-words]').forEach(e => e.textContent = countdownWords(nx.at - now));
      if (nx.at - now <= 1000) setTimeout(refreshAll, 1500);
    }
    const m = now.getMinutes();
    if (m !== lastMinute) {
      const d = P.ymdIn(now, loc.tz); const dk = `${d.y}-${d.m}-${d.d}`;
      if (lastMinute !== -1 && (dk !== lastDay || m % 5 === 0)) refreshAll();
      lastMinute = m; lastDay = dk;
    }
  }

  /* ====================== نافذة اختيار الموقع ====================== */
  function openSheet(html) {
    const sh = $('#sheet'), bd = $('#sheetBackdrop');
    sh.innerHTML = '<div class="grip"></div>' + html;
    sh.hidden = false; bd.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = sh.querySelector('input:not([data-nofocus]),button.btn'); f && f.focus({ preventScroll: true }); }, 50);
  }
  function closeSheet() { if (M.sel) { M.sel = null; mMark(); } delete $('#sheet').dataset.kind; $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true; document.body.style.overflow = ''; }

  function openLocationSheet() {
    const hint = geoStatus === 'denied'
      ? `<div class="card" style="box-shadow:none;background:var(--gold-soft);border-color:var(--gold);padding:14px;margin-top:12px"><b>إذن الموقع مرفوض</b>
         <p class="small" style="margin:4px 0 0">${isIOS ? 'من الإعدادات ← الخصوصية والأمان ← خدمات الموقع ← Safari ← «أثناء الاستخدام»، ثم أعد فتح الصفحة.' : 'اضغط على رمز القفل ' + ICON.lock + ' بجانب الرابط ← الأذونات ← الموقع ← سماح، ثم أعد المحاولة.'}</p></div>`
      : '';
    const inAppHint = inApp ? `<p class="small" style="margin:10px 0 0;color:var(--danger)">يبدو أنك فتحت الرابط من داخل تطبيق (واتساب/إنستقرام…). لتحديد الموقع تلقائياً افتحه في ${isIOS ? 'Safari' : 'Chrome'} من قائمة ${ICON.dotsH}.</p>` : '';
    openSheet(`
      <h2 id="sheetTitle" class="center">موقعك لأوقات الصلاة</h2>
      <p class="center small muted" style="margin:4px 0 14px">الحالي: <b>${esc(loc.name)}</b></p>
      <button class="btn block" data-act="gps">${ICON.gps} استخدم موقع جوالي تلقائياً</button>
      ${hint}${inAppHint}
      <div class="divider" style="margin:18px 0 12px">أو اختر مدينتك / محافظتك</div>
      <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input class="field" id="citySearch" type="search" placeholder="ابحث: جدة، الخرج، صبيا…" aria-label="ابحث عن مدينة"></div>
      <div class="city-list" id="cityList">${cityButtons('')}</div>`);
  }
  const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^ال/, '').trim();
  function cityButtons(q) {
    const nq = norm(q);
    const list = window.CITIES.map((c, i) => ({ c, i })).filter(({ c }) => !nq || norm(c.name).includes(nq) || norm(c.name.replace(/^ال/, '')).includes(nq));
    if (!list.length) return '<p class="center muted small" style="padding:14px">لا توجد نتائج — جرّب «استخدم موقع جوالي».</p>';
    return list.map(({ c, i }) => `<button data-city="${i}" class="${loc.source === 'manual' && loc.name === c.name ? 'sel' : ''}"><span>${c.name}</span><span class="xs muted">${c.country === 'SA' ? '' : c.country}</span></button>`).join('');
  }

  function openIntro() {
    openSheet(`<div class="intro">
      <h2 id="sheetTitle" style="margin-top:6px">مكتبة صدقة جارية</h2>
      <p class="muted small" style="margin:8px 0 0">للوالد <b style="color:var(--text)">${esc(S.name)}</b> — رحمه الله<br>تجمع ما يُهدى إليه من ذكرٍ ودعاء.</p>
      <ul class="clean">
        <li>القرآن الكريم وختمُه</li><li>أذكار الصباح والمساء والنوم وبعد الصلاة</li><li>الرقية الشرعية</li><li>المسبحة الإلكترونية</li>
        <li>أوقات الصلاة حسب موقعك والقبلة</li><li>أدعية للميت من السنة وغيرها</li><li>الصدقة الجارية</li>
      </ul>
      <button class="btn block" style="margin-top:20px" data-act="close-sheet">ابدأ التصفّح</button>
    </div>`);
  }

  /* ====================== التفاعل ====================== */
  function updateRing() {
    const st = store.get('tasbeeh', { p: 0, target: 33, c: 0, rounds: 0, total: 0 });
    const r = $('#ring'); if (!r) return;
    const frac = st.target ? (st.c % st.target) / st.target : 0;
    r.style.strokeDashoffset = String(289 * (1 - frac));
  }
  function tasbeehTap() {
    const st = store.get('tasbeeh', { p: 0, target: 33, c: 0, rounds: 0, total: 0 });
    st.c++; st.total++;
    let completed = false;
    if (st.target && st.c >= st.target) { st.rounds++; st.c = 0; completed = true; }
    store.set('tasbeeh', st);
    $('#tCount').textContent = N(st.c);
    $('#tTotal').textContent = N(st.total);
    $('#tRounds').textContent = N(st.rounds);
    const b = $('#bead'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 90);
    if (completed) { vibrate([60, 60, 120]); toast('أتممت ' + N(st.target) + ' — تقبّل الله'); } else vibrate(12);
    updateRing();
  }

  // في وضع «ذكر واحد»: الذكر السابق للحالي (أو آخر ذكر إذا انتهت كلها)
  function prevDhikrIdx(st) { const cur = st.r.findIndex(x => x > 0); return cur === -1 ? st.r.length - 1 : cur - 1; }
  function dhikrUndo(btn) {
    const card = btn.closest('.dhikr'), box = btn.closest('[data-cat]'), cat = box.dataset.cat, st = adhkarState(cat);
    const items = window.ADHKAR[cat].items, i = +card.dataset.i;
    if (st.r[i] > 0 && st.r[i] < items[i].n) st.r[i]++;          // تراجع عن آخر ضغطة في نفس الذكر
    else { const p = prevDhikrIdx(st); if (p < 0) return; if (st.r[p] === 0) st.r[p] = 1; } // الرجوع للذكر السابق
    store.set(`adhkar:${cat}`, st); vibrate(15);
    render(false);
    if (focusOn()) { const nb = $('[data-cat]'); if (nb) nb.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function dhikrTap(card) {
    const cat = card.parentElement.dataset.cat, i = +card.dataset.i;
    const st = adhkarState(cat);
    if (st.r[i] === 0) return;
    st.r[i]--; store.set(`adhkar:${cat}`, st);
    const items = window.ADHKAR[cat].items;
    $('[data-count]', card).innerHTML = st.r[i] === 0 ? ICON.check : N(st.r[i]);
    card.setAttribute('aria-label', `ذكر ${i + 1}، المتبقي ${st.r[i]}`);
    const total = items.reduce((a, x) => a + x.n, 0), left = st.r.reduce((a, b) => a + b, 0);
    $('[data-bind="adhkar-bar"]').style.width = (1 - left / total) * 100 + '%';
    $('[data-bind="adhkar-done"]').textContent = N(st.r.filter(x => x === 0).length);
    if (st.r[i] === 0) {
      vibrate(40); card.classList.add('done');
      const nextIdx = st.r.findIndex(x => x > 0);
      $$('.dhikr', card.parentElement).forEach(c => c.classList.toggle('current', +c.dataset.i === nextIdx));
      const nu = $(`.dhikr[data-i="${nextIdx}"] .undo-btn`, card.parentElement); if (nu) nu.hidden = false;
      if (focusOn()) setTimeout(() => card.parentElement.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      else { const next = card.nextElementSibling; if (next && next.classList.contains('dhikr')) setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250); }
    } else { vibrate(25); const u = $('.undo-btn', card); if (u) u.hidden = false; }
    if (left === 0) { const f = $('[data-bind="adhkar-finish"]'); f.hidden = false; setTimeout(() => f.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }
  }

  async function shareSite(text) {
    const url = location.origin + location.pathname;
    const data = { title: 'مكتبة ' + S.name, text: text || ('مكتبة ' + S.name + ' رحمه الله\nصدقة جارية: علمٌ يُنتفع به، وأجرٌ نرجو أن يمتدّ إليه.'), url };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copy((text ? text + '\n' : '') + url, 'تم نسخ الرابط');
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) { } ta.remove(); }
    toast(msg || 'تم النسخ');
  }

  let compassOn = false;
  async function enableCompass() {
    const note = $('#compassNote');
    const q = P.qibla(loc.lat, loc.lng);
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== 'granted') { note.textContent = 'لم يُسمح بالوصول للبوصلة.'; return; }
      }
    } catch (e) { }
    if (!('ondeviceorientationabsolute' in window) && !('ondeviceorientation' in window)) { note.textContent = 'جهازك لا يدعم البوصلة — يمكنك الاعتماد على الدرجة الموضّحة.'; return; }
    if (compassOn) return; compassOn = true;
    note.textContent = 'أمسك الجوال أفقياً، وسيتحوّل الإطار إلى اللون الأخضر عند استقبال القبلة.';
    const handler = e => {
      let heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (e.absolute && e.alpha != null) heading = 360 - e.alpha;
      if (heading == null) return;
      const rose = $('#rose'), dial = $('#dial'); if (!rose) return;
      rose.style.transform = `rotate(${-heading}deg)`;
      const diff = Math.abs(((q - heading + 540) % 360) - 180);
      dial.classList.toggle('aligned', diff < 5);
      if (diff < 5 && !dial.dataset.buzz) { vibrate(30); dial.dataset.buzz = '1'; } else if (diff >= 8) delete dial.dataset.buzz;
    };
    window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', handler, true);
  }

  // تثبيت كتطبيق (أندرويد)
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; showInstallBtn(); });
  function showInstallBtn() {
    const a = $('#installArea'); if (!a || !deferredInstall) return;
    a.innerHTML = '<button class="btn gold-btn" style="margin-top:10px" data-act="install">تثبيت التطبيق الآن</button>';
  }

  let juzTap = { n: 0, t: 0 }, pressT;
  document.addEventListener('click', async e => {
    const t = e.target;
    // طبقة الاهتزاز: النقرة على الطبقة تُحسب، والنقرة التي يمرّرها المتصفح بعدها للمفتاح تُتجاهل حتى لا يُعدّ مرتين
    if (t.matches('.hap input')) return;
    if (t.closest('.hap[data-for="bead"]')) { tasbeehTap(); return; }
    if (mClick(t)) return;
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'loc-sheet') openLocationSheet();
      else if (a === 'gps') { closeSheet(); geoSuggest = null; requestGPS(true); }
      else if (a === 'close-sheet') closeSheet();
      else if (a === 'intro') openIntro();
      else if (a === 'share') shareSite();
      else if (a === 'compass') enableCompass();
      else if (a === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; $('#installArea').innerHTML = ''; }
      else if (a === 'dua-plus') { const c = store.get('duaCount', 0) + 1; store.set('duaCount', c); $('#duaCount').textContent = N(c); vibrate(20); toast('تقبّل الله دعاءك'); }
      else if (a === 't-reset') { const st = store.get('tasbeeh', {}); st.c = 0; st.rounds = 0; store.set('tasbeeh', st); render(false); }
      else if (a === 'dhikr-undo') dhikrUndo(act);
      else if (a === 'adhkar-reset') { localStorage.removeItem('adhkar:' + act.dataset.cat); render(false); }
      else if (a === 'player-toggle') togglePlay(act.dataset.track);
      else if (a === 'track-rate') cycleRate();
      else if (a === 'track-seek') { if (player.track === act.dataset.track && player.a) seekBy(+act.dataset.d); }
      else if (a === 'player-back') { if (player.track === 'ruqyah') seekBy(-15); }
      else if (a === 'player-fwd') { if (player.track === 'ruqyah') seekBy(15); }
      else if (a === 'player-close') closePlayer();
      else if (a === 'admin-login') adminLogin();
      else if (a === 'admin-logout') { store.set('adminToken', null); render(false); }
      else if (a === 'admin-new') openPostEditor(null);
      else if (a === 'admin-save') savePost();
      else if (a === 'admin-remove-image') { editing.image_id = null; editing.blob = null; renderEditorImage(); }
      else if (a === 'card-share') shareCardImage();
      else if (a === 'notify-sheet') openNotifySheet();
      else if (a === 'notify-toggle') toggleNotify();
      else if (a === 'notify-test') testNotify();
      else if (a === 'dhikr-sheet') openDhikrSheet();
      else if (a === 'dhikr-toggle') toggleDhikr();
      else if (a === 'dhikr-add') addDhikr();
      else if (a === 'card-save') { if (!ownEmpty()) cardBlob().then(b => b && saveImage(b)); }
      else if (a === 'focus-toggle') { store.set('adhkarFocus', !focusOn()); render(false); }
      else if (a === 'khatma-reset') {
        openSheet(`<h2 id="sheetTitle" class="center">ابدأ ختمة جديدة؟</h2>
          <p class="center muted" style="margin:8px 0 0">سيُمسح تعليم الأجزاء المقروءة (${N(store.get('juz', []).length)} من ${N(30)}). عدد الختمات المكتملة يبقى محفوظاً.</p>
          <div class="juz-sheet-actions">
            <button class="btn block" data-act="khatma-reset-confirm">نعم، ابدأ ختمة جديدة</button>
            <button class="btn block ghost" data-act="close-sheet">إلغاء</button>
          </div>`);
      }
      else if (a === 'khatm-copy') copy(window.KHATM_DUA.join('\n\n'), 'تم نسخ الدعاء');
      else if (a === 'khatma-reset-confirm') { store.set('juz', []); closeSheet(); render(false); toast('بدأت ختمة جديدة'); }
      return;
    }
    const de = t.closest('[data-dhikr-every]'); if (de) { updateDhikr(d => { d.every = +de.dataset.dhikrEvery; }); return; }
    const dty = t.closest('[data-dhikr-type]'); if (dty) { updateDhikr(d => { const k = dty.dataset.dhikrType; d.types = d.types.includes(k) ? d.types.filter(x => x !== k) : d.types.concat(k); if (!d.types.length && !d.custom.length) d.types = [k]; }); return; }
    const ddel = t.closest('[data-dhikr-del]'); if (ddel) { updateDhikr(d => { d.custom = d.custom.filter((_, i) => i !== +ddel.dataset.dhikrDel); if (!d.types.length && !d.custom.length) d.types = DHIKR_DEFAULT.types.slice(); }); return; }
    if (t.closest('[data-dhikr-hajj]')) { updateDhikr(d => { d.hajj = !d.hajj; }); return; }
    const no = t.closest('[data-notify-offset]'); if (no) { updateNotifyPrefs(p => { const o = +no.dataset.notifyOffset; p.offsets = p.offsets.includes(o) ? p.offsets.filter(x => x !== o) : p.offsets.concat(o); if (!p.offsets.length) p.offsets = [0]; }); return; }
    const np = t.closest('[data-notify-prayer]'); if (np) { updateNotifyPrefs(p => { const k = np.dataset.notifyPrayer; p.prayers = p.prayers.includes(k) ? p.prayers.filter(x => x !== k) : p.prayers.concat(k); }); return; }
    const nx = t.closest('[data-notify-extra]'); if (nx) { updateNotifyPrefs(p => { const k = nx.dataset.notifyExtra; p[k] = !p[k]; }); return; }
    const ps = t.closest('[data-post-share]'); if (ps) { sharePost(+ps.dataset.postShare); return; }
    const pe = t.closest('[data-post-edit]'); if (pe) { openPostEditor(+pe.dataset.postEdit); return; }
    const ph = t.closest('[data-post-hide]'); if (ph) { togglePostHidden(+ph.dataset.postHide); return; }
    const pd = t.closest('[data-post-del]'); if (pd) { deletePost(+pd.dataset.postDel); return; }
    const pb = t.closest('[data-post-bg]'); if (pb) { editing.bg = pb.dataset.postBg; $$('[data-post-bg]').forEach(x => x.classList.toggle('active', x === pb)); return; }
    const pdays = t.closest('[data-post-days]'); if (pdays) { editing.days = +pdays.dataset.postDays; $('#pDays').value = editing.days; $$('[data-post-days]').forEach(x => x.classList.toggle('active', x === pdays)); return; }
    const ck = t.closest('[data-card-kind]'); if (ck) { const k = ck.dataset.cardKind; setCard({ kind: k, i: k === 'dua' ? Math.max(0, window.DUAS.findIndex(d => d.t.startsWith('اللهم اجعل قبره روضةً'))) : 0 }); return; }
    const cb = t.closest('[data-card-bg]'); if (cb) { setCard({ bg: cb.dataset.cardBg }); return; }
    const cs = t.closest('[data-card-size]'); if (cs) { setCard({ size: cs.dataset.cardSize }); return; }
    const city = t.closest('[data-city]');
    if (city) {
      const c = window.CITIES[+city.dataset.city];
      setLoc({ name: c.name, lat: c.lat, lng: c.lng, country: c.country, tz: c.tz, source: 'manual' });
      closeSheet(); toast('الأوقات الآن حسب ' + c.name); return;
    }
    if (t.closest('#bead')) { tasbeehTap(); return; }
    const tgt = t.closest('[data-target]');
    if (tgt) { const st = store.get('tasbeeh', { p: 0, target: 33, c: 0, rounds: 0, total: 0 }); st.target = +tgt.dataset.target; st.c = 0; st.rounds = 0; store.set('tasbeeh', st); render(false); return; }
    const dh = t.closest('.dhikr'); if (dh) { dhikrTap(dh); return; }
    const juz = t.closest('[data-juz]');
    if (juz) { openJuzSheet(+juz.dataset.juz); return; }
    const jm = t.closest('[data-juz-mark]');
    if (jm) { closeSheet(); toggleJuz(+jm.dataset.juzMark); return; }
    const sur = t.closest('[data-surah]'); if (sur) store.set('lastSurah', +sur.dataset.surah);
    const inst = t.closest('[data-install]');
    if (inst) { $$('[data-install]').forEach(b => b.classList.toggle('active', b === inst)); $('#installSteps').innerHTML = installSteps(inst.dataset.install); return; }
    const cp = t.closest('[data-copy]'); if (cp) { copy(window.DUAS[+cp.dataset.copy].t + '\n\n— ' + location.origin + location.pathname, 'تم نسخ الدعاء'); return; }
    const sd = t.closest('[data-share-dua]'); if (sd) { shareSite(window.DUAS[+sd.dataset.shareDua].t + '\n\nادعُ لـ' + S.name + ' رحمه الله'); return; }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-sunnah]'); if (b) toggleSunnah(b.dataset.sunnah); });
  function toggleJuz(n) {
    let j = store.get('juz', []);
    j = j.includes(n) ? j.filter(x => x !== n) : j.concat(n);
    if (j.length === 30) { store.set('khatmat', store.get('khatmat', 0) + 1); store.set('juz', []); vibrate([80, 60, 160]); location.hash = '#/khatma?done=1'; return; }
    else vibrate(20);
    store.set('juz', j); render(false);
  }
  function openJuzSheet(n) {
    const read = store.get('juz', []).includes(n);
    openSheet(`<h2 id="sheetTitle" class="center">الجزء ${N(n)}</h2>
      <div class="juz-sheet-actions">
        <a class="btn block" href="#/mushaf?j=${n}" data-act="close-sheet">${ICON.book} اقرأ الجزء</a>
        <button class="btn block ${read ? 'ghost' : 'gold-btn'}" data-juz-mark="${n}">${read ? 'إلغاء «تمت قراءته»' : ICON.check + ' تمت قراءته'}</button>
        <button class="btn block ghost" data-act="close-sheet">إغلاق</button>
      </div>`);
  }

  document.addEventListener('input', e => {
    if (e.target.id === 'cardOwn') { store.set('cardOwn', e.target.value); drawCard(); return; }
    if (e.target.id === 'citySearch') $('#cityList').innerHTML = cityButtons(e.target.value);
    if (e.target.id === 'surahSearch') {
      const q = norm(e.target.value);
      $$('#surahList .surah').forEach(a => a.hidden = q && !norm(a.dataset.name).includes(q) && String(a.dataset.surah) !== e.target.value.trim());
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'cardText') { setCard({ i: +e.target.value }); return; }
    if (e.target.id === 'dFrom' || e.target.id === 'dTo') { const f = +$('#dFrom').value, to = +$('#dTo').value; if (to <= f) { toast('يجب أن يكون وقت النهاية بعد وقت البداية'); renderDhikrSheet(); return; } updateDhikr(d => { d.from = f; d.to = to; }); return; }
    if (e.target.id === 'pImage' && e.target.files[0]) { pickImage(e.target.files[0]); return; }
    if (e.target.id === 'pDays') { editing.days = Math.max(1, +e.target.value || 14); $$('[data-post-days]').forEach(x => x.classList.toggle('active', +x.dataset.postDays === editing.days)); return; }
    if (e.target.matches('[data-player-seek]')) { const a = audioEl('ruqyah'); a.currentTime = curDur() * (+e.target.value / 1000); updatePlayerUI(); return; }
    if (e.target.id === 'tPhrase') { const st = store.get('tasbeeh', { p: 0, target: 33, c: 0, rounds: 0, total: 0 }); st.p = +e.target.value; st.c = 0; st.rounds = 0; store.set('tasbeeh', st); render(false); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Enter' && e.target.id === 'dOwn') { e.preventDefault(); addDhikr(); return; }
    if (route.name === 'mushaf' && $('#sheet').hidden && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { if (e.key === 'ArrowLeft') mTurn(1); if (e.key === 'ArrowRight') mTurn(-1); }
    if (e.key === 'Enter' && e.target.id === 'adminPass') { e.preventDefault(); adminLogin(); }
    if (e.key === 'Enter' && e.target.id === 'mGoPage') { e.preventDefault(); mGo(); }
    if (route.name === 'tasbeeh' && (e.key === ' ' || e.key === 'Enter') && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); tasbeehTap(); }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.classList.contains('dhikr')) { e.preventDefault(); dhikrTap(document.activeElement); }
  });
  $('#sheetBackdrop').addEventListener('click', closeSheet);
  $('#backBtn').addEventListener('click', () => { if (route.name === 'khatma') { location.hash = route.params.done ? '#/quran' : '#/mushaf?p=604'; return; } if (history.length > 1 && document.referrer.startsWith(location.origin)) history.back(); else location.hash = '#/'; });

  function focusOn() { return !!store.get('adhkarFocus', false); }

  // حجم الخط: عادي ← كبير ← أكبر
  const SCALES = [0.9, 1, 1.15, 1.3, 1.45], SCALE_NAMES = ['صغير', 'عادي', 'كبير', 'كبير جداً', 'الأكبر'];
  const fontLevel = () => { const v = store.get('fontLevel', null); return v == null ? Math.min(4, store.get('fontScale', 0) + 1) : v; };
  function applyScale() {
    const i = fontLevel();
    $('#main').style.zoom = route.name === 'mushaf' ? 1 : SCALES[i];
    $('#fontLevel').textContent = SCALE_NAMES[i];
    $('#fontMinus').disabled = i === 0; $('#fontPlus').disabled = i === SCALES.length - 1;
    if (route.name === 'mushaf') mZoomUI();
  }
  function setFont(d) { if (route.name === 'mushaf') { mSetZoom(d); return; } const i = Math.max(0, Math.min(SCALES.length - 1, fontLevel() + d)); store.set('fontLevel', i); applyScale(); vibrate(10); }
  function toggleFontPop(open) { const pop = $('#fontPop'); const show = open ?? pop.hidden; pop.hidden = !show; $('#fontBtn').setAttribute('aria-expanded', String(show)); }
  $('#fontBtn').addEventListener('click', e => { e.stopPropagation(); toggleFontPop(); });
  $('#fontMinus').addEventListener('click', e => { e.stopPropagation(); setFont(-1); });
  $('#fontPlus').addEventListener('click', e => { e.stopPropagation(); setFont(1); });
  document.addEventListener('click', e => { if (!e.target.closest('.font-ctl')) toggleFontPop(false); });
  applyScale();

  // إبقاء الشاشة مضاءة أثناء التسبيح والأذكار
  let wakeLock = null;
  async function syncWakeLock() {
    const want = (route.name === 'tasbeeh' || route.name === 'adhkar' || route.name === 'mushaf') && !document.hidden;
    try {
      if (want && !wakeLock && navigator.wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
      else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { wakeLock = null; }
  }
  window.addEventListener('hashchange', syncWakeLock);
  document.addEventListener('visibilitychange', syncWakeLock);

  // الوضع الليلي
  const themeSaved = store.get('theme', null);
  if (themeSaved) document.documentElement.dataset.theme = themeSaved;
  const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const syncThemeSwitch = () => $('#themeSwitch').setAttribute('aria-checked', String(isDark()));
  $('#themeSwitch').addEventListener('click', e => {
    e.stopPropagation();
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; store.set('theme', next); syncThemeSwitch();
  });
  syncThemeSwitch();
  const syncHapticSwitch = () => $('#hapticSwitch').setAttribute('aria-checked', String(store.get('haptics', true)));
  $('#hapticSwitch').addEventListener('click', e => {
    e.stopPropagation();
    const on = !store.get('haptics', true); store.set('haptics', on); syncHapticSwitch();
    if (on) vibrate(25);
    if (!navigator.vibrate && (route.name === 'adhkar' || route.name === 'tasbeeh')) render(false);
  });
  syncHapticSwitch();
  function onScroll() { $('#topbar').classList.toggle('has-title', route.name !== 'home' || window.scrollY > 180); if (route.name === 'home') $('#topbarTitle').innerHTML = window.scrollY > 180 ? `<span class="title-logo" role="img" aria-label="مكتبة ${esc(S.name)}"></span>` : ''; }
  window.addEventListener('scroll', onScroll, { passive: true });

  window.addEventListener('hashchange', () => { if (!$('#sheet').hidden) closeSheet(); render(true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshAll(); recheckLocation(false); } });
  setInterval(() => { if (!document.hidden) recheckLocation(true); }, 15 * 60000);

  // التشغيل — الصفحة تبدأ دائماً من أعلاها
  try { history.scrollRestoration = 'manual'; } catch (e) { }
  render(true);
  syncWakeLock();
  setInterval(tick, 1000);
  initLocation();
  if (!store.get('introSeen', false)) { openIntro(); store.set('introSeen', true); }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
