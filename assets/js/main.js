/* mikrodampf.at – Landingpage
 * Reines JavaScript, keine Abhängigkeiten.
 * ------------------------------------------------------------------
 * KONFIGURATION – vor dem Livegang anpassen
 * ------------------------------------------------------------------ */
const CONFIG = {
  // Formular-Endpunkt, z. B. Formspree: 'https://formspree.io/f/abcdwxyz'
  // Leer lassen = Demo-Modus (Anfrage wird nicht verschickt, nur Danke-Ansicht).
  formEndpoint: '',
  // Google-Ads-Conversion (optional): 'AW-XXXXXXXXX/YYYYYYYYYYYY'
  adsConversion: '',
  // Anzahl Dampfpartikel im Startbereich (0 = aus)
  particles: 80,
  // Vorführtage: wie viele Werktage ab morgen angeboten werden
  bookingDays: 6,
  // WhatsApp-Nummer im internationalen Format ohne +, z. B. '436641234567'
  whatsapp: '436601618407'
};

/* Überschrift je Anzeigengruppe: Link mit ?thema=abzug usw. in Google Ads hinterlegen.
 * Ohne Parameter bleibt die Standard-Überschrift. */
const HEADLINES = {
  abzug:    { t: 'Dunstabzug und Herd.', a: 'In Sekunden fettfrei.', s: 'Mikrotrockendampf mit über 180 °C löst Fett aus Filtern, Hauben, Fugen u. v. m. – ohne Entfetter, ohne Einweichen.' },
  fugen:    { t: 'Fliesenfugen wieder hell.', a: 'Ohne Schrubben, ohne Chemie.', s: 'Mikrotrockendampf mit über 9 bar holt Fett und Schmutz aus jeder Fuge – nur mit Wasser und Strom.' },
  kuehlraum:{ t: 'Kühlraum hygienisch sauber.', a: 'Ohne Spritzwasser.', s: 'Regale, Dichtungen, Böden u. v. m. mit unter 5 % Wasseranteil reinigen – sofort trocken und wieder einsatzbereit.' },
  hotel:    { t: 'Matratzen und Polster.', a: 'Frisch, ohne Chemie.', s: 'Mikrotrockendampf reinigt Matratzen, Teppiche, Vorhänge u. v. m. und nimmt Gerüche – ohne Durchnässen.' },
  pflege:   { t: 'Hygiene in Pflege und Praxis.', a: 'Ohne Chemiegeruch.', s: 'Mikrotrockendampf mit über 180 °C reinigt Behandlungsräume, Liegen, Sanitärbereiche u. v. m. – rückstandsfrei, nur mit Wasser.' },
  kindergarten: { t: 'Kindergarten und Schule.', a: 'Sauber ohne Rückstände.', s: 'Gruppenräume, Spielzeug, Waschräume u. v. m. mit über 180 °C heißem Mikrotrockendampf reinigen – ganz ohne Reinigungsmittel.' },
  dampfreiniger: { t: 'Profi-Dampfreiniger für Betriebe.', a: 'Mit über 180 °C.', s: 'Kein Baumarktgerät: Mikrotrockendampf mit über 9 bar und unter 5 % Wasseranteil – für Küche, Sanitär, Böden, Polster u. v. m.' }
};
function applyHeadline() {
  const key = new URLSearchParams(location.search).get('thema');
  const h = key && HEADLINES[key.toLowerCase()];
  if (!h) return;
  const title = document.getElementById('hero-title');
  const sub = document.getElementById('hero-sub');
  if (title) {
    title.textContent = h.t;
    title.append(document.createElement('br'));
    const span = document.createElement('span');
    span.style.color = '#F3E3BF';
    span.textContent = h.a;
    title.append(span);
  }
  if (sub) sub.textContent = h.s;
}

