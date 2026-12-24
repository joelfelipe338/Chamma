// Chamma: interações das páginas de demonstração
(() => {
  // Número que recebe as mensagens das demonstrações (o mesmo da Chamma).
  // 55 + DDD + número, só dígitos.
  const WHATSAPP = '5584999183580';
  const MODELO = document.body.dataset.modelo || 'Modelo';
  let NOME = '';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Cores da marca: principal e destaque
  const mix = (hex, to, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const ch = (x, y) => Math.round(x + (y - x) * t);
    const r = ch(a >> 16, b >> 16), g = ch((a >> 8) & 255, (b >> 8) & 255), bl = ch(a & 255, b & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  };
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  // Escurece até o texto branco (ou a cor sobre fundo claro) ter contraste de 4,5:1
  const safe = (c) => { let x = c, i = 0; while (1.05 / (lum(x) + .05) < 4.5 && i++ < 24) x = mix(x, '#000000', .08); return x; };
  let C1 = '#1f6f8b', C2 = '#e0a43a', cpRefresh = () => {};
  const setColors = (c1, c2) => {
    C1 = c1 || C1; C2 = c2 || C2;
    const a = safe(C1), s = document.documentElement.style;
    s.setProperty('--accent', a);
    s.setProperty('--accent-soft', mix(C1, '#ffffff', 0.86));
    s.setProperty('--accent-deep', mix(a, '#17262b', 0.3));
    s.setProperty('--accent2', C2);
    s.setProperty('--accent2-ink', safe(C2));
    s.setProperty('--on2', lum(C2) > 0.42 ? '#17262b' : '#ffffff');
    s.setProperty('--on1', lum(C1) > 0.42 ? '#17262b' : '#ffffff');
    cpRefresh();
  };
  // Amostras: escolhe até duas cores; a terceira substitui a mais antiga; não dá para ficar sem nenhuma
  const same = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();
  const markSw = () => $$('.sw').forEach((x) => {
    const n = same(x.dataset.c, C1) ? 1 : (same(x.dataset.c, C2) && !same(C1, C2) ? 2 : 0);
    x.classList.toggle('is-on', !!n); x.dataset.n = n || ''; x.setAttribute('aria-pressed', String(!!n));
    x.title = n === 1 ? 'Cor principal' : n === 2 ? 'Cor de destaque' : '';
  });
  const pickSw = (c) => {
    let sel = $$('.sw.is-on').sort((a, b) => a.dataset.n - b.dataset.n).map((x) => x.dataset.c);
    if (sel.some((x) => same(x, c))) { if (sel.length < 2) return false; sel = sel.filter((x) => !same(x, c)); }
    else { sel.push(c); if (sel.length > 2) sel.shift(); }
    setColors(sel[0], sel[1] || sel[0]); markSw(); return true;
  };
  const B = document.body.dataset, DEF1 = B.c1 || '#1f6f8b', DEF2 = B.c2 || '#e0a43a', PROTO = B.proto || '';
  setColors(DEF1, DEF2); markSw();
  const PAL = $$('.sw').map((x) => x.dataset.c);
  const semDestaque = () => same(C1, C2);

  // Barra da demonstração: dois botões, "Principal" e "Destaque"; cada um abre as cores só dele
  const swBox = $('.demo__sw');
  if (swBox) {
    swBox.innerHTML = '<span>Cores:</span>' + ['c1', 'c2'].map((r) => `<button type="button" class="cp__chip" data-role="${r}" aria-haspopup="true" aria-expanded="false"><i></i><span>${r === 'c1' ? 'Principal' : 'Destaque'}</span></button>`).join('');
    const pop = document.createElement('div'); pop.className = 'cp-pop'; pop.hidden = true;
    pop.innerHTML = `<p class="cp-pop__t"></p><p class="cp-pop__s"></p><div class="cp-pop__sw">${PAL.map((c) => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}<label class="cp-pop__any" title="Outra cor"><input type="color" aria-label="Outra cor"></label></div><button type="button" class="cp-pop__none">Sem cor de destaque</button>`;
    document.body.appendChild(pop);
    let role = null;
    const place = (chip) => { const r = chip.getBoundingClientRect(); pop.style.top = (r.bottom + 10) + 'px'; pop.style.left = Math.max(10, Math.min(window.innerWidth - pop.offsetWidth - 10, r.left + r.width / 2 - pop.offsetWidth / 2)) + 'px'; };
    const close = () => { pop.hidden = true; role = null; $$('.cp__chip').forEach((c) => { c.classList.remove('is-act'); c.setAttribute('aria-expanded', 'false'); }); };
    const set = (c) => {
      if (role === 'c1') setColors(c, semDestaque() ? c : C2); else setColors(C1, c);
      markSw(); document.dispatchEvent(new Event('chamma:cores'));
    };
    cpRefresh = () => {
      $$('.cp__chip').forEach((ch) => {
        const r = ch.dataset.role, off = r === 'c2' && semDestaque();
        ch.querySelector('i').style.background = off ? '#fff repeating-linear-gradient(135deg,transparent 0 3px,#c9c1b2 3px 4.5px)' : (r === 'c1' ? C1 : C2);
        ch.classList.toggle('is-off', off); ch.title = off ? 'Sem cor de destaque' : '';
      });
      if (!role) return;
      const cur = role === 'c1' ? C1 : C2, off = role === 'c2' && semDestaque();
      $$('.cp-pop__sw button', pop).forEach((b) => b.classList.toggle('is-on', !off && same(b.dataset.c, cur)));
      $('.cp-pop__any', pop).classList.toggle('is-on', !off && !PAL.some((c) => same(c, cur)));
      $('.cp-pop__any input', pop).value = cur;
      $('.cp-pop__none', pop).classList.toggle('is-on', off);
    };
    $$('.cp__chip').forEach((ch) => ch.addEventListener('click', (e) => {
      e.stopPropagation();
      if (role === ch.dataset.role) return close();
      close(); role = ch.dataset.role; ch.classList.add('is-act'); ch.setAttribute('aria-expanded', 'true');
      $('.cp-pop__t', pop).textContent = role === 'c1' ? 'Cor principal' : 'Cor de destaque';
      $('.cp-pop__s', pop).textContent = role === 'c1' ? 'Botões, títulos e menu.' : 'Detalhes e realces.';
      $('.cp-pop__none', pop).hidden = role !== 'c2';
      pop.hidden = false; place(ch); cpRefresh();
    }));
    $$('.cp-pop__sw button', pop).forEach((b) => b.addEventListener('click', () => { set(b.dataset.c); close(); }));
    $('.cp-pop__any input', pop).addEventListener('input', (e) => set(e.target.value));
    $('.cp-pop__none', pop).addEventListener('click', () => { setColors(C1, C1); markSw(); document.dispatchEvent(new Event('chamma:cores')); close(); });
    pop.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', close);
    cpRefresh();
  }

  // Revelação ao rolar
  const els = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 0.08 + 's'; io.observe(el); });
  } else els.forEach((el) => el.classList.add('in'));

  // Seletor de modelos (Vitrine/Galeria/Boutique): aparece no topo e no fim da página.
  // No computador também volta quando a pessoa rola para cima; no celular fica escondido
  // no meio da página para não disputar espaço com a barra "Reservar" e o WhatsApp.
  const dsw = $('.dswitch');
  if (dsw) {
    const dOn = $('.dswitch a.is-on'); if (dOn && dsw.scrollWidth > dsw.clientWidth) dsw.scrollLeft = dOn.offsetLeft - 8;
    const mob = matchMedia('(max-width:760px)');
    let lastY = scrollY, up = false, tk = false;
    const upd = () => {
      const y = scrollY, h = innerHeight, fim = document.documentElement.scrollHeight - y - h < 120;
      if (Math.abs(y - lastY) > 6) { up = y < lastY; lastY = y; }
      const show = y < h * 0.3 || fim || (!mob.matches && up) || dsw.contains(document.activeElement);
      dsw.classList.toggle('is-hidden', !show);
      tk = false;
    };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    dsw.addEventListener('focusin', upd);
    upd();
  }

  // Menu de seções no celular: o menu do topo some em telas estreitas, então um botão
  // abre a mesma lista de links num painel abaixo do cabeçalho.
  const secNav = $('header nav[aria-label="Seções"]');
  const hdrIn = secNav && secNav.parentElement;
  if (secNav && hdrIn) {
    const hdr = secNav.closest('header');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dmenu-btn';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'dmenu'); btn.setAttribute('aria-label', 'Abrir menu');
    btn.innerHTML = '<span></span><span></span><span></span>';
    hdrIn.appendChild(btn);
    const pnl = document.createElement('nav');
    pnl.className = 'dmenu'; pnl.id = 'dmenu'; pnl.hidden = true; pnl.setAttribute('aria-label', 'Seções');
    pnl.innerHTML = $$('a', secNav).map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`).join('');
    document.body.appendChild(pnl);
    const setM = (o) => {
      if (o) pnl.style.top = Math.round(hdr.getBoundingClientRect().bottom + 8) + 'px';
      pnl.hidden = !o; btn.setAttribute('aria-expanded', String(o)); btn.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu');
      hdr.classList.toggle('menu-open', o);
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setM(pnl.hidden); });
    pnl.addEventListener('click', (e) => { if (e.target.closest('a')) setM(false); });
    document.addEventListener('click', (e) => { if (!pnl.hidden && !pnl.contains(e.target)) setM(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pnl.hidden) { setM(false); btn.focus(); } });
    addEventListener('resize', () => { if (!pnl.hidden && getComputedStyle(btn).display === 'none') setM(false); });
    addEventListener('scroll', () => { if (!pnl.hidden) pnl.style.top = Math.round(hdr.getBoundingClientRect().bottom + 8) + 'px'; }, { passive: true });
  }

  // ===== Reserva =====
  // Dois caminhos com o mesmo estado: o formulário da página (datas num calendário pequeno,
  // hóspedes e quarto ali mesmo) e o modal completo, aberto pelos botões "Reservar".
  const PRECOS = {}, FOTOS = {};
  $$('select[name=room] option[data-price]').forEach((o) => { PRECOS[o.value] = +o.dataset.price; });
  $$('.rc[data-nome]').forEach((r) => { FOTOS[r.dataset.nome] = r.dataset.fotos.split(',')[0]; });
  const ROOMS = [...new Set($$('select[name=room] option').map((o) => o.value))];
  if (!ROOMS.length) ROOMS.push('Quarto Duplo');
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const hoje = day0(new Date());
  const fmt = (d) => d ? `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` : 'Escolher';
  const dm = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const money = (n) => 'R$ ' + n.toLocaleString('pt-BR');
  const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const bk = { ci: null, co: null, ad: 2, cr: 0, room: ROOMS[0], picked: false, step: 'ci' };
  const noites = () => bk.ci && bk.co ? Math.round((bk.co - bk.ci) / 864e5) : 0;
  const preco = () => PRECOS[bk.room] || 300;
  const semPreco = (r = bk.room) => !DIRETA && !PRECOS[r];

  // ---- Reserva direta segura (body data-reserva="direta"): datas ocupadas, preço por noite e pagamento no site.
  // Na pousada real, a agenda e os preços vêm do motor de reservas, ligado às plataformas de reserva.
  const DIRETA = B.reserva === 'direta';
  const ymd = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const OCUP = {};
  if (DIRETA) {
    // Agenda fictícia e estável: blocos de 2 a 4 noites ocupadas por quarto
    const rng = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    ROOMS.forEach((r, i) => {
      const rnd = rng(9173 * (i + 1) + hoje.getMonth()), set = OCUP[r] = new Set();
      let d = addD(hoje, 1 + Math.floor(rnd() * 3));
      const fim = addD(hoje, 420);
      while (d < fim) {
        const len = 2 + Math.floor(rnd() * 3);
        for (let k = 0; k < len; k++) set.add(ymd(addD(d, k)));
        d = addD(d, len + 3 + Math.floor(rnd() * 8));
      }
    });
  }
  const livre = (r, d) => !DIRETA || !OCUP[r] || !OCUP[r].has(ymd(d));
  const alta = (d) => (d.getMonth() === 11 && d.getDate() >= 26) || (d.getMonth() === 0 && d.getDate() <= 6);
  const precoNoite = (r, d) => {
    const b = PRECOS[r] || 300; if (!DIRETA) return b;
    let f = 1; if (d.getDay() === 5 || d.getDay() === 6) f += .15; if (alta(d)) f += .3;
    return Math.round(b * f / 10) * 10;
  };
  const noitesDe = (ci, co) => { const a = []; for (let d = ci; d < co; d = addD(d, 1)) a.push(d); return a; };
  const totalDe = (r) => bk.ci && bk.co ? noitesDe(bk.ci, bk.co).reduce((s, d) => s + precoNoite(r, d), 0) : 0;
  const total = () => DIRETA ? totalDe(bk.room) : noites() * preco();
  const cabe = (r) => !bk.ci || !bk.co || noitesDe(bk.ci, bk.co).every((d) => livre(r, d));
  // Última saída possível: o dia da primeira noite ocupada depois da entrada (no máximo 30 noites)
  const limiteSaida = () => { let d = addD(bk.ci, 1); for (let k = 0; k < 29 && livre(bk.room, d); k++) d = addD(d, 1); return d; };
  let aviso = '';
  const setRoom = (r) => {
    bk.room = r; bk.picked = true; aviso = '';
    if (DIRETA && !cabe(r)) { aviso = `O ${r} está ocupado em parte dessas datas. Escolha outras.`; bk.ci = bk.co = null; bk.step = 'ci'; }
  };
  const hospTxt = () => `${bk.ad} ${bk.ad > 1 ? 'adultos' : 'adulto'}${bk.cr ? `, ${bk.cr} ${bk.cr > 1 ? 'crianças' : 'criança'}` : ''}`;
  const waLink = () => {
    const n = noites();
    const msg = (PROTO ? `Olá! Vi o protótipo do site da ${B.nome || 'pousada'} no modelo ${MODELO}.\n` : `Olá! Testei a demonstração do modelo ${MODELO} da Chamma${NOME ? ' com a ' + NOME : ''}.\n`) +
      `Pedido de exemplo:\n• ${bk.room}\n• Entrada: ${fmt(bk.ci)} (${dm(bk.ci)})\n• Saída: ${fmt(bk.co)} (${dm(bk.co)}), ${n} ${n > 1 ? 'noites' : 'noite'}\n• ${hospTxt()}\n` + (semPreco() ? '' : `• Valor estimado: ${money(total())}\n`) +
      `Quero um site assim para a minha pousada.`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };

  // Calendário reutilizável (o mesmo desenho no modal e no seletor de datas)
  const calHTML = `<div class="cal__mh"><button type="button" class="cal__p" aria-label="Mês anterior">‹</button><b class="cal__m"></b><button type="button" class="cal__n" aria-label="Próximo mês">›</button></div>
    <div class="cal__wd"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div><div class="cal__days"></div>`;
  const cals = [];
  const makeCal = (root) => {
    root.classList.add('cal'); if (DIRETA) root.classList.add('cal--direta'); root.innerHTML = calHTML;
    const c = { root, view: new Date(hoje.getFullYear(), hoje.getMonth(), 1) };
    c.draw = () => {
      const y = c.view.getFullYear(), m = c.view.getMonth();
      $('.cal__m', root).textContent = `${MESES[m]} ${y}`;
      $('.cal__p', root).disabled = y === hoje.getFullYear() && m === hoje.getMonth();
      const first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
      let h = '<span></span>'.repeat(first);
      const inCo = DIRETA && bk.step === 'co' && bk.ci, lim = inCo ? limiteSaida() : null;
      for (let d = 1; d <= total; d++) {
        const dt = new Date(y, m, d), t = +dt, cls = [];
        const past = dt < hoje, ocup = DIRETA && !livre(bk.room, dt);
        const full = DIRETA && !past && (inCo && dt > bk.ci ? dt > lim : ocup);
        const pr = DIRETA && !past && !ocup ? precoNoite(bk.room, dt) : 0;
        if (past) cls.push('is-past');
        if (full) cls.push('is-full');
        if (bk.ci && t === +bk.ci) cls.push('is-start');
        if (bk.co && t === +bk.co) cls.push('is-end');
        if (bk.ci && !bk.co && t === +bk.ci) cls.push('is-solo');
        if (bk.ci && bk.co && dt > bk.ci && dt < bk.co) cls.push('is-mid');
        if (t === +hoje) cls.push('is-today');
        h += `<button type="button" data-t="${t}" class="${cls.join(' ')}"${past || full ? ' disabled' : ''}${full ? ' aria-label="' + d + ', ocupado"' : ''}>${d}${pr ? `<small>${pr}</small>` : ''}</button>`;
      }
      $('.cal__days', root).innerHTML = h;
    };
    c.show = (d) => { if (d) c.view = new Date(d.getFullYear(), d.getMonth(), 1); c.draw(); };
    $('.cal__p', root).addEventListener('click', () => { c.view = new Date(c.view.getFullYear(), c.view.getMonth() - 1, 1); c.draw(); });
    $('.cal__n', root).addEventListener('click', () => { c.view = new Date(c.view.getFullYear(), c.view.getMonth() + 1, 1); c.draw(); });
    $('.cal__days', root).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      const d = new Date(+b.dataset.t);
      aviso = '';
      if (bk.step === 'ci' || !bk.ci || d <= bk.ci) { bk.ci = d; bk.co = null; bk.step = 'co'; } else { bk.co = d; bk.step = 'ci'; }
      sync();
    });
    cals.push(c); return c;
  };
  const shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  // ---- Modal completo
  const card = document.createElement('div');
  card.className = 'bkc-wrap'; card.hidden = true;
  card.innerHTML = `<div class="bkc-bg" data-x></div>
  <div class="bkc" role="dialog" aria-modal="true" aria-labelledby="bkcT">
    <button type="button" class="bkc__x" data-x aria-label="Fechar">×</button>
    <div class="bkc__hero"><img alt="" class="bkc__img"><div><p class="bkc__k">Reserva direta</p><p class="bkc__t" id="bkcT"></p><p class="bkc__pr"></p></div></div>
    <div class="bkc__body">
      <div class="bkc__left">
        <p class="bkc__lbl">1. Datas</p>
        <div class="bkc__dates"><button type="button" data-step="ci"><span>Entrada</span><b class="v-ci"></b></button><button type="button" data-step="co"><span>Saída</span><b class="v-co"></b></button></div>
        <div class="bkc__cal"></div>
        <p class="bkc__tip"></p>
      </div>
      <div class="bkc__right">
        <p class="bkc__lbl">2. Quarto</p>
        <div class="bkc__rooms">${ROOMS.map((r) => `<button type="button" class="bkc__rm" data-r="${esc(r)}">${FOTOS[r] ? `<img src="${FOTOS[r]}" alt="" loading="lazy">` : '<i></i>'}<span><b>${esc(r)}</b><small>${semPreco(r) ? 'valor sob consulta' : money(PRECOS[r] || 300) + ' / noite'}</small></span></button>`).join('')}</div>
        <p class="bkc__lbl">3. Hóspedes</p>
        <div class="bkc__guests"></div>
        <div class="bkc__sum"><div><span class="bkc__calc"></span><b class="bkc__val"></b></div>
          ${DIRETA ? `<a class="bkc__go bkc__go--pay" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"/></svg><span>Continuar para o pagamento</span></a>
          <p class="bkc__hint">Pix ou cartão no CNPJ da pousada. Voucher na hora.</p></div>` : `<a class="bkc__go" href="#" rel="noopener" target="_blank"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg><span>Pedir reserva pelo WhatsApp</span></a>
          <p class="bkc__hint">Sem intermediários. A pousada confirma a disponibilidade na conversa.</p></div>`}
      </div>
    </div>
  </div>`;
  document.body.appendChild(card);
  const mCal = makeCal($('.bkc__cal', card));

  // Contador de hóspedes (usado no modal e nos formulários)
  const guestHTML = `<div class="gs"><span><b>Adultos</b></span><div><button type="button" data-g="ad" data-d="-1" aria-label="Menos adultos">−</button><output data-v="ad"></output><button type="button" data-g="ad" data-d="1" aria-label="Mais adultos">+</button></div></div>
    <div class="gs"><span><b>Crianças</b></span><div><button type="button" data-g="cr" data-d="-1" aria-label="Menos crianças">−</button><output data-v="cr"></output><button type="button" data-g="cr" data-d="1" aria-label="Mais crianças">+</button></div></div>`;
  const wireGuests = (root) => {
    root.insertAdjacentHTML('afterbegin', guestHTML);
    $$('[data-g]', root).forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const g = b.dataset.g, lim = g === 'ad' ? [1, 10] : [0, 8];
      bk[g] = Math.max(lim[0], Math.min(lim[1], bk[g] + +b.dataset.d)); sync();
    }));
  };
  wireGuests($('.bkc__guests', card));

  // ---- Seletor só de datas (para o formulário da página)
  const dp = document.createElement('div');
  dp.className = 'dp-wrap'; dp.hidden = true;
  dp.innerHTML = `<div class="bkc-bg" data-dx></div><div class="dp" role="dialog" aria-modal="true" aria-label="Escolher datas">
    <div class="dp__top"><p class="dp__t">Escolha as datas</p><button type="button" class="bkc__x" data-dx aria-label="Fechar">×</button></div>
    <div class="bkc__dates"><button type="button" data-step="ci"><span>Entrada</span><b class="v-ci"></b></button><button type="button" data-step="co"><span>Saída</span><b class="v-co"></b></button></div>
    <div class="dp__cal"></div>
    <div class="dp__foot"><button type="button" class="dp__clr">Limpar</button><span class="dp__n"></span><button type="button" class="dp__ok">Confirmar</button></div>
  </div>`;
  document.body.appendChild(dp);
  const dCal = makeCal($('.dp__cal', dp));
  let dpForm = null;

  // Botões Entrada/Saída (modal e seletor)
  $$('.bkc__dates button', document.body).forEach((b) => b.addEventListener('click', () => {
    bk.step = b.dataset.step;
    const ref = bk.step === 'co' ? (bk.co || bk.ci) : bk.ci;
    cals.forEach((c) => c.show(ref)); sync();
  }));

  // ---- Formulários da página: troca o select de hóspedes por adultos + crianças
  const forms = $$('form.bk');
  forms.forEach((f) => {
    const pax = $('[name=pax]', f);
    if (pax) {
      const lab = pax.closest('label');
      const box = document.createElement('div'); box.className = 'f-gst';
      box.innerHTML = `<span class="f-gst__l">Hóspedes</span><button type="button" class="f-gst__btn" aria-haspopup="true" aria-expanded="false"></button><div class="f-gst__pop" hidden><div class="f-gst__in"></div><button type="button" class="f-gst__ok">Pronto</button></div>`;
      lab.replaceWith(box);
      wireGuests($('.f-gst__in', box));
      const btn = $('.f-gst__btn', box), pop = $('.f-gst__pop', box);
      const setOpen = (o) => { pop.hidden = !o; btn.setAttribute('aria-expanded', String(o)); box.classList.toggle('is-open', o); };
      btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(pop.hidden); });
      $('.f-gst__ok', box).addEventListener('click', (e) => { e.stopPropagation(); setOpen(false); btn.focus(); });
      pop.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', () => setOpen(false));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    }
    $$('[name=ci],[name=co]', f).forEach((i) => {
      const open = (e) => { e.preventDefault(); i.blur(); openDp(f, i.name === 'co' && bk.ci ? 'co' : 'ci'); };
      i.addEventListener('click', open); i.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); });
    });
    const room = $('[name=room]', f);
    if (room) room.addEventListener('change', () => { setRoom(room.value); sync(); });
    f.addEventListener('submit', (e) => { e.preventDefault(); $('.bk__go', f)?.click(); });
    const go = $('.bk__go', f);
    if (go) {
      if (!DIRETA) go.target = '_blank';
      go.addEventListener('click', (e) => {
        if (!noites()) { e.preventDefault(); openDp(f, bk.ci ? 'co' : 'ci'); return; }
        if (DIRETA) { e.preventDefault(); pagar(); }
      });
    }
    // aviso em todos os formulários
    if (!$('.bk__note', f)) { const n = document.createElement('p'); n.className = 'bk__note'; f.appendChild(n); }
    $('.bk__note', f).textContent = DIRETA ? 'Pague por Pix ou cartão no CNPJ da pousada e receba o voucher na hora.' : 'Sem intermediários. A pousada confirma a disponibilidade na conversa.';
  });

  const sync = () => {
    const n = noites(), p = preco(), tot = total(), href = n && !DIRETA ? waLink() : '#';
    $$('.v-ci').forEach((x) => { x.textContent = fmt(bk.ci); });
    $$('.v-co').forEach((x) => { x.textContent = fmt(bk.co); });
    $$('.bkc__dates button').forEach((b) => b.classList.toggle('is-on', b.dataset.step === bk.step));
    $$('output[data-v]').forEach((o) => { o.textContent = bk[o.dataset.v]; });
    $$('[data-g="ad"][data-d="-1"]').forEach((b) => { b.disabled = bk.ad <= 1; });
    $$('[data-g="cr"][data-d="-1"]').forEach((b) => { b.disabled = bk.cr <= 0; });
    cals.forEach((c) => c.draw());
    // modal
    $('.bkc__t', card).textContent = bk.room;
    $('.bkc__pr', card).textContent = semPreco() ? 'valor sob consulta' : `a partir de ${money(p)} por noite`;
    const img = $('.bkc__img', card); if (FOTOS[bk.room]) { img.src = FOTOS[bk.room]; img.hidden = false; } else img.hidden = true;
    $$('.bkc__rm', card).forEach((b) => b.classList.toggle('is-on', b.dataset.r === bk.room));
    $('.bkc__tip', card).textContent = aviso || (!bk.ci ? (DIRETA ? 'Toque no dia de entrada. Dias riscados já estão ocupados.' : 'Toque no dia de entrada.') : !bk.co ? 'Agora toque no dia de saída.' : `${n} ${n > 1 ? 'noites' : 'noite'} selecionadas.`);
    $('.bkc__calc', card).textContent = n ? (DIRETA ? `${n} ${n > 1 ? 'noites' : 'noite'} · ${hospTxt()}` : (semPreco() ? `${n} ${n > 1 ? 'noites' : 'noite'} · ${hospTxt()}` : `${n} ${n > 1 ? 'noites' : 'noite'} × ${money(p)} · ${hospTxt()}`)) : 'Escolha as datas para ver o valor';
    $('.bkc__val', card).textContent = n && !semPreco() ? money(tot) : '';
    if (DIRETA) $$('.bkc__rm', card).forEach((b) => {
      const r = b.dataset.r, ok = cabe(r);
      b.classList.toggle('is-busy', !ok);
      $('small', b).textContent = n ? (ok ? `${money(totalDe(r))} no total` : 'Ocupado nessas datas') : `a partir de ${money(PRECOS[r] || 300)} / noite`;
    });
    const g = $('.bkc__go', card); g.href = href; g.classList.toggle('is-off', !n);
    // seletor de datas
    $('.dp__n', dp).textContent = n ? `${n} ${n > 1 ? 'noites' : 'noite'}` : (bk.ci ? 'Escolha a saída' : 'Escolha a entrada');
    $('.dp__ok', dp).disabled = !n;
    // formulários
    forms.forEach((f) => {
      const ci = $('[name=ci]', f), co = $('[name=co]', f), room = $('[name=room]', f), est = $('.bk__est span', f), go = $('.bk__go', f), gb = $('.f-gst__btn', f);
      if (ci) ci.value = bk.ci ? fmt(bk.ci) : ''; if (co) co.value = bk.co ? fmt(bk.co) : '';
      if (gb) { const t = bk.ad + bk.cr; gb.textContent = `${t} ${t > 1 ? 'hóspedes' : 'hóspede'}`; gb.title = hospTxt(); }
      if (room && [...room.options].some((o) => o.value === bk.room)) room.value = bk.room;
      if (est) est.innerHTML = aviso ? `<em class="bk__warn">${esc(aviso)}</em>` : n ? `${n} ${n > 1 ? 'noites' : 'noite'} · ${esc(bk.room)} · ${hospTxt()}${semPreco() ? '' : ` · <b>${money(tot)}</b>`}` : semPreco() ? `${esc(bk.room)} · valor sob consulta` : `${esc(bk.room)} · a partir de ${money(p)}/noite`;
      if (go) { go.href = href; go.classList.toggle('is-ready', !!n); }
    });
    // quarto escolhido fica marcado na lista
    $$('[data-room]').forEach((el) => {
      const art = el.closest('article, li') || el;
      art.classList.toggle('is-picked', bk.picked && el.dataset.room === bk.room);
    });
  };

  $$('.bkc__rm', card).forEach((b) => b.addEventListener('click', () => { setRoom(b.dataset.r); if (aviso) mCal.show(hoje); sync(); }));
  $('.bkc__go', card).addEventListener('click', (e) => {
    if (!noites()) { e.preventDefault(); bk.step = bk.ci ? 'co' : 'ci'; sync(); shake($('.bkc__tip', card)); return; }
    if (DIRETA) { e.preventDefault(); closeBk(); pagar(); }
  });

  // Pagamento e voucher (modelos/checkout.js). Ao confirmar, as datas ficam ocupadas na agenda de exemplo.
  const pagar = () => {
    if (!window.ChammaCheckout) return;
    const r = bk.room, ns = noitesDe(bk.ci, bk.co);
    window.ChammaCheckout.open({
      pousada: ($('.pn')?.textContent || 'Pousada').trim(),
      endereco: B.endereco || '', cnpj: B.cnpj || '',
      quarto: r, foto: FOTOS[r] || '', ci: bk.ci, co: bk.co,
      noites: ns.map((d) => ({ d, v: precoNoite(r, d) })), total: totalDe(r), hosp: hospTxt(),
      cta: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá! Testei a reserva direta no modelo ${MODELO} da Chamma e quero isso na minha pousada.`)}`,
      onConfirm: () => { ns.forEach((d) => OCUP[r]?.add(ymd(d))); bk.ci = bk.co = null; bk.step = 'ci'; sync(); },
    });
  };

  let lastFocus = null;
  const openBk = (opt = {}) => {
    if (opt.room && ROOMS.includes(opt.room)) setRoom(opt.room);
    bk.step = bk.ci && !bk.co ? 'co' : bk.ci && bk.co ? 'ci' : 'ci';
    lastFocus = document.activeElement; card.hidden = false; document.body.classList.add('bk-open');
    mCal.show(bk.ci); sync();
    setTimeout(() => $('.bkc__x', card).focus({ preventScroll: true }), 60);
  };
  const closeBk = () => { card.hidden = true; document.body.classList.remove('bk-open'); lastFocus?.focus({ preventScroll: true }); };
  $$('[data-x]', card).forEach((b) => b.addEventListener('click', closeBk));

  const openDp = (f, step) => {
    dpForm = f; bk.step = step; lastFocus = document.activeElement;
    dp.hidden = false; document.body.classList.add('bk-open');
    dCal.show(step === 'co' ? (bk.co || bk.ci) : bk.ci); sync();
    setTimeout(() => $('.dp__ok', dp).focus({ preventScroll: true }), 60);
  };
  const closeDp = () => { dp.hidden = true; document.body.classList.remove('bk-open'); lastFocus?.focus({ preventScroll: true }); };
  $$('[data-dx]', dp).forEach((b) => b.addEventListener('click', closeDp));
  $('.dp__clr', dp).addEventListener('click', () => { bk.ci = bk.co = null; bk.step = 'ci'; sync(); });
  $('.dp__ok', dp).addEventListener('click', () => {
    closeDp();
    const f = dpForm, gb = f && $('.f-gst__btn', f);
    if (f) { f.classList.add('flash'); setTimeout(() => f.classList.remove('flash'), 900); }
    gb?.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!dp.hidden) closeDp(); else if (!card.hidden) closeBk(); });

  // Botões "Reservar" (menu, quartos, chamadas, barra do celular) abrem o modal
  $$('a[href="#reservar"], [data-room], [data-reservar]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openBk({ room: el.dataset.room }); }));
  $$('[data-room]').forEach((el) => { if (el.tagName === 'LI') { el.tabIndex = 0; el.setAttribute('role', 'button'); el.addEventListener('keydown', (e) => { if (e.key === 'Enter') openBk({ room: el.dataset.room }); }); } });
  sync();

  // Marca do visitante: logo, nome e as duas cores (tudo no navegador)
  const panel = $('#mePanel'), meBtn = $('#meBtn'), bg = $('#meBg');
  const KEY = 'chamma-demo-marca' + (PROTO ? ':' + PROTO : '');
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    del() { try { localStorage.removeItem(KEY); } catch (e) {} } };
  let st = store.get();
  const phs = $$('.logo-ph'), pns = $$('.pn');
  const orig = { ph: phs.map((e) => e.innerHTML), pn: pns.map((e) => e.textContent) };

  // Nome: efeito letra a letra nos títulos com .pn-fx
  const renderName = (el, txt) => {
    if (!el.classList.contains('pn-fx') || !el.closest('.t-galeria, .t-gx')) { el.textContent = txt; return; }
    let i = 0;
    const words = txt.split(' ').map((w) => `<span class="w">${[...w].map((c) => `<span class="ch" style="--i:${i++}">${c.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]))}</span>`).join('')}</span>`);
    el.innerHTML = `<span class="pn-in">${words.join(' ')}</span>`;
    el.setAttribute('aria-label', txt);
  };
  const restartFx = (el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
  const applyNome = (n) => {
    NOME = n;
    pns.forEach((e, i) => { renderName(e, n || orig.pn[i]); if (e.classList.contains('pn-fx')) restartFx(e); });
    if (typeof sync === 'function') sync();
  };
  applyNome('');

  if (panel && meBtn) {
    const fileIn = $('#meLogo'), nomeIn = $('#meNome'), msg = $('#meMsg'), fileTxt = $('#meFileTxt'), drop = $('#meDrop');
    const opts = { c1: $('.me__opts[data-role=c1]'), c2: $('.me__opts[data-role=c2]') };
    const picks = { c1: $('input[type=color][data-role=c1]'), c2: $('input[type=color][data-role=c2]') };
    let found = [];

    const open = (modal) => {
      panel.hidden = false; panel.classList.toggle('is-modal', !!modal); bg.hidden = !modal;
      meBtn.setAttribute('aria-expanded', 'true');
      if (modal) setTimeout(() => drop.focus && fileIn.focus(), 50);
    };
    const close = () => { panel.hidden = true; bg.hidden = true; panel.classList.remove('is-modal'); meBtn.setAttribute('aria-expanded', 'false'); try { sessionStorage.setItem('chamma-demo-visto', '1'); } catch (e) {} };
    meBtn.addEventListener('click', (e) => { e.stopPropagation(); panel.hidden ? open(false) : close(); });
    phs.forEach((p) => p.addEventListener('click', (e) => { e.stopPropagation(); open(true); }));
    $('#meOk').addEventListener('click', close);
    $('#meX').addEventListener('click', close);
    bg.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
    document.addEventListener('click', (e) => { if (!panel.hidden && !panel.classList.contains('is-modal') && !panel.contains(e.target)) close(); });

    const hex = (r, g, b) => '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    // Cores dominantes: ignora transparente, quase branco/preto e cinzas; agrupa por matiz
    const extract = (img) => {
      const S = 120, k = Math.min(1, S / Math.max(img.naturalWidth || S, img.naturalHeight || S));
      const w = Math.max(1, Math.round((img.naturalWidth || S) * k)), h = Math.max(1, Math.round((img.naturalHeight || S) * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
      const d = cx.getImageData(0, 0, w, h).data, bins = {};
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, ch = mx - mn;
        if (l > .93 || l < .07) continue;
        const s = ch / (1 - Math.abs(2 * l - 1));
        if (s < .22 || ch < .1) continue;
        let hh = mx === r ? ((g - b) / ch) % 6 : mx === g ? (b - r) / ch + 2 : (r - g) / ch + 4; hh = (hh * 60 + 360) % 360;
        const key = Math.round(hh / 20) % 18, wgt = .4 + s;
        const bn = bins[key] || (bins[key] = { w: 0, r: 0, g: 0, b: 0 });
        bn.w += wgt; bn.r += d[i] * wgt; bn.g += d[i + 1] * wgt; bn.b += d[i + 2] * wgt;
      }
      const arr = Object.values(bins).sort((a, b) => b.w - a.w), top = arr.length ? arr[0].w : 0;
      return arr.filter((b) => b.w > top * 0.05).slice(0, 5).map((b) => hex(Math.round(b.r / b.w), Math.round(b.g / b.w), Math.round(b.b / b.w)));
    };

    const paint = () => {
      ['c1', 'c2'].forEach((role) => {
        const cur = role === 'c1' ? C1 : C2, list = found.length ? found : PAL;
        opts[role].innerHTML = '';
        list.forEach((c) => {
          const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.dataset.c = c;
          b.setAttribute('aria-label', (role === 'c1' ? 'Cor principal ' : 'Cor de destaque ') + c);
          b.classList.toggle('is-on', c.toLowerCase() === cur.toLowerCase());
          b.addEventListener('click', () => choose(role, c));
          opts[role].appendChild(b);
        });
        if (role === 'c2') { const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'none'; nb.title = 'Sem cor de destaque'; nb.setAttribute('aria-label', 'Sem cor de destaque'); nb.classList.toggle('is-on', semDestaque()); nb.addEventListener('click', () => { setColors(C1, C1); save(); paint(); }); opts.c2.appendChild(nb); if (semDestaque()) $$('button:not(.none)', opts.c2).forEach((x) => x.classList.remove('is-on')); }
        picks[role].value = cur;
        picks[role].parentElement.style.boxShadow = list.some((c) => c.toLowerCase() === cur.toLowerCase()) ? '' : `0 0 0 2px ${cur}`;
      });
    };
    const save = () => { st.c1 = C1; st.c2 = C2; store.set(st); };
    const choose = (role, c) => { role === 'c1' ? setColors(c, semDestaque() ? c : C2) : setColors(C1, c); markSw(); save(); paint(); };
    document.addEventListener('chamma:cores', () => { save(); paint(); });
    picks.c1.addEventListener('input', () => choose('c1', picks.c1.value));
    picks.c2.addEventListener('input', () => choose('c2', picks.c2.value));
    $('#meSwap').addEventListener('click', () => { setColors(C2, C1); markSw(); save(); paint(); });

    const applyLogo = (src) => phs.forEach((e) => { e.classList.add('has-img'); e.innerHTML = ''; const im = new Image(); im.src = src; im.alt = 'Logo da pousada'; e.appendChild(im); });
    const markSet = () => { const on = !!(st.logo || st.nome); meBtn.classList.toggle('is-set', on); meBtn.querySelector('span').textContent = on ? 'Minha marca ✓' : 'Usar minha logo'; };

    const load = (f) => {
      if (!f || !/^image\//.test(f.type)) { msg.textContent = 'Escolha uma imagem (PNG, JPG ou SVG).'; return; }
      if (f.size > 8e6) { msg.textContent = 'Arquivo muito grande. Use uma imagem de até 8 MB.'; return; }
      fileTxt.textContent = f.name; drop.classList.add('has-file');
      const rd = new FileReader();
      rd.onload = () => {
        const img = new Image();
        img.onload = () => {
          const S = 320, k = Math.min(1, S / Math.max(img.naturalWidth || S, img.naturalHeight || S));
          const cv = document.createElement('canvas'); cv.width = Math.round((img.naturalWidth || S) * k); cv.height = Math.round((img.naturalHeight || S) * k);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          let small = rd.result; try { small = cv.toDataURL('image/png'); } catch (e) {}
          applyLogo(small);
          found = extract(img);
          st.logo = small; st.found = found;
          if (found.length >= 2) { setColors(found[0], found[1]); markSw(); msg.textContent = 'Pronto! Usamos as duas cores principais da logo. Toque nas outras para trocar.'; }
          else if (found.length === 1) { setColors(found[0], C2); markSw(); msg.textContent = 'Achamos uma cor na logo. Escolha a cor de destaque abaixo.'; }
          else msg.textContent = 'Sua logo parece ser em preto, branco ou cinza. Escolha as cores abaixo.';
          save(); paint(); markSet();
        };
        img.onerror = () => { msg.textContent = 'Não conseguimos abrir essa imagem. Tente um PNG ou JPG.'; };
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
    fileIn.addEventListener('change', () => load(fileIn.files && fileIn.files[0]));
    ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
    nomeIn.addEventListener('input', () => { const n = nomeIn.value.trim(); applyNome(n); st.nome = n; store.set(st); markSet(); });
    $('#meClear').addEventListener('click', () => {
      store.del(); st = {}; found = []; fileIn.value = ''; nomeIn.value = ''; fileTxt.textContent = 'Escolher a logo'; drop.classList.remove('has-file');
      phs.forEach((e, i) => { e.classList.remove('has-img'); e.innerHTML = orig.ph[i]; });
      applyNome(''); msg.textContent = '';
      setColors(DEF1, DEF2); markSw(); paint(); markSet();
    });

    // Restaura o que a pessoa já colocou em outro modelo
    if (st.logo) { applyLogo(st.logo); fileTxt.textContent = 'Logo carregada'; drop.classList.add('has-file'); }
    if (st.found) found = st.found;
    if (st.nome) { nomeIn.value = st.nome; applyNome(st.nome); }
    if (st.c1) { setColors(st.c1, st.c2 || st.c1); markSw(); }
    paint(); markSet();
    // Ao abrir a demonstração, convida a usar a logo (uma vez por visita)
    let visto = false; try { visto = !!sessionStorage.getItem('chamma-demo-visto'); } catch (e) {}
    if (!PROTO && !st.logo && !visto && location.hash !== '#reservar') setTimeout(() => open(true), 700);
  }

  // Carrossel no celular: pontinhos que acompanham a rolagem
  const carousel = (box) => {
    if (!box) return;
    const items = [...box.children], dots = document.createElement('div');
    dots.className = 'cdots';
    items.forEach((it, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ver quarto ${i + 1}`); b.addEventListener('click', () => box.scrollTo({ left: it.offsetLeft - box.offsetLeft - (box.clientWidth - it.clientWidth) / 2, behavior: 'smooth' })); dots.appendChild(b); });
    box.after(dots);
    const upd = () => { const c = box.scrollLeft + box.clientWidth / 2; let k = 0, best = 1e9; items.forEach((it, i) => { const d = Math.abs(it.offsetLeft - box.offsetLeft + it.clientWidth / 2 - c); if (d < best) { best = d; k = i; } }); [...dots.children].forEach((d, i) => d.classList.toggle('is-on', i === k)); };
    box.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  };
  $$('.v-rooms, .g-rooms').forEach(carousel);

})();

