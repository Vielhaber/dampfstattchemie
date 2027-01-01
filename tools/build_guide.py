#!/usr/bin/env python3
"""Smart-Cleaning-Guide (A4-PDF) für mikrodampf.at – nur Produkte aus dem eigenen Shop.
Anwendungshinweise stammen aus den Produktbeschreibungen des Herstellers (shop/produkte.json)."""
import json, html, subprocess
from pathlib import Path

ROOT = Path("/home/claude/dampfstattchemie")
OUT = Path("/home/claude/guide")
FD = "/home/claude/fonts/node_modules/@fontsource-variable"
SHOP_URL = "https://vielhaber.github.io/dampfstattchemie/shop/"  # nach Domain-Umstellung: https://mikrodampf.at/shop/
P = {p["id"]: p for p in json.load(open(ROOT / "shop/produkte.json"))["produkte"]}

def img(pid):
    return (ROOT / "assets/shop/400" / (P[pid]["bilder"][0].split("~")[0] + ".jpg")).as_uri()

def products(ids, title="Passend aus unserem Shop"):
    cards = "".join(
        f'<a class="prod" href="{SHOP_URL}#produkt/{pid}"><img src="{img(pid)}" alt=""><span>{html.escape(P[pid]["name"])}</span></a>'
        for pid in ids)
    return f'<div class="prods"><div class="prodsT">{title}</div><div class="prodGrid">{cards}</div></div>'

def steps(items):
    return '<ol class="steps">' + "".join(f"<li><strong>{t}</strong> {d}</li>" for t, d in items) + "</ol>"

def tip(t, kind="tip"):
    label = {"tip": "Profi-Tipp", "warn": "Achtung"}[kind]
    return f'<div class="box {kind}"><b>{label}</b><span>{t}</span></div>'

def page(body, n, cls=""):
    foot = "" if cls.startswith("cover") else f'<div class="foot"><span>Smart-Cleaning-Guide · mikrodampf.at</span><span>{n}</span></div>'
    return f'<section class="page {cls}">{body}{foot}</section>'

def head(kicker, title, lead=""):
    return f'<div class="kick">{kicker}</div><h1>{title}</h1>' + (f'<p class="lead">{lead}</p>' if lead else "")

pages = []
dev = (Path("/home/claude/vid/in/e62bc39f-download_28_12_2026_-_17_07-1798474186/MCT-II-Edelstahl-Boden-frei.png-original.png")).as_uri()
logo = (ROOT / "assets/img/logo-ohne-claim-dunkel.png").as_uri()

# 1 Titel
pages.append(page(f'''
<img class="cLogo" src="{logo}" alt="mikrodampf.at">
<div class="cText">
<div class="kick gold">Kostenloser Ratgeber</div>
<h1 class="cTitle">Der Smart-Cleaning-Guide</h1>
<p class="cSub">Chemiefrei reinigen mit Mikrotrockendampf – Küche, Bad, Böden, Fenster, Polster u.&nbsp;v.&nbsp;m.</p>
<ul class="cList"><li>Schritt-für-Schritt-Anleitungen</li><li>Das richtige Zubehör für jede Fläche</li><li>Profi-Tipps aus der Praxis</li></ul>
</div>
<img class="cDev" src="{dev}" alt="">
<div class="cFoot">Smart Cleaning Concept · MediCleanTEC · Thermostar</div>
''', 1, "cover"))

