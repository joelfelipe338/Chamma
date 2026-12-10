// Chamma: interações da página inicial
(() => {
  document.documentElement.classList.add('js');

  // Topo fica sólido ao rolar
  const topbar = document.getElementById('topbar');
  const onScroll = () => topbar.classList.toggle('is-solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu do celular
  const menuBtn = document.getElementById('menuBtn');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Elementos aparecem ao rolar
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.08 + 's'; io.observe(el); });
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  // Calculadora de comissão
  const $ = (id) => document.getElementById(id);
  const brl = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
  const num = (id) => { const n = parseFloat($(id).value); return isNaN(n) || n < 0 ? 0 : n; };
  const PRECO = 200;
  const calc = () => {
    const valor = num('cDiaria') * num('cNoites');
    const porReserva = valor * num('cPct') / 100;
    const mensal = porReserva * num('cReservas');
    const saldo = mensal - PRECO;
    const top = Math.max(mensal, PRECO, 1);
    const paga = porReserva > 0 ? Math.ceil(PRECO / porReserva) : 0;
    $('rPaga').innerHTML = paga ? `Com só <b>${paga} ${paga > 1 ? 'reservas' : 'reserva'}</b> por mês pelo site, a Chamma já se paga.` : 'Preencha a diária e a comissão para ver a conta.';
    $('rMensal').textContent = brl(mensal);
    $('rMensal2').textContent = brl(mensal);
    $('barPlat').style.width = (mensal / top * 100) + '%';
    $('barCh').style.width = (PRECO / top * 100) + '%';
    $('rSaldoLabel').textContent = saldo >= 0 ? 'Sobra para você, todo mês' : 'Falta para se pagar';
    $('rSaldo').textContent = brl(Math.abs(saldo));
    $('rNota').textContent = `Cada reserva de ${brl(valor)} deixaria ${brl(porReserva)} de comissão. ` +
      (saldo >= 0 ? 'O site se paga e ainda sobra.' : 'Nesse mês a garantia cobre a diferença.');
  };
  $('calcForm').addEventListener('input', calc);
  calc();

  // Cores de exemplo dos modelos
  const mix = (hex, to, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = (x, y) => Math.round(x + (y - x) * t);
    const r = ch(a >> 16, b >> 16), g = ch((a >> 8) & 255, (b >> 8) & 255), bl = ch(a & 255, b & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  };
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  const safe = (c) => { let x = c, i = 0; while (1.05 / (lum(x) + .05) < 4.5 && i++ < 24) x = mix(x, '#000000', .08); return x; };
  const models = document.getElementById('modelos');
  const swatches = [...document.querySelectorAll('.swatch')];
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  let sel = ['#1f6f8b', '#e0a43a'];
  const apply = () => {
    const c1 = sel[0], c2 = sel[1] || sel[0], a = safe(c1);
    models.style.setProperty('--accent', a);
    models.style.setProperty('--accent-soft', mix(c1, '#ffffff', 0.86));
    models.style.setProperty('--accent-deep', mix(a, '#17262b', 0.3));
    models.style.setProperty('--accent2', c2);
    models.style.setProperty('--accent2-ink', safe(c2));
    swatches.forEach((x) => {
      const n = sel.findIndex((c) => same(c, x.dataset.c)) + 1;
      x.classList.toggle('is-on', n > 0); x.dataset.n = n || ''; x.setAttribute('aria-pressed', String(n > 0));
    });
  };
  // Até duas cores: a terceira substitui a mais antiga; tocar numa marcada desmarca, mas sempre fica uma
  swatches.forEach((sw) => sw.addEventListener('click', () => {
    const c = sw.dataset.c;
    if (sel.some((x) => same(x, c))) { if (sel.length < 2) return; sel = sel.filter((x) => !same(x, c)); }
    else { sel.push(c); if (sel.length > 2) sel.shift(); }
    apply();
    // Leva as cores escolhidas para as demonstrações
    try { const k = 'chamma-demo-marca', st = JSON.parse(localStorage.getItem(k)) || {}; st.c1 = sel[0]; st.c2 = sel[1] || sel[0]; localStorage.setItem(k, JSON.stringify(st)); } catch (e) {}
  }));
  apply();

  // Carrossel no celular: pontinhos que acompanham a rolagem
  const carousel = (box) => {
    if (!box) return;
    const items = [...box.children], dots = document.createElement('div');
    dots.className = 'cdots';
    items.forEach((it, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ver item ${i + 1}`); b.addEventListener('click', () => box.scrollTo({ left: it.offsetLeft - (box.clientWidth - it.clientWidth) / 2, behavior: 'smooth' })); dots.appendChild(b); });
    box.after(dots);
    const upd = () => { const c = box.scrollLeft + box.clientWidth / 2; let k = 0, best = 1e9; items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.clientWidth / 2 - c); if (d < best) { best = d; k = i; } }); [...dots.children].forEach((d, i) => d.classList.toggle('is-on', i === k)); };
    box.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  };
  carousel(document.getElementById('models'));

  // Ano no rodapé
  $('ano').textContent = new Date().getFullYear();
})();
