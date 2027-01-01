/* mikrodampf.at – Shop
 * Reines JavaScript, keine Abhängigkeiten. Produkte kommen aus produkte.json.
 * ------------------------------------------------------------------
 * KONFIGURATION – vor dem Livegang anpassen
 * ------------------------------------------------------------------ */
const SHOP = {
  // Adresse der Stripe-Kasse (Cloudflare Worker, siehe tools/stripe-checkout-worker.js),
  // z. B. 'https://kasse.mikrodampf.at/checkout'. Leer = Bestellung per WhatsApp/Telefon.
  checkoutEndpoint: '',
  // Hinweis zu den Preisen (mit Green Vision Group abstimmen!)
  priceNote: 'Alle Preise in Euro inkl. 20 % USt., zzgl. Versandkosten.',
  cartNote: 'Alle Preise inkl. 20 % USt., zzgl. Versandkosten.',
  // Produktbilder liegen lokal in assets/shop/ (true) oder werden vom Hersteller-Medienspeicher geladen (false)
  localImages: true,
  whatsapp: '436601618407',
  storageKey: 'mikrodampf-warenkorb'
};

/* ---------------- Hilfsfunktionen ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const eur = (n) => n.toLocaleString('de-AT', { style: 'currency', currency: 'EUR' });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Produktbilder: lokal (assets/shop/) oder aus dem Medienspeicher des Herstellers (Wix), passend skaliert.
function img(id, w) {
  if (!id) return '';
  if (id.startsWith('http') || id.startsWith('assets/') || id.startsWith('../')) return id;
  if (SHOP.localImages) return `../assets/shop/${w > 480 ? 900 : 400}/${id.split('~')[0]}.jpg`;
  const ext = (id.match(/\.(png|jpe?g|webp|gif)$/i) || ['', 'jpg'])[1].toLowerCase().replace('jpeg', 'jpg');
  return `https://static.wixstatic.com/media/${id}/v1/fit/w_${w},h_${w},q_85/produkt.${ext}`;
}

let DATA = { produkte: [], kategorien: [] };
let state = { cat: 'Alle', q: '', sort: 'kat', open: null, idx: 0 };
let cart = loadCart();

function loadCart() {
  try { return JSON.parse(localStorage.getItem(SHOP.storageKey)) || {}; } catch (e) { return {}; }
}
function saveCart() {
  try { localStorage.setItem(SHOP.storageKey, JSON.stringify(cart)); } catch (e) { /* privat: nur im Speicher */ }
  renderCartCount();
}
const byId = (id) => DATA.produkte.find((p) => p.id === id);

/* ---------------- Katalog ---------------- */
function renderCats() {
  const counts = { Alle: DATA.produkte.length };
  DATA.produkte.forEach((p) => p.kategorien.forEach((c) => { counts[c] = (counts[c] || 0) + 1; }));
  const top = DATA.produkte.filter((p) => p.topseller).length;
  const list = ['Alle', ...(top ? ['Beliebt'] : []), ...DATA.kategorien];
  counts.Beliebt = top;
  $('#cats').innerHTML = list.map((c) =>
    `<button type="button" class="catChip" role="tab" aria-selected="${state.cat === c}" data-cat="${esc(c)}">${c === 'Beliebt' ? '★ Beliebt' : esc(c)} <small>${counts[c] || 0}</small></button>`
  ).join('');
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = DATA.produkte.filter((p) =>
    (state.cat === 'Alle' || (state.cat === 'Beliebt' ? p.topseller : p.kategorien.includes(state.cat))) &&
    (!q || (p.name + ' ' + p.beschreibung + ' ' + p.kategorien.join(' ') + ' ' + p.sku).toLowerCase().includes(q))
  );
  const s = state.sort;
  if (s === 'auf') list = list.slice().sort((a, b) => a.preis - b.preis);
  if (s === 'ab') list = list.slice().sort((a, b) => b.preis - a.preis);
  if (s === 'name') list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'de'));
  if (s === 'top') list = list.slice().sort((a, b) => (b.topseller - a.topseller));
  return list;
}

