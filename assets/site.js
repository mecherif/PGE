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