/* ------------------------------------------------------------------ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const fmt = (n) => Math.round(n).toLocaleString('de-AT');
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function track(event, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
}

function bind(key, value) {
  $$(`[data-bind="${key}"]`).forEach((el) => { el.textContent = value; });
}

/* ---------------- Termine: nächste Werktage ---------------- */
/* Österreichische Feiertage (inkl. 24.12. und 31.12.) – an diesen Tagen keine Vorführtermine */
function isHolidayAT(d) {
  const y = d.getFullYear(), md = (d.getMonth() + 1) + '-' + d.getDate();
  if (['1-1', '1-6', '5-1', '8-15', '10-26', '11-1', '12-8', '12-24', '12-25', '12-26', '12-31'].includes(md)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = new Date(y, month - 1, day, 12);
  return [1, 39, 50, 60].some(off => { const x = new Date(easter); x.setDate(x.getDate() + off); return x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); });
}
function nextWorkdays(n) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w === 0 || w === 6 || isHolidayAT(d)) continue;
    out.push({
      wd: d.toLocaleDateString('de-AT', { weekday: 'long' }),
      dm: d.toLocaleDateString('de-AT', { day: 'numeric', month: 'numeric' }),
      long: d.toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }),
      iso: d.toISOString().slice(0, 10)
    });
  }
  return out;
}
const DAYS = nextWorkdays(CONFIG.bookingDays);
const ZONES = ['Küche und Abzug', 'Böden, Fliesen und Fugen', 'Sanitärbereich', 'Polster und Textilien', 'Kühl- und Lagerräume', 'Maschinen und Geräte', 'Fahrzeuge', 'Noch offen – bitte beraten'];
const SLOTS = ['Vormittag', 'Nachmittag'];

const state = { step: 1, zones: new Set(), day: -1, slot: -1 };

function summary() {
  let txt = state.day >= 0 ? DAYS[state.day].long : 'Tag nach Absprache';
  if (state.slot >= 0) txt += ', ' + SLOTS[state.slot];
  const z = ZONES.filter((_, i) => state.zones.has(i));
  return txt + (z.length ? ' – Bereiche: ' + z.join(', ') : '');
}

function renderBooking() {
  $$('[data-step]').forEach((el) => { el.hidden = Number(el.dataset.step) !== state.step; });
  $('#step-num').textContent = state.step;
  $('#progress').style.width = Math.round((state.step / 3) * 100) + '%';
  $$('#zones .chip').forEach((b, i) => b.setAttribute('aria-pressed', String(state.zones.has(i))));
  $$('#days .chip').forEach((b, i) => b.setAttribute('aria-pressed', String(state.day === i)));
  $$('#slots .chip').forEach((b, i) => b.setAttribute('aria-pressed', String(state.slot === i)));
  bind('summary', summary());
}

function goStep(n, focus = true) {
  state.step = n;
  renderBooking();
  track('booking_step', { step: n });
  if (focus) {
    const h = $(`[data-step="${n}"] h3`);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
}

function makeButton(className, cssText) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  if (cssText) b.style.cssText = cssText;
  b.setAttribute('aria-pressed', 'false');
  return b;
}