function renderGrid() {
  const list = filtered();
  $('#info').textContent = `${list.length} ${list.length === 1 ? 'Produkt' : 'Produkte'}${state.cat !== 'Alle' ? ' in „' + (state.cat === 'Beliebt' ? 'Beliebt' : state.cat) + '“' : ''}${state.q ? ' für „' + state.q + '“' : ''}`;
  $('#grid').innerHTML = list.length ? list.map((p) => `
<article class="pCard">
${p.topseller ? '<span class="badge">★ Beliebt</span>' : ''}
<button type="button" class="pImgBtn" data-open="${p.id}" aria-label="${esc(p.name)} ansehen"><img src="${img(p.bilder[0], 480)}" alt="${esc(p.name)}" loading="lazy"></button>
<div class="pBody">
<span class="cat">${esc(p.kategorie)}</span>
<button type="button" class="nm" data-open="${p.id}">${esc(p.name)}</button>
<div class="pr"><strong>${eur(p.preis)}</strong><button type="button" class="addBtn" data-add="${p.id}" aria-label="${esc(p.name)} in den Warenkorb">In den Warenkorb</button></div>
</div>
</article>`).join('') : '<div class="empty">Kein Produkt gefunden. Versuchen Sie einen anderen Suchbegriff – oder rufen Sie an: <a href="tel:+436601618407">0660 16 18 407</a></div>';
}

/* ---------------- Produkt-Detail ---------------- */
function openProduct(id, push = true) {
  const p = byId(id);
  if (!p) return;
  state.open = id; state.idx = 0;
  $('#pName').textContent = p.name;
  $('#pCat').textContent = p.kategorien.join(' · ');
  $('#pPrice').textContent = eur(p.preis);
  $('#pTax').textContent = SHOP.priceNote.replace('Alle Preise in Euro ', '');
  $('#pDesc').innerHTML = p.beschreibung
    ? p.beschreibung.split(/\n{2,}/).map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')
    : '<p>Gerne berate ich Sie persönlich zu diesem Produkt: <a href="tel:+436601618407">0660 16 18 407</a>.</p>';
  $('#pSku').textContent = p.sku ? 'Artikelnummer: ' + p.sku : '';
  $('#qVal').value = 1;
  renderGallery(p);
  $('#pOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
  if (push) history.replaceState(null, '', '#produkt/' + id);
  document.title = p.name + ' | Shop mikrodampf.at';
  setTimeout(() => $('#pAdd').focus(), 50);
}
function renderGallery(p) {
  $('#pImg').src = img(p.bilder[state.idx], 900);
  $('#pImg').alt = p.name;
  $('#pThumbs').innerHTML = p.bilder.length > 1 ? p.bilder.map((b, i) =>
    `<button type="button" data-thumb="${i}" aria-current="${i === state.idx}" aria-label="Bild ${i + 1}"><img src="${img(b, 140)}" alt=""></button>`).join('') : '';
}
function closeOverlays() {
  $('#pOverlay').hidden = true; $('#cOverlay').hidden = true;
  document.body.style.overflow = '';
  if (location.hash.startsWith('#produkt/')) history.replaceState(null, '', location.pathname + location.search);
  document.title = 'Shop: Zubehör für Trockendampfreiniger | mikrodampf.at';
}

/* ---------------- Warenkorb ---------------- */
function add(id, n = 1) {
  if (!byId(id)) return;
  cart[id] = Math.min(99, (cart[id] || 0) + n);
  saveCart();
  toast('„' + byId(id).name + '“ liegt im Warenkorb');
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function setQty(id, n) {
  if (n <= 0) delete cart[id]; else cart[id] = Math.min(99, n);
  saveCart(); renderCart();
}
function items() {
  return Object.entries(cart).map(([id, q]) => ({ p: byId(id), q })).filter((x) => x.p);
}
function total() { return items().reduce((s, x) => s + x.p.preis * x.q, 0); }
function renderCartCount() {
  $('#cartCount').textContent = items().reduce((s, x) => s + x.q, 0);
}
function renderCart() {
  const list = items();
  $('#cItems').innerHTML = list.length ? list.map(({ p, q }) => `
<div class="cItem">
<img src="${img(p.bilder[0], 140)}" alt="">
<div><div class="n">${esc(p.name)}</div><div class="u">${eur(p.preis)} / Stück</div>
<div class="qty"><button type="button" data-dec="${p.id}" aria-label="Weniger">−</button><input type="number" min="0" max="99" value="${q}" data-set="${p.id}" aria-label="Menge"><button type="button" data-inc="${p.id}" aria-label="Mehr">+</button></div></div>
<div class="r"><strong>${eur(p.preis * q)}</strong><button type="button" class="rm" data-rm="${p.id}">Entfernen</button></div>
</div>`).join('') : '<div class="cEmpty">Ihr Warenkorb ist leer.</div>';
  $('#cSum').textContent = eur(total());
  $('#cNote').textContent = SHOP.cartNote;
  $('#checkout').hidden = !list.length || !SHOP.checkoutEndpoint;
  $('#fallback').hidden = !list.length || !!SHOP.checkoutEndpoint;
  if (list.length && !SHOP.checkoutEndpoint) {
    const txt = 'Hallo, ich möchte folgendes bestellen:\n' + list.map(({ p, q }) => `${q} × ${p.name}${p.sku ? ' (' + p.sku + ')' : ''} – ${eur(p.preis * q)}`).join('\n') +
      `\nSumme: ${eur(total())}\n\nName:\nLieferadresse:\nE-Mail:`;
    $('#waOrder').href = 'https://wa.me/' + SHOP.whatsapp + '?text=' + encodeURIComponent(txt);
  }
}
function openCart() {
  $('#toast').hidden = true;
  renderCart();
  $('#cOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
}
async function checkout() {
  const btn = $('#checkout');
  btn.disabled = true; btn.textContent = 'Kasse wird geöffnet …';
  try {
    const res = await fetch(SHOP.checkoutEndpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: items().map(({ p, q }) => ({ id: p.id, qty: q })) })
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'Kasse nicht erreichbar');
    location.href = data.url;
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Zur Kasse';
    toast('Die Kasse ist gerade nicht erreichbar. Bitte rufen Sie an: 0660 16 18 407');
  }
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------------- Ereignisse ---------------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-open],[data-add],[data-cat],[data-thumb],[data-close],[data-inc],[data-dec],[data-rm]');
  if (!t) {
    if (e.target.classList && e.target.classList.contains('overlay')) closeOverlays();
    return;
  }
  const d = t.dataset;
  if (d.open) openProduct(d.open);
  else if (d.add) add(d.add);
  else if (d.cat) { state.cat = d.cat; renderCats(); renderGrid(); }
  else if (d.thumb) { state.idx = +d.thumb; renderGallery(byId(state.open)); }
  else if ('close' in d) closeOverlays();
  else if (d.inc) setQty(d.inc, (cart[d.inc] || 0) + 1);
  else if (d.dec) setQty(d.dec, (cart[d.dec] || 0) - 1);
  else if (d.rm) setQty(d.rm, 0);
});
document.addEventListener('change', (e) => {
  if (e.target.dataset && e.target.dataset.set) setQty(e.target.dataset.set, parseInt(e.target.value, 10) || 0);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlays(); });

