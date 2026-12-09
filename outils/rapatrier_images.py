#!/usr/bin/env python3
"""
Télécharge toutes les images hébergées sur Wix (static.wixstatic.com) dans assets/img/
et réécrit les pages HTML pour qu'elles pointent vers ces copies locales.

À lancer une fois, depuis la racine du dépôt :
    python3 outils/rapatrier_images.py

Ensuite le site ne dépend plus de Wix. Aucune dépendance externe (Python 3.8+).
"""
import pathlib, re, urllib.request, urllib.parse, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "img"
IMG_DIR.mkdir(parents=True, exist_ok=True)

URL_RE = re.compile(r"https://static\.wixstatic\.com/media/([^/\"']+)/v1/fit/w_(\d+)[^\"')]*")
cache = {}

def local_name(media_id, width):
    stem, ext = (media_id.rsplit(".", 1) + ["jpg"])[:2]
    stem = re.sub(r"[^A-Za-z0-9_-]", "_", stem)[:60]
    return f"{stem}_w{width}.{ext.lower()}"

def fetch(url, media_id, width):
    if url in cache:
        return cache[url]
    name = local_name(media_id, width)
    dest = IMG_DIR / name
    if not dest.exists():
        print("↓", name)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            dest.write_bytes(r.read())
    cache[url] = f"assets/img/{name}"
    return cache[url]

for page in ROOT.glob("*.html"):
    txt = page.read_text(encoding="utf-8")
    new = URL_RE.sub(lambda m: fetch(m.group(0), m.group(1), m.group(2)), txt)
    if new != txt:
        page.write_text(new, encoding="utf-8")
        print("✔", page.name)

print(f"Terminé : {len(cache)} images dans {IMG_DIR.relative_to(ROOT)}")
