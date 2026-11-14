// Lightbox for figures, videos that play only while visible, and 3D models that load on request.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- lightbox
  const figs = [...document.querySelectorAll('.fig[data-full]')];
  const lb = document.querySelector('dialog.lb');
  if (lb && figs.length && typeof lb.showModal === 'function') {
    const img = lb.querySelector('img'), cap = lb.querySelector('.cap');
    let i = 0, opener;
    const show = n => {
      i = (n + figs.length) % figs.length;
      img.src = figs[i].dataset.full;
      img.alt = figs[i].querySelector('img').alt;
      cap.textContent = figs[i].querySelector('figcaption').textContent;
    };
    figs.forEach((f, n) => f.querySelector('a').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); opener = event.currentTarget; show(n); lb.showModal();
    }));
    lb.querySelector('[data-prev]').onclick = () => show(i - 1);
    lb.querySelector('[data-next]').onclick = () => show(i + 1);
    lb.querySelector('[data-close]').onclick = () => lb.close();
    lb.addEventListener('close', () => { img.removeAttribute('src'); opener?.focus(); });
    lb.addEventListener('click', e => { if (e.target === lb || e.target === img) lb.close(); });
    document.addEventListener('keydown', e => {
      if (!lb.open) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    });
  }

  // ---- looping clips play while on screen, and stop when they leave it
  const autos = [...document.querySelectorAll('video[data-auto]')];
  if (autos.length && 'IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting && en.intersectionRatio > 0.5) { if (!v.dataset.userPaused) v.play().catch(() => {}); }
      else if (!v.paused) { v.dataset.byObserver = '1'; v.pause(); }
    }), { threshold: [0, 0.5, 0.9] });
    autos.forEach(v => {
      v.addEventListener('pause', () => { if (v.dataset.byObserver) delete v.dataset.byObserver; else v.dataset.userPaused = '1'; });
      v.addEventListener('play', () => { delete v.dataset.userPaused; });
      io.observe(v);
    });
  }

  // ---- the band on the home page
  const hero = document.querySelector('video[data-hero]');
  const pause = document.querySelector('[data-pause]');
  if (hero && pause) {
    if (reduce.matches) { hero.removeAttribute('autoplay'); hero.pause(); }
    const sync = () => { pause.textContent = hero.paused ? 'Play video' : 'Pause video'; pause.setAttribute('aria-pressed', String(hero.paused)); };
    pause.addEventListener('click', () => { if (hero.paused) hero.play().catch(() => {}); else hero.pause(); });
    hero.addEventListener('play', sync); hero.addEventListener('pause', sync); sync();
  }

  // ---- 3D models: a still image first, the model only when asked for
  document.querySelectorAll('.view').forEach(view => {
    const model = view.querySelector('model-viewer');
    const load = view.querySelector('[data-load]');
    const status = view.querySelector('.model-status');
    const controls = view.querySelector('.loaded-controls');
    const rotation = view.querySelector('[data-rotate]');
    const orbit = model.getAttribute('camera-orbit');
    let timer;
    const stop = () => {
      model.removeAttribute('auto-rotate');
      rotation?.setAttribute('aria-pressed', 'false');
      if (rotation) rotation.textContent = 'Rotate';
    };
    const failure = () => {
      clearTimeout(timer); stop(); view.classList.remove('model-ready');
      controls.hidden = true; load.hidden = false; load.disabled = false;
      load.textContent = 'Retry the 3D model';
      status.textContent = 'The interactive model could not load. The still image is shown instead.';
    };
    model.addEventListener('error', failure);
    model.addEventListener('load', () => {
      clearTimeout(timer); view.classList.add('model-ready');
      load.hidden = true; controls.hidden = false;
      status.textContent = 'Drag to rotate, pinch or scroll to zoom.';
    });
    load.addEventListener('click', () => {
      load.disabled = true; status.textContent = 'Loading the model…';
      timer = setTimeout(failure, 20000);
      const canvas = document.createElement('canvas');
      let gl;
      try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); } catch (_) { /* still image stays */ }
      if (!gl) { failure(); return; }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      customElements.whenDefined('model-viewer').then(() => {
        if (!load.disabled) return;
        model.removeAttribute('src'); model.setAttribute('src', model.dataset.src);
      }).catch(failure);
    });
    view.querySelector('[data-labels]')?.addEventListener('click', event => {
      const hidden = view.classList.toggle('nolabels');
      event.currentTarget.setAttribute('aria-pressed', String(!hidden));
      event.currentTarget.textContent = hidden ? 'Show labels' : 'Hide labels';
    });
    view.querySelector('[data-reset]')?.addEventListener('click', () => {
      stop(); model.cameraOrbit = orbit; model.cameraTarget = 'auto auto auto';
      model.fieldOfView = 'auto'; model.jumpCameraToGoal?.();
    });
    rotation?.addEventListener('click', () => {
      const rotating = !model.hasAttribute('auto-rotate');
      model.toggleAttribute('auto-rotate', rotating);
      rotation.setAttribute('aria-pressed', String(rotating));
      rotation.textContent = rotating ? 'Pause rotation' : 'Rotate';
    });
    reduce.addEventListener('change', () => { if (reduce.matches) stop(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  });
})();
