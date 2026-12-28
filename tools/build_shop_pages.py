#!/usr/bin/env python3
"""Erzeugt die Rechtstexte und die Danke-Seite des Shops im gemeinsamen Rahmen.
Aufruf: python3 tools/build_shop_pages.py"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOP = os.path.join(ROOT, "shop")

HEAD = """<!doctype html>
<html lang="de-AT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Shop mikrodampf.at</title>
<meta name="robots" content="{robots}">
<link rel="icon" href="../assets/img/favicon.ico" sizes="any">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&amp;family=Inter:wght@400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="../assets/css/style.css">
<link rel="stylesheet" href="shop.css">
</head>
<body class="shopBody">
<header class="shopHead"><div class="shopHeadIn">
<a href="index.html" class="shopBrand" aria-label="Zum Shop"><img src="../assets/img/logo-ohne-claim-dunkel.png" alt="mikrodampf.at" style="height: 40px; width: auto; display: block"><span>Shop · Smart Cleaning Concept</span></a>
<nav class="shopNav"><a href="index.html" class="shopNavLink">← Zum Shop</a><a href="../index.html" class="shopNavLink hideSm">Startseite</a></nav>
</div></header>
<main class="legal">
"""
FOOT = """</main>
<footer class="shopFoot"><div class="shopWrap shopFootIn">
<span>© 2026 Stefan Vielhaber · mikrodampf.at · Smart Cleaning Concept</span>
<span class="shopFootLinks"><a href="versand.html">Versand &amp; Zahlung</a><a href="agb.html">AGB</a><a href="widerruf.html">Widerruf</a><a href="../ueber-uns.html">Über uns</a><a href="../impressum.html">Impressum</a><a href="../datenschutz.html">Datenschutz</a></span>
</div></footer>
{script}</body>
</html>
"""
HINT = '<p class="hint"><strong>Entwurf – vor dem Livegang rechtlich prüfen lassen.</strong> Gelb markierte Stellen bitte ausfüllen. Diesen Hinweis danach entfernen.</p>\n'


def ph(t):
    return f'<span class="ph">[{t}]</span>'


PAGES = {}

PAGES["versand.html"] = ("Versand und Zahlung", "index,follow", f"""{HINT}
<span class="kicker">Shop</span>
<h1 class="serif">Versand und Zahlung</h1>

<h2>Liefergebiet</h2>
<p>Wir liefern innerhalb Österreichs {ph('und nach Deutschland – falls gewünscht, sonst streichen')}.</p>

<h2>Versandkosten</h2>
<p>Die Versandkosten betragen {ph('z. B. 6,90 €')} pro Bestellung. Ab einem Bestellwert von {ph('z. B. 150 €')} liefern wir versandkostenfrei. Für sperrige Artikel wie Gerätewagen oder Bügelstationen können abweichende Versandkosten anfallen; diese werden Ihnen vor Abschluss der Bestellung angezeigt.</p>

<h2>Lieferzeit</h2>
<p>Lagernde Artikel versenden wir in der Regel innerhalb von {ph('2–5 Werktagen')} nach Zahlungseingang. Der Versand erfolgt über unser Partnerlager mit {ph('Versanddienstleister, z. B. Österreichische Post')}.</p>

<h2>Zahlungsarten</h2>
<p>Die Zahlung erfolgt sicher über unseren Zahlungsdienstleister Stripe. Je nach Freischaltung stehen zur Verfügung: {ph('Kreditkarte, Apple Pay, Google Pay, EPS, Klarna, SEPA-Lastschrift – an eure Stripe-Einstellungen anpassen')}.</p>
<p>Für Unternehmen ist nach Absprache auch Kauf auf Rechnung möglich. Rufen Sie uns einfach an: <a href="tel:+436601618407">0660 16 18 407</a>.</p>

