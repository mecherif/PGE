#!/usr/bin/env python3
"""
Copie dans assets/img/ les images encore chargées depuis static.wixstatic.com,
puis fait pointer les pages HTML vers ces copies.

À lancer depuis la racine du dépôt :
    python3 outils/rapatrier_images.py

Une page n'est modifiée que pour les images réellement téléchargées : en cas de
coupure, relancer le script reprend là où il s'est arrêté. Python 3.8+, sans dépendance.
"""
import pathlib, re, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
URL = re.compile(r"https://static\.wixstatic\.com/media/([^/\"']+)/v1/[^\"')\s]*?w_(\d+)[^\"')\s]*")
SIGNES = (b"\xff\xd8\xff", b"\x89PNG", b"GIF8", b"RIFF", b"<svg", b"<?xml", b"\x00\x00\x00")
ok, ko = {}, {}


def nom(media, largeur):
    base, _, ext = media.rpartition(".")
    base = re.sub(r"[^A-Za-z0-9_-]", "_", base or media)[:60]
    return f"{base}_w{largeur}.{(ext if base != media else 'jpg').lower()}"


def copie(m):
    url = m.group(0)
    if url in ok:
        return ok[url]
    if url in ko:
        return url
    dest = IMG / nom(m.group(1), m.group(2))
    if not dest.exists():
        for essai in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    data = r.read()
                if not data.lstrip()[:8].startswith(SIGNES):
                    raise ValueError("la réponse n'est pas une image")
                dest.write_bytes(data)
                print("copiée", dest.name)
                break
            except Exception as e:
                erreur = e
                time.sleep(1 + essai)
        else:
            ko[url] = erreur
            print("ÉCHEC", dest.name, erreur)
            return url
    ok[url] = f"assets/img/{dest.name}"
    return ok[url]


IMG.mkdir(parents=True, exist_ok=True)
for page in sorted(ROOT.glob("*.html")):
    avant = page.read_bytes().decode("utf-8")
    apres = URL.sub(copie, avant)
    if apres != avant:
        page.write_bytes(apres.encode("utf-8"))
        print("page mise à jour :", page.name)

print(f"\n{len(ok)} images copiées, {len(ko)} en échec, dossier {IMG.relative_to(ROOT)}")
sys.exit(1 if ko else 0)