function buildBooking() {
  const zones = $('#zones');
  ZONES.forEach((label, i) => {
    const b = makeButton('chip', 'display:flex;align-items:center;gap:12px;background:#FFFFFF;color:#1B2226');
    b.innerHTML = '<span class="box" aria-hidden="true">✓</span>';
    b.append(label);
    b.addEventListener('click', () => { state.zones.has(i) ? state.zones.delete(i) : state.zones.add(i); renderBooking(); });
    zones.append(b);
  });

  const days = $('#days');
  DAYS.forEach((d, i) => {
    const b = makeButton('chip day');
    b.innerHTML = '<span class="wd"></span><span class="dm"></span>';
    b.querySelector('.wd').textContent = d.wd;
    b.querySelector('.dm').textContent = d.dm;
    b.addEventListener('click', () => { state.day = i; $('#step2-hint').hidden = true; renderBooking(); });
    days.append(b);
  });

  const slots = $('#slots');
  SLOTS.forEach((label, i) => {
    const b = makeButton('chip', 'text-align:center;background:#FFFFFF;color:#1B2226');
    b.textContent = label;
    b.addEventListener('click', () => { state.slot = i; $('#step2-hint').hidden = true; renderBooking(); });
    slots.append(b);
  });

  $('#next1').addEventListener('click', () => goStep(2));
  $('#next2').addEventListener('click', () => {
    if (state.day < 0 || state.slot < 0) { $('#step2-hint').hidden = false; return; }
    goStep(3);
  });
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => goStep(Math.max(1, state.step - 1))));

  // Schnellwahl im Abschluss
  const quick = $('#quickdays');
  DAYS.slice(0, 3).forEach((d, i) => {
    const a = document.createElement('a');
    a.href = '#anfrage';
    a.className = 'glass quickday';
    a.innerHTML = '<span class="wd"></span><span class="dm"></span>';
    a.querySelector('.wd').textContent = d.wd;
    a.querySelector('.dm').textContent = d.dm;
    a.addEventListener('click', () => { state.day = i; goStep(Math.max(state.step, 2), false); });
    quick.append(a);
  });

  bind('firstDay', DAYS[0].wd + ', ' + DAYS[0].dm);

  // Absenden
  const form = $('#booking-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#form-error');
    err.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.elements._gotcha && form.elements._gotcha.value) return; // Spam-Schutz
    $('#f-bereiche').value = ZONES.filter((_, i) => state.zones.has(i)).join(', ');
    $('#f-tag').value = state.day >= 0 ? DAYS[state.day].long + ' (' + DAYS[state.day].iso + ')' : '';
    $('#f-zeit').value = state.slot >= 0 ? SLOTS[state.slot] : '';

    const btn = $('#submit-btn');
    btn.disabled = true;
    btn.textContent = 'Wird gesendet …';
    try {
      if (CONFIG.formEndpoint) {
        const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } else {
        console.warn('[mikrodampf] Demo-Modus: CONFIG.formEndpoint ist leer, Anfrage wurde NICHT verschickt.');
      }
      $('#booking').hidden = true;
      const done = $('#booking-done');
      done.hidden = false;
      done.focus();
      $('#sticky-bar').hidden = true;
      track('generate_lead', { method: 'booking_form' });
      if (CONFIG.adsConversion && typeof window.gtag === 'function') window.gtag('event', 'conversion', { send_to: CONFIG.adsConversion });
    } catch (ex) {
      err.textContent = 'Das hat leider nicht geklappt. Bitte rufen Sie mich an: 0660 16 18 407.';
      err.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Kostenlose Vorführung anfragen';
    }
  });

  renderBooking();
}

/* ---------------- Rückruf ---------------- */
function initCallback() {
  const form = $('#cb-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      if (CONFIG.formEndpoint) {
        const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } else {
        console.warn('[mikrodampf] Demo-Modus: Rückruf wurde NICHT verschickt.');
      }
      form.hidden = true;
      $('#cb-done').hidden = false;
      track('generate_lead', { method: 'callback' });
      if (CONFIG.adsConversion && typeof window.gtag === 'function') window.gtag('event', 'conversion', { send_to: CONFIG.adsConversion });
    } catch (ex) {
      btn.disabled = false;
      alertInline(form, 'Das hat leider nicht geklappt. Bitte rufen Sie mich direkt an: 0660 16 18 407.');
    }
  });
}
function alertInline(form, msg) {
  let el = form.querySelector('.inline-error');
  if (!el) {
    el = document.createElement('span');
    el.className = 'inline-error';
    el.setAttribute('role', 'alert');
    el.style.cssText = 'flex-basis:100%;font-size:17px;color:#9B2C1C;font-weight:600';
    form.append(el);
  }
  el.textContent = msg;
}

/* ---------------- WhatsApp ---------------- */
function initWhatsApp() {
  $$('a[href^="https://wa.me/"]').forEach((a) => {
    a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + CONFIG.whatsapp);
    a.addEventListener('click', () => track('whatsapp_click'));
  });
}

/* ---------------- Vorher/Nachher ---------------- */
function initBeforeAfter() {
  const r = $('#ba-range');
  if (!r) return;
  const update = () => {
    const v = Number(r.value);
    $('#ba-dirty').style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    $$('.ba-move').forEach((el) => { el.style.left = v + '%'; });
  };
  r.addEventListener('input', update);
  update();
}

/* ---------------- Rechner ---------------- */
function initCalculator() {
  const h = $('#in-hours'), r = $('#in-rate'), c = $('#in-chem');
  if (!h) return;
  const update = () => {
    const hours = Number(h.value), rate = Number(r.value), chem = Number(c.value);
    const timeSave = hours * 52 * rate * 0.30;   // konservativ: 30 % Zeitersparnis
    const chemSave = chem * 12;
    bind('hours', hours); bind('rate', rate); bind('chem', chem);
    bind('timeSave', fmt(timeSave)); bind('chemSave', fmt(chemSave));
    bind('total', fmt(timeSave + chemSave)); bind('weekLoss', fmt((timeSave + chemSave) / 52));
    bind('hoursSaved', fmt(hours * 52 * 0.30));
  };
  [h, r, c].forEach((el) => el.addEventListener('input', update));
  update();
}