# 2 Einleitung + Grundregeln
pages.append(page(head("Einleitung", "Sauber mit Wasser und Strom",
    "Mikrotrockendampf mit über 180 °C löst Fett, Kalk und Schmutz rein physikalisch. Für die meisten Aufgaben brauchen Sie nur Wasser, das passende Zubehör und ein Mikrofasertuch. Wo es besonders hartnäckig wird, helfen Zusatzprodukte auf natürlicher Basis.") + '''
<h2>Die 6 Grundregeln</h2>
<div class="rules">
<div class="rule"><b>1</b><div><strong>Nah ran statt volle Kraft.</strong> Beginnen Sie nicht mit der höchsten Dampfstufe. Gehen Sie lieber nah an die Fläche – direkt an der Düse sind Druck und Temperatur am höchsten.</div></div>
<div class="rule"><b>2</b><div><strong>Dampfen, dann wischen.</strong> Der Dampf löst den Schmutz, das Mikrofasertuch nimmt ihn auf. Einfach darüber dampfen und mit dem Tuch nachwischen.</div></div>
<div class="rule"><b>3</b><div><strong>Impulse bei Holz und Polster.</strong> Die Dampftaste nicht dauernd gedrückt halten – kurze Dampfstöße verhindern zu viel Feuchtigkeit.</div></div>
<div class="rule"><b>4</b><div><strong>Erst testen.</strong> Prüfen Sie bei empfindlichen Materialien an einer verborgenen Stelle Farbechtheit und Eignung.</div></div>
<div class="rule"><b>5</b><div><strong>Die richtige Bürste.</strong> Weiche Borsten für empfindliche Flächen, harte Borsten nur für robuste, stark verschmutzte Bereiche.</div></div>
<div class="rule"><b>6</b><div><strong>Farben trennen.</strong> Nutzen Sie Tücher und Lanzen in festen Farben je Bereich – so verschleppen Sie keine Keime.</div></div>
</div>
''' + products(["dampflanze-schwarz-fuer-professional-professional-plus-und-medicleantec", "mikrofasertuch-de-luxe-weiss", "nylonbuerste-schwarz-d60mm", "messingbuerste-klein-d28-mm", "dreiecksbuerste-gross", "dampfpuffer-genaeht-dreieckig"], "Grundausstattung"), 2))

# 3 Farbsystem & Tücher
pages.append(page(head("Hygiene", "Das Farbsystem: ein Bereich, eine Farbe",
    "Über den Farbcode erkennen Sie sofort, welches Tuch für welche Fläche gedacht ist – zum Beispiel Rot für die Toilette. So nutzen Sie jedes Tuch gezielt, hygienisch und ohne Kreuzkontamination.") + '''
<div class="colors">
<div class="col" style="--c:#C8323C"><b>Rot</b><span>Toilette</span></div>
<div class="col" style="--c:#2F6FB5"><b>Blau</b><span>z. B. Bad und Waschbecken</span></div>
<div class="col" style="--c:#3E9A4B"><b>Grün</b><span>z. B. Küche</span></div>
<div class="col" style="--c:#E3B92B"><b>Gelb</b><span>z. B. Oberflächen und Möbel</span></div>
</div>
<p class="note">Legen Sie die Farben für Ihren Betrieb oder Haushalt einmal fest und bleiben Sie dabei. Dasselbe gilt für die Lanzen: Die rote Dampflanze dient vor allem der Toilette, die schwarze der Küche.</p>
<h2>Warum Mikrofaser?</h2>
<p>Das Mikrofasertuch nimmt Schmutz und Fett besonders effektiv auf – ganz ohne chemische Zusätze. In Kombination mit dem Micro-Trockendampfreiniger entfaltet es seine volle Wirkung. Die Tücher sind waschbar, langlebig und ersetzen Einweg-Putztücher. Für zusätzliche Hygiene gibt es das Kupfertuch Wipe&amp;Clean: Laut Hersteller setzen die eingearbeiteten Kupferpigmente mit Dampf oder Wasser Ionen frei, die aufgenommene Bakterien und Viren inaktivieren.</p>
''' + tip("Verschmutzte Tücher im Wäschenetz am Gerätewagen sammeln und gleich mit dem Netz in die Waschmaschine geben – besonders hygienisch.") +
products(["mikrofasertuch-de-luxe-gruen", "mikrofasertuch-de-luxe-blau", "mikrofasertuch-gelb", "wipe-clean-kupfertuch", "dampflanze-rot-fuer-professional-professional-plus-und-medicleantec", "waeschenetz-40x60cm-gruen"]), 3))

