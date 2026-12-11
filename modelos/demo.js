// Chamma: interações das páginas de demonstração
(() => {
  // Número que recebe as mensagens das demonstrações (o mesmo da Chamma).
  // TROQUE pelo seu: 55 + DDD + número, só dígitos.
  const WHATSAPP = '5584900000000';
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
  let C1 = '#1f6f8b', C2 = '#e0a43a';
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

  // Revelação ao rolar
  const els = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 0.08 + 's'; io.observe(el); });
  } else els.forEach((el) => el.classList.add('in'));

  // Cartão de reserva: calendário, hóspedes, quarto e valor; envia pelo WhatsApp
  const PRECOS = { 'Quarto Vista Mar': 320, 'Quarto Jardim': 260, 'Quarto Família': 420, 'Suíte Mar': 480, 'Suíte Jardim': 390, 'Suíte Varanda': 430 };
  $$('select[name=room] option[data-price]').forEach((o) => { PRECOS[o.value] = +o.dataset.price; });
  const ROOMS = [...new Set($$('select[name=room] option').map((o) => o.value))];
  if (!ROOMS.length) ROOMS.push('Quarto Vista Mar');
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const hoje = day0(new Date());
  const fmt = (d) => d ? `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` : 'Escolher';
  const dm = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const money = (n) => 'R$ ' + n.toLocaleString('pt-BR');
  const bk = { ci: null, co: null, ad: 2, cr: 0, room: ROOMS[0], view: new Date(hoje.getFullYear(), hoje.getMonth(), 1), step: 'ci' };
  const noites = () => bk.ci && bk.co ? Math.round((bk.co - bk.ci) / 864e5) : 0;

  const card = document.createElement('div');
  card.className = 'bkc-wrap'; card.hidden = true;
  card.innerHTML = `<div class="bkc-bg" data-x></div>
  <div class="bkc" role="dialog" aria-modal="true" aria-labelledby="bkcT">
    <button type="button" class="bkc__x" data-x aria-label="Fechar">×</button>
    <p class="bkc__t" id="bkcT">Reserve direto com a pousada</p>
    <p class="bkc__sub">Sem intermediários: o pedido vai para o WhatsApp da pousada.</p>
    <div class="bkc__dates"><button type="button" data-step="ci"><span>Entrada</span><b id="bkcCi"></b></button><button type="button" data-step="co"><span>Saída</span><b id="bkcCo"></b></button></div>
    <div class="bkc__cal">
      <div class="bkc__mh"><button type="button" id="bkcPrev" aria-label="Mês anterior">‹</button><b id="bkcMes"></b><button type="button" id="bkcNext" aria-label="Próximo mês">›</button></div>
      <div class="bkc__wd"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div>
      <div class="bkc__days" id="bkcDays"></div>
      <p class="bkc__tip" id="bkcTip"></p>
    </div>
    <div class="bkc__grid">
      <div class="bkc__step"><span>Adultos</span><div><button type="button" data-g="ad" data-d="-1" aria-label="Menos adultos">−</button><b id="bkcAd"></b><button type="button" data-g="ad" data-d="1" aria-label="Mais adultos">+</button></div></div>
      <div class="bkc__step"><span>Crianças</span><div><button type="button" data-g="cr" data-d="-1" aria-label="Menos crianças">−</button><b id="bkcCr"></b><button type="button" data-g="cr" data-d="1" aria-label="Mais crianças">+</button></div></div>
      <label class="bkc__room"><span>Quarto</span><select id="bkcRoom">${ROOMS.map((r) => `<option value="${r}">${r} · ${money(PRECOS[r] || 300)}/noite</option>`).join('')}</select></label>
    </div>
    <div class="bkc__total"><span id="bkcCalc">Escolha as datas</span><b id="bkcVal">—</b></div>
    <a class="bkc__go" id="bkcGo" href="#" rel="noopener" target="_blank">Pedir reserva pelo WhatsApp</a>
    <p class="bkc__hint">A pousada confirma a disponibilidade na conversa.</p>
  </div>`;
  document.body.appendChild(card);
  const q = (id) => card.querySelector('#' + id);

  const sync = () => {
    q('bkcCi').textContent = fmt(bk.ci); q('bkcCo').textContent = fmt(bk.co);
    $$('.bkc__dates button', card).forEach((b) => b.classList.toggle('is-on', b.dataset.step === bk.step));
    q('bkcAd').textContent = bk.ad; q('bkcCr').textContent = bk.cr; q('bkcRoom').value = bk.room;
    q('bkcTip').textContent = bk.step === 'ci' ? 'Toque no dia de entrada.' : 'Agora toque no dia de saída.';
    const n = noites(), p = PRECOS[bk.room] || 300, go = q('bkcGo');
    q('bkcCalc').textContent = n ? `${n} ${n > 1 ? 'noites' : 'noite'} × ${money(p)}` : 'Escolha as datas';
    q('bkcVal').textContent = n ? money(n * p) : '—';
    go.classList.toggle('is-off', !n);
    if (n) {
      const hosp = `${bk.ad} ${bk.ad > 1 ? 'adultos' : 'adulto'}${bk.cr ? `, ${bk.cr} ${bk.cr > 1 ? 'crianças' : 'criança'}` : ''}`;
      const msg = (PROTO ? `Olá! Vi o protótipo do site da ${B.nome || 'pousada'} no modelo ${MODELO}.\n` : `Olá! Testei a demonstração do modelo ${MODELO} da Chamma${NOME ? ' com a ' + NOME : ''}.\n`) +
        `Pedido de exemplo:\n• ${bk.room}\n• Entrada: ${fmt(bk.ci)} (${dm(bk.ci)})\n• Saída: ${fmt(bk.co)} (${dm(bk.co)}), ${n} ${n > 1 ? 'noites' : 'noite'}\n• ${hosp}\n• Valor estimado: ${money(n * p)}\n` +
        `Quero um site assim para a minha pousada.`;
      go.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    } else go.href = '#';
    // Reflete nos formulários da página
    $$('form.bk').forEach((f) => {
      const ci = $('[name=ci]', f), co = $('[name=co]', f), pax = $('[name=pax]', f), room = $('[name=room]', f), est = $('.bk__est span', f);
      if (ci) ci.value = bk.ci ? dm(bk.ci) : ''; if (co) co.value = bk.co ? dm(bk.co) : '';
      if (pax) pax.selectedIndex = Math.min(bk.ad + bk.cr, pax.options.length) - 1;
      if (room && [...room.options].some((o) => o.value === bk.room)) room.value = bk.room;
      if (est) est.textContent = n ? `${n} ${n > 1 ? 'noites' : 'noite'} · ${dm(bk.ci)} a ${dm(bk.co)} · ${money(n * p)}` : '';
    });
    drawCal();
  };
  const drawCal = () => {
    const v = bk.view, y = v.getFullYear(), m = v.getMonth();
    q('bkcMes').textContent = `${MESES[m]} ${y}`;
    q('bkcPrev').disabled = y === hoje.getFullYear() && m === hoje.getMonth();
    const first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
    let h = '';
    for (let i = 0; i < first; i++) h += '<span></span>';
    for (let d = 1; d <= total; d++) {
      const dt = new Date(y, m, d), t = +dt, cls = [];
      if (dt < hoje) cls.push('is-past');
      if (bk.ci && t === +bk.ci) cls.push('is-start');
      if (bk.co && t === +bk.co) cls.push('is-end');
      if (bk.ci && bk.co && dt > bk.ci && dt < bk.co) cls.push('is-mid');
      if (t === +hoje) cls.push('is-today');
      h += `<button type="button" data-t="${t}" class="${cls.join(' ')}"${dt < hoje ? ' disabled' : ''}>${d}</button>`;
    }
    q('bkcDays').innerHTML = h;
  };
  q('bkcDays').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-t]'); if (!b) return;
    const d = new Date(+b.dataset.t);
    if (bk.step === 'ci' || !bk.ci || d <= bk.ci) { bk.ci = d; bk.co = null; bk.step = 'co'; }
    else { bk.co = d; bk.step = 'ci'; }
    sync();
  });
  q('bkcPrev').addEventListener('click', () => { bk.view = new Date(bk.view.getFullYear(), bk.view.getMonth() - 1, 1); drawCal(); });
  q('bkcNext').addEventListener('click', () => { bk.view = new Date(bk.view.getFullYear(), bk.view.getMonth() + 1, 1); drawCal(); });
  $$('.bkc__dates button', card).forEach((b) => b.addEventListener('click', () => {
    bk.step = b.dataset.step;
    const ref = bk.step === 'co' ? (bk.co || bk.ci) : bk.ci;
    if (ref) bk.view = new Date(ref.getFullYear(), ref.getMonth(), 1);
    sync();
  }));
  $$('[data-g]', card).forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.g, lim = g === 'ad' ? [1, 8] : [0, 6];
    bk[g] = Math.max(lim[0], Math.min(lim[1], bk[g] + +b.dataset.d)); sync();
  }));
  q('bkcRoom').addEventListener('change', () => { bk.room = q('bkcRoom').value; sync(); });
  q('bkcGo').addEventListener('click', (e) => { if (!noites()) { e.preventDefault(); bk.step = bk.ci ? 'co' : 'ci'; sync(); q('bkcTip').classList.add('shake'); setTimeout(() => q('bkcTip').classList.remove('shake'), 500); } });
  let lastFocus = null;
  const openBk = (opt = {}) => {
    if (opt.room && ROOMS.includes(opt.room)) bk.room = opt.room;
    if (opt.step) bk.step = opt.step;
    lastFocus = document.activeElement; card.hidden = false; document.body.classList.add('bk-open'); sync();
    setTimeout(() => q('bkcDays').querySelector('button:not([disabled])')?.focus({ preventScroll: true }), 60);
  };
  const closeBk = () => { card.hidden = true; document.body.classList.remove('bk-open'); if (lastFocus) lastFocus.focus({ preventScroll: true }); };
  $$('[data-x]', card).forEach((b) => b.addEventListener('click', closeBk));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.hidden) closeBk(); });

  // Tudo que leva à reserva abre o cartão
  $$('form.bk').forEach((f) => {
    f.addEventListener('submit', (e) => { e.preventDefault(); openBk(); });
    $$('[name=ci],[name=co]', f).forEach((i) => ['click', 'focus'].forEach((t) => i.addEventListener(t, (e) => { e.preventDefault(); i.blur(); openBk({ step: i.name === 'co' && bk.ci ? 'co' : 'ci' }); })));
    const room = $('[name=room]', f); if (room) room.addEventListener('change', () => { bk.room = room.value; sync(); });
    const pax = $('[name=pax]', f); if (pax) pax.addEventListener('change', () => { bk.ad = Math.max(1, pax.selectedIndex + 1); bk.cr = 0; sync(); });
    const go = $('.bk__go', f); if (go) go.addEventListener('click', (e) => { e.preventDefault(); openBk(); });
  });
  $$('a[href="#reservar"], [data-room]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openBk({ room: el.dataset.room }); }));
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
        const cur = role === 'c1' ? C1 : C2, list = found.length ? found : $$('.sw').map((x) => x.dataset.c);
        opts[role].innerHTML = '';
        list.forEach((c) => {
          const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.dataset.c = c;
          b.setAttribute('aria-label', (role === 'c1' ? 'Cor principal ' : 'Cor de destaque ') + c);
          b.classList.toggle('is-on', c.toLowerCase() === cur.toLowerCase());
          b.addEventListener('click', () => choose(role, c));
          opts[role].appendChild(b);
        });
        picks[role].value = cur;
        picks[role].parentElement.style.boxShadow = list.some((c) => c.toLowerCase() === cur.toLowerCase()) ? '' : `0 0 0 2px ${cur}`;
      });
    };
    const save = () => { st.c1 = C1; st.c2 = C2; store.set(st); };
    const choose = (role, c) => { role === 'c1' ? setColors(c, C2) : setColors(C1, c); markSw(); save(); paint(); };
    picks.c1.addEventListener('input', () => choose('c1', picks.c1.value));
    picks.c2.addEventListener('input', () => choose('c2', picks.c2.value));
    $('#meSwap').addEventListener('click', () => { setColors(C2, C1); markSw(); save(); paint(); });
    $$('.sw').forEach((b) => b.addEventListener('click', () => { if (pickSw(b.dataset.c)) { save(); paint(); } }));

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
    if (!PROTO && !st.logo && !visto) setTimeout(() => open(true), 700);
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

  // Galeria: ampliar foto
  const lb = $('.lb');
  if (lb) {
    const box = $('.lb__box', lb), cap = $('.lb__cap', lb), close = $('.lb__close', lb);
    const open = (tile) => { box.innerHTML = tile.querySelector('svg').outerHTML; cap.textContent = tile.dataset.cap || ''; lb.classList.add('open'); close.focus(); };
    $$('.g-tile').forEach((t) => t.addEventListener('click', () => open(t)));
    const shut = () => lb.classList.remove('open');
    close.addEventListener('click', shut);
    lb.addEventListener('click', (e) => { if (e.target === lb) shut(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
  }
})();

/* Carrossel de fotos dos quartos e visualização em tela cheia */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const carros = $$('.rc'); if (!carros.length) return;
  const go = (rc, k) => {
    const imgs = $$('.rc__i', rc), n = imgs.length, i = ((k % n) + n) % n;
    imgs.forEach((im, j) => { if (j === i && im.loading === 'lazy') im.loading = 'eager'; im.classList.toggle('is-on', j === i); });
    $$('.rc__dots i', rc).forEach((d, j) => d.classList.toggle('is-on', j === i));
    const ct = rc.querySelector('.rc__count'); if (ct) ct.textContent = `${i + 1}/${n}`;
    rc._i = i;
  };
  // Lightbox
  const lb = document.createElement('div'); lb.className = 'rlb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Fotos do quarto');
  lb.innerHTML = '<button type="button" class="rlb__x" aria-label="Fechar">×</button><img class="rlb__img" alt=""><div class="rlb__bar"><button type="button" class="rlb__nav" data-d="-1" aria-label="Foto anterior">‹</button><span><b></b> · <span class="rlb__c"></span></span><button type="button" class="rlb__nav" data-d="1" aria-label="Próxima foto">›</button></div><div class="rlb__thumbs"></div>';
  document.body.appendChild(lb);
  const L = { fotos: [], i: 0, nome: '' };
  const show = (i) => {
    const n = L.fotos.length; L.i = ((i % n) + n) % n;
    lb.querySelector('.rlb__img').src = L.fotos[L.i]; lb.querySelector('.rlb__img').alt = `${L.nome}, foto ${L.i + 1}`;
    lb.querySelector('.rlb__c').textContent = `${L.i + 1} de ${n}`;
    $$('.rlb__thumbs img', lb).forEach((t, j) => t.classList.toggle('is-on', j === L.i));
  };
  const open = (rc) => {
    L.fotos = rc.dataset.fotos.split(','); L.nome = rc.dataset.nome; lb.querySelector('.rlb__bar b').textContent = L.nome;
    lb.querySelector('.rlb__thumbs').innerHTML = L.fotos.map((f, j) => `<img src="${f}" alt="" data-j="${j}">`).join('');
    $$('.rlb__thumbs img', lb).forEach((t) => t.addEventListener('click', () => show(+t.dataset.j)));
    show(rc._i || 0); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; lb.querySelector('.rlb__x').focus();
  };
  const close = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; };
  lb.querySelector('.rlb__x').addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  $$('.rlb__nav', lb).forEach((b) => b.addEventListener('click', () => show(L.i + +b.dataset.d)));
  document.addEventListener('keydown', (e) => { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(L.i + 1); if (e.key === 'ArrowLeft') show(L.i - 1); });
  let sx = 0; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(L.i + (dx < 0 ? 1 : -1)); });
  carros.forEach((rc) => {
    rc._i = 0;
    rc.querySelector('.rc__prev').addEventListener('click', (e) => { e.stopPropagation(); go(rc, rc._i - 1); });
    rc.querySelector('.rc__next').addEventListener('click', (e) => { e.stopPropagation(); go(rc, rc._i + 1); });
    rc.querySelector('.rc__zoom').addEventListener('click', (e) => { e.stopPropagation(); open(rc); });
    rc.querySelector('.rc__track').addEventListener('click', () => open(rc));
    let x0 = null;
    rc.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    rc.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 35) go(rc, rc._i + (dx < 0 ? 1 : -1)); });
  });
})();
