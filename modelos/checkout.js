// Chamma: pagamento e voucher da "reserva direta segura" (demonstração).
// Nada é cobrado e nenhum dado sai do navegador. Na pousada real, o pagamento é feito
// pelo motor de reservas, na conta da pousada (CNPJ), e o voucher vai por e-mail e WhatsApp.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const money = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const dLong = (d) => `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
  const dShort = (d) => `${d.getDate()} ${MESES[d.getMonth()]}`;
  const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const SINAL = 0.3, COMISSAO = 0.18;
  const POLITICA = [
    'Cancelamento grátis até 7 dias antes da entrada, com devolução de tudo o que foi pago.',
    'De 7 dias a 48 horas antes da entrada, devolução de metade do que foi pago.',
    'Com menos de 48 horas, ou se o hóspede não vier, o sinal fica com a pousada.',
    'Quem reservou pela internet pode desistir em até 7 dias depois da reserva, antes da entrada, com devolução integral.',
  ];
  const ICO = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  };

  // QR de enfeite: parece um QR, mas não é um código Pix válido
  const fakeQR = (seed) => {
    let a = seed | 0; const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const N = 29, fin = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    let r = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fin(x, y) && rnd() > 0.52) r += `M${x} ${y}h1v1h-1z`;
    const eye = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
    return `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" class="ck-qr__svg" aria-hidden="true"><rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#17262b"><path d="${r}"/>${eye(0, 0)}${eye(N - 7, 0)}${eye(0, N - 7)}</g></svg>`;
  };

  let R = null, step = 1, pay = 'pix-sinal', lastFocus = null, guest = {}, code = '';
  const wrap = document.createElement('div');
  wrap.className = 'ck-wrap'; wrap.hidden = true;
  wrap.innerHTML = `<div class="ck-bg" data-ckx></div>
  <div class="ck" role="dialog" aria-modal="true" aria-labelledby="ckT">
    <div class="ck__top">
      <p class="ck__brand">${ICO.lock}<span>Reserva direta segura</span></p>
      <ol class="ck__steps" aria-label="Etapas"><li data-s="1">Seus dados</li><li data-s="2">Pagamento</li><li data-s="3">Voucher</li></ol>
      <button type="button" class="ck__x" data-ckx aria-label="Fechar">×</button>
    </div>
    <div class="ck__body">
      <div class="ck__main" id="ckMain"></div>
      <aside class="ck__side" id="ckSide"></aside>
    </div>
    <p class="ck__demo">Demonstração: nada é cobrado e nenhum dado sai do seu navegador.</p>
  </div>`;
  document.body.appendChild(wrap);
  const main = $('#ckMain', wrap), side = $('#ckSide', wrap);

  const nn = () => R.noites.length;
  const valorAgora = () => pay === 'pix-sinal' ? Math.round(R.total * SINAL) : R.total;
  const formaTxt = () => pay === 'cartao' ? 'Cartão de crédito' : 'Pix';
  const razao = () => `${R.pousada} Ltda`;

  const resumo = () => {
    const iguais = R.noites.every((x) => x.v === R.noites[0].v);
    const linhas = iguais
      ? `<li><span>${nn()} ${nn() > 1 ? 'noites' : 'noite'} × ${money(R.noites[0].v)}</span><b>${money(R.total)}</b></li>`
      : R.noites.map((x) => `<li><span>${dShort(x.d)}</span><b>${money(x.v)}</b></li>`).join('');
    side.innerHTML = `${R.foto ? `<img class="ck-sum__img" src="${esc(R.foto)}" alt="">` : ''}
      <div class="ck-sum">
        <p class="ck-sum__k">${esc(R.pousada)}</p>
        <p class="ck-sum__t">${esc(R.quarto)}</p>
        <p class="ck-sum__d"><span><small>Entrada</small>${dShort(R.ci)} · a partir das 14h</span><span><small>Saída</small>${dShort(R.co)} · até as 12h</span></p>
        <p class="ck-sum__g">${esc(R.hosp)}</p>
        <ul class="ck-sum__n">${linhas}</ul>
        <p class="ck-sum__tot"><span>Total</span><b>${money(R.total)}</b></p>
        <p class="ck-sum__ok">${ICO.check}Datas livres e preço confirmados agora</p>
      </div>
      <div class="rds rds--mini">${ICO.shield}<div><b>Reserva direta segura</b><span>Pagamento no CNPJ ${esc(R.cnpj)}, em nome de ${esc(razao())}.</span></div></div>`;
  };

  const marcaPassos = () => $$('.ck__steps li', wrap).forEach((li) => {
    const s = +li.dataset.s; li.classList.toggle('is-on', s === step); li.classList.toggle('is-done', s < step);
  });

  // 1. Dados do hóspede
  const passo1 = () => {
    step = 1; marcaPassos();
    main.innerHTML = `<h2 class="ck__h" id="ckT">Quem vai se hospedar?</h2>
      <form class="ck-form" novalidate>
        <label class="ck-f ck-f--full">Nome completo<input name="nome" autocomplete="name" required value="${esc(guest.nome || '')}"></label>
        <label class="ck-f">E-mail<input name="email" type="email" autocomplete="email" required value="${esc(guest.email || '')}"></label>
        <label class="ck-f">WhatsApp<input name="tel" type="tel" autocomplete="tel" inputmode="tel" required placeholder="(84) 90000-0000" value="${esc(guest.tel || '')}"></label>
        <label class="ck-f ck-f--full">Pedido especial (opcional)<input name="obs" placeholder="Ex.: chegada depois das 20h, berço no quarto" value="${esc(guest.obs || '')}"></label>
        <div class="ck-pol ck-f--full"><p class="ck-pol__t">Política de cancelamento</p><ul>${POLITICA.map((p) => `<li>${p}</li>`).join('')}</ul>
          <p class="ck-pol__ex">Política de exemplo. No site real, a regra é a que a pousada escolher.</p></div>
        <label class="ck-chk ck-f--full"><input type="checkbox" name="aceite" ${guest.aceite ? 'checked' : ''}><span>Li e aceito a política de cancelamento.</span></label>
        <p class="ck-err ck-f--full" role="alert"></p>
        <div class="ck-act ck-f--full"><button type="button" class="ck-link" data-exemplo>Preencher com dados de exemplo</button><button type="submit" class="ck-btn">Ir para o pagamento</button></div>
      </form>`;
    const f = $('form', main);
    $('[data-exemplo]', f).addEventListener('click', () => {
      f.elements.nome.value = 'Mariana Souza'; f.elements.email.value = 'mariana@exemplo.com'; f.elements.tel.value = '(84) 99999-0000'; f.elements.aceite.checked = true; $('.ck-err', f).textContent = '';
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = !f.elements.nome.value.trim() ? 'Digite o nome de quem vai se hospedar.'
        : !/^\S+@\S+\.\S+$/.test(f.elements.email.value.trim()) ? 'Confira o e-mail: o voucher vai para ele.'
        : f.elements.tel.value.replace(/\D/g, '').length < 10 ? 'Confira o WhatsApp com DDD.'
        : !f.elements.aceite.checked ? 'Para continuar, marque que leu a política de cancelamento.' : '';
      if (err) { $('.ck-err', f).textContent = err; return; }
      guest = { nome: f.elements.nome.value.trim(), email: f.elements.email.value.trim(), tel: f.elements.tel.value.trim(), obs: f.elements.obs.value.trim(), aceite: true };
      passo2();
    });
    setTimeout(() => f.elements.nome.focus({ preventScroll: true }), 60);
  };

  // 2. Pagamento
  const passo2 = () => {
    step = 2; marcaPassos();
    const sinal = Math.round(R.total * SINAL), op = (id, t, d, v, tag) => `<label class="ck-op"><input type="radio" name="pay" value="${id}" ${pay === id ? 'checked' : ''}><span class="ck-op__in"><b>${t}${tag ? ` <i>${tag}</i>` : ''}</b><small>${d}</small></span><strong>${money(v)}</strong></label>`;
    main.innerHTML = `<h2 class="ck__h" id="ckT">Como prefere pagar?</h2>
      <div class="ck-ops" role="radiogroup" aria-label="Forma de pagamento">
        ${op('pix-sinal', 'Pix: sinal de 30%', `Agora ${money(sinal)}. O resto, ${money(R.total - sinal)}, no check-in.`, sinal, 'mais escolhido')}
        ${op('pix-total', 'Pix: valor total', 'Paga tudo agora e chega sem pendência.', R.total)}
        ${op('cartao', 'Cartão de crédito', 'Em até 3x sem juros, na página segura da operadora.', R.total)}
      </div>
      <div class="ck-rec">${ICO.shield}<p><b>Quem recebe: ${esc(razao())}</b><span>CNPJ ${esc(R.cnpj)}. Confira: no Pix, o nome tem que ser este. A pousada nunca pede pagamento por link enviado de outro número.</span></p></div>
      <div class="ck-act"><button type="button" class="ck-link" data-volta>Voltar</button><button type="button" class="ck-btn" data-pagar>Pagar ${money(valorAgora())}</button></div>
      <div class="ck-pay" hidden></div>`;
    $$('input[name=pay]', main).forEach((i) => i.addEventListener('change', () => { pay = i.value; $('[data-pagar]', main).textContent = `Pagar ${money(valorAgora())}`; }));
    $('[data-volta]', main).addEventListener('click', passo1);
    $('[data-pagar]', main).addEventListener('click', () => {
      const box = $('.ck-pay', main);
      $$('.ck-ops, .ck-act, .ck-rec', main).forEach((x) => { x.hidden = true; });
      box.hidden = false;
      box.innerHTML = pay === 'cartao'
        ? `<div class="ck-card"><p class="ck-card__t">${ICO.lock}Página segura da operadora de pagamento</p>
            <p>No site real, o hóspede digita o cartão na página da operadora, e o valor cai na conta da pousada. A pousada não vê o número do cartão.</p>
            <p class="ck-card__demo">Nesta demonstração nenhum dado de cartão é pedido.</p>
            <p class="ck-card__v">${money(R.total)} <small>em até 3x de ${money(R.total / 3)}</small></p></div>
           <div class="ck-act"><button type="button" class="ck-link" data-troca>Trocar a forma de pagamento</button><button type="button" class="ck-btn" data-sim>Simular pagamento aprovado</button></div>`
        : `<div class="ck-qr"><div class="ck-qr__img">${fakeQR(R.total + nn())}<span>Exemplo</span></div>
            <div class="ck-qr__txt"><p class="ck-qr__v">${money(valorAgora())}</p>
              <p>Abra o app do banco, escolha pagar com Pix e aponte a câmera. O recebedor aparece como <b>${esc(razao())}</b>.</p>
              <p class="ck-qr__wait"><i></i>Aguardando o pagamento. A confirmação chega sozinha em segundos.</p>
              <p class="ck-qr__demo">QR de demonstração: não é um código Pix de verdade.</p></div></div>
           <div class="ck-act"><button type="button" class="ck-link" data-troca>Trocar a forma de pagamento</button><button type="button" class="ck-btn" data-sim>Simular pagamento feito</button></div>`;
      $('[data-troca]', box).addEventListener('click', passo2);
      $('[data-sim]', box).addEventListener('click', (e) => {
        e.currentTarget.disabled = true; e.currentTarget.textContent = 'Confirmando…';
        setTimeout(confirmar, 1100);
      });
      $('[data-sim]', box).focus({ preventScroll: true });
    });
  };

  // 3. Voucher
  const confirmar = () => {
    const ini = R.pousada.split(/\s+/).filter((w) => !/^(pousada|hotel|chal[eé]s?|da|do|de|das|dos)$/i.test(w)).map((w) => w[0]).join('').toUpperCase().slice(0, 3) || 'RD';
    code = `${ini}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    step = 3; marcaPassos();
    const agora = valorAgora(), saldo = R.total - agora, com = Math.round(R.total * COMISSAO);
    main.innerHTML = `<div class="ck-done"><span class="ck-done__ico">${ICO.check}</span><div><h2 class="ck__h" id="ckT">Reserva confirmada</h2><p>O voucher foi enviado para ${esc(guest.email)} e para o WhatsApp ${esc(guest.tel)}.</p></div></div>
      <article class="ck-v" aria-label="Voucher da reserva">
        <header class="ck-v__h"><div><p class="ck-v__k">Voucher de reserva</p><p class="ck-v__p">${esc(R.pousada)}</p></div><p class="ck-v__code"><small>Código</small>${code}</p></header>
        <dl class="ck-v__g">
          <div><dt>Hóspede</dt><dd>${esc(guest.nome)}</dd></div>
          <div><dt>Quarto</dt><dd>${esc(R.quarto)} · ${esc(R.hosp)}</dd></div>
          <div><dt>Entrada</dt><dd>${dLong(R.ci)}, a partir das 14h</dd></div>
          <div><dt>Saída</dt><dd>${dLong(R.co)}, até as 12h</dd></div>
          <div><dt>Valor total</dt><dd>${money(R.total)} · ${nn()} ${nn() > 1 ? 'noites' : 'noite'}</dd></div>
          <div><dt>Pago agora</dt><dd>${money(agora)} · ${formaTxt()}</dd></div>
          <div><dt>Saldo no check-in</dt><dd>${saldo ? money(saldo) : 'Nada a pagar'}</dd></div>
          ${guest.obs ? `<div><dt>Pedido especial</dt><dd>${esc(guest.obs)}</dd></div>` : ''}
        </dl>
        <div class="ck-v__pol"><p>Política de cancelamento</p><ul>${POLITICA.map((p) => `<li>${p}</li>`).join('')}</ul></div>
        <footer class="ck-v__f">${ICO.shield}<span><b>Recebido por ${esc(razao())}</b> · CNPJ ${esc(R.cnpj)}${R.endereco ? ` · ${esc(R.endereco)}` : ''}</span></footer>
      </article>
      <div class="ck-act ck-act--v"><button type="button" class="ck-link" data-ics>Pôr na agenda</button><button type="button" class="ck-link" data-pdf>Salvar em PDF</button><button type="button" class="ck-btn" data-ckx>Fechar</button></div>`;
    side.innerHTML = `<div class="ck-why">
        <p class="ck-why__k">Por trás da reserva</p>
        <p class="ck-why__t">O que aconteceu sem o dono mexer em nada</p>
        <ul>
          <li>${ICO.check}O dinheiro caiu na conta da pousada, no CNPJ dela.</li>
          <li>${ICO.check}As datas saíram do site e das plataformas de reserva ao mesmo tempo.</li>
          <li>${ICO.check}O voucher foi por e-mail e WhatsApp para o hóspede.</li>
          <li>${ICO.check}A recepção recebeu o aviso com os dados da reserva.</li>
        </ul>
        <div class="ck-why__cmp"><span>Comissão desta reserva</span><b>R$ 0</b><small>Por uma plataforma de reserva, a 18%, seriam ${money(com)}.</small></div>
        ${R.cta ? `<a class="ck-btn ck-btn--wa" href="${esc(R.cta)}" rel="noopener" target="_blank">Quero isso na minha pousada</a>` : ''}
      </div>`;
    $$('[data-ckx]', main).forEach((b) => b.addEventListener('click', fechar));
    $('[data-pdf]', main).addEventListener('click', () => {
      document.body.classList.add('ck-print'); window.print();
      setTimeout(() => document.body.classList.remove('ck-print'), 600);
    });
    $('[data-ics]', main).addEventListener('click', () => {
      const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chamma//Reserva direta//PT', 'BEGIN:VEVENT',
        `UID:${code}@chamma.site`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
        `DTSTART;VALUE=DATE:${ymd(R.ci)}`, `DTEND;VALUE=DATE:${ymd(R.co)}`,
        `SUMMARY:${R.pousada} (${code})`, `DESCRIPTION:${R.quarto}\\, ${R.hosp}. Entrada a partir das 14h\\, saída até as 12h.`,
        'END:VEVENT', 'END:VCALENDAR'];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' }));
      a.download = `reserva-${code}.ics`; document.body.appendChild(a); a.click(); a.remove();
    });
    if (typeof R.onConfirm === 'function') R.onConfirm();
    R.confirmado = true;
    $('.ck', wrap).scrollTop = 0;
  };

  const fechar = () => {
    wrap.hidden = true; document.body.classList.remove('bk-open', 'ck-open');
    lastFocus?.focus({ preventScroll: true });
  };
  $$('[data-ckx]', wrap).forEach((b) => b.addEventListener('click', fechar));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !wrap.hidden) fechar(); });

  window.ChammaCheckout = {
    open(res) {
      R = Object.assign({ cnpj: '00.000.000/0001-00 (exemplo)' }, res);
      if (!R.cnpj) R.cnpj = '00.000.000/0001-00 (exemplo)';
      pay = 'pix-sinal';
      lastFocus = document.activeElement;
      wrap.hidden = false; document.body.classList.add('bk-open', 'ck-open');
      resumo(); passo1(); $('.ck', wrap).scrollTop = 0;
    },
  };
})();
