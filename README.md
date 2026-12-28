# mikrodampf.at – Landingpage

Landingpage für den Vertrieb der MediCleanTEC-Mikrotrockendampf-Geräte (Smart Cleaning Concept) an Betriebe aller Branchen in ganz Österreich. Ziel der Seite: Anfragen für eine **kostenlose Vorführung** über Google Ads.

Reines HTML, CSS und JavaScript – **kein Build-Schritt, keine Abhängigkeiten**. Läuft auf GitHub Pages, Netlify, Vercel oder jedem Webhosting.

## Struktur

```
index.html              Landingpage
impressum.html          Platzhalter – vor Livegang ausfüllen
datenschutz.html        Platzhalter – vor Livegang ausfüllen
assets/css/style.css    Gestaltung
assets/js/main.js       Terminbuchung, Rechner, Vorher/Nachher, Video, Partikel
assets/img/             Logo, Favicons, Social-Vorschaubild (og-image.png)
assets/video/           produktvideo.mp4, poster.jpg, untertitel-de.vtt ablegen
CNAME                   Eigene Domain für GitHub Pages
robots.txt, sitemap.xml
```

## Veröffentlichen mit GitHub Pages

1. Neues Repository anlegen, z. B. `mikrodampf-landingpage`.
2. Alle Dateien dieses Ordners hochladen (per Web-Upload „Add file → Upload files“ oder per Git):
   ```bash
   git init
   git add .
   git commit -m "Landingpage mikrodampf.at"
   git branch -M main
   git remote add origin https://github.com/DEIN-KONTO/mikrodampf-landingpage.git
   git push -u origin main
   ```
3. Im Repository: **Settings → Pages → Source: „Deploy from a branch“ → Branch `main` / `(root)`** → Save.
4. Eigene Domain: Die Datei `CNAME` enthält bereits `mikrodampf.at`. Beim Domain-Anbieter (nic.at-Registrar) DNS setzen:
   - `A`-Records für `@` auf `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` für `www` auf `DEIN-KONTO.github.io`
   - danach in Settings → Pages **„Enforce HTTPS“** aktivieren.
   - Ohne eigene Domain: Datei `CNAME` löschen, die Seite läuft dann unter `https://DEIN-KONTO.github.io/mikrodampf-landingpage/`.

## Vor dem Livegang – Checkliste