<h2>Preise</h2>
<p>Alle Preise verstehen sich in Euro inklusive der gesetzlichen Umsatzsteuer, zuzüglich Versandkosten.</p>
""", "")

PAGES["agb.html"] = ("Allgemeine Geschäftsbedingungen", "index,follow", f"""{HINT}
<span class="kicker">Shop</span>
<h1 class="serif">Allgemeine Geschäftsbedingungen</h1>
<p>Stand: {ph('Datum')}</p>

<h2>1. Geltungsbereich</h2>
<p>Diese Allgemeinen Geschäftsbedingungen gelten für alle Bestellungen über den Online-Shop unter mikrodampf.at zwischen Jaqueline Zöttl und Stefan Vielhaber {ph('Unternehmensbezeichnung prüfen')}, Gründbergstrasse 8, 4400 Steyr, UID ATU65929034 (im Folgenden „wir“) und unseren Kundinnen und Kunden. Verbraucher im Sinne dieser AGB sind Personen im Sinne des § 1 Konsumentenschutzgesetz (KSchG).</p>

<h2>2. Vertragsabschluss</h2>
<p>Die Darstellung der Produkte im Shop ist kein verbindliches Angebot, sondern eine Aufforderung zur Bestellung. Mit dem Absenden der Bestellung und dem Abschluss des Bezahlvorgangs geben Sie ein verbindliches Angebot zum Kauf der im Warenkorb enthaltenen Waren ab. Der Vertrag kommt zustande, wenn wir die Bestellung per E-Mail bestätigen oder die Ware versenden.</p>

<h2>3. Preise</h2>
<p>Alle Preise sind Endpreise in Euro inklusive gesetzlicher Umsatzsteuer. Versandkosten werden gesondert ausgewiesen und vor Abschluss der Bestellung angezeigt (siehe <a href="versand.html">Versand und Zahlung</a>).</p>

<h2>4. Zahlung</h2>
<p>Die Zahlung erfolgt über den Zahlungsdienstleister Stripe mit den dort angebotenen Zahlungsarten. Der Kaufpreis ist mit Vertragsabschluss fällig.</p>

<h2>5. Lieferung</h2>
<p>Die Lieferung erfolgt an die bei der Bestellung angegebene Adresse innerhalb des Liefergebiets. Angaben zur Lieferzeit sind unverbindlich, sofern nicht ausdrücklich anders vereinbart. Ist ein Artikel nicht lieferbar, informieren wir Sie umgehend und erstatten bereits geleistete Zahlungen.</p>

<h2>6. Eigentumsvorbehalt</h2>
<p>Die Ware bleibt bis zur vollständigen Bezahlung unser Eigentum.</p>

<h2>7. Rücktrittsrecht für Verbraucher</h2>
<p>Verbraucher haben ein gesetzliches Rücktrittsrecht von 14 Tagen. Einzelheiten finden Sie in der <a href="widerruf.html">Widerrufsbelehrung</a>.</p>

<h2>8. Gewährleistung</h2>
<p>Es gilt die gesetzliche Gewährleistung. Gegenüber Unternehmern beträgt die Gewährleistungsfrist {ph('z. B. 12 Monate – prüfen')}; die Pflicht zur unverzüglichen Mängelrüge nach § 377 UGB bleibt unberührt.</p>

<h2>9. Haftung</h2>
<p>Wir haften für Schäden nur bei Vorsatz oder grober Fahrlässigkeit. Dies gilt nicht für Personenschäden sowie gegenüber Verbrauchern, soweit eine Haftungsbeschränkung nach dem KSchG unzulässig ist. Bitte beachten Sie die Gebrauchsanleitungen der Hersteller.</p>

<h2>10. Anwendbares Recht und Gerichtsstand</h2>
<p>Es gilt österreichisches Recht unter Ausschluss des UN-Kaufrechts. Gegenüber Verbrauchern gilt diese Rechtswahl nur, soweit dadurch nicht zwingende Schutzbestimmungen des Staates entzogen werden, in dem sie ihren gewöhnlichen Aufenthalt haben. Gerichtsstand für Unternehmer ist {ph('Steyr')}.</p>

