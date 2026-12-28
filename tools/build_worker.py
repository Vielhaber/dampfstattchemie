#!/usr/bin/env python3
"""Erzeugt tools/stripe-checkout-worker.js mit der aktuellen Preisliste aus shop/produkte.json.
Nach jeder Preisänderung neu ausführen und den Worker neu hochladen:
    python3 tools/build_worker.py
Die Preise stehen absichtlich im Worker (serverseitig), damit niemand im Browser Preise verändern kann."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "shop", "produkte.json"), encoding="utf-8"))
prices = {
    p["id"]: {"n": p["name"], "c": round(p["preis"] * 100), "i": p["bilder"][0] if p["bilder"] else ""}
    for p in data["produkte"] if p.get("verfuegbar", True)
}

TEMPLATE = r"""/**
 * mikrodampf.at – Stripe-Kasse als Cloudflare Worker
 * ---------------------------------------------------------------
 * Diese Datei wird von tools/build_worker.py erzeugt (Preisliste unten).
 *
 * Einrichtung (einmalig, ca. 15 Minuten):
 *  1. Stripe-Konto anlegen und verifizieren (stripe.com), Zahlungsarten aktivieren.
 *  2. Cloudflare-Konto anlegen → Workers & Pages → „Worker erstellen“ → diesen Code einfügen.
 *  3. Unter Einstellungen → Variablen als *Secret* hinterlegen:
 *       STRIPE_SECRET_KEY   = sk_live_… (zum Testen sk_test_…)
 *     und als normale Variablen:
 *       SITE_URL            = https://mikrodampf.at
 *       SHIPPING_CENTS      = 690        (Versandkosten in Cent)
 *       FREE_SHIPPING_CENTS = 15000      (versandkostenfrei ab, in Cent; 0 = nie)
 *       COUNTRIES           = AT         (Lieferländer, z. B. AT,DE)
 *  4. Die Worker-Adresse (…workers.dev/checkout oder eigene Subdomain) in shop/shop.js
 *     bei SHOP.checkoutEndpoint eintragen.
 */

const PRODUCTS = __PRODUCTS__;

const cors = (env, origin) => ({
  'Access-Control-Allow-Origin': origin && env.SITE_URL && origin.startsWith(env.SITE_URL) ? origin : (env.SITE_URL || '*'),
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
const imgUrl = (id) => id ? `https://static.wixstatic.com/media/${id}/v1/fit/w_600,h_600,q_85/produkt.${(id.match(/\.(png|jpe?g)$/i) || ['', 'jpg'])[1].replace('jpeg', 'jpg')}` : '';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const h = cors(env, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (request.method !== 'POST') return json({ error: 'Nur POST' }, 405, h);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'Ungültige Anfrage' }, 400, h); }
    const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
    const form = new URLSearchParams();
    let sum = 0, n = 0;
    for (const it of items) {
      const p = PRODUCTS[it.id];
      const q = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 0));
      if (!p) continue;
      form.append(`line_items[${n}][quantity]`, String(q));
      form.append(`line_items[${n}][price_data][currency]`, 'eur');
      form.append(`line_items[${n}][price_data][unit_amount]`, String(p.c));
      form.append(`line_items[${n}][price_data][tax_behavior]`, 'inclusive');
      form.append(`line_items[${n}][price_data][product_data][name]`, p.n);
      if (p.i) form.append(`line_items[${n}][price_data][product_data][images][0]`, imgUrl(p.i));
      sum += p.c * q; n++;
    }
    if (!n) return json({ error: 'Warenkorb leer' }, 400, h);

    const site = env.SITE_URL || 'https://mikrodampf.at';
    const ship = parseInt(env.SHIPPING_CENTS || '0', 10);
    const free = parseInt(env.FREE_SHIPPING_CENTS || '0', 10);
    const shipAmount = free && sum >= free ? 0 : ship;
    form.append('mode', 'payment');
    form.append('locale', 'de');
    form.append('success_url', `${site}/shop/danke.html?session={CHECKOUT_SESSION_ID}`);
    form.append('cancel_url', `${site}/shop/#warenkorb`);
    form.append('billing_address_collection', 'required');
    form.append('phone_number_collection[enabled]', 'true');
    form.append('tax_id_collection[enabled]', 'true');
    (env.COUNTRIES || 'AT').split(',').map((c) => c.trim()).filter(Boolean)
      .forEach((c, i) => form.append(`shipping_address_collection[allowed_countries][${i}]`, c));
    form.append('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
    form.append('shipping_options[0][shipping_rate_data][fixed_amount][amount]', String(shipAmount));
    form.append('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'eur');
    form.append('shipping_options[0][shipping_rate_data][display_name]', shipAmount ? 'Versand' : 'Versandkostenfrei');
    form.append('shipping_options[0][shipping_rate_data][tax_behavior]', 'inclusive');
    form.append('invoice_creation[enabled]', 'true');

    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form
    });
    const data = await res.json();
    if (!res.ok) return json({ error: (data.error && data.error.message) || 'Stripe-Fehler' }, 502, h);
    return json({ url: data.url }, 200, h);
  }
};
"""
out = TEMPLATE.replace("__PRODUCTS__", json.dumps(prices, ensure_ascii=False, indent=0))
with open(os.path.join(ROOT, "tools", "stripe-checkout-worker.js"), "w", encoding="utf-8") as f:
    f.write(out)
print(f"Worker mit {len(prices)} Produkten geschrieben.")
