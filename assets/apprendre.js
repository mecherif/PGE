// Questions au fil de la fiche et exercices numériques
(function () {
  document.querySelectorAll('.vq').forEach(function (q) {
    var out = q.querySelector('.vr'), ok = q.getAttribute('data-ok');
    q.querySelectorAll('button').forEach(function (b, i) {
      b.addEventListener('click', function () {
        var bon = String(i) === ok;
        b.className = bon ? 'ok' : 'no'; b.disabled = true;
        if (bon) q.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        out.className = 'vr ' + (bon ? 'ok' : 'no');
        out.innerHTML = bon ? '<b>Exact.</b> ' + q.querySelector('template').innerHTML : '<b>Non.</b> Essayez une autre réponse.';
      });
    });
  });
  function lis(v) { return parseFloat(v.replace(/[\s\u00a0\u202f]/g, '').replace(/[−–]/g, '-').replace(',', '.')); }
  document.querySelectorAll('.ax form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var tout = true, vide = false;
      f.querySelectorAll('input').forEach(function (n) {
        var v = lis(n.value), c = +n.dataset.v, t = +n.dataset.t, m = n.closest('label').querySelector('em');
        if (isNaN(v)) { vide = true; tout = false; m.textContent = ''; n.className = ''; return; }
        var bon = Math.abs(v - c) <= Math.abs(c) * t + 1e-9; if (!bon) tout = false;
        n.className = bon ? 'ok' : 'no'; m.className = n.className; m.textContent = bon ? 'juste' : 'à revoir';
      });
      f.querySelector('.vr').textContent = tout ? 'Tout est juste.' : vide ? 'Remplissez toutes les cases.' : 'Reprenez les étapes de l’exemple, puis vérifiez à nouveau.';
    });
  });
})();