<h2>11. Kontakt</h2>
<p>Jaqueline Zöttl und Stefan Vielhaber, Gründbergstrasse 8, 4400 Steyr · Telefon <a href="tel:+436601618407">0660 16 18 407</a> · E-Mail <a href="mailto:office@mikrodampf.at">office@mikrodampf.at</a></p>
""", "")

PAGES["widerruf.html"] = ("Widerrufsrecht", "index,follow", f"""{HINT}
<span class="kicker">Shop</span>
<h1 class="serif">Widerrufsbelehrung</h1>
<p>Für Verbraucherinnen und Verbraucher gilt folgendes Rücktrittsrecht (Widerrufsrecht):</p>

<h2>Widerrufsrecht</h2>
<p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat. Bei mehreren Waren in einer Bestellung, die getrennt geliefert werden, beginnt die Frist mit Erhalt der letzten Ware.</p>
<p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns – Jaqueline Zöttl und Stefan Vielhaber, Gründbergstrasse 8, 4400 Steyr, Telefon 0660 16 18 407, E-Mail <a href="mailto:office@mikrodampf.at">office@mikrodampf.at</a> – mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das unten stehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.</p>
<p>Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>

<h2>Folgen des Widerrufs</h2>
<p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.</p>
<p>Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.</p>
<p>Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf unterrichten, an Jaqueline Zöttl und Stefan Vielhaber, Gründbergstrasse 8, 4400 Steyr {ph('oder abweichende Rücksendeadresse')} zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist absenden. {ph('Sie tragen die unmittelbaren Kosten der Rücksendung der Waren. – oder: Wir tragen die Kosten der Rücksendung.')}</p>
<p>Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.</p>

<h2>Ausschluss des Widerrufsrechts</h2>
<p>Das Widerrufsrecht besteht nicht bei Waren, die versiegelt geliefert werden und aus Gründen des Gesundheitsschutzes oder der Hygiene nicht zur Rückgabe geeignet sind, wenn ihre Versiegelung nach der Lieferung entfernt wurde {ph('prüfen: z. B. geöffnete Reinigungs- und Desinfektionsmittel, Öle')}.</p>

<h2>Muster-Widerrufsformular</h2>
<p>(Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
<p>An Jaqueline Zöttl und Stefan Vielhaber, Gründbergstrasse 8, 4400 Steyr, E-Mail <a href="mailto:office@mikrodampf.at">office@mikrodampf.at</a>:</p>
<p>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)<br>
Bestellt am (*) / erhalten am (*)<br>
Name des/der Verbraucher(s)<br>
Anschrift des/der Verbraucher(s)<br>
Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)<br>
Datum</p>
<p>(*) Unzutreffendes streichen.</p>
""", "")

PAGES["danke.html"] = ("Danke für Ihre Bestellung", "noindex", """<div style="text-align: center; padding: 40px 0">
<div aria-hidden="true" style="width: 84px; height: 84px; margin: 0 auto 18px; border-radius: 50%; background: #0F1A21; color: #F3E3BF; display: flex; align-items: center; justify-content: center; font-size: 40px">✓</div>
<h1 class="serif">Danke für Ihre Bestellung!</h1>
<p>Ihre Zahlung ist eingegangen. Sie erhalten in Kürze eine Bestätigung per E-Mail. Wir melden uns, sobald Ihre Ware unterwegs ist.</p>
<p>Fragen zur Bestellung? Rufen Sie an: <a href="tel:+436601618407">0660 16 18 407</a></p>
<p style="margin-top: 28px; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap"><a href="index.html" class="btn">Weiter einkaufen</a><a href="../index.html#anfrage" class="btn2" style="color: #1B2226">Kostenlose Vorführung</a></p>
</div>
""", "<script>try{localStorage.removeItem('mikrodampf-warenkorb')}catch(e){}</script>\n")

for name, (title, robots, body, script) in PAGES.items():
    with open(os.path.join(SHOP, name), "w", encoding="utf-8") as f:
        f.write(HEAD.format(title=title, robots=robots) + body + FOOT.format(script=script))
    print("geschrieben:", name)
