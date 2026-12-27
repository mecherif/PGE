// Agrandissement des images
(function () {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const img = box.querySelector('img');
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a.zoom');
    if (!a) return;
    e.preventDefault();
    img.src = a.href;
    img.alt = a.querySelector('img').alt;
    box.hidden = false;
  });
  box.addEventListener('click', function () { box.hidden = true; img.src = ''; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.hidden = true; });
})();

// Surligne la section courante dans le sommaire
(function () {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map(links.map(l => [l.getAttribute('href').slice(1), l]));
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(l => l.classList.remove('current'));
        const l = map.get(en.target.id);
        if (l) l.classList.add('current');
      }
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
})();

// Sur téléphone, amène la fiche courante dans la partie visible du menu
(function () {
  const a = document.querySelector('.toc.rub a[aria-current]');
  const ul = a && a.closest('ul');
  if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.parentNode.offsetLeft - ul.offsetLeft - 16;
})();

// Recherche dans tout le site : bouton du bandeau ou touche « / »
(function () {
  const barre = document.querySelector('.topbar .wrap') || document.querySelector('.topbar'), nav = document.querySelector('.mainnav');
  if (!barre || !nav || !window.HTMLDialogElement) return;
  const b = document.createElement('button');
  b.className = 'rch-b'; b.type = 'button'; b.setAttribute('aria-label', 'Rechercher dans le site'); b.title = 'Rechercher';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  nav.after(b);
  const d = document.createElement('dialog'); d.className = 'rch'; d.setAttribute('aria-label', 'Recherche');
  d.innerHTML = '<form><input type="search" aria-label="Mot à chercher" placeholder="Lamage, H7, avance par dent…" autocomplete="off"><button type="button">Fermer</button></form><ul></ul><p role="status"></p>';
  document.body.append(d);
  const i = d.querySelector('input'), u = d.querySelector('ul'), p = d.querySelector('p');
  const n = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").toLowerCase(), es = t => t.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  let I = null;
  const charge = () => I || !document.head || document.querySelector('script[data-rch]') || (() => { const s = document.createElement('script'); s.dataset.rch = 1; s.src = 'assets/recherche.js?v=1'; s.onload = () => { I = window.RECH.map(r => ({ r, t: n(r[2]), x: n(r[3]), g: n(r[1]) })); cherche(); }; s.onerror = () => { s.remove(); p.textContent = 'La recherche n’a pas pu être chargée.'; }; document.head.append(s); })();
  const marque = (t, M) => { const N = n(t); if (N.length !== t.length) return es(t); let o = '', k = 0; while (k < t.length) { const m = M.find(m => N.startsWith(m, k)); if (m) { o += '<mark>' + es(t.slice(k, k + m.length)) + '</mark>'; k += m.length; } else o += es(t[k++]); } return o; };
  function cherche() {
    const M = n(i.value).split(/\s+/).filter(m => m.length > 1).sort((a, b) => b.length - a.length); u.innerHTML = '';
    if (!M.length) { p.innerHTML = 'Tapez au moins deux lettres. Voir aussi le <a href="glossaire.html">glossaire</a>.'; return; }
    if (!I) { p.textContent = 'Chargement…'; return; }
    const R = I.map(e => { let s = 0; for (const m of M) { const a = e.t.includes(m), b = e.x.includes(m), c = e.g.includes(m); if (!a && !b && !c) return null; s += (e.t === m ? 14 : e.t.startsWith(m) ? 9 : a ? 6 : 0) + (c ? 3 : 0) + (b ? 1 : 0); } return [s, e]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 14);
    R.forEach(([, e]) => { const l = document.createElement('li'), x = e.r[3]; let k = Math.min(...M.map(m => { const q = e.x.indexOf(m); return q < 0 ? 1e9 : q; })); k = k > 1e8 ? 0 : Math.max(0, k - 50); const ext = (k ? '…' : '') + x.slice(k, k + 150) + (x.length > k + 150 ? '…' : ''); l.innerHTML = '<a href="' + e.r[0] + '"><b>' + marque(e.r[2], M) + '</b> · ' + es(e.r[1]) + '<small>' + marque(ext, M) + '</small></a>'; u.append(l); });
    p.textContent = R.length ? R.length + (R.length > 1 ? ' résultats' : ' résultat') : 'Aucun résultat. Essayez un mot plus court.';
  }
  const ouvre = () => { document.body.classList.remove('nav-open'); d.showModal(); i.focus(); i.select(); charge(); cherche(); };
  b.onclick = ouvre; i.oninput = cherche; d.querySelector('form button').onclick = () => d.close();
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const a = u.querySelector('a'); if (a) a.click(); };
  d.onclick = e => { if (e.target === d || e.target.closest('li a')) d.close(); };
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !d.open) { e.preventDefault(); ouvre(); } });
})();