- [ ] **Platzhalter in eckigen Klammern** ersetzen: `[+43 TELEFON]`, `tel:+43000000000`, `[Vorname Nachname]`, `[FOTO]`, `[IHR FIRMENNAME]`, Preise/FAQ, Kundenstimmen, Öffnungszeiten.
- [ ] **Formular anbinden** – GitHub Pages kann keine E-Mails verschicken. Empfehlung: [Formspree](https://formspree.io) (EU-Datenverarbeitung prüfen) oder Netlify Forms.
      Endpunkt in `assets/js/main.js` unter `CONFIG.formEndpoint` eintragen. Ohne Endpunkt läuft das Formular im **Demo-Modus** (es wird nichts verschickt).
      Übermittelt werden: name, betrieb, telefon, ort, email, bereiche, wunschtag, tageszeit.
- [ ] **Impressum und Datenschutzerklärung** vollständig ausfüllen (Pflicht in Österreich).
- [ ] **Video**: `assets/video/produktvideo.mp4` (H.264, 1080p, möglichst < 20 MB), `poster.jpg` und `untertitel-de.vtt` ablegen. Kapitel-Zeiten in `index.html` (`data-t="35"` = Sekunde 35) anpassen.
- [ ] **Vorher/Nachher**: Die Fliesen-Grafik ist eine Illustration – durch echte Fotos ersetzen.
- [ ] **Google Fonts lokal hosten** (DSGVO, vgl. Urteil LG München 2022): Archivo und Inter z. B. über [google-webfonts-helper](https://gwfh.mranftl.com) herunterladen, unter `assets/fonts/` ablegen und den `<link>` in `index.html` durch `@font-face`-Regeln ersetzen.
- [ ] **Cookie-Banner mit Consent Mode v2**, bevor Google Ads Tracking aktiviert wird.

## Google Ads Conversion-Tracking

1. In `index.html` den auskommentierten gtag-Block aktivieren und `AW-XXXXXXXXX` ersetzen.
2. In `assets/js/main.js` `CONFIG.adsConversion` auf `'AW-XXXXXXXXX/LABEL'` setzen.
3. Die Seite sendet zusätzlich folgende Ereignisse an `dataLayer` / `gtag` (für Google Tag Manager oder GA4):
   - `booking_step` (Schritt 1–3 der Terminbuchung)
   - `generate_lead` (Anfrage erfolgreich abgeschickt)
   - `phone_click` (Klick auf eine Telefonnummer)
   - `video_play`

Empfehlung: `generate_lead` als primäre Conversion, `phone_click` als sekundäre.

## Fotos einsetzen (ohne Code)

Einfach Dateien mit diesen Namen nach `assets/img/` legen – sie erscheinen automatisch, sonst bleibt der Platzhalter sichtbar:

| Datei | Wo |
|---|---|
| `produkt.png` | Startbereich, schwebende Karte links (freigestellt, transparent) |
| `produkt-einsatz.jpg` | Abschnitt „So funktioniert es“ (Querformat) |
| `vorher.jpg`, `nachher.jpg` | Vorher/Nachher-Regler (gleicher Bildausschnitt, 16:9) |

## Überschrift je Anzeigengruppe

Die Startüberschrift passt sich dem Link-Parameter `thema` an. In Google Ads als finale URL hinterlegen:

| Anzeigengruppe | Finale URL |
|---|---|
| Dunstabzug / Küche | `https://mikrodampf.at/?thema=abzug` |
| Fliesen / Fugen | `https://mikrodampf.at/?thema=fugen` |
| Kühlraum | `https://mikrodampf.at/?thema=kuehlraum` |
| Hotel / Matratzen | `https://mikrodampf.at/?thema=hotel` |
| Dampfreiniger gewerblich | `https://mikrodampf.at/?thema=dampfreiniger` |

Texte stehen in `HEADLINES` in `assets/js/main.js`.

## Kundenstimmen und WhatsApp

- Kundenstimmen sind ausgeblendet. In `index.html` beim Abschnitt `id="stimmen"` echte Stimmen eintragen und das Attribut `hidden` entfernen.
- WhatsApp-Nummer in `CONFIG.whatsapp` (Format `436641234567`).
- Zusätzliche Ereignisse: `whatsapp_click`, `generate_lead` mit `method: callback` (Rückruf-Formular).

## Anpassen

| Was | Wo |
|---|---|
| Texte, Telefonnummer, FAQ | `index.html` |
| Auswahl „Welche Bereiche“ | `ZONES` in `assets/js/main.js` |
| Anzahl angebotener Werktage | `CONFIG.bookingDays` |
| Dampfpartikel aus/an | `CONFIG.particles` (0 = aus) |
| Rechner-Annahme (30 % Zeitersparnis) | `initCalculator()` in `main.js` |
| Farben, Schriftgrößen | `assets/css/style.css` und Inline-Styles in `index.html` |

## Hinweise

- MediCleanTEC und Thermostar sind Marken ihrer jeweiligen Rechteinhaber. Bild- und Videomaterial der Green Vision Group nur mit deren Freigabe verwenden.
- Alle Produktkennzahlen (über 180 °C, bis zu 9 bar, unter 5 % Wasseranteil, 30–50 % Zeitersparnis) stammen aus Angaben der Green Vision Group.
- Barrierearm umgesetzt: große Schrift, echte Buttons und Formularfelder, Tastaturbedienung, „Bewegung reduzieren“ wird respektiert.

## Shop (`/shop/`)

Zubehör-Shop mit 92 Produkten aus dem Sortiment der Green Vision Group (Stand 28.12.2026, Preise 1:1 übernommen).

| Datei | Zweck |
|---|---|
| `shop/index.html`, `shop.css`, `shop.js` | Katalog mit Kategorien, Suche, Produktansicht, Warenkorb |
| `shop/produkte.json` | Produktdaten (Name, Preis, Kategorie, Beschreibung, Bilder) – hier Preise/Texte ändern |
| `shop/versand.html`, `agb.html`, `widerruf.html` | Rechtstexte als **Entwurf** mit gelben Platzhaltern – vor Livegang prüfen lassen |
| `shop/danke.html` | Seite nach erfolgreicher Zahlung |
| `tools/stripe-checkout-worker.js` | Stripe-Kasse (Cloudflare Worker), Anleitung im Dateikopf |
| `tools/build_worker.py` | erzeugt den Worker neu, wenn sich Preise in `produkte.json` ändern |
| `tools/build_shop_pages.py` | erzeugt die Rechtstexte neu |

**Solange `SHOP.checkoutEndpoint` in `shop/shop.js` leer ist**, zeigt der Warenkorb statt der Kasse „Bestellung per WhatsApp senden“ und die Telefonnummer.

**Kasse freischalten:** Stripe-Konto anlegen → Worker bei Cloudflare anlegen (Anleitung in `tools/stripe-checkout-worker.js`) → Worker-Adresse in `shop/shop.js` eintragen.

**Produktbilder** werden derzeit direkt aus dem Medienspeicher der Green Vision Group (static.wixstatic.com) geladen. Für den Livegang besser selbst hosten (in `assets/shop/` ablegen und in `produkte.json` den Pfad eintragen) und in der Datenschutzerklärung Stripe und – falls Bilder extern bleiben – Wix nennen.
