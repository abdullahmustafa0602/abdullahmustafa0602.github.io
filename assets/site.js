// Lightbox for figures, label toggle for 3D views, and no auto-rotate for people who prefer less motion.
(() => {
  const figs = [...document.querySelectorAll('.fig')];
  const lb = document.querySelector('dialog.lb');
  if (lb && figs.length) {
    const img = lb.querySelector('img'), cap = lb.querySelector('.cap');
    let i = 0;
    const show = n => {
      i = (n + figs.length) % figs.length;
      img.src = figs[i].dataset.full;
      img.alt = figs[i].querySelector('img').alt;
      cap.textContent = figs[i].querySelector('figcaption').textContent;
    };
    figs.forEach((f, n) => f.addEventListener('click', () => { show(n); lb.showModal(); }));
    lb.querySelector('[data-prev]').onclick = () => show(i - 1);
    lb.querySelector('[data-next]').onclick = () => show(i + 1);
    lb.querySelector('[data-close]').onclick = () => lb.close();
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    document.addEventListener('keydown', e => {
      if (!lb.open) return;
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }
  document.querySelectorAll('[data-labels]').forEach(b => b.addEventListener('click', () => {
    const v = b.closest('.view');
    v.classList.toggle('nolabels');
    b.textContent = v.classList.contains('nolabels') ? 'LABELS OFF' : 'LABELS ON';
  }));
  document.querySelectorAll('tr.row[data-href]').forEach(r => r.addEventListener('click', e => {
    if (!e.target.closest('a')) location.href = r.dataset.href;
  }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('model-viewer[auto-rotate]').forEach(m => m.removeAttribute('auto-rotate'));
  }
})();