# 4 Küche
pages.append(page(head("Küche", "Fettfrei ohne Fettlöser",
    "Herd, Backrohr, Fliesenspiegel, Armaturen, Kühlschrank u. v. m. – in der Küche spielt Trockendampf seine Stärke gegen Fett und eingebrannte Rückstände aus.") +
steps([("Kochfeld und Backrohr:", "Die große schwarze Nylonbürste aufsetzen und abschnittsweise dampfen. Für eingebrannte Stellen Edelstahlwolle in die Nylonbürste stecken – die zusätzliche Hitze löst die Verschmutzung noch besser. Mit dem Mikrofasertuch nachwischen."),
       ("Fliesen, Fronten und Griffe:", "Mit der schwarzen Dampflanze darüber dampfen und sofort nachwischen."),
       ("Spüle und Armaturen:", "Verkalkungen mit der kleinen oder großen Messingbürste behandeln. Keramik immer mit der Nylonbürste reinigen."),
       ("Tiefkühlfach enteisen:", "Den Dampfspachtel aus Kunststoff auf die Dampflanze setzen und das Eis sanft lösen."),
       ("Hartnäckiges Fett und Eiweiß:", "Wo Dampf allein nicht reicht, den Molecular Cleaner verwenden – ein biologisch abbaubarer Enzymreiniger ohne Tenside.")]) +
tip("Die Borsten harter Bürsten können weiche Oberflächen beschädigen. Empfindliche Fronten daher nur mit Lanze und Tuch reinigen.", "warn") +
products(["nylonbuerste-schwarz-d60mm", "edelstahlwolle", "messingbuerste-gross-d60-mm", "dampfspachtel-kunststoff", "molecular-cleaner", "spruehflasche-1-liter"]), 4))

# 5 Bad & WC
pages.append(page(head("Bad und WC", "Kalk und Keime im Griff",
    "Fugen, Armaturen, Duschwand und Toilette – mit Dampf und dem passenden Zubehör ohne scharfe Reiniger.") +
steps([("Toilette:", "Mit der roten Dampflanze und der kleinen roten Nylonbürste reinigen – die rote Farbe bleibt ausschließlich für diesen Bereich."),
       ("Fugen:", "Mit der Fugenbürste (Nylon, Messing oder Edelstahl) entlang der Fuge dampfen. Bei bereits beschädigten oder brüchigen Fugen Vorsicht walten lassen."),
       ("Armaturen und Kalk:", "Verkalkungen mit der Messingbürste lösen. Bei starkem Kalk den Lime Cleaner nutzen: 2–10 Teelöffel – je nach Grad der Verkalkung – in einem Liter lauwarmem Wasser auflösen, aufsprühen, kurz einwirken lassen und mit Trockendampf gründlich reinigen. Nur auf säureunempfindlichen Oberflächen."),
       ("Duschwand und Spiegel:", "Mit dem Dampf-Fensterreiniger darüber dampfen und mit der Gummilippe abziehen."),
       ("Abfluss:", "Die Dampfsaugglocke direkt am Handgriff anschließen und den Abfluss mit Dampf reinigen.")]) +
tip("Bei der Dampfsaugglocke auf heißes Spritzwasser achten – Verbrühungsgefahr.", "warn") +
products(["dampflanze-rot-fuer-professional-professional-plus-und-medicleantec", "nylonbuerste-rot-d28mm", "fugenbuerste-nylon", "lime-cleaner", "dampf-fensterreiniger", "dampfsaugglocke-gross"]), 5))

# 6 Böden
pages.append(page(head("Böden", "Große Flächen in kurzer Zeit",
    "Der Dampfmop eignet sich ideal für große Flächen – Böden genauso wie Wände oder Fenster.") +
steps([("Den passenden Mop wählen:", "Den Mop July gibt es mit rund 220 mm für kleinere und rund 390 mm Länge für große Flächen."),
       ("Das richtige Pad:", "Der Mikrofaser-Klettmop ist für alle glatten Hartbeläge geeignet und gleitet mühelos. Der Baumwollmop ist schonender zur Oberfläche und eignet sich daher auch sehr gut für geölte Naturholzböden."),
       ("Reinigen:", "Dampfregulierung am Handgriff wählen und den Boden in Bahnen abgehen. Ist das Pad verschmutzt, einfach wechseln."),
       ("Pflege:", "Die Mikrofaser-Klettmops sind bei richtiger Pflege laut Hersteller bis zu 300-mal waschbar.")]) +
tip("Mit den Verlängerungsstangen reinigen Sie auch Decken und Böden ohne Bücken oder Leiter – jedes Zubehörteil lässt sich daran anschließen.") +
products(["mop-july-390mm", "mop-july-220mm", "microfaser-klettmop-gross-390-mm", "baumwolle-klettmop-gross-390-mm", "thermostar-dampfmop-system", "verlaengerung-500mm-je-stueck"]), 6))

