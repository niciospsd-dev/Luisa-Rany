/**
 * Carrega os JSONs de /data e monta a página.
 * As opções editáveis ficam em js/config.js.
 */
(function () {
  'use strict';

  var CONFIG = window.SITE_CONFIG || {};
  var CFG_METROPOLES = CONFIG.metropoles || {};
  var CFG_DESTAQUES = CONFIG.destaques || {};
  var CFG_PODER360 = CONFIG.poder360 || {};

  var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Utilitários ----------
  var formatoData = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo',
  });
  var formatoNumero = new Intl.NumberFormat('pt-BR');

  /** "2026-11-30" ou ISO completo -> "30 de novembro de 2026" */
  function formatarData(valor) {
    if (!valor) return '';
    var d = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? new Date(valor + 'T12:00:00-03:00') : new Date(valor);
    return isNaN(d) ? '' : formatoData.format(d);
  }

  /** Minúsculas e sem acentos, para comparar textos no filtro. */
  function normalizar(texto) {
    return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  function $(seletor) { return document.querySelector(seletor); }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function dataEl(valor, classe) {
    var fmt = formatarData(valor);
    if (!fmt) return null;
    var t = el('time', classe, fmt);
    t.dateTime = valor;
    return t;
  }

  function imagemEl(src, classe) {
    var img = el('img', classe);
    img.src = src;
    img.alt = ''; // decorativa: o título ao lado já descreve a matéria
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 1200;
    img.height = 800;
    img.onerror = function () { // se a imagem do site sair do ar, o cartão segue sem ela
      var caixa = img.closest('.moldura, .flutuante');
      (caixa || img).remove();
    };
    return img;
  }

  function carregarJSON(caminho) {
    return fetch(caminho, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(caminho + ': HTTP ' + r.status);
      return r.json();
    });
  }

  /**
   * Cartão de papel. m = { titulo, link, data, rotulo, resumo, imagem }
   * tag: 'li' (dentro de lista) ou 'div'.
   */
  function criarCartao(m, tag) {
    var c = el(tag || 'li', 'cartao');
    if (m.imagem) c.appendChild(imagemEl(m.imagem, 'cartao__imagem'));
    if (m.rotulo) c.appendChild(el('p', 'cartao__rotulo', m.rotulo));
    var h = el('h4', 'cartao__titulo');
    var a = el('a', null, m.titulo);
    a.href = m.link;
    h.appendChild(a);
    c.appendChild(h);
    if (m.resumo) c.appendChild(el('p', 'cartao__resumo', m.resumo));
    var d = dataEl(m.data, 'cartao__data');
    if (d) c.appendChild(d);
    return c;
  }

  // ---------- Faixa corrida ----------
  function montarFaixas() {
    document.querySelectorAll('[data-faixa]').forEach(function (faixa) {
      var partes = (faixa.getAttribute('data-texto') || '').split('·').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!partes.length) return;
      var trilho = el('div', 'faixa__trilho');
      // repete o bastante para cobrir telas largas; a 2ª metade é cópia (loop contínuo)
      var metade = [];
      for (var i = 0; i < 6; i++) metade = metade.concat(partes);
      metade.concat(metade).forEach(function (p) { trilho.appendChild(el('span', 'faixa__item', p)); });
      faixa.appendChild(trilho);
    });
  }

  // ---------- Contador animado (odômetro: os dígitos rolam para cima até o número) ----------
  function animarContador(alvo, valorFinal) {
    var texto = formatoNumero.format(valorFinal);
    var duracao = CONFIG.duracaoAnimacaoContador || 2400;
    if (reduzirMovimento || duracao <= 0) {
      alvo.textContent = texto;
      return;
    }
    alvo.textContent = '';
    alvo.classList.add('odometro');
    var fitas = [];
    var posDigito = 0;
    texto.split('').forEach(function (ch) {
      if (!/\d/.test(ch)) { alvo.appendChild(el('span', 'odometro__sep', ch)); return; }
      var janela = el('span', 'odometro__digito');
      var fita = el('span', 'odometro__fita');
      // cada dígito dá voltas completas antes de parar; os da direita giram mais
      var voltas = 1 + posDigito;
      var alvoDigito = Number(ch);
      for (var v = 0; v < voltas; v++) for (var n = 0; n < 10; n++) fita.appendChild(el('span', null, String(n)));
      for (var m = 0; m <= alvoDigito; m++) fita.appendChild(el('span', null, String(m)));
      janela.appendChild(fita);
      alvo.appendChild(janela);
      fitas.push({ fita: fita, passos: voltas * 10 + alvoDigito, ordem: posDigito });
      posDigito++;
    });
    // força o estado inicial antes de animar
    void alvo.offsetWidth;
    requestAnimationFrame(function () {
      fitas.forEach(function (f) {
        f.fita.style.transitionDuration = (duracao + f.ordem * 250) + 'ms';
        f.fita.style.transform = 'translateY(-' + f.passos + 'em)';
      });
    });
  }

  function iniciarQuandoVisivel(elemento, callback) {
    if (!('IntersectionObserver' in window)) return callback();
    var obs = new IntersectionObserver(function (entradas) {
      if (entradas.some(function (e) { return e.isIntersecting; })) {
        obs.disconnect();
        callback();
      }
    }, { threshold: 0.4 });
    obs.observe(elemento);
  }

  // ---------- Metrópoles ----------
  function deveEsconder(m) {
    var cats = (CFG_METROPOLES.esconderCategorias || []).map(normalizar).filter(Boolean);
    var palavras = (CFG_METROPOLES.esconderPalavrasChave || []).map(normalizar).filter(Boolean);
    var categoriasMateria = (m.categorias || []).map(normalizar);
    if (categoriasMateria.some(function (c) { return cats.indexOf(c) !== -1; })) return true;
    var texto = normalizar((m.titulo || '') + ' ' + (m.resumo || ''));
    return palavras.some(function (p) { return texto.indexOf(p) !== -1; });
  }

  function renderMetropoles(dados) {
    var total = Number(dados.total) || 0;
    var numero = $('[data-contador-numero]');
    $('[data-contador-leitor]').textContent = formatoNumero.format(total) + ' matérias publicadas no Metrópoles.';
    if (reduzirMovimento) animarContador(numero, total);
    else iniciarQuandoVisivel($('[data-contador]'), function () { animarContador(numero, total); });

    if (dados.ultimaAtualizacao) {
      var at = $('[data-atualizado]');
      at.textContent = 'Atualizado em ' + formatarData(dados.ultimaAtualizacao);
      at.hidden = false;
    }

    var quantidade = CFG_METROPOLES.quantidadeNaVitrine || 6;
    var visiveis = (dados.recentes || []).filter(function (m) { return !deveEsconder(m); }).slice(0, quantidade);
    var lista = $('[data-lista-metropoles]');
    lista.textContent = '';
    visiveis.forEach(function (m) {
      lista.appendChild(criarCartao({
        titulo: m.titulo,
        link: m.url,
        data: m.data,
        rotulo: (m.categorias || [])[0],
        imagem: CFG_METROPOLES.mostrarImagens ? m.imagem : null,
      }));
    });
    if (!visiveis.length) $('[data-erro-metropoles]').hidden = false;
  }

  function erroMetropoles(erro) {
    console.error(erro);
    $('[data-contador-leitor]').textContent = 'Não foi possível carregar o número de matérias.';
    $('[data-erro-metropoles]').hidden = false;
  }

  // ---------- Destaques ----------
  // ---------- Cartões flutuantes em volta da foto (layout lado a lado) ----------
  // Tipo em js/config.js -> abertura.flutuantes:
  //   'recortes'  manchetes das reportagens em destaque, como recortes de jornal
  //   'numeros'   matérias no Metrópoles, no Poder360 e formação
  //   'editorias' etiquetas com as áreas de cobertura (data/curriculo.json)
  //   'fotos'     fotos das reportagens em destaque
  //   'nenhum'    só a moldura
  var formatoDataCurta = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo' });

  function renderFlutuantes(dados) {
    var lista = $('[data-flutuantes]');
    var cfg = CONFIG.abertura || {};
    var tipo = cfg.flutuantes || 'nenhum';
    var qtd = cfg.quantidade || 3;
    if (!lista || tipo === 'nenhum') return;
    lista.className = 'flutuantes flutuantes--' + tipo;
    var destaques = ((dados.destaques || {}).materias || []).filter(function (m) { return m.url && m.titulo; });

    function item(conteudo, href, rotulo) {
      var li = el('li', 'flutuante flutuante--' + tipo);
      var caixa = el(href ? 'a' : 'span', 'flutuante__caixa');
      if (href) { caixa.href = href; if (rotulo) caixa.setAttribute('aria-label', rotulo); }
      conteudo.forEach(function (c) { caixa.appendChild(c); });
      li.appendChild(caixa);
      lista.appendChild(li);
    }

    if (tipo === 'fotos') {
      destaques.filter(function (m) { return m.imagem; }).slice(0, qtd).forEach(function (m) {
        item([imagemEl(m.imagem, 'flutuante__imagem'), el('span', 'flutuante__tema', m.tema || m.categoria)], m.url, m.titulo);
      });
    } else if (tipo === 'recortes') {
      destaques.slice(0, qtd).forEach(function (m) {
        var d = m.data ? new Date(m.data) : null;
        var linhaData = 'Metrópoles' + (d && !isNaN(d) ? ' · ' + formatoDataCurta.format(d).replace(/ de /g, ' ') : '');
        item([el('span', 'flutuante__data', linhaData), el('span', 'flutuante__manchete', m.titulo)], m.url);
      });
    } else if (tipo === 'numeros') {
      var itens = [];
      if (dados.metropoles && dados.metropoles.total) itens.push([formatoNumero.format(dados.metropoles.total), 'matérias no Metrópoles']);
      if (dados.poder360 && dados.poder360.totalMaterias) itens.push([formatoNumero.format(dados.poder360.totalMaterias), 'matérias no Poder360']);
      var form = dados.curriculo && (dados.curriculo.formacao || [])[0];
      if (form) itens.push([(form.instituicao.match(/\(([^)]+)\)/) || [, form.instituicao])[1], (form.curso || '').replace(/^Bacharelado em /, '')]);
      itens.slice(0, qtd).forEach(function (n) {
        item([el('span', 'flutuante__numero', n[0]), el('span', 'flutuante__legenda', n[1])]);
      });
    } else if (tipo === 'editorias') {
      ((dados.curriculo || {}).areas || []).slice(0, Math.max(qtd, 4)).forEach(function (a) {
        item([el('span', null, a)]);
      });
    }
  }

  // ---------- Selo de prêmio (mesmo visual do selo da abertura) ----------
  // Aparece em destaques com o campo "premio" { texto, link } em data/destaques.json.
  var contadorSelos = 0;
  function criarSeloPremio(premio) {
    var id = 'selo-premio-' + (++contadorSelos);
    var a = el('a', 'selo selo--premio');
    a.href = premio.link;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', premio.texto + ' (abre o resultado do prêmio)');
    // o texto do anel ganha um separador no fim, para o círculo fechar bem
    var anel = premio.texto.toUpperCase() + ' ·';
    a.innerHTML =
      '<span class="selo__giro"><svg class="selo__anel" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      '<defs><path id="' + id + '" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>' +
      '<text><textPath href="#' + id + '" textLength="462" lengthAdjust="spacing"></textPath></text></svg></span>' +
      '<span class="selo__estrela" aria-hidden="true"></span>';
    a.querySelector('textPath').textContent = anel; // texto inserido como texto, nunca como HTML
    return a;
  }

  function renderDestaques(dados) {
    var materias = (dados.materias || []).filter(function (m) { return m.url && m.titulo; });
    var comImagem = CFG_DESTAQUES.mostrarImagens !== false;
    if (!materias.length) { $('#destaques').hidden = true; return; }

    function dadosCartao(m) {
      return {
        titulo: m.titulo,
        link: m.url,
        data: m.data,
        rotulo: m.tema || m.categoria,
        resumo: m.resumo,
        imagem: comImagem ? m.imagem : null,
        premio: m.premio && m.premio.texto && m.premio.link ? m.premio : null,
      };
    }

    // linha de texto com o prêmio, além do selo (o texto do anel gira e é difícil de ler)
    function linhaPremio(cartao, premio) {
      if (!premio) return;
      var p = el('p', 'cartao__premio', premio.texto);
      var data = cartao.querySelector('.cartao__data');
      cartao.insertBefore(p, data || null);
    }

    // 1ª matéria = capa (imagem grande emoldurada)
    var capa = $('[data-destaque-capa]');
    if (CFG_DESTAQUES.capa !== false) {
      var m0 = dadosCartao(materias.shift());
      var moldura = null;
      if (m0.imagem) {
        moldura = el('figure', 'moldura');
        moldura.appendChild(imagemEl(m0.imagem));
        capa.appendChild(moldura);
      }
      var texto = criarCartao(Object.assign({}, m0, { imagem: null }), 'div');
      texto.classList.add('capa__texto');
      linhaPremio(texto, m0.premio);
      capa.appendChild(texto);
      if (m0.premio) {
        capa.classList.add('capa--premiada');
        (moldura || texto).appendChild(criarSeloPremio(m0.premio));
      }
      capa.hidden = false;
    }

    var lista = $('[data-lista-destaques]');
    materias.forEach(function (m) {
      var c = dadosCartao(m);
      c.resumo = CFG_DESTAQUES.mostrarResumo === false ? null : c.resumo;
      var cartao = criarCartao(c);
      if (lista.children.length >= 6) cartao.classList.add('cartao--extra'); // no celular, só aparece com "Ver mais"
      if (c.premio) {
        linhaPremio(cartao, c.premio);
        cartao.appendChild(criarSeloPremio(c.premio));
      }
      lista.appendChild(cartao);
    });
    var mais = $('[data-mais-destaques]');
    if (mais && lista.querySelector('.cartao--extra')) {
      mais.hidden = false;
      mais.querySelector('button').addEventListener('click', function () {
        lista.classList.add('cartoes--abertos');
        mais.hidden = true;
        var primeiroExtra = lista.querySelector('.cartao--extra a');
        if (primeiroExtra) primeiroExtra.focus({ preventScroll: true }); // leva o foco do teclado ao primeiro cartão revelado
      });
    }
  }

  // ---------- Poder360 ----------
  function renderPoder360(dados) {
    if (dados.totalMaterias != null) $('[data-poder360-total]').textContent = formatoNumero.format(dados.totalMaterias);
    if (dados.periodo) $('[data-poder360-periodo]').textContent = dados.periodo;

    var lista = $('[data-lista-poder360]');
    lista.textContent = '';
    (dados.materias || []).forEach(function (m) {
      var titulo = m.titulo || m.tituloProvisorio; // provisório até o robô buscar o título real
      if (!m.link || !titulo) return;
      var li = el('li', 'indice__item');
      if (m.editoria) li.appendChild(el('p', 'indice__editoria', m.editoria));
      var h = el('h4', 'indice__titulo');
      var a = el('a', null, titulo);
      a.href = m.link;
      h.appendChild(a);
      li.appendChild(h);
      var d = dataEl(m.data, 'indice__data');
      if (d) li.appendChild(d);
      if (m.resumo) li.appendChild(el('p', 'indice__resumo', m.resumo));
      lista.appendChild(li);
    });
  }

  // ---------- Currículo ----------
  function itemLinhaTempo(periodo, titulo, subtitulo, descricao, local, reconhecimento) {
    var li = el('li', 'linha-tempo__item');
    if (periodo) li.appendChild(el('p', 'linha-tempo__periodo', periodo + (local ? ' · ' + local : '')));
    li.appendChild(el('h4', 'linha-tempo__instituicao', titulo));
    if (subtitulo) li.appendChild(el('p', 'linha-tempo__cargo', subtitulo));
    if (descricao) li.appendChild(el('p', 'linha-tempo__descricao', descricao));
    // prêmio ou reconhecimento ligado a essa experiência: { texto, link }
    if (reconhecimento && reconhecimento.texto) {
      var r = el(reconhecimento.link ? 'a' : 'p', 'linha-tempo__reconhecimento', reconhecimento.texto);
      if (reconhecimento.link) { r.href = reconhecimento.link; r.target = '_blank'; r.rel = 'noopener'; }
      li.appendChild(r);
    }
    return li;
  }

  function renderCurriculo(dados) {
    var exp = $('[data-curriculo-experiencia]');
    (dados.experiencia || []).forEach(function (x) {
      exp.appendChild(itemLinhaTempo(x.periodo, x.instituicao, x.cargo, x.descricao, x.local, x.reconhecimento));
    });
    var form = $('[data-curriculo-formacao]');
    (dados.formacao || []).forEach(function (x) {
      form.appendChild(itemLinhaTempo(x.periodo, x.instituicao, x.curso));
    });
    var areas = $('[data-curriculo-areas]');
    (dados.areas || []).forEach(function (a) {
      var li = el('li');
      li.appendChild(el('span', 'etiqueta', a));
      areas.appendChild(li);
    });
    var comp = $('[data-curriculo-competencias]');
    (dados.competencias || []).forEach(function (g) {
      comp.appendChild(el('dt', 'competencias__grupo', g.grupo));
      comp.appendChild(el('dd', 'competencias__itens', (g.itens || []).join(' · ')));
    });
    if (dados.curriculoPdf) {
      var p = $('[data-curriculo-pdf]');
      p.querySelector('a').href = dados.curriculoPdf;
      p.hidden = false;
    }
  }

  // ---------- Início ----------
  if (CFG_METROPOLES.paginaAutora) $('[data-link-metropoles]').href = CFG_METROPOLES.paginaAutora;
  if (CFG_PODER360.paginaAutora) $('[data-link-poder360]').href = CFG_PODER360.paginaAutora;
  var ano = $('[data-ano]');
  if (ano) ano.textContent = new Date().getFullYear();
  montarFaixas();

  // ---------- Cabeçalho: solta do topo ao rolar ----------
  var topo = $('[data-topo]');
  if (topo) {
    var agendado = false;
    // Seções escuras: o vidro do cabeçalho fica escuro e o texto claro sobre elas.
    var ESCURAS = '.secao--vinho, .secao--citacao, .secao--carmim, .rodape';
    var barra = topo.querySelector('.topo__barra');
    var atualizarTopo = function () {
      agendado = false;
      var solto = window.scrollY > 120;
      topo.classList.toggle('topo--solto', solto);
      // o que está logo abaixo do meio da barra (as seções têm bordas rasgadas, então usamos o centro)
      var r = barra.getBoundingClientRect();
      var y = Math.min(window.innerHeight - 1, r.top + r.height / 2);
      var sob = null;
      document.querySelectorAll('main > section, .rodape').forEach(function (s) {
        var b = s.getBoundingClientRect();
        if (b.top <= y && b.bottom > y) sob = s;
      });
      topo.classList.toggle('topo--escuro', !!(solto && sob && sob.matches(ESCURAS)));
    };
    window.addEventListener('scroll', function () {
      if (!agendado) { agendado = true; requestAnimationFrame(atualizarTopo); }
    }, { passive: true });
    atualizarTopo();
  }

  function logar(e) { console.error(e); }
  var pMetropoles = carregarJSON('data/metropoles.json');
  var pDestaques = carregarJSON('data/destaques.json');
  var pPoder360 = carregarJSON('data/poder360.json');
  var pCurriculo = carregarJSON('data/curriculo.json');
  pMetropoles.then(renderMetropoles).catch(erroMetropoles);
  pDestaques.then(renderDestaques).catch(logar);
  pPoder360.then(renderPoder360).catch(logar);
  pCurriculo.then(renderCurriculo).catch(logar);

  // Os cartões em volta da foto usam dados de vários arquivos.
  function ouNulo(p) { return p.catch(function () { return null; }); }
  Promise.all([pMetropoles, pDestaques, pPoder360, pCurriculo].map(ouNulo)).then(function (r) {
    renderFlutuantes({ metropoles: r[0], destaques: r[1], poder360: r[2], curriculo: r[3] });
  });
})();
