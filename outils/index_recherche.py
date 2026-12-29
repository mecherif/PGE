#!/usr/bin/env python3
"""Construit assets/recherche.js, l'index de la recherche, à partir des pages HTML.
À relancer après chaque modification de texte : python3 outils/index_recherche.py"""
import html, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
EXCLUES = {"404.html", "cotation-fabrication.html", "synthese-promotion.html", "index.html", "exercices.html", "test-positionnement.html"}
net = lambda t: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()
I = []
for f in sorted(R.glob("*.html")):
    if f.name in EXCLUES or f.name.startswith("_"): continue
    s = f.read_text(encoding="utf8")
    titre = net(re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)[1])
    m = s[s.index("<main"):s.index("</main>")]
    m = re.sub(r"<(aside|script|style|svg|math|nav|button|select|output)\b.*?</\1>", " ", m, flags=re.S)
    lead = re.search(r'<p class="lead">(.*?)</p>', m, re.S)
    I.append([f.name, titre, titre, net(lead[1]) if lead else ""])
    if f.name == "glossaire.html":
        for i, t, d in re.findall(r'<div id="([^"]+)"><dt>(.*?)</dt><dd>(.*?)<a', m, re.S): I.append([f"glossaire.html#{i}", "Glossaire", net(t), net(d)])
        continue
    m = m[m.index("</header>") + 9:]
    p = re.split(r"(<h[23][^>]*>.*?</h[23]>)", m, flags=re.S); a = ""
    for k in range(1, len(p), 2):
        i = re.search(r'id="([^"]+)"', p[k].split(">")[0]); a = i[1] if i else a; t = net(p[k]); x = net(p[k + 1])[:900]
        if t and (x or i): I.append([f.name + ("#" + a if a else ""), titre, t, x])
    for sc in re.findall(r'src="(assets/[^"?]+\.js)|e\.src=[\'"](assets/[^\'"?]+\.js)', s):
        j = R / (sc[0] or sc[1])
        if j.exists() and j.stat().st_size < 200_000:
            for n, x in re.findall(r"n:'((?:[^'\\]|\\.)+)',d:[^{}]*?x:'((?:[^'\\]|\\.)+)'", j.read_text(encoding="utf8")): I.append([f.name, titre, "Animation : " + net(n), net(x)[:500]])
vus, S = set(), []
for e in I:
    c = (e[0].split("#")[0], e[2], e[3][:60])
    if c not in vus: vus.add(c); S.append(e)
(R / "assets" / "recherche.js").write_text("window.RECH=" + json.dumps(S, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(len(S), "entrées")