/* Fotos: carrossel dos quartos, mosaico da galeria e visualização em tela cheia */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Visualizador em tela cheia
  const lb = document.createElement('div'); lb.className = 'rlb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Fotos');
  lb.innerHTML = '<button type="button" class="rlb__x" aria-label="Fechar">×</button><img class="rlb__img" alt=""><div class="rlb__bar"><button type="button" class="rlb__nav" data-d="-1" aria-label="Foto anterior">‹</button><span><b></b> · <span class="rlb__c"></span></span><button type="button" class="rlb__nav" data-d="1" aria-label="Próxima foto">›</button></div><p class="rlb__cap"></p><div class="rlb__thumbs"></div>';
  document.body.appendChild(lb);
  const L = { fotos: [], caps: [], i: 0, nome: '' };
  const show = (i) => {
    const n = L.fotos.length; L.i = ((i % n) + n) % n;
    const img = lb.querySelector('.rlb__img'); img.src = L.fotos[L.i]; img.alt = L.caps[L.i] || `${L.nome}, foto ${L.i + 1}`;
    lb.querySelector('.rlb__c').textContent = `${L.i + 1} de ${n}`;
    lb.querySelector('.rlb__cap').textContent = L.caps[L.i] || '';
    $$('.rlb__thumbs img', lb).forEach((t, j) => t.classList.toggle('is-on', j === L.i));
    lb.querySelector('.rlb__thumbs img.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  let back = null;
  const open = (fotos, nome, i = 0, caps = []) => {
    L.fotos = fotos; L.caps = caps; L.nome = nome; lb.querySelector('.rlb__bar b').textContent = nome;
    lb.querySelector('.rlb__thumbs').innerHTML = fotos.map((f, j) => `<img src="${f}" alt="" data-j="${j}" loading="lazy">`).join('');
    $$('.rlb__thumbs img', lb).forEach((t) => t.addEventListener('click', () => show(+t.dataset.j)));
    back = document.activeElement; lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; show(i); lb.querySelector('.rlb__x').focus();
  };
  const close = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; back?.focus({ preventScroll: true }); };
  lb.querySelector('.rlb__x').addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  $$('.rlb__nav', lb).forEach((b) => b.addEventListener('click', () => show(L.i + +b.dataset.d)));
  document.addEventListener('keydown', (e) => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(L.i + 1); if (e.key === 'ArrowLeft') show(L.i - 1); });
  let sx = 0; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(L.i + (dx < 0 ? 1 : -1)); });

  // Todas as fotos da pousada: primeiro as do mosaico/galeria, depois as demais da página
  const todas = () => {
    const seen = new Set(), fotos = [], caps = [];
    const add = (src, cap) => { if (!src || seen.has(src)) return; seen.add(src); fotos.push(src); caps.push(cap || ''); };
    $$('.g-tile').forEach((t) => add(t.querySelector('img')?.getAttribute('src'), t.dataset.cap));
    $$('img.ph-img').forEach((im) => add(im.getAttribute('src'), im.alt));
    return { fotos, caps };
  };
  $$('.g-tile').forEach((t) => t.addEventListener('click', () => { const { fotos, caps } = todas(); open(fotos, 'Fotos da pousada', Math.max(0, fotos.indexOf(t.querySelector('img')?.getAttribute('src'))), caps); }));
  $$('[data-open-gallery]').forEach((b) => b.addEventListener('click', () => { const { fotos, caps } = todas(); open(fotos, 'Fotos da pousada', 0, caps); }));

  // Carrossel de cada quarto
  const go = (rc, k) => {
    const imgs = $$('.rc__i', rc), n = imgs.length, i = ((k % n) + n) % n;
    imgs.forEach((im, j) => { if (j === i && im.loading === 'lazy') im.loading = 'eager'; im.classList.toggle('is-on', j === i); });
    $$('.rc__dots i', rc).forEach((d, j) => d.classList.toggle('is-on', j === i));
    const ct = rc.querySelector('.rc__count'); if (ct) ct.textContent = `${i + 1}/${n}`;
    rc._i = i;
  };
  $$('.rc').forEach((rc) => {
    rc._i = 0;
    const abrir = () => open(rc.dataset.fotos.split(','), rc.dataset.nome, rc._i || 0);
    rc.querySelector('.rc__prev').addEventListener('click', (e) => { e.stopPropagation(); go(rc, rc._i - 1); });
    rc.querySelector('.rc__next').addEventListener('click', (e) => { e.stopPropagation(); go(rc, rc._i + 1); });
    rc.querySelector('.rc__zoom').addEventListener('click', (e) => { e.stopPropagation(); abrir(); });
    let x0 = null, moved = false;
    rc.addEventListener('pointerdown', (e) => { x0 = e.clientX; moved = false; });
    rc.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 35) { moved = true; go(rc, rc._i + (dx < 0 ? 1 : -1)); } });
    rc.querySelector('.rc__track').addEventListener('click', (e) => { e.stopPropagation(); if (!moved) abrir(); });
  });
})();