# 7 Fenster & Glas
pages.append(page(head("Fenster und Glas", "Streifenfrei ohne Glasreiniger",
    "Fenster, Glastüren und Spiegel werden mit Dampf, Abzieher und feinem Glastuch klar – ganz ohne Reinigungsmittel.") +
steps([("Dampfen und abziehen:", "Mit der einen Seite des Dampf-Fensterreinigers über die Scheibe dampfen, mit der anderen Seite die Flüssigkeit abziehen."),
       ("Ecken und Ränder:", "Mit dem Fenstertuch de luxe nacharbeiten – elastische Mikrofaser mit extra feiner Piquet-Oberfläche."),
       ("Schützen:", "ProSeal Glas veredelt die Oberfläche porentief mit natürlichem Silizium. Schmutz und Kalk haften schlechter, die nächste Reinigung geht schneller.")]) +
tip("Fenster und Fliesen nach der Grundreinigung mit ProSeal behandeln – so sparen Sie bei jeder weiteren Reinigung Zeit und Kraft.") +
products(["dampf-fensterreiniger", "fenstertuch-de-luxe", "proseal-glas-rtu-spruehflasche", "verlaengerung-290mm-je-stueck"]), 7))

# 8 Möbel, Polster, Textilien
pages.append(page(head("Möbel, Polster und Textilien", "Porentief und schonend",
    "Sofa, Stühle, Matratzen, Holzmöbel und Jalousien – hier kommt es auf das Zusammenspiel von Bürste, Dampfpuffer und Tuch an.") +
steps([("Bürste vorbereiten:", "Den Dampfpuffer in die Dreiecks- oder rechteckige Bürste legen, ein Mikrofasertuch darüberbreiten und mit den Klappen an der Rückseite befestigen."),
       ("Reinigen:", "Der Dampf verdichtet sich im Puffer, der gelöste Schmutz wird im Tuch gefangen – für eine leicht feuchte, schonende und porentiefe Reinigung."),
       ("Mit Impulsen arbeiten:", "Echtholz und Polster mit kurzen Dampfstößen reinigen. Ist eine Seite des Tuchs verschmutzt, einfach umdrehen."),
       ("Empfindliche Oberflächen:", "Die weiche Rosshaarbürste eignet sich für Möbel und Beschläge. Die Variante mit langen Borsten erzielt auch bei Jalousien und Rollos eine besonders effiziente Reinigung."),
       ("Genähte Dampfpuffer:", "Sie verdichten den Dampf durch eine spezielle Füllung noch besser – für eine noch trockenere Reinigung.")]) +
tip("Im Zweifel die Farbechtheit immer zuerst an einer verborgenen Stelle prüfen.", "warn") +
products(["dreiecksbuerste-gross", "rechteckige-buerste-schwarz", "dampfpuffer-genaeht-rechteckig", "geraeteaufsatz-gross-fuer-rechteckige-buerste", "rosshaarbuerste-30mm-borstenlaenge-d60mm", "rosshaarbuerste-d28mm"]), 8))

# 9 Schwer erreichbar + Spezial
pages.append(page(head("Spezialfälle", "Auch in die letzte Ecke",
    "Hinter Heizkörpern, im Motorraum, an Handläufen oder Kabeln – mit dem richtigen Aufsatz erreichen Sie jede Stelle.") +
steps([("Bajonett-Lanzen:", "Mit den isolierten Lanzen kommen Sie hinter Heizkörper, in den Motorraum Ihres Autos und an andere schwer erreichbare Stellen. Die weiche Isolierung schützt vor Hitze und die Gegenstände vor Beschädigung."),
       ("Memorylanze:", "Für Halterungen, Handläufe, Kabel u. v. m."),
       ("Stark beansprucht:", "Edelstahlbürste und Edelstahl-Dampfspachtel sind ausschließlich für sehr stark verschmutzte, robuste Bereiche gedacht – im privaten Haushalt eher nicht. Privat eignet sich die Edelstahlbürste zum Beispiel für den Grill."),
       ("Bettwanzen:", "Das Spezialzubehör B-VAP bekämpft Bettwanzen gezielt mit Dampf von 130 °C am Auslass – ohne giftige Chemikalien.")]) +
products(["bajonett-lanze-45-cm", "bajonett-lanze-45-grad-winkel-30cm", "memorylanze", "edelstahlbuerste-gross-d60-mm", "edelstahldampfspachtel", "b-vap"]), 9))

