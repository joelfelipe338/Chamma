/* Efeitos do modelo Vitrine: parallax, menu sólido, barra de progresso, contadores e barra fixa no celular */
(() => {
  const nav = document.getElementById('vxNav'), prog = document.querySelector('.vx-progress');
  const par = [...document.querySelectorAll('[data-parallax]')], mbar = document.querySelector('.vx-mbar');
  const book = document.getElementById('reservar');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;
  const frame = () => {
    const y = scrollY, h = innerHeight, max = document.documentElement.scrollHeight - h;
    if (nav) nav.classList.toggle('is-solid', y > 60);
    if (prog) prog.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (!calm) par.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) return;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - h / 2) * -parseFloat(el.dataset.parallax)).toFixed(1)}px,0)`;
    });
    if (mbar && book) { const b = book.getBoundingClientRect(); mbar.classList.toggle('is-on', b.bottom < 0 && document.documentElement.scrollHeight - y - h > 160); }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
  // Contadores animados
  const nums = [...document.querySelectorAll('[data-count]')].filter((b) => /^\d+$/.test(b.dataset.count));
  if ('IntersectionObserver' in window && !calm) {
    nums.forEach((b) => { b.textContent = '0'; });
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, start = end > 1900 ? end - 30 : 0, t0 = performance.now();
      const step = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 1400)), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    nums.forEach((b) => io.observe(b));
  }
})();
