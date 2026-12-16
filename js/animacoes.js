/**
 * ANIMAÇÕES DE TEXTO E DE ENTRADA
 * - Abertura: moldura desce, nome surge com o espaçamento se fechando, etiquetas se revelam.
 * - Títulos das seções: sobem palavra por palavra ao aparecer na tela.
 * - Citação: as palavras "acendem" em sequência.
 * - Cartões, índice e linha do tempo: entram em cascata.
 *
 * Quem usa "reduzir movimento" no sistema vê tudo parado, já no lugar.
 * Sem JavaScript, nada fica escondido: os estados iniciais só valem com a classe
 * "anima" no <html>, que este arquivo adiciona.
 * Os tempos e efeitos ficam no CSS (seção ANIMAÇÕES, no fim de css/style.css).
 */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  var raiz = document.documentElement;
  raiz.classList.add('anima');

  // ---------- Dividir texto em palavras (mantendo negrito, itálico etc.) ----------
  function dividirPalavras(elemento) {
    var contador = { i: 0 };
    (function percorrer(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          var partes = filho.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          partes.forEach(function (parte) {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(parte)); return; }
            var palavra = document.createElement('span');
            palavra.className = 'palavra';
            var dentro = document.createElement('span');
            dentro.className = 'palavra__in';
            dentro.style.setProperty('--i', contador.i++);
            dentro.textContent = parte;
            palavra.appendChild(dentro);
            frag.appendChild(palavra);
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1) {
          percorrer(filho);
        }
      });
    })(elemento);
  }

  // ---------- Revelar ao entrar na tela ----------
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('revelado');
        observador.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' }); // basta começar a entrar na tela (vale para blocos mais altos que a tela)

  function revelar(seletor, opcoes) {
    document.querySelectorAll(seletor).forEach(function (el) {
      if (opcoes && opcoes.palavras) dividirPalavras(el);
      el.classList.add('revela', opcoes && opcoes.palavras ? 'revela--palavras' : 'revela--bloco');
      observador.observe(el);
    });
  }

  // Listas preenchidas pelo main.js: cada item é observado sozinho (no celular, uma lista
  // pode ser bem mais alta que a tela). Itens na mesma linha ganham um pequeno atraso.
  function revelarLista(seletor) {
    document.querySelectorAll(seletor).forEach(function (lista) {
      function preparar() {
        var colunas = getComputedStyle(lista).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
        Array.prototype.forEach.call(lista.children, function (item, i) {
          if (item.classList.contains('revela-item')) return;
          item.style.setProperty('--i', i % colunas);
          item.classList.add('revela-item');
          observador.observe(item);
        });
      }
      preparar();
      new MutationObserver(preparar).observe(lista, { childList: true });
    });
  }

  revelar('.secao__titulo, .subtitulo, .contato__titulo', { palavras: true });
  revelar('.citacao__texto p', { palavras: true });
  revelar('.citacao__autoria, .contador__rotulo, .contador__atualizado, .numero-fixo, .sobre, .contato__email, .contato__redes, .acao, .secao__cabeca--placa, .capa');
  revelarLista('.cartoes, .indice, .linha-tempo, .etiquetas-lista');

  // Enfeites (estrelas e brilhos): entram quando aparecem na tela.
  document.querySelectorAll('.enfeite').forEach(function (e) {
    e.classList.add('revela-enfeite');
    observador.observe(e);
  });

  // ---------- Traço vivo: troca o "seed" dos filtros para as bordas das letras tremularem ----------
  var intervalo = (window.SITE_CONFIG || {}).intervaloTracoVivo;
  if (intervalo == null) intervalo = 140;
  var ruidos = document.querySelectorAll('[data-aspero]');
  // no celular e no tablet as bordas ficam ásperas, mas paradas (economiza bateria)
  var telaDeToque = window.matchMedia('(max-width: 55.99rem), (pointer: coarse)').matches;
  if (intervalo > 0 && ruidos.length && !telaDeToque) {
    var quadro = 0;
    setInterval(function () {
      if (document.hidden) return; // não gasta nada com a aba em segundo plano
      quadro = (quadro + 1) % 6;   // poucos quadros que se repetem, como animação desenhada à mão
      ruidos.forEach(function (r, i) { r.setAttribute('seed', String(quadro * 7 + i * 3 + 1)); });
    }, intervalo);
  }

  // Abertura: começa quando as fontes carregam (no máximo 1,2 s de espera),
  // para o nome não trocar de fonte no meio da animação.
  var comecou = false;
  function comecar() {
    if (comecou) return;
    comecou = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { raiz.classList.add('abertura-pronta'); });
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(comecar);
  setTimeout(comecar, 1200);
})();