# 10 Hygiene & Schutz
pages.append(page(head("Hygiene und Schutz", "Desinfizieren und vorbeugen",
    "Für Bereiche mit besonderen Hygieneanforderungen und für Oberflächen, die länger sauber bleiben sollen.") +
'<h2>Hygienisieren mit HB Solution</h2>' +
steps([("HS Blaster anstecken:", "Mit einem Handgriff an den Dampfschlauch stecken."),
       ("Versprühen:", "Die HB Solution aus ca. 20 cm Entfernung mit Dampfstufe 1 versprühen. Das Heißvernebelungs-System dosiert das Gemisch so, dass die Wirkung erhalten bleibt."),
       ("Unterwegs:", "Die HB Solution gibt es auch in der praktischen 100-ml-Sprühflasche.")]) +
'<p class="note" style="font-size:8.6pt">Biozidprodukte vorsichtig verwenden. Vor Gebrauch stets Etikett und Produktinformationen lesen.</p>' +
'<h2>Oberflächen schützen mit ProSeal</h2><p>ProSeal veredelt Kunststoff, Leder, Holz, Laminat, Stein u. v. m. mit natürlichem Silizium. Schmutz, Kalk und Fett bleiben auf der Oberfläche „liegen“, dringen nicht in die Poren ein und lassen sich schneller entfernen.</p>' +
products(["hs-blaster", "hb-solution-desinfektionsmittel-auf-natuerlicher-basis", "hb-solution-in-spruehflasche-100ml", "proseal-alle-oberflaechen-rtu-spruehflasche", "proseal-glas-rtu-spruehflasche", "wipe-clean-kupfertuch"]), 10))

# 11 Haushalt & Raumluft
pages.append(page(head("Rund um den Haushalt", "Noch mehr ohne Chemie",
    "Smart Cleaning hört nicht beim Putzen auf – auch Wäsche, Geschirr und Raumluft gehen ohne herkömmliche Reinigungsmittel.") +
'''<div class="two">
<div><h3>Wäsche</h3><p>Der Waschball reinigt Kleidung ohne Bleichmittel, Waschmittel oder Seife – sogar bei kaltem Wasser. Keine Waschmittelrückstände, daher auch für sensible Haut geeignet.</p></div>
<div><h3>Geschirr</h3><p>Der Spülmaschinenbeutel ist ein ökologisches Spülsystem für Ihre Geschirrspülmaschine und ersetzt herkömmliche Tabs.</p></div>
<div><h3>Raumluft</h3><p>Der Dampfluft-Verdampfer wirkt als Lufterfrischer und Luftbefeuchter. Für einen angenehmen Duft 5–8 Tropfen Naturesse-Öl auf einen Wattebausch in den Verdampfer geben.</p></div>
<div><h3>Bügeln</h3><p>Das Dampfbügeleisen frischt Kleidung auf und entfernt Sitzfalten. Für empfindliche Materialien oder dunkle Farben stets die Teflonsohle verwenden.</p></div>
</div>''' +
products(["waschball", "spuelmaschinenbeutel", "dampfluft-verdampfer-s4", "naturesse-oel-forest-2-x-20-ml", "dampfbuegeleisen", "teflonsohle"]), 11))

# 12 Für Betriebe
pages.append(page(head("Für Betriebe", "Organisiert reinigen – Tag für Tag",
    "In Gastronomie, Hotellerie, Pflege, Praxis, Werkstatt u. v. m. zählt ein durchdachter Arbeitsplatz: alles griffbereit, nichts geht verloren.") +
'''<ul class="list">
<li><strong>Reinigungswagen:</strong> Halterungen für Schlauch, Kabel und Dampfmop, Ablagen für Zubehör, Tücher und Zusatzprodukte.</li>
<li><strong>AirGo Wagen:</strong> schmal, wendig und mit Luftreifen auch auf Treppen – der 3-Liter-Zusatztank ermöglicht laut Hersteller stundenlangen Einsatz ohne Nachfüllen.</li>
<li><strong>Lange Schläuche:</strong> Der 10-m-Dampfschlauch für Medicleantec II ist für die Anforderungen im Gewerbe ausgelegt.</li>
<li><strong>Nachfüllflasche:</strong> Wasser nachfüllen, ohne dass etwas danebengeht.</li>
<li><strong>Farbsystem:</strong> feste Farben für Tücher und Lanzen je Bereich – wichtig für Ihr Hygienekonzept.</li>
</ul>''' +
tip("Wir schulen Ihr Team bei der Vorführung direkt vor Ort ein – so reinigt jeder von Anfang an richtig und schnell.") +
products(["reinigungswagen-arena-plus", "airgo-wagen", "reinigungswagen-antares-kunststoff", "dampfschlauch-fuer-medicleantec-ii-10-meter", "nachfuellflasche", "waeschenetz-40x60cm-gruen"]), 12))

