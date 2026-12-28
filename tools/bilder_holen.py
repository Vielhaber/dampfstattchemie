#!/usr/bin/env python3
"""Lädt alle Produktbilder aus shop/produkte.json vom Medienspeicher der Green Vision Group (Wix)
und legt sie lokal ab: assets/shop/900/<id>.jpg (Großansicht) und assets/shop/400/<id>.jpg (Kacheln, Warenkorb).
Läuft als GitHub Action (.github/workflows/shop-bilder.yml)."""
import io, json, os, re, time, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "shop", "produkte.json"), encoding="utf-8"))
ids = sorted({b for p in data["produkte"] for b in p["bilder"] if not b.startswith(("http", "assets/", "../"))})
ok, fehler = 0, []
for bid in ids:
    ext = (re.search(r"\.(png|jpe?g|webp|gif)$", bid, re.I) or [None, "jpg"])[1].lower().replace("jpeg", "jpg")
    base = bid.split("~")[0]
    for w in (900, 400):
        ziel = os.path.join(ROOT, "assets", "shop", str(w), f"{base}.jpg")
        if os.path.exists(ziel):
            continue
        os.makedirs(os.path.dirname(ziel), exist_ok=True)
        url = f"https://static.wixstatic.com/media/{bid}/v1/fit/w_{w},h_{w},q_85/produkt.{ext}"
        for versuch in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (mikrodampf.at)"})
                with urllib.request.urlopen(req, timeout=40) as r:
                    im = Image.open(io.BytesIO(r.read()))
                    if im.mode in ("RGBA", "LA", "P"):
                        im = im.convert("RGBA")
                        bg = Image.new("RGB", im.size, (255, 255, 255))
                        bg.paste(im, mask=im.split()[-1])
                        im = bg
                    im.convert("RGB").save(ziel, "JPEG", quality=82, progressive=True)
                ok += 1
                break
            except Exception as e:
                if versuch == 2:
                    fehler.append(f"{url}: {e}")
                time.sleep(2)
    time.sleep(0.2)
print(f"{len(ids)} Bilder, {ok} Dateien geladen, {len(fehler)} Fehler")
for f in fehler:
    print("  ", f)