/* ---------------- Video ---------------- */
function initVideo() {
  const poster = $('#video-poster'), player = $('#video-player'), video = $('#video-el');
  if (!video) return;
  const showMissing = () => { $('#video-missing').hidden = false; };
  const open = (t) => {
    poster.hidden = true;
    player.hidden = false;
    if (typeof t === 'number') { try { video.currentTime = t; } catch (e) { /* noch nicht geladen */ } }
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
    track('video_play', { start: t || 0 });
  };
  video.addEventListener('error', showMissing, true);
  const src = $('source', video);
  if (src) src.addEventListener('error', showMissing);
  $('#video-play').addEventListener('click', () => open());
  $('#video-close').addEventListener('click', () => { video.pause(); player.hidden = true; poster.hidden = false; });
  $$('.chapter').forEach((b) => b.addEventListener('click', () => {
    $$('.chapter').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    open(Number(b.dataset.t));
  }));
}

/* ---------------- Feste Leiste ---------------- */
function initStickyBar() {
  const hero = $('#hero'), bar = $('#sticky-bar');
  if (!hero || !bar || !('IntersectionObserver' in window)) return;
  new IntersectionObserver((entries) => {
    if (!$('#booking-done').hidden) { bar.hidden = true; return; }
    bar.hidden = entries[0].isIntersecting;
  }, { threshold: 0.05 }).observe(hero);
}

/* ---------------- Telefon-Klicks messen ---------------- */
function initPhoneTracking() {
  $$('a[href^="tel:"]').forEach((a) => a.addEventListener('click', () => track('phone_click')));
}

/* ---------------- Dampfpartikel ---------------- */
function initSteam() {
  const cv = $('#steam');
  if (!cv || !cv.getContext || CONFIG.particles <= 0) return;
  const ctx = cv.getContext('2d');
  const cols = ['240,221,180', '226,194,133', '255,255,255', '190,215,220'];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0, raf = 0, running = true;
  const size = () => {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv);
  const mk = (fresh) => ({
    x: Math.random() * W, y: fresh ? H + Math.random() * 60 : Math.random() * H,
    r: Math.random() < 0.1 ? 8 + Math.random() * 16 : 0.6 + Math.random() * 1.6,
    vy: 0.12 + Math.random() * 0.4, ph: Math.random() * Math.PI * 2, sw: 0.3 + Math.random() * 0.8,
    c: cols[(Math.random() * cols.length) | 0], a: 0.2 + Math.random() * 0.5
  });
  const ps = Array.from({ length: CONFIG.particles }, () => mk(false));
  let t = 0;
  const draw = () => {
    t += 0.008;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of ps) {
      p.y -= p.vy;
      p.x += Math.sin(t * 2 + p.ph) * p.sw * 0.35;
      if (p.y < -30) Object.assign(p, mk(true));
      const fade = Math.min(1, p.y / (H * 0.35)) * p.a * (0.6 + 0.4 * Math.sin(t * 3 + p.ph));
      if (p.r > 4) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(${p.c},${fade * 0.14})`);
        g.addColorStop(1, `rgba(${p.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${p.c},${fade})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!reduceMotion && running) raf = requestAnimationFrame(draw);
  };
  // Nur animieren, solange der Startbereich sichtbar ist (spart Akku)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => {
      const vis = e[0].isIntersecting;
      if (vis && !running) { running = true; draw(); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    }).observe(cv);
  }
  draw();
}

document.addEventListener('DOMContentLoaded', () => {
  applyHeadline();
  buildBooking();
  initCallback();
  initWhatsApp();
  initBeforeAfter();
  initCalculator();
  initVideo();
  initStickyBar();
  initPhoneTracking();
  initSteam();
});

/* YouTube erst nach Klick laden (Datenschutz) */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-yt]');
  if (!b) return;
  var id = b.getAttribute('data-yt');
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
  f.title = 'Thermostar/MediCleanTEC – Vorher & Nachher';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.setAttribute('allowfullscreen', '');
  f.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube verlangt einen Referer, sonst Fehler 153
  f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
  b.replaceWith(f);
  try { track('video_play', { video: id }); } catch (err) {}
});

