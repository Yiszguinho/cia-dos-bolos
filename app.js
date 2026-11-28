/* Cia dos Bolos Caseiros — script principal (o 3D do bolo piscina fica em piscina.js) */
(function () {
  'use strict';
  var WA = '551126928852';
  var MOSTRAR_PRECOS = true; // preços do cardápio publicado no Instagram em 16/06/2026 (referência)
  var html = document.documentElement;
  var RM = html.classList.contains('rm');
  var wa = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  window.CIA = window.CIA || {};

  $$('[data-wa]').forEach(function (a) { a.href = wa(a.getAttribute('data-wa')); });
  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* ---------------- Dados do cardápio ---------------- */
  // e: sob encomenda
  var CARDAPIO = [
    { id: 'simples', aba: 'Simples', titulo: 'Bolos simples', sub: 'O bolo do café da tarde. Coberturas e confeitos à parte.',
      fotos: [['fuba-goiabada', 'Fubá com goiabada'], ['coracao-goiabada', 'Corações de goiabada'], ['goiabada-fatia', 'Calda de goiabada'],
        ['nozes', 'Maçã, canela e nozes'], ['integral', 'Integral'], ['mesclado', 'Mesclado'],
        ['chocolate-gotas', 'Gotas de chocolate'], ['fornada', 'Chocolate'], ['placa', 'Chocolate confeitado']],
      grupos: [{ itens: [
        ['Banana com canela', 30], ['Café com gotas de chocolate', 35], ['Cenoura', 29], ['Cenoura com gotas de chocolate', 30],
        ['Chocolate', 30], ['Fubá', 28], ['Fubá com erva-doce', 30, 1], ['Fubá com goiabada', 30], ['Fubá cremoso', 40, 1],
        ['Integral de banana e canela', 40, 1], ['Integral de maçã, canela e nozes', 40, 1], ['Iogurte', 28], ['Laranja', 28],
        ['Laranja com gengibre', 30, 1], ['Maçã com canela', 35], ['Mandioca com coco', 38, 1], ['Mesclado', 30], ['Milho', 35]
      ] }, { nome: 'Diet (sob encomenda)', itens: [['Diet de maçã com canela', 45, 1], ['Diet de banana com canela', 45, 1], ['Diet de milho', 45, 1]] }] },
    { id: 'recheados', aba: 'Recheados', titulo: 'Bolos recheados', sub: 'Para festa, visita ou para se dar um presente.',
      fotos: [['doce-de-leite', 'Doce de leite'], ['ninho-gelado', 'Ninho gelado'], ['confeitado', 'Confeitado'], ['recheado-festa', 'Recheado de festa']],
      grupos: [{ itens: [['Bem casado', 70, 1], ['Brigadeiro', 70], ['Churros', 68, 1], ['Leite Ninho', 70], ['Prestígio', 75], ['Sonho (baunilha)', 68, 1]] }] },
    { id: 'piscinas', aba: 'Piscinas', titulo: 'Bolo piscina', sub: 'Formato de bacia com uma piscina de recheio. Monte o seu logo abaixo.',
      fotos: [['ninho', 'Piscina de Ninho'], ['chocolate-granulado', 'Piscina de brigadeiro'], ['chocolate-cafe', 'Piscina de chocolate']],
      grupos: [{ itens: [['Piscina de brigadeiro', 38], ['Piscina de cenoura e brigadeiro', 38, 1], ['Piscina de churros', 38, 1], ['Piscina de leite Ninho', 38], ['Piscina de Ninho com avelã', 38], ['Piscina de prestígio', 38]] }] },
    { id: 'pudins', aba: 'Pudins e cucas', titulo: 'Pudins, cucas e doces', sub: 'Sobremesa caseira, sob encomenda.',
      fotos: [['bolo-pudim-coco', 'Bolo pudim']],
      grupos: [{ itens: [['Bolo pudim', 60, 1], ['Pudim de leite condensado', 60, 1], ['Pudim de café', 65, 1], ['Pudim de chocolate', 65, 1], ['Pudim de milho', 65, 1],
        ['Cuca de banana', 50, 1], ['Cuca de goiabada', 50, 1], ['Cuca de maçã', 50, 1], ['Queijadinha', 60, 1]] }] },
    { id: 'tortas', aba: 'Tortas e salgados', titulo: 'Tortas e salgados', sub: 'Do doce caramelizado ao bolo salgado para o lanche.',
      fotos: [['toalha-felpuda', 'Toalha felpuda'], ['torta-banana', 'Torta de banana'], ['salgado', 'Bolo salgado']],
      grupos: [{ itens: [['Toalha felpuda', 70, 1], ['Torta de abacaxi caramelizada', 45, 1], ['Torta de banana caramelizada', 45, 1], ['Bolo salgado', 0], ['Massas frescas', 0]] }] }
  ];

  var abas = $('.abas'), painel = $('#painel');
  var reais = function (v) { return v ? 'R$ ' + v.toFixed(2).replace('.', ',').replace(',00', '') : 'Consulte'; };
  var icWa = '<svg class="w" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';

  function montarPainel(cat) {
    var h = '<h3>' + cat.titulo + '</h3><p class="sub">' + cat.sub + '</p><div class="rolar" data-lenis-prevent tabindex="0" aria-label="Lista de ' + cat.titulo.toLowerCase() + '">';
    cat.grupos.forEach(function (g) {
      if (g.nome) h += '<h4>' + g.nome + '</h4>';
      h += '<ul class="lista">';
      g.itens.forEach(function (it) {
        var nome = it[0], enc = it[2];
        var msg = 'Oi! Vim pelo site e quero encomendar: ' + nome + (/^Bolo|^Pudim|^Cuca|^Torta|^Piscina|^Diet|^Queijadinha|^Toalha|^Massas/.test(nome) ? '' : ' (bolo)') + '. Tem disponível?';
        h += '<li><a href="' + wa(msg) + '" target="_blank" rel="noopener"><span class="n" data-enc="' + (enc ? ' *' : '') + '">' + nome + '</span>' +
          (enc ? '<span class="enc">sob encomenda</span>' : '') + '<span class="pts" aria-hidden="true"></span><span class="p">' +
          (MOSTRAR_PRECOS ? reais(it[1]) : 'Consulte') + '</span>' + icWa + '<span class="sr"> — pedir pelo WhatsApp</span></a></li>';
      });
      h += '</ul>';
    });
    h += '</div><p class="dica" aria-hidden="true">↓ role a lista para ver todos os sabores</p>';
    h += '<p class="nota">' + (MOSTRAR_PRECOS ? 'Preços de referência do cardápio da loja (junho de 2026); confirme valor e disponibilidade pelo WhatsApp. ' : '') +
      'Coberturas e confeitos à parte. Entrega: consulte a taxa.</p>';
    h += '<div class="acoes"><a class="btn btn-rosa" href="' + wa('Oi! Vim pelo site. Quais bolos tem hoje na vitrine?') + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>O que tem hoje?</a>' +
      '<a class="btn btn-linha" href="https://wa.me/c/' + WA + '" target="_blank" rel="noopener">Catálogo no WhatsApp</a></div>';
    painel.innerHTML = h;
    var rol = painel.querySelector('.rolar');
    var marca = function () { rol.classList.toggle('fim', rol.scrollTop + rol.clientHeight >= rol.scrollHeight - 4); };
    rol.classList.toggle('longa', rol.scrollHeight > rol.clientHeight + 4);
    rol.addEventListener('scroll', marca, { passive: true }); marca();
  }

  // sabores: só os bolos da aba aberta, em grade fechada ao lado da ficha
  var GIROS = [-4, 3, -2, 5, -5, 2, 4, -3, 1];
  function montarSabores(cat) {
    var ul = $('.sabores'); if (!ul) return;
    ul.setAttribute('aria-label', 'Fotos: ' + cat.titulo);
    ul.innerHTML = cat.fotos.map(function (f, i) {
      return '<li><figure class="prato" style="rotate:' + GIROS[i % GIROS.length] + 'deg"><img src="img/' + f[0] + '.webp" alt="" width="900" height="900" loading="lazy" decoding="async"><figcaption>' + f[1] + '</figcaption></figure></li>';
    }).join('');
  }
  // colunas pela quantidade (sempre retângulo completo); no computador o tamanho
  // dos pratos acompanha a altura da ficha
  function ajustarSabores() {
    var ul = $('.sabores'); if (!ul) return;
    var c = ul.children.length, desk = innerWidth > 900;
    var n = c >= 9 ? 3 : c === 4 ? 2 : desk ? 1 : c;
    ul.style.setProperty('--n', n);
    if (!desk) { ul.style.removeProperty('--tam'); ul.classList.remove('linhas'); return; }
    // poucos bolos numa coluna: vira lista (prato à esquerda, nome ao lado)
    var lin = n === 1 && c > 1; ul.classList.toggle('linhas', lin);
    var linhas = Math.ceil(c / n), gr = lin ? 26 : 40, cap = lin ? 0 : 34, gc = 22, alvo = painel.offsetHeight;
    var porL = lin ? 210 : (ul.clientWidth - (n - 1) * gc) / n * .95, porA = (alvo - (linhas - 1) * gr - linhas * cap - 30) / linhas;
    var tam = Math.round(Math.max(120, Math.min(porL, porA, 360)));
    ul.style.setProperty('--tam', tam + 'px');
  }
  var tSab; addEventListener('resize', function () { clearTimeout(tSab); tSab = setTimeout(ajustarSabores, 150); });
  if (document.fonts) document.fonts.ready.then(ajustarSabores);

  CARDAPIO.forEach(function (cat, i) {
    var b = document.createElement('button');
    b.className = 'aba'; b.type = 'button'; b.role = 'tab'; b.id = 'aba-' + cat.id; b.textContent = cat.aba;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'painel'); b.setAttribute('aria-selected', i === 0 ? 'true' : 'false'); b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', function () { escolherAba(i, true); });
    abas.appendChild(b);
  });
  abas.addEventListener('keydown', function (e) {
    var bs = $$('.aba', abas), i = bs.indexOf(document.activeElement); if (i < 0) return;
    var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : null;
    if (n === null) return; e.preventDefault(); n = (n + bs.length) % bs.length; bs[n].focus(); escolherAba(n, true);
  });
  var abaAtual = -1;
  function escolherAba(i, animar) {
    if (i === abaAtual) return; abaAtual = i;
    $$('.aba', abas).forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
    painel.setAttribute('aria-labelledby', 'aba-' + CARDAPIO[i].id);
    montarPainel(CARDAPIO[i]); montarSabores(CARDAPIO[i]); ajustarSabores();
    if (animar && window.gsap && !RM) gsap.fromTo('#painel .lista li', { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: .4, stagger: .018, ease: 'power2.out', clearProps: 'transform' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  escolherAba(0, false);

  /* ---------------- Bolo piscina: escolha do recheio ---------------- */
  var RECHEIOS = [
    { id: 'brigadeiro', nome: 'Brigadeiro', cor: '#4A2618' },
    { id: 'ninho', nome: 'Leite Ninho', cor: '#F4EBD3' },
    { id: 'avela', nome: 'Ninho com avelã', cor: '#E9DCC0', cor2: '#6B3A1E' },
    { id: 'prestigio', nome: 'Prestígio', cor: '#F6F1E6', cor2: '#3E2116' },
    { id: 'cenoura', nome: 'Cenoura e brigadeiro', cor: '#E8892E', cor2: '#4A2618', enc: 1 },
    { id: 'churros', nome: 'Churros', cor: '#B86A2A', enc: 1 }
  ];
  window.CIA.RECHEIOS = RECHEIOS;
  var boxR = $('.recheios'), ppBtn = $('#pp-btn'), ppObs = $('#pp-obs');
  RECHEIOS.forEach(function (r, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'recheio'; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.style.setProperty('--c', r.cor2 ? 'linear-gradient(135deg,' + r.cor + ' 50%,' + r.cor2 + ' 50%)' : r.cor);
    b.innerHTML = '<i aria-hidden="true"></i>' + r.nome;
    b.addEventListener('click', function () { escolherRecheio(i); });
    boxR.appendChild(b);
  });
  function escolherRecheio(i) {
    var r = RECHEIOS[i];
    $$('.recheio', boxR).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    ppBtn.href = wa('Oi! Vim pelo site e quero um bolo piscina de ' + r.nome.toLowerCase() + '. Tem disponível?');
    ppBtn.querySelector('span').textContent = 'Pedir piscina de ' + r.nome.toLowerCase();
    ppObs.textContent = r.enc ? 'sob encomenda · preço de referência' : 'preço de referência';
    window.CIA.recheio = r.id;
    window.dispatchEvent(new CustomEvent('cia:recheio', { detail: r }));
  }
  escolherRecheio(0);

  /* ---------------- Comanda (monta a mensagem do WhatsApp) ---------------- */
  var form = $('#comanda');
  var escolhas = { tipo: 'Bolo caseiro', dia: '', entrega: 'Retirar na loja' };
  var opcoes = {
    tipo: ['Bolo caseiro', 'Bolo recheado', 'Bolo piscina', 'Pudim ou cuca', 'Bolo salgado', 'Bolo de aniversário'],
    entrega: ['Retirar na loja', 'Entregar em casa']
  };
  // próximos dias de funcionamento (sem domingo), no fuso de São Paulo
  var dias = [];
  (function () {
    var nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    var hojeSP = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    var base = new Date(hojeSP + 'T12:00:00');
    for (var k = 0; dias.length < 6 && k < 10; k++) {
      var d = new Date(base.getTime() + k * 864e5); if (d.getDay() === 0) continue;
      var dd = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
      var rot = k === 0 ? 'Hoje' : k === 1 ? 'Amanhã' : nomes[d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
      dias.push({ rot: rot, dd: dd, txt: (k <= 1 ? rot.toLowerCase() + ' (' + dd + ')' : nomes[d.getDay()] + ', ' + dd) });
    }
    escolhas.dia = dias[0].txt;
  })();
  function chips(campo, lista) {
    var box = form.querySelector('[data-campo="' + campo + '"]');
    lista.forEach(function (o, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
      var val = typeof o === 'string' ? o : o.txt;
      b.innerHTML = typeof o === 'string' ? o : o.rot + '<small>' + o.dd + '</small>';
      b.setAttribute('aria-pressed', val === escolhas[campo] ? 'true' : 'false');
      b.addEventListener('click', function () {
        escolhas[campo] = val;
        $$('.chip', box).forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      });
      box.appendChild(b);
    });
  }
  chips('tipo', opcoes.tipo); chips('dia', dias); chips('entrega', opcoes.entrega);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var sabor = form.sabor.value.trim(), obs = form.obs.value.trim();
    var msg = 'Oi! Vim pelo site e quero fazer uma encomenda:\n• ' + escolhas.tipo + (sabor ? ' — ' + sabor : '') +
      '\n• Para: ' + escolhas.dia + '\n• ' + escolhas.entrega + (escolhas.entrega === 'Entregar em casa' ? ' (qual a taxa para o meu endereço?)' : '') +
      (obs ? '\n• Obs.: ' + obs : '');
    window.open(wa(msg), '_blank', 'noopener');
  });

  /* ---------------- Horário: marca o dia de hoje ---------------- */
  (function () {
    var wd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date());
    var n = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
    $$('.horas tr').forEach(function (tr) { if (tr.getAttribute('data-d').split(',').indexOf(String(n)) > -1) tr.classList.add('hoje'); });
  })();

  /* ---------------- Menu do celular (círculo rosa) ---------------- */
  var mbtn = $('.menu-btn'), gaveta = $('#gaveta'), lenis = null, focoAntes = null;
  function abrirMenu(abrir) {
    var r = mbtn.getBoundingClientRect();
    gaveta.style.setProperty('--mx', (r.left + r.width / 2) + 'px'); gaveta.style.setProperty('--my', (r.top + r.height / 2) + 'px');
    html.classList.toggle('menu-aberto', abrir);
    mbtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    if (abrir) { gaveta.removeAttribute('inert'); focoAntes = document.activeElement; lenis && lenis.stop(); setTimeout(function () { var a = gaveta.querySelector('a'); a && a.focus(); }, 250); }
    else { gaveta.setAttribute('inert', ''); lenis && lenis.start(); }
  }
  mbtn.addEventListener('click', function () { abrirMenu(!html.classList.contains('menu-aberto')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('menu-aberto')) { abrirMenu(false); mbtn.focus(); } });
  $$('a', gaveta).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').charAt(0) === '#') abrirMenu(false); }); });

  /* ---------------- Sem GSAP: mostra tudo e para aqui ---------------- */
  if (!(window.gsap && window.ScrollTrigger)) { html.classList.remove('js', 'com-intro'); $('#topo').classList.remove('pre'); return; }
  window.__animOK = true;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (window.Lenis && !RM) {
    lenis = new Lenis({ lerp: .09 });
    ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  window.SITE = { lenis: lenis, state: {} };

  // Links internos descontam o topo fixo
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var alvo = document.querySelector(id); if (!alvo) return;
      e.preventDefault();
      var off = -($('#topo').offsetHeight + 12);
      if (alvo.tagName === 'SECTION') { var cab = alvo.querySelector('.rotulo'); if (cab && id !== '#inicio') { alvo = cab; off = -($('#topo').offsetHeight + 28); } }
      if (lenis) lenis.scrollTo(alvo, { offset: off, duration: 1.4 }); else scrollTo({ top: alvo.getBoundingClientRect().top + scrollY + off, behavior: RM ? 'auto' : 'smooth' });
      if (id === '#conteudo') $('#conteudo').focus && $('#conteudo').setAttribute('tabindex', '-1'), $('#conteudo').focus({ preventScroll: true });
    });
  });

  /* ---------------- Entradas ---------------- */
  var heroRv = $$('.hero .rv');
  var entrar = function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08, overwrite: 'auto' }); };
  if (!RM) {
    ScrollTrigger.batch($$('.rv').filter(function (e) { return heroRv.indexOf(e) < 0; }), { start: 'top 88%', once: true, onEnter: entrar });
  }

  var mm = gsap.matchMedia();
  mm.add({ d: '(min-width: 901px)', m: '(max-width: 900px)', fine: '(pointer: fine)' }, function (ctx) {
    var c = ctx.conditions;
    if (RM) return;
    if (c.d) {
      // pratinhos da vitrine sobem em velocidades diferentes
      gsap.to('.vitrine .p2', { yPercent: -22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.vitrine .p3', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    if (c.fine) {
      // vitrine acompanha o mouse de leve
      var v = $('.vitrine'), hero = $('.hero');
      var qx = gsap.quickTo(v, 'rotationY', { duration: .8 }), qy = gsap.quickTo(v, 'rotationX', { duration: .8 });
      gsap.set(v, { transformPerspective: 1200 });
      var mov = function (e) { qx((e.clientX / innerWidth - .5) * 8); qy((e.clientY / innerHeight - .5) * -6); };
      hero.addEventListener('pointermove', mov);
      return function () { hero.removeEventListener('pointermove', mov); };
    }
  });

  /* ---------------- Cartão fidelidade: carimbos ---------------- */
  ScrollTrigger.create({ trigger: '#fidelidade', start: 'top 75%', once: true, onEnter: function () {
    $$('.carimbos span').slice(0, 6).forEach(function (s, i) { setTimeout(function () { s.classList.add('ok'); }, RM ? 0 : 250 + i * 220); });
  } });

  /* ---------------- Cartões de avaliação arrastáveis (mouse) ---------------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && innerWidth > 640) {
    $$('.cartao').forEach(function (c) {
      var x0, y0, bx = 0, by = 0, ativo = false;
      c.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return; ativo = true; c.setPointerCapture(e.pointerId); c.classList.add('arrastando');
        x0 = e.clientX - bx; y0 = e.clientY - by;
      });
      c.addEventListener('pointermove', function (e) {
        if (!ativo) return; bx = e.clientX - x0; by = e.clientY - y0;
        c.style.translate = bx + 'px ' + by + 'px'; c.style.rotate = (bx * .02) + 'deg';
      });
      var solta = function () { if (!ativo) return; ativo = false; c.classList.remove('arrastando'); c.style.rotate = ''; };
      c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
    });
  }

  /* ---------------- Barra fixa do celular ---------------- */
  var barra = $('#barra');
  ScrollTrigger.create({ trigger: '.hero', start: 'bottom 60%', end: 'max', onToggle: function (s) { barra.classList.toggle('on', s.isActive); } });
  ScrollTrigger.create({ trigger: '.final', start: 'top 85%', end: 'max', onToggle: function (s) { if (s.isActive) barra.classList.remove('on'); else if (scrollY > innerHeight * .5) barra.classList.add('on'); } });

  /* ---------------- Abertura: selo colado na tampa, tampa sobe ---------------- */
  var topo = $('#topo');
  // enquanto a logo grande do início aparece, a do topo some (nunca duas logos iguais na tela)
  ScrollTrigger.create({ trigger: '.logo-hero', start: 'top bottom', end: 'bottom top+=' + (topo.offsetHeight + 8), onToggle: function (s) { topo.classList.toggle('sem-logo', s.isActive); } });
  var logoHero = $('.logo-hero');
  function revelarHero(atraso, semLogo) {
    topo.classList.remove('pre');
    var alvos = semLogo ? heroRv.filter(function (e) { return e !== logoHero; }) : heroRv;
    if (!RM) gsap.to(alvos, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .07, delay: atraso || 0 });
  }
  // o selo da caixa voa até o lugar da logo grande e vira ela: só uma logo na tela
  function alvoLogo() {
    gsap.set(logoHero, { y: 0 });
    var l = logoHero.getBoundingClientRect(), s = selo.getBoundingClientRect();
    return { x: (l.left + l.width / 2) - (s.left + s.width / 2) + (gsap.getProperty(selo, 'x') || 0),
             y: (l.top + l.height / 2) - (s.top + s.height / 2) + (gsap.getProperty(selo, 'y') || 0),
             s: logoHero.offsetWidth / selo.offsetWidth };
  }
  var alvo = null;
  if (html.classList.contains('com-intro')) {
    window.__introOK = true;
    try { sessionStorage.setItem('cia-intro', '1'); } catch (e) {}
    lenis && lenis.stop();
    var intro = $('.intro'), selo = $('.intro .selo'), fv = $('.intro .fita.v'), fh = $('.intro .fita.h');
    var pulando = false;
    var tl = gsap.timeline({ paused: true, onComplete: fim });
    window.SITE.intro = tl;
    tl.fromTo(fv, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: .4, ease: 'power3.out' })
      .fromTo(fh, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: .4, ease: 'power3.out' }, .12)
      .fromTo(selo, { y: -innerHeight * .55, scale: 1.35, rotation: -14, opacity: 0 }, { y: 0, scale: 1, rotation: -3, opacity: 1, duration: .5, ease: 'power3.in' }, .6)
      .to(selo, { scaleY: .9, scaleX: 1.05, duration: .08, ease: 'power1.out' })
      .to(selo, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.45)' })
      // a fita sai e as abas da caixa de bolo se abrem para os lados
      .to(fh, { xPercent: 105, duration: .35, ease: 'power2.in' }, '+=.1')
      .to(fv, { yPercent: 105, duration: .35, ease: 'power2.in' }, '<')
      .add(function () { alvo = alvoLogo(); }, '<')
      .to('.intro .aba-cx.e', { rotationY: -105, duration: .8, ease: 'power3.inOut' }, '<.15')
      .to('.intro .aba-cx.d', { rotationY: 105, duration: .8, ease: 'power3.inOut' }, '<')
      .to(selo, { x: function () { return (alvo || alvoLogo()).x; }, y: function () { return (alvo || alvoLogo()).y; },
        scale: function () { return (alvo || alvoLogo()).s; }, rotation: -2, duration: .85, ease: 'power3.inOut' }, '<')
      .add(function () { revelarHero(0, true); }, '-=.55')
      .add(function () { gsap.set(logoHero, { opacity: 1, y: 0 }); gsap.set(selo, { opacity: 0 }); });
    function fim() {
      html.classList.remove('com-intro'); intro.remove(); lenis && lenis.start();
      gsap.set(heroRv, { opacity: 1, y: 0 }); topo.classList.remove('pre'); ScrollTrigger.refresh();
    }
    function pular(e) {
      if (pulando || !html.classList.contains('com-intro')) return; pulando = true;
      if (e && (e.pointerType === 'touch' || e.pointerType === 'pen')) {
        var engole = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
        addEventListener('click', engole, true); setTimeout(function () { removeEventListener('click', engole, true); }, 700);
      }
      tl.progress(1);
    }
    intro.addEventListener('pointerdown', pular);
    addEventListener('keydown', pular, { once: true });
    addEventListener('wheel', pular, { once: true, passive: true });
    var img = selo, comecou = false;
    var comeca = function () { if (comecou) return; comecou = true; tl.play(); };
    if (img.complete) comeca(); else { img.addEventListener('load', comeca); setTimeout(comeca, 900); }
  } else {
    revelarHero(.05);
  }

  ScrollTrigger.sort(); ScrollTrigger.refresh();
  addEventListener('load', function () { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