# 13 Abschluss
pages.append(page(f'''
<div class="kick gold">Ihr nächster Schritt</div>
<h1 class="endTitle">Sehen Sie es mit eigenen Augen.</h1>
<p class="endLead">Wir kommen kostenlos zu Ihnen – in den Betrieb oder nach Hause, in ganz Österreich – und reinigen die Stelle, an der Ihre bisherigen Mittel scheitern.</p>
<div class="endGrid">
<div class="endCard"><b>Kostenlose Vorführung</b><span>Termin vereinbaren unter<br><strong>0660 16 18 407</strong></span></div>
<div class="endCard"><b>Foto-Check per WhatsApp</b><span>Foto der Problemstelle schicken – Einschätzung innerhalb von 24 Stunden (werktags).</span></div>
<div class="endCard"><b>Zubehör-Shop</b><span>Alles aus diesem Guide bestellen Sie auf<br><strong>mikrodampf.at/shop</strong></span></div>
</div>
<div class="endContact">Stefan Vielhaber · 0660 16 18 407 &nbsp;|&nbsp; Jaqueline Zöttl · 0660 30 11 200 &nbsp;|&nbsp; office@mikrodampf.at</div>
<p class="legalNote">Hinweise: Anwendungshinweise und technische Angaben laut Hersteller. Welches Zubehör zu Ihrem Gerät passt (MediCleanTEC, Thermostar), hängt vom Modell ab – wir beraten Sie gern. Bitte beachten Sie die Gebrauchsanleitung Ihres Geräts. Stand: Jänner 2027.</p>
<img class="endLogo" src="{logo}" alt="mikrodampf.at">
''', 13, "cover end"))

# 14 Persönlich
photo = (ROOT / "assets/img/stefan-vielhaber-jaqueline-zoettl.jpg").as_uri()
pages.append(page(f'''
<div class="kick">Persönlich</div>
<h1>Schön, dass Sie bis hierher gelesen haben.</h1>
<div class="meGrid">
<figure class="mePhoto"><img src="{photo}" alt="Stefan Vielhaber und Jaqueline Zöttl"><figcaption>Stefan Vielhaber &amp; Jaqueline Zöttl · Steyr, Oberösterreich</figcaption></figure>
<div class="meText">
<p>Wir sind Stefan und Jaqueline – und hinter mikrodampf.at steckt kein anonymer Versand und kein Callcenter, sondern wir zwei.</p>
<p>Uns hat Mikrotrockendampf überzeugt, weil er etwas scheinbar Unmögliches schafft: richtig sauber, richtig hygienisch – und das nur mit Wasser und Strom. Ohne scharfe Mittel, ohne Rückstände, ohne den Geruch von Chemie in der Küche oder im Kinderzimmer.</p>
<p>Diesen Guide haben wir geschrieben, damit Sie von Anfang an das Beste aus Ihrem Gerät herausholen. Und wenn eine Stelle einmal nicht so will wie im Buch: Rufen Sie uns an oder schicken Sie uns ein Foto. Wir schauen uns das gerne an.</p>
<p>Von Steyr aus sind wir in ganz Österreich unterwegs – in Betrieben genauso wie bei Ihnen zu Hause. Wir freuen uns darauf, Sie kennenzulernen.</p>
<div class="meSign"><div><b>Stefan Vielhaber</b><span>Beratung, Vorführung und Service<br>0660 16 18 407</span></div><div><b>Jaqueline Zöttl</b><span>Beratung und Terminvereinbarung<br>0660 30 11 200</span></div></div>
</div>
</div>
<div class="meQuote">„Erst zeigen, dann entscheiden Sie.“ <span>– so arbeiten wir.</span></div>
''', 14, "me"))