/* ---------------- Passende Überschrift je Google-Ads-Anzeigengruppe ----------------
 * Aufruf z. B. mit https://mikrodampf.at/?branche=gastro
 * Ohne oder mit unbekanntem Parameter bleibt die allgemeine Überschrift stehen. */
(function () {
  var GOLD = 'Ohne Chemie – in bis zu 50 % weniger Zeit.';
  var BASIS = 'Der MediCleanTEC Micro Cleaner löst Schmutz mit über 180 °C heißem Trockendampf – nur mit Wasser und Strom.';
  var V = {
    gastro:   ['Küche, Abzug und Fugen fettfrei.', GOLD, ' Für Restaurant, Gastraum, Hotelküche, Kantine u. v. m.'],
    hotel:    ['Zimmer, Bäder und Polster hygienisch sauber.', GOLD, ' Für Hotel, Pension, Wellness, Gastraum u. v. m.'],
    pflege:   ['Hygienisch sauber in Pflege und Praxis.', GOLD, ' Für Pflegeheim, Arztpraxis, Therapie, Hilfsmittel u. v. m.'],
    praxis:   ['Hygienisch sauber in Praxis und Pflege.', GOLD, ' Für Arztpraxis, Zahnarzt, Therapie, Pflege u. v. m.'],
    lebensmittel: ['Lebensmittelbereiche rückstandsfrei sauber.', GOLD, ' Für Bäckerei, Metzgerei, Produktion, Supermarkt u. v. m.'],
    handwerk: ['Öl, Fett und Schmutz weg.', GOLD, ' Für Werkstatt, Maschinen, Fahrzeuge, Produktion u. v. m.'],
    gewerbe:  ['Fett, Kalk und Keime weg.', GOLD, ' Für Betriebe aller Branchen – Büro, Handel, Werkstatt, Kindergarten u. v. m.'],
    privat:   ['Ihr Zuhause hygienisch sauber.', 'Ohne Chemie – nur mit Wasser und Strom.', ' Für Küche, Bad, Böden, Polster u. v. m. – ideal für Allergiker, Kinder und Haustiere.']
  };
  V.zuhause = V.privat; V.werkstatt = V.handwerk; V.hotellerie = V.hotel; V.arzt = V.praxis; V.baeckerei = V.lebensmittel;
  var key = '';
  try { key = (new URLSearchParams(location.search).get('branche') || '').toLowerCase(); } catch (e) {}
  var v = V[key];
  if (!v) return;
  var t = document.getElementById('hero-title');
  var s = document.getElementById('hero-sub');
  if (t) {
    t.textContent = v[0];
    t.appendChild(document.createElement('br'));
    var g = document.createElement('span'); g.style.color = '#F3E3BF'; g.textContent = v[1]; t.appendChild(g);
  }
  if (s) {
    s.textContent = BASIS;
    var m = document.createElement('span'); m.className = 'heroMore'; m.textContent = v[2]; s.appendChild(m);
  }
  try { track('branche', { branche: key }); } catch (e) {}
})();

/* ---------------- Produktfilm: startet ohne Ton, sobald sichtbar ---------------- */
(function () {
  var v = document.querySelector('video.produktfilm');
  if (!v) return;
  var btn = v.parentNode.querySelector('.filmTon');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load() {
    if (v.getAttribute('src')) return;
    var small = window.innerWidth < 900 || (navigator.connection && navigator.connection.saveData);
    v.src = small ? v.dataset.sd : v.dataset.hd;
  }
  if (reduce) { v.controls = true; v.preload = 'metadata'; load(); if (btn) btn.hidden = true; return; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { load(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.35 }).observe(v);
  } else { load(); v.autoplay = true; }
  if (btn) btn.addEventListener('click', function () {
    v.muted = !v.muted;
    btn.textContent = v.muted ? 'Ton an' : 'Ton aus';
    btn.setAttribute('aria-pressed', String(!v.muted));
    if (!v.muted) { if (v.currentTime > 1) v.currentTime = 0; v.play(); try { track('video_play', { video: 'produktfilm' }); } catch (e) {} }
  });
})();

/* Foto-Check: Klick auf WhatsApp zählen */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-track="foto_check"]');
  if (a) { try { track('foto_check', {}); } catch (err) {} }
});

/* Smart-Cleaning-Guide: Download zählen */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-track="guide_download"]');
  if (a) { try { track('guide_download', {}); } catch (err) {} }
});
