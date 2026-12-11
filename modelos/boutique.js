/* Efeitos do modelo Boutique: menu que muda ao rolar, parallax, foto que segue o mouse nas experiências e barra fixa no celular */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $('#bxNav'), par = $$('[data-parallax]'), mbar = $('.bx-mbar'), book = $('#reservar'), hero = $('.bx-hero');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Celular e tablet: a foto fica em cima do texto, então o menu fica sólido assim que a página rola
  // e o parallax é desligado (ele deslocava a foto e deixava uma faixa vazia no topo).
  const estreito = matchMedia('(max-width:980px)');
  let tick = false;
  const frame = () => {
    const y = scrollY, h = innerHeight, mob = estreito.matches;
    if (nav && hero) nav.classList.toggle('is-solid', mob ? y > 10 : hero.getBoundingClientRect().bottom < 90);
    if (mob) par.forEach((el) => { el.style.transform = ''; });
    else if (!calm) par.forEach((el) => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > h + 200) return; el.style.transform = `translate3d(0,${((r.top + r.height / 2 - h / 2) * -parseFloat(el.dataset.parallax)).toFixed(1)}px,0)`; });
    if (mbar && book) { const b = book.getBoundingClientRect(); mbar.classList.toggle('is-on', y > h * 0.7 && (b.top > h || b.bottom < 0) && document.documentElement.scrollHeight - y - h > 140); }
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
  // Foto flutuante nas experiências (computador)
  const fl = $('.bx-float'), img = fl && $('img', fl);
  if (fl && matchMedia('(hover: hover)').matches) {
    $$('.bx-exp').forEach((li) => {
      li.addEventListener('mouseenter', () => { img.src = li.dataset.img; fl.classList.add('is-on'); });
      li.addEventListener('mouseleave', () => fl.classList.remove('is-on'));
      li.addEventListener('mousemove', (e) => { fl.style.left = e.clientX + 170 + 'px'; fl.style.top = e.clientY + 'px'; });
    });
  }
})();