CSS = f"""
@font-face{{font-family:Archivo;src:url({Path(FD,'archivo/files/archivo-latin-wdth-normal.woff2').as_uri()}) format('woff2');font-weight:100 900;font-stretch:62% 125%}}
@font-face{{font-family:Inter;src:url({Path(FD,'inter/files/inter-latin-wght-normal.woff2').as_uri()}) format('woff2');font-weight:100 900}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:Inter,sans-serif;color:#1B2226;font-size:10.6pt;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{position:relative;width:210mm;height:297mm;padding:18mm 17mm 20mm;overflow:hidden;page-break-after:always;background:#FBFAF7}}
.page:last-child{{page-break-after:auto}}
h1{{font-family:Archivo;font-stretch:125%;font-weight:850;font-size:25pt;line-height:1.08;margin:4mm 0 4mm;color:#0F1A21}}
h2{{font-family:Archivo;font-stretch:115%;font-weight:800;font-size:13.5pt;margin:7mm 0 3mm;color:#0F1A21}}
h3{{font-family:Archivo;font-stretch:110%;font-weight:800;font-size:12pt;margin:0 0 2mm}}
.kick{{font-size:8.6pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#8A6A2E}}
.kick.gold{{color:#E2C285}}
.lead{{font-size:11.6pt;color:#3B454B;margin:0 0 5mm;max-width:165mm}}
p{{margin:0 0 3mm}}
.steps{{margin:2mm 0 4mm;padding:0;list-style:none;counter-reset:s}}
.steps li{{position:relative;padding:0 0 3.2mm 11mm;counter-increment:s}}
.steps li::before{{content:counter(s);position:absolute;left:0;top:-.4mm;width:7mm;height:7mm;border-radius:50%;background:#0F1A21;color:#F3E3BF;font-weight:700;font-size:9pt;display:flex;align-items:center;justify-content:center}}
.steps strong{{color:#0F1A21}}
.box{{display:flex;gap:4mm;align-items:flex-start;padding:3.5mm 4.5mm;border-radius:3mm;margin:2mm 0 4mm;font-size:10pt}}
.box b{{flex:none;font-size:8.2pt;letter-spacing:.12em;text-transform:uppercase;padding-top:.6mm}}
.box.tip{{background:#F3ECDD;border-left:1.2mm solid #C9A15A}} .box.tip b{{color:#7A5212}}
.box.warn{{background:#FBE9E7;border-left:1.2mm solid #C8503C}} .box.warn b{{color:#A3321F}}
.prods{{position:absolute;left:17mm;right:17mm;bottom:20mm}}
.prodsT{{font-size:8.6pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8A6A2E;margin-bottom:2.5mm;padding-top:3mm;border-top:.3mm solid #E3DED3}}
.prodGrid{{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm}}
.prod{{display:flex;flex-direction:column;align-items:center;gap:1.6mm;text-decoration:none;color:#1B2226;font-size:7.6pt;line-height:1.25;text-align:center;background:#FFFFFF;border:.3mm solid #E3DED3;border-radius:2.5mm;padding:2.2mm 1.6mm 2.6mm}}
.prod img{{width:100%;aspect-ratio:1/1;object-fit:contain}}
.foot{{position:absolute;left:17mm;right:17mm;bottom:8mm;display:flex;justify-content:space-between;font-size:7.6pt;color:#8A8174}}
.rules{{display:grid;grid-template-columns:1fr 1fr;gap:3.2mm 6mm}}
.rule{{display:flex;gap:3mm;font-size:9.8pt;line-height:1.45}}
.rule b{{flex:none;width:7mm;height:7mm;border-radius:50%;border:.35mm solid #C9A15A;color:#7A5212;display:flex;align-items:center;justify-content:center;font-size:9pt}}
.colors{{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin:2mm 0 4mm}}
.col{{border-radius:3mm;padding:4mm;background:#FFFFFF;border:.3mm solid #E3DED3;border-top:2.2mm solid var(--c);display:flex;flex-direction:column;gap:1mm}}
.col b{{font-size:11pt}} .col span{{font-size:9pt;color:#5B666C}}
.note{{font-size:9.8pt;color:#3B454B}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:5mm 7mm}}
.two>div{{background:#FFFFFF;border:.3mm solid #E3DED3;border-radius:3mm;padding:4.5mm}}
.two p{{font-size:10pt;margin:0}}
.list{{padding-left:5mm;margin:0 0 4mm}} .list li{{margin-bottom:2.4mm}}
.cover{{background:radial-gradient(70% 55% at 15% 5%,rgba(62,108,140,.45),transparent 70%),radial-gradient(60% 50% at 85% 75%,rgba(201,161,90,.30),transparent 70%),#0A1218;color:#F3F1EC}}
.cLogo{{height:16mm;width:auto}}
.cText{{margin-top:24mm;max-width:150mm}}
.cTitle{{font-size:40pt;line-height:1.02;color:#FFFFFF;margin:5mm 0 6mm}}
.cSub{{font-size:14pt;line-height:1.45;color:#D7DDE0;margin:0 0 7mm}}
.cList{{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:2.2mm;font-size:11.5pt;color:#F3E3BF}}
.cList li::before{{content:"✓";margin-right:3mm;color:#E2C285;font-weight:700}}
.cDev{{position:absolute;right:12mm;bottom:26mm;height:120mm;width:auto;filter:drop-shadow(0 12mm 14mm rgba(0,0,0,.55))}}
.cFoot{{position:absolute;left:17mm;bottom:14mm;font-size:9pt;letter-spacing:.14em;text-transform:uppercase;color:#AEB8BE}}
.end .endTitle{{color:#FFFFFF;font-size:32pt;margin-top:20mm}}
.endLead{{font-size:13pt;color:#D7DDE0;max-width:160mm}}
.endGrid{{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:10mm}}
.endCard{{background:rgba(255,255,255,.06);border:.3mm solid rgba(226,194,133,.5);border-radius:4mm;padding:6mm;display:flex;flex-direction:column;gap:2mm}}
.endCard b{{color:#F3E3BF;font-size:12pt}} .endCard span{{color:#D7DDE0;font-size:10pt}} .endCard strong{{color:#FFFFFF;font-size:12pt}}
.endContact{{margin-top:12mm;font-size:10.5pt;color:#F3E3BF}}
.legalNote{{position:absolute;left:17mm;right:17mm;bottom:34mm;font-size:8pt;color:#8E9AA1;line-height:1.5}}
.endLogo{{position:absolute;left:17mm;bottom:14mm;height:13mm;width:auto}}
.me{{background:radial-gradient(60% 40% at 100% 0%,rgba(201,161,90,.16),transparent 70%),#FBFAF7}}
.meGrid{{display:grid;grid-template-columns:78mm 1fr;gap:9mm;margin-top:6mm;align-items:start}}
.mePhoto{{margin:0}}
.mePhoto img{{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:4mm;box-shadow:0 8mm 16mm rgba(10,18,24,.22);transform:rotate(-1.5deg);border:2.5mm solid #FFFFFF}}
.mePhoto figcaption{{margin-top:4mm;font-size:8.4pt;color:#6B757B;text-align:center}}
.meText p{{font-size:11pt;line-height:1.62;margin:0 0 3.6mm;color:#2B3439}}
.meText p:first-child{{font-size:12.4pt;color:#0F1A21;font-weight:500}}
.meSign{{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:6mm;padding-top:5mm;border-top:.35mm solid #D9CDB3}}
.meSign b{{display:block;font-family:Archivo;font-stretch:110%;font-weight:800;font-size:12.5pt;color:#0F1A21;margin-bottom:1mm}}
.meSign span{{font-size:9pt;color:#5B666C;line-height:1.5}}
.meQuote{{position:absolute;left:17mm;right:17mm;bottom:22mm;background:#0A1218;color:#F3E3BF;border-radius:4mm;padding:7mm 9mm;font-family:Archivo;font-stretch:115%;font-weight:800;font-size:17pt}}
.meQuote span{{font-family:Inter;font-weight:500;font-size:11pt;color:#C9D1D5;font-stretch:100%}}
"""

