/* Efeitos dos modelos Refúgio, Família e Casa: menu que ganha sombra ao rolar e barra "Reservar" fixa no celular */
(() => {
  const nav = document.querySelector('.rx-nav, .fx-nav, .cx-nav'), mbar = document.querySelector('.mbar'), book = document.getElementById('reservar');
  let tick = false;
  const frame = () => {
    const y = scrollY, h = innerHeight;
    if (nav) nav.classList.toggle('is-solid', y > 10);
    if (mbar && book) { const b = book.getBoundingClientRect(); mbar.classList.toggle('is-on', y > h * 0.7 && (b.top > h || b.bottom < 0) && document.documentElement.scrollHeight - y - h > 140); }
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
})();