function init() {
  renderCats(); renderGrid(); renderCartCount();
  $('#priceNote').textContent = SHOP.priceNote + ' Original-Zubehör der Marken MediCleanTEC und Thermostar. Abbildungen ähnlich.';
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; renderGrid(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  $('#cartBtn').addEventListener('click', openCart);
  $('#checkout').addEventListener('click', checkout);
  $('#qMinus').addEventListener('click', () => { $('#qVal').value = Math.max(1, (+$('#qVal').value || 1) - 1); });
  $('#qPlus').addEventListener('click', () => { $('#qVal').value = Math.min(99, (+$('#qVal').value || 1) + 1); });
  $('#pAdd').addEventListener('click', () => { add(state.open, Math.max(1, +$('#qVal').value || 1)); closeOverlays(); });
  const m = location.hash.match(/^#produkt\/(.+)$/);
  if (m) openProduct(decodeURIComponent(m[1]), false);
  if (location.hash === '#warenkorb') openCart();
}

fetch('produkte.json')
  .then((r) => r.json())
  .then((d) => { DATA = d; init(); })
  .catch(() => { $('#grid').innerHTML = '<div class="empty">Der Shop konnte nicht geladen werden. Bitte rufen Sie an: <a href="tel:+436601618407">0660 16 18 407</a></div>'; });