doc = f'<!doctype html><html lang="de-AT"><head><meta charset="utf-8"><title>Der Smart-Cleaning-Guide – mikrodampf.at</title><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
(OUT / "guide.html").write_text(doc, encoding="utf-8")

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = b.new_page()
    pg.goto((OUT / "guide.html").as_uri())
    pg.wait_for_timeout(1500)
    over = pg.evaluate("""()=>[...document.querySelectorAll('.page')].map((s,i)=>{const pr=s.querySelector('.prods');if(!pr)return null;const kids=[...s.children].filter(c=>!c.classList.contains('prods')&&!c.classList.contains('foot'));const bottom=Math.max(...kids.map(c=>c.getBoundingClientRect().bottom));return bottom>pr.getBoundingClientRect().top-6?('Seite '+(i+1)+' Überlappung '+Math.round(bottom-pr.getBoundingClientRect().top)+'px'):null}).filter(Boolean)""")
    print("Überlappungen:", over)
    pg.pdf(path=str(OUT / "smart-cleaning-guide.tmp.pdf"), format="A4", print_background=True, prefer_css_page_size=True)
    b.close()
Path(OUT / "smart-cleaning-guide.tmp.pdf").replace(OUT / "smart-cleaning-guide.pdf")
print("PDF fertig")
