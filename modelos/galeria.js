/* Efeitos do modelo Galeria: faixa de fotos que anda com a rolagem, menu ativo, pontinhos do mosaico e barra fixa no celular */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $('#gxNav'), strip = $('[data-drift]'), mbar = $('.gx-mbar'), book = $('#reservar');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = $$('.gx-nav nav a'), secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let tick = false;
  const frame = () => {
    const y = scrollY, h = innerHeight;
    if (nav) nav.classList.toggle('is-up', y > 20);
    if (strip && !calm) { const r = strip.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) strip.style.transform = `translate3d(${(-(h - r.top) * 0.35).toFixed(1)}px,0,0)`; }
    let cur = null; secs.forEach((s) => { if (s.getBoundingClientRect().top < h * 0.4) cur = s; });
    links.forEach((a) => a.classList.toggle('is-on', cur && a.getAttribute('href') === '#' + cur.id));
    if (mbar && book) { const b = book.getBoundingClientRect(); mbar.classList.toggle('is-on', (b.bottom < 0 || b.top > h) && y > h * 0.6 && document.documentElement.scrollHeight - y - h > 140); }
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
  // "Ver todas as fotos" abre a primeira foto ampliada
  const all = $('[data-open-gallery]'); if (all) all.addEventListener('click', () => { const t = $('.gx-mosaic .g-tile'); if (t) t.click(); });
  // Pontinhos do mosaico no celular
  const mos = $('.gx-mosaic'), dots = $('.gx-dots');
  if (mos && dots) {
    const tiles = $$('.g-tile', mos); dots.innerHTML = tiles.map(() => '<i></i>').join('');
    const upd = () => { const c = mos.scrollLeft + mos.clientWidth / 2; let k = 0, best = 1e9; tiles.forEach((t, i) => { const d = Math.abs(t.offsetLeft + t.clientWidth / 2 - c); if (d < best) { best = d; k = i; } }); $$('i', dots).forEach((d, i) => d.classList.toggle('is-on', i === k)); };
    mos.addEventListener('scroll', upd, { passive: true }); upd();
  }
})();
