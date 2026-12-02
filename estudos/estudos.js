/**
 * CADERNO DE ESTUDOS — lógica da página.
 * O plano vem de plano.js; o progresso fica no localStorage deste navegador.
 * Para testar outra data: estudos/?hoje=2027-01-15
 */
(function () {
  'use strict';

  const P = window.PLANO;
  const CHAVE = 'caderno-estudos-confef-v1';
  const ESTUDO_FASES = ['f1']; // semanas de conteúdo novo: geram revisões espaçadas
  const INTERVALOS_REVISAO = [1, 7, 30];
  const ULTIMO_DIA_REVISAO = '2027-03-04';

  /* ------------------------------------------------------------------ datas */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  const paraData = (s) => new Date(s + 'T12:00:00');
  const somaDias = (s, n) => { const dt = paraData(s); dt.setDate(dt.getDate() + n); return iso(dt); };
  const difDias = (a, b) => Math.round((paraData(b) - paraData(a)) / 864e5);
  const DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const curta = (s) => { const [, m, d] = s.split('-'); return `${d}/${m}`; };
  const comSemana = (s) => `${DIAS_CURTOS[paraData(s).getDay()]} ${curta(s)}`;
  const porExtenso = (s) => { const dt = paraData(s); return `${DIAS_SEMANA[dt.getDay()]}, ${dt.getDate()} de ${MESES[dt.getMonth()]}`; };

  function hoje() {
    const p = new URLSearchParams(location.search).get('hoje');
    if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
    return iso(new Date());
  }
  let HOJE = hoje();

  /* ------------------------------------------------------------------ plano */
  const DIAS = P.SEMANAS.flatMap((s) => s.dias);
  const DIA = Object.fromEntries(DIAS.map((d) => [d.data, d]));
  const SEMANA = Object.fromEntries(P.SEMANAS.map((s) => [s.n, s]));
  const INICIO = DIAS[0].data;
  const FIM = DIAS[DIAS.length - 1].data;
  const SEM_ESTUDO = ['folga', 'desc', 'prova'];
  const ehDiaDeEstudo = (d) => !d.disc.every((x) => SEM_ESTUDO.includes(x));
  const faseDe = (s) => P.FASES.find((f) => f.id === s.fase);
  const inicioSemana = (s) => s.dias[0].data;
  const fimSemana = (s) => s.dias[s.dias.length - 1].data;
  function semanaAtual() {
    if (HOJE < INICIO) return P.SEMANAS[0];
    if (HOJE > FIM) return P.SEMANAS[P.SEMANAS.length - 1];
    return SEMANA[DIA[HOJE].semana];
  }

  const QDISC = [
    { id: 'b1', nome: 'Bloco 1 · Comunicação pública', area: 'esp' },
    { id: 'b2', nome: 'Bloco 2 · Digital e monitoramento', area: 'esp' },
    { id: 'b3', nome: 'Bloco 3 · Ética, direitos, acessibilidade', area: 'esp' },
    { id: 'b4', nome: 'Bloco 4 · Produção de conteúdo', area: 'esp' },
    { id: 'b5', nome: 'Bloco 5 · Gestão editorial', area: 'esp' },
    { id: 'b6', nome: 'Bloco 6 · Assessoria', area: 'esp' },
    { id: 'compl', nome: 'Legislação (complementares)', area: 'comp' },
    { id: 'port', nome: 'Língua Portuguesa', area: 'bas' },
    { id: 'rlm', nome: 'Raciocínio Lógico e Matemática', area: 'bas' },
    { id: 'info', nome: 'Informática', area: 'bas' },
    { id: 'misto', nome: 'Misto / simulado', area: null },
  ];
  const QNOME = Object.fromEntries(QDISC.map((q) => [q.id, q.nome]));
  const AREA = Object.fromEntries(P.PROVA_AREAS.map((a) => [a.id, a]));
  const pisoDe = (areaId) => (areaId ? AREA[areaId].minimo / AREA[areaId].itens : null);

  const MOTIVOS = [
    'Não sabia o conteúdo',
    'Confundi conceitos parecidos',
    'Pegadinha da banca (troca de palavra)',
    'Palavra absoluta (sempre, nunca, somente)',
    'Leitura apressada do item ou do comando',
    'Letra da lei: detalhe, prazo ou número',
    'Chutei sem segurança',
  ];

  const CRITERIOS_REDACAO = [
    'Introdução com tese clara',
    'Dois parágrafos de desenvolvimento (conceito, exemplo, base legal)',
    'Conclusão com proposta',
    'Entre 20 e 30 linhas',
    'Visão institucional, não de redação de jornal',
    'Dentro do tempo (até 70 min com rascunho)',
    'Sem nenhuma marca de identificação',
  ];

  /* ------------------------------------------------------------------ estado */
  const NOVO = () => ({
    v: 1, dias: {}, topicos: {}, revisoes: {}, questoes: [], erros: [], redacoes: [], simulados: [],
    checklist: {}, cronometro: { inicio: null, acumulado: 0 },
  });
  function carregar() {
    try {
      const bruto = JSON.parse(localStorage.getItem(CHAVE));
      return bruto && bruto.v === 1 ? Object.assign(NOVO(), bruto) : NOVO();
    } catch (e) { return NOVO(); }
  }
  let st = carregar();
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(st)); }
    catch (e) { avisar('Não consegui salvar neste navegador. Exporte um backup.'); }
  }
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ------------------------------------------------------------------ util */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
  const fmtH = (h) => {
    const t = Math.round(h * 60); const hh = Math.floor(t / 60); const mm = t % 60;
    return mm ? `${hh}h${pad(mm)}` : `${hh}h`;
  };
  const pct = (x) => (x == null || !Number.isFinite(x) ? '–' : `${Math.round(x * 100)}%`);
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);

  let timerAviso;
  function avisar(msg) {
    const el = $('#aviso'); el.textContent = msg; el.hidden = false;
    clearTimeout(timerAviso); timerAviso = setTimeout(() => { el.hidden = true; }, 2600);
  }

  /* ------------------------------------------------------------------ cálculos */
  const reg = (data) => st.dias[data] || {};
  function horasDo(data) {
    const r = reg(data);
    if (r.horas != null && r.horas !== '') return num(r.horas);
    return r.feito && DIA[data] ? DIA[data].horas : 0;
  }
  const feito = (data) => !!reg(data).feito;

  function statsSemana(s) {
    const a = inicioSemana(s), b = fimSemana(s);
    const estudo = s.dias.filter(ehDiaDeEstudo);
    const horasMeta = s.dias.reduce((t, d) => t + d.horas, 0);
    let horas = 0;
    for (let x = a; x <= b; x = somaDias(x, 1)) horas += horasDo(x);
    const q = st.questoes.filter((r) => r.data >= a && r.data <= b).reduce((t, r) => t + r.c + r.e + r.b, 0);
    const red = st.redacoes.filter((r) => r.data >= a && r.data <= b).length
      + st.simulados.filter((r) => r.data >= a && r.data <= b && r.disc != null && r.disc !== '').length;
    return {
      horas, horasMeta, q, metaQ: s.metaQ, red, metaRed: s.metaRed,
      feitos: estudo.filter((d) => feito(d.data)).length, totalDias: estudo.length,
    };
  }

  function atrasados() {
    return DIAS.filter((d) => d.data < HOJE && ehDiaDeEstudo(d) && !feito(d.data));
  }

  function sequencia() {
    let n = 0;
    for (let x = HOJE; x >= INICIO; x = somaDias(x, -1)) {
      const d = DIA[x];
      const fez = feito(x) || horasDo(x) > 0;
      if (fez) { n++; continue; }
      if (x === HOJE) continue;
      if (d && !ehDiaDeEstudo(d)) continue;
      break;
    }
    return n;
  }

  function todasRevisoes() {
    const lista = [];
    DIAS.forEach((d) => {
      const s = SEMANA[d.semana];
      if (!ESTUDO_FASES.includes(s.fase) || !feito(d.data)) return;
      const disc = d.disc.filter((x) => P.DISC[x] && P.DISC[x].estudo);
      if (!disc.length) return;
      const base = reg(d.data).feitoEm && reg(d.data).feitoEm > d.data ? reg(d.data).feitoEm : d.data;
      INTERVALOS_REVISAO.forEach((n) => {
        const quando = somaDias(base, n);
        if (quando > ULTIMO_DIA_REVISAO) return;
        const id = `${d.data}|${n}`;
        lista.push({ id, quando, n, origem: d, feita: !!st.revisoes[id] });
      });
    });
    return lista.sort((x, y) => (x.quando < y.quando ? -1 : x.quando > y.quando ? 1 : x.n - y.n));
  }

  function desempenho(filtro) {
    const grupos = {};
    st.questoes.filter(filtro || (() => true)).forEach((r) => {
      const g = grupos[r.disc] || (grupos[r.disc] = { c: 0, e: 0, b: 0 });
      g.c += r.c; g.e += r.e; g.b += r.b;
    });
    return grupos;
  }
  const somaGrupo = (lista) => lista.reduce((t, g) => ({ c: t.c + g.c, e: t.e + g.e, b: t.b + g.b }), { c: 0, e: 0, b: 0 });
  const liquido = (g) => { const tot = g.c + g.e + g.b; return tot ? (g.c - g.e) / tot : null; };
  const acerto = (g) => (g.c + g.e ? g.c / (g.c + g.e) : null);

  function progressoEdital() {
    let vistos = 0, total = 0, pontos = 0;
    P.EDITAL.forEach((dsc) => dsc.topicos.forEach((_, i) => {
      const v = st.topicos[`${dsc.id}-${i}`] || 0;
      total++; pontos += v; if (v > 0) vistos++;
    }));
    return { vistos, total, pontos, maximo: total * 3 };
  }

  /* ------------------------------------------------------------------ peças */
  const chips = (disc) => disc.map((x) => `<span class="chip chip--${x}">${esc(P.DISC[x] ? P.DISC[x].curto : x)}</span>`).join(' ');

  function barra(valor, meta, max) {
    const m = max || Math.max(meta || 0, valor, 1);
    const w = Math.min(100, (valor / m) * 100);
    const marca = meta && max ? `<span class="barra__meta" style="left:${Math.min(100, (meta / m) * 100)}%"></span>` : '';
    return `<div class="barra" aria-hidden="true"><span class="barra__cheio" style="width:${w}%"></span>${marca}</div>`;
  }

  function estado(tipo, texto) { return `<span class="estado estado--${tipo}">${esc(texto)}</span>`; }

  function indicador(rotulo, valor, sufixo, nota, barraHtml) {
    return `<div class="indicador">
      <span class="indicador__rotulo">${rotulo}</span>
      <span class="indicador__valor">${valor}${sufixo ? ` <small>${sufixo}</small>` : ''}</span>
      ${barraHtml || ''}
      <p class="indicador__nota">${nota || ''}</p>
    </div>`;
  }

  function linhaTarefa(d, opcoes = {}) {
    const r = reg(d.data);
    const estudo = ehDiaDeEstudo(d);
    const classes = ['tarefa'];
    if (r.feito) classes.push('tarefa--feita');
    if (d.data === HOJE) classes.push('tarefa--hoje');
    if (estudo && !r.feito && d.data < HOJE) classes.push('tarefa--atrasada');
    if (!estudo) classes.push('tarefa--leve');
    const marca = estudo
      ? `<label class="marcar tarefa__marca"><input type="checkbox" data-acao="dia-feito" data-data="${d.data}" ${r.feito ? 'checked' : ''}><span></span><span class="sr-only">Marcar ${comSemana(d.data)} como feito</span></label>`
      : `<span class="tarefa__marca" aria-hidden="true" style="width:1.6rem;text-align:center;color:var(--cor-ok)">${d.disc.includes('prova') ? '★' : '☾'}</span>`;
    const horas = estudo
      ? `<label>Horas feitas <input type="number" min="0" max="16" step="0.25" inputmode="decimal" data-acao="dia-horas" data-data="${d.data}" value="${r.horas != null ? esc(r.horas) : ''}" placeholder="${d.horas}"></label><span>meta ${fmtH(d.horas)}</span>`
      : '';
    return `<div class="${classes.join(' ')}">
      ${marca}
      <div class="tarefa__topo"><span class="tarefa__data">${opcoes.semData ? '' : comSemana(d.data)}</span> ${chips(d.disc)}</div>
      <p class="tarefa__texto" style="grid-column:2">${esc(d.texto)}</p>
      ${horas ? `<div class="tarefa__extra">${horas}</div>` : ''}
    </div>`;
  }

  /* ---------- gráfico de barras vertical: horas por semana (meta ao fundo, feito na frente) */
  function graficoHoras() {
    const W = 540, H = 230, mE = 34, mB = 26, mT = 12;
    const dados = P.SEMANAS.map((s) => ({ s, ...statsSemana(s) }));
    const max = Math.ceil(Math.max(...dados.map((x) => Math.max(x.horasMeta, x.horas)), 18) / 5) * 5;
    const larg = (W - mE) / dados.length;
    const bw = Math.min(28, larg - 6);
    const y = (v) => mT + (H - mT - mB) * (1 - v / max);
    let grade = '';
    for (let v = 0; v <= max; v += 5) grade += `<line class="${v ? 'grade-linha' : 'eixo'}" x1="${mE}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${mE - 6}" y="${y(v) + 4}" text-anchor="end">${v}h</text>`;
    const barras = dados.map((x, i) => {
      const cx = mE + larg * i + larg / 2;
      const x0 = cx - bw / 2;
      const atual = HOJE >= inicioSemana(x.s) && HOJE <= fimSemana(x.s);
      const dica = `<strong>${esc(x.s.titulo)}</strong> (${esc(x.s.periodo)})<br>Feito: ${fmtH(x.horas)} de ${fmtH(x.horasMeta)}`;
      const hMeta = y(0) - y(x.horasMeta);
      const hFeito = Math.max(0, y(0) - y(x.horas));
      return `<g>
        <rect class="barra-dado--futura" x="${x0}" y="${y(x.horasMeta)}" width="${bw}" height="${hMeta}" rx="3"/>
        ${hFeito > 0 ? `<rect class="barra-dado" x="${x0}" y="${y(x.horas)}" width="${bw}" height="${hFeito}" rx="3"/>` : ''}
        <text x="${cx}" y="${H - 8}" text-anchor="middle" ${atual ? 'style="fill:var(--cor-carmim);font-weight:800"' : ''}>S${x.s.n}</text>
        <rect class="alvo" x="${mE + larg * i}" y="${mT}" width="${larg}" height="${H - mT - mB}" data-dica="${esc(dica)}" tabindex="0" aria-label="${esc(x.s.titulo)}: ${fmtH(x.horas)} de ${fmtH(x.horasMeta)}"/>
      </g>`;
    }).join('');
    return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Horas estudadas por semana, comparadas à meta">${grade}${barras}</svg>
      <div class="legenda"><span><i></i>Horas feitas</span><span><i class="futuro"></i>Meta da semana</span></div>`;
  }

  /* ---------- gráfico de barras horizontal: aproveitamento líquido por disciplina */
  function graficoDesempenho(grupos) {
    const linhas = QDISC.filter((q) => q.id !== 'misto' && grupos[q.id]);
    if (!linhas.length) return '<p class="vazio">Registre questões para ver o aproveitamento por disciplina.</p>';
    const W = 900, rot = 260, mD = 60, alt = 32, H = linhas.length * alt + 26;
    const x = (v) => rot + (W - rot - mD) * ((v + 1) / 2); // escala de −100% a +100%
    let grade = '';
    [-1, -0.5, 0, 0.5, 1].forEach((v) => {
      grade += `<line class="${v === 0 ? 'eixo' : 'grade-linha'}" x1="${x(v)}" x2="${x(v)}" y1="0" y2="${H - 20}"/><text x="${x(v)}" y="${H - 6}" text-anchor="middle">${Math.round(v * 100)}%</text>`;
    });
    const corpo = linhas.map((q, i) => {
      const g = grupos[q.id]; const l = liquido(g); const tot = g.c + g.e + g.b;
      const y0 = i * alt + 6; const bh = 16;
      const xa = Math.min(x(0), x(l)); const w = Math.max(2, Math.abs(x(l) - x(0)));
      const piso = pisoDe(q.area);
      const meta = q.area === 'esp' ? P.META_ESP : null;
      const dica = `<strong>${esc(q.nome)}</strong><br>${tot} itens · ${g.c} certos, ${g.e} errados, ${g.b} em branco<br>Líquido: ${pct(l)} · acerto: ${pct(acerto(g))}`;
      return `<g>
        <text x="${rot - 10}" y="${y0 + 12}" text-anchor="end" style="fill:var(--cor-tinta)">${esc(q.nome)}</text>
        <rect class="barra-dado" x="${xa}" y="${y0}" width="${w}" height="${bh}" rx="3"/>
        <text class="rotulo-valor" x="${l >= 0 ? x(l) + 6 : x(l) - 6}" y="${y0 + 12}" text-anchor="${l >= 0 ? 'start' : 'end'}">${pct(l)}</text>
        ${piso != null ? `<line class="marca-meta" x1="${x(piso)}" x2="${x(piso)}" y1="${y0 - 3}" y2="${y0 + bh + 3}" style="stroke-dasharray:3 2"/>` : ''}
        ${meta != null ? `<line class="marca-meta" x1="${x(meta)}" x2="${x(meta)}" y1="${y0 - 3}" y2="${y0 + bh + 3}"/>` : ''}
        <rect class="alvo" x="0" y="${y0 - 6}" width="${W}" height="${alt}" data-dica="${esc(dica)}" tabindex="0" aria-label="${esc(q.nome)}: líquido ${pct(l)}"/>
      </g>`;
    }).join('');
    return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Aproveitamento líquido por disciplina">${grade}${corpo}</svg>
      <div class="legenda"><span><i></i>Aproveitamento líquido (certos − errados) ÷ itens</span><span><i class="meta" style="background:repeating-linear-gradient(var(--cor-ouro-escuro) 0 3px, transparent 3px 5px)"></i>Nota mínima do edital</span><span><i class="meta"></i>Meta de 70% nos específicos</span></div>`;
  }

  /* ================================================================== ABAS */

  /* ---------------------------------------------------------------- HOJE */
  function renderPainel() {
    const s = semanaAtual();
    const ss = statsSemana(s);
    const fase = faseDe(s);
    const dHoje = DIA[HOJE];
    const amanha = DIA[somaDias(HOJE, 1)];
    const atras = atrasados();
    const revs = todasRevisoes().filter((r) => !r.feita && r.quando <= HOJE);
    const ed = progressoEdital();
    const grupos = desempenho();
    const gEsp = somaGrupo(QDISC.filter((q) => q.area === 'esp').map((q) => grupos[q.id]).filter(Boolean));
    const gTot = somaGrupo(Object.values(grupos));
    const passados = DIAS.filter((d) => d.data <= HOJE && ehDiaDeEstudo(d));
    const feitosPass = passados.filter((d) => feito(d.data)).length;
    const seq = sequencia();
    const prox = P.DATAS.filter((x) => (x.fim || x.data) >= HOJE).slice(0, 4);

    let blocoHoje;
    if (HOJE < INICIO) blocoHoje = `<p>O plano começa em ${porExtenso(INICIO)}.</p>`;
    else if (HOJE > FIM) blocoHoje = '<p>A prova já passou. Confira as datas de gabarito e resultados na aba Estratégia.</p>';
    else blocoHoje = linhaTarefa(dHoje, { semData: true });

    const alertaAtraso = atras.length
      ? `<div class="folha"><h3>${plural(atras.length, 'dia atrasado', 'dias atrasados')}</h3>
          <p class="texto-suave pequeno" style="margin-bottom:.6rem">Reponha no próximo dia leve (domingo ou sábado depois das questões). Se já fez, é só marcar.</p>
          ${atras.slice(-5).reverse().map((d) => linhaTarefa(d)).join('')}
          ${atras.length > 5 ? `<p class="pequeno texto-suave">E mais ${atras.length - 5} no Cronograma.</p>` : ''}
        </div>`
      : '';

    $('#aba-painel').innerHTML = `
      <div class="grade grade--hoje">
        <div class="pilha">
          <div class="folha">
            <div class="secao-titulo"><h2>Hoje, <em>${porExtenso(HOJE)}</em></h2>
              <p>${esc(fase.nome)} · ${esc(s.titulo)}${s.reduzida ? ` · carga reduzida (${esc(s.reduzida)})` : ''}</p></div>
            ${blocoHoje}
            ${amanha ? `<p class="pequeno texto-suave" style="margin-top:.8rem"><strong>Amanhã:</strong> ${chips(amanha.disc)} ${esc(amanha.texto)}</p>` : ''}
          </div>
          ${revs.length ? `<div class="folha"><h3>Revisões para hoje</h3>
            <p class="texto-suave pequeno">Revisão espaçada: 1, 7 e 30 dias depois de estudar. 15 a 20 minutos cada, com resumo e questões rápidas.</p>
            <ul class="lista">${revs.slice(0, 8).map(itemRevisao).join('')}</ul>
            ${revs.length > 8 ? `<p class="pequeno texto-suave">E mais ${revs.length - 8} na aba Revisões.</p>` : ''}</div>` : ''}
          ${alertaAtraso}
        </div>
        <div class="pilha">
          <div class="folha folha--vinho cronometro">
            <h3 style="margin:0">Cronômetro</h3>
            <span class="cronometro__tempo" id="crono-tempo">00:00:00</span>
            <div class="cronometro__acoes">
              <button class="botao botao--ouro" data-acao="crono-alternar" id="crono-botao">Começar</button>
              <button class="botao botao--claro" data-acao="crono-registrar">Registrar no dia</button>
              <button class="botao botao--claro" data-acao="crono-zerar">Zerar</button>
            </div>
            <p class="pequeno texto-suave">Sugestão: blocos de 50 min com 10 min de pausa. "Registrar" soma o tempo às horas de hoje.</p>
          </div>
          <div class="folha">
            <h3>Foco da semana</h3>
            <ul class="lista lista--marcadores">${s.foco.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>

      <section aria-labelledby="t-ind">
        <div class="secao-titulo"><h2 id="t-ind">Como você <em>está indo</em></h2><p>Atualiza sozinho conforme você marca e registra</p></div>
        <div class="indicadores">
          ${indicador('Cronograma em dia', `${feitosPass}<small> / ${passados.length}</small>`, '', atras.length ? estado('alerta', `${plural(atras.length, 'dia atrasado', 'dias atrasados')}`) : estado('ok', 'Em dia'), barra(feitosPass, passados.length, passados.length || 1))}
          ${indicador('Horas nesta semana', fmtH(ss.horas), `de ${fmtH(ss.horasMeta)}`, ss.horas >= ss.horasMeta ? estado('ok', 'Meta batida') : `Faltam ${fmtH(Math.max(0, ss.horasMeta - ss.horas))}`, barra(ss.horas, ss.horasMeta, Math.max(ss.horasMeta, ss.horas)))}
          ${indicador('Questões nesta semana', ss.q, ss.metaQ ? `de ${ss.metaQ}` : '', ss.metaQ ? (ss.q >= ss.metaQ ? estado('ok', 'Meta batida') : `Faltam ${ss.metaQ - ss.q}`) : 'Semana de revisão leve', ss.metaQ ? barra(ss.q, ss.metaQ, Math.max(ss.metaQ, ss.q)) : '')}
          ${indicador('Líquido nos específicos', pct(liquido(gEsp)), '', liquido(gEsp) == null ? 'Sem questões registradas' : liquido(gEsp) >= P.META_ESP ? estado('ok', 'Na meta de 70%') : estado('alerta', 'Meta: 70% até o Simulado 2'), liquido(gEsp) != null ? barra(Math.max(0, liquido(gEsp)), P.META_ESP, 1) : '')}
          ${indicador('Líquido geral', pct(liquido(gTot)), '', `${gTot.c + gTot.e + gTot.b} itens resolvidos no total`)}
          ${indicador('Edital visto', pct(ed.vistos / ed.total), '', `${ed.vistos} de ${ed.total} tópicos com pelo menos teoria`, barra(ed.vistos, null, ed.total))}
          ${indicador('Redações nesta semana', ss.red, `de ${ss.metaRed}`, `${st.redacoes.length} no total`, barra(ss.red, ss.metaRed, Math.max(ss.metaRed, ss.red)))}
          ${indicador('Sequência', seq, seq === 1 ? 'dia' : 'dias', 'Dias seguidos estudando (folgas do plano não quebram)')}
        </div>
      </section>

      <div class="grade grade--2">
        <section class="folha" aria-labelledby="t-horas">
          <h3 id="t-horas">Horas por semana</h3>
          ${graficoHoras()}
          <p class="pequeno texto-suave" style="margin-top:.5rem">Total: ${fmtH(P.SEMANAS.reduce((t, x) => t + statsSemana(x).horas, 0))} de ${fmtH(DIAS.reduce((t, d) => t + d.horas, 0))} planejadas.</p>
        </section>
        <section class="folha" aria-labelledby="t-datas">
          <h3 id="t-datas">Próximas datas</h3>
          <ul class="lista">${prox.map(itemData).join('') || '<li>Nenhuma data pela frente.</li>'}</ul>
        </section>
      </div>`;
    atualizarCronometro();
  }

  function itemData(x) {
    const falta = difDias(HOJE, x.data);
    const quando = x.fim ? `${curta(x.data)} a ${curta(x.fim)}` : curta(x.data);
    let rel = '';
    if (x.data <= HOJE && x.fim && x.fim >= HOJE) rel = estado('alerta', x.fim === HOJE ? 'Termina hoje' : `Até ${curta(x.fim)}`);
    else if (falta === 0) rel = estado('alerta', 'Hoje');
    else if (falta > 0) rel = `<span class="pequeno texto-suave">em ${plural(falta, 'dia', 'dias')}</span>`;
    else rel = estado('neutro', 'Passou');
    return `<li style="display:flex;justify-content:space-between;gap:1rem;align-items:baseline">
      <span><strong class="pequeno" style="color:var(--cor-vinho)">${quando}</strong> ${x.destaque ? '<span class="etiqueta">Prova</span> ' : ''}${esc(x.texto)}</span>${rel}</li>`;
  }

  function itemRevisao(r) {
    const n = r.n === 1 ? '1º' : r.n === 7 ? '2º' : '3º';
    return `<li class="tarefa" style="padding:.6rem 0">
      <label class="marcar tarefa__marca"><input type="checkbox" data-acao="revisao" data-id="${r.id}" ${r.feita ? 'checked' : ''}><span></span><span class="sr-only">Revisão feita</span></label>
      <div class="tarefa__topo"><span class="tarefa__data">${comSemana(r.quando)}</span> ${chips(r.origem.disc.filter((x) => P.DISC[x] && P.DISC[x].estudo))} <span class="pequeno texto-suave">${n} giro · estudado em ${curta(r.origem.data)}</span>${r.quando < HOJE && !r.feita ? ' ' + estado('alerta', 'atrasada') : ''}</div>
      <p class="tarefa__texto" style="grid-column:2">${esc(r.origem.texto)}</p>
    </li>`;
  }

  /* ---------------------------------------------------------------- CRONOGRAMA */
  function renderCronograma() {
    const atual = semanaAtual();
    const html = P.FASES.map((f) => {
      const semanas = P.SEMANAS.filter((s) => s.fase === f.id);
      return `<section class="fase" aria-labelledby="fase-${f.id}">
        <div class="fase__cabeca"><span class="colchete">${esc(f.periodo)}</span><h2 id="fase-${f.id}">${esc(f.nome)}</h2><p class="intro">${esc(f.resumo)}</p></div>
        ${semanas.map((s) => {
          const x = statsSemana(s);
          const eAtual = s === atual;
          const passou = fimSemana(s) < HOJE;
          const completa = x.feitos === x.totalDias;
          const selo = completa ? estado('ok', 'Semana concluída') : passou ? estado('alerta', `${x.totalDias - x.feitos} pendente(s)`) : eAtual ? '<span class="etiqueta etiqueta--ouro">Esta semana</span>' : '';
          return `<details class="folha semana ${eAtual ? 'semana--atual' : ''}" ${eAtual ? 'open' : ''} id="semana-${s.n}">
            <summary>
              <div class="semana__linha"><span class="semana__titulo">${esc(s.titulo)} <span class="pequeno texto-suave">· ${esc(s.periodo)}</span></span><span>${selo}</span></div>
              <div class="semana__linha pequeno texto-suave"><span>${x.feitos}/${x.totalDias} dias · ${fmtH(x.horas)} de ${fmtH(x.horasMeta)}${s.reduzida ? ` · carga reduzida (${esc(s.reduzida)})` : ''}</span></div>
              ${barra(x.feitos, null, x.totalDias)}
            </summary>
            <div class="semana__corpo">
              <div><p class="pequeno" style="font-weight:700;color:var(--cor-vinho);margin-bottom:.3rem">Metas da semana</p>
                <ul class="lista lista--marcadores">${s.foco.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
              <div class="metas-semana">
                ${metaMini('Dias de estudo', x.feitos, x.totalDias)}
                ${metaMini('Horas', x.horas, x.horasMeta, fmtH)}
                ${x.metaQ ? metaMini('Questões', x.q, x.metaQ) : ''}
                ${metaMini('Redações', x.red, x.metaRed)}
              </div>
              <div>${s.dias.map((d) => linhaTarefa(d)).join('')}</div>
            </div>
          </details>`;
        }).join('')}
      </section>`;
    }).join('');
    $('#aba-cronograma').innerHTML = `
      <div><div class="secao-titulo"><h2>Cronograma <em>dia a dia</em></h2><p>02/12/2026 a 07/03/2027 · cerca de 17 h por semana</p></div>
      <p class="intro">Marque cada dia ao terminar e, se quiser, anote as horas reais (sem anotar, conta a meta do dia). Nas semanas de Natal, virada de ano e Carnaval a carga já está reduzida para cerca de 70%.</p></div>
      ${html}`;
  }
  function metaMini(rotulo, v, meta, f) {
    const fmt = f || ((n) => n);
    return `<div><span class="indicador__rotulo">${rotulo}</span><div><strong style="font-family:var(--fonte-nome);font-size:1.4rem;color:var(--cor-vinho)">${fmt(v)}</strong> <span class="pequeno texto-suave">/ ${fmt(meta)}</span></div>${barra(v, meta, Math.max(meta, v) || 1)}</div>`;
  }

  /* ---------------------------------------------------------------- EDITAL */
  const NIVEIS = ['Não vi', 'Teoria', 'Questões', 'Revisado'];
  function renderEdital() {
    const ed = progressoEdital();
    const areas = [
      { id: 'bas', nome: 'Conhecimentos básicos', itens: 40 },
      { id: 'comp', nome: 'Conhecimentos complementares', itens: 30 },
      { id: 'esp', nome: 'Conhecimentos específicos', itens: 50 },
    ];
    $('#aba-edital').innerHTML = `
      <div><div class="secao-titulo"><h2>Conteúdo do <em>edital</em></h2><p>Item 18 · 120 itens Certo/Errado</p></div>
        <p class="intro">Marque em que ponto está cada tópico. O objetivo é chegar a <strong>Revisado</strong> em tudo antes do Simulado 2 (27/02). LAI e LGPD aparecem duas vezes: estude a fundo uma vez e reaproveite.</p>
        <div class="indicadores" style="margin-top:1rem">
          ${indicador('Tópicos vistos', `${ed.vistos}<small> / ${ed.total}</small>`, '', 'Pelo menos a teoria', barra(ed.vistos, null, ed.total))}
          ${indicador('Domínio do edital', pct(ed.pontos / ed.maximo), '', 'Teoria = 1, questões = 2, revisado = 3', barra(ed.pontos, null, ed.maximo))}
        </div>
        <p class="legenda-niveis" style="margin-top:1rem"><span><strong>Não vi</strong> ainda não estudei</span><span><strong>Teoria</strong> li e resumi</span><span><strong>Questões</strong> fiz questões do tópico</span><span><strong>Revisado</strong> revisei e acerto com segurança</span></p>
      </div>
      ${areas.map((a) => `<section aria-labelledby="area-${a.id}">
        <div class="secao-titulo"><h2 id="area-${a.id}" style="font-size:1.7rem">${a.nome}</h2><p>${a.itens} itens · mínimo ${AREA[a.id].minimo} pontos líquidos</p></div>
        <div class="grade">${P.EDITAL.filter((dsc) => dsc.area === a.id).map(cartaoDisciplina).join('')}</div>
      </section>`).join('')}`;
  }
  function cartaoDisciplina(dsc) {
    const vals = dsc.topicos.map((_, i) => st.topicos[`${dsc.id}-${i}`] || 0);
    const pontos = vals.reduce((t, v) => t + v, 0);
    return `<div class="folha disciplina">
      <div class="disciplina__cabeca"><h3 style="margin:0">${esc(dsc.nome)}</h3>
        <span class="pequeno texto-suave">${dsc.forte ? '<span class="etiqueta etiqueta--ouro">Sua área forte</span> ' : ''}${vals.filter((v) => v > 0).length}/${vals.length} vistos · ${pct(pontos / (vals.length * 3))}</span></div>
      ${barra(pontos, null, vals.length * 3)}
      <div>${dsc.topicos.map((t, i) => `<div class="topico"><span>${esc(t)}</span>
        <span class="niveis" role="group" aria-label="Situação do tópico">${NIVEIS.map((n, v) => `<button type="button" data-acao="topico" data-id="${dsc.id}-${i}" data-v="${v}" aria-pressed="${vals[i] === v}">${n}</button>`).join('')}</span></div>`).join('')}</div>
    </div>`;
  }

  /* ---------------------------------------------------------------- REVISÕES */
  function renderRevisoes() {
    const todas = todasRevisoes();
    const pend = todas.filter((r) => !r.feita);
    const grupos = [
      { t: 'Atrasadas', l: pend.filter((r) => r.quando < HOJE) },
      { t: 'Hoje', l: pend.filter((r) => r.quando === HOJE) },
      { t: 'Próximos 7 dias', l: pend.filter((r) => r.quando > HOJE && r.quando <= somaDias(HOJE, 7)) },
      { t: 'Mais adiante', l: pend.filter((r) => r.quando > somaDias(HOJE, 7)) },
    ];
    const feitas = todas.filter((r) => r.feita);
    $('#aba-revisoes').innerHTML = `
      <div><div class="secao-titulo"><h2>Revisão <em>espaçada</em></h2><p>1, 7 e 30 dias depois de estudar</p></div>
        <p class="intro">Cada dia de conteúdo novo marcado como feito na primeira passada (Fase 1) gera três revisões automáticas. Revisar é rápido: releia o resumo, refaça 5 a 10 questões do tema e confira o caderno de erros. Revisões que cairiam depois de 04/03 ficam de fora: a reta final já é revisão.</p>
        <div class="indicadores" style="margin-top:1rem">
          ${indicador('Revisões feitas', `${feitas.length}<small> / ${todas.length}</small>`, '', 'Geradas até agora', barra(feitas.length, null, todas.length || 1))}
          ${indicador('Para hoje', grupos[1].l.length, '', grupos[0].l.length ? estado('alerta', `${grupos[0].l.length} atrasada(s)`) : estado('ok', 'Nada atrasado'))}
        </div>
      </div>
      ${todas.length ? grupos.filter((g) => g.l.length).map((g) => `<div class="folha"><h3>${g.t} <span class="pequeno texto-suave">(${g.l.length})</span></h3><ul class="lista">${g.l.map(itemRevisao).join('')}</ul></div>`).join('')
        : '<div class="folha"><p class="vazio">As revisões aparecem aqui quando você marcar os primeiros dias de estudo da Fase 1 (a partir de 07/12).</p></div>'}
      ${feitas.length ? `<details class="folha"><summary class="pequeno" style="cursor:pointer;font-weight:700">Ver revisões já feitas (${feitas.length})</summary><ul class="lista" style="margin-top:.6rem">${feitas.slice().reverse().map(itemRevisao).join('')}</ul></details>` : ''}`;
  }

  /* ---------------------------------------------------------------- QUESTÕES */
  const opcoesDisc = (sel) => QDISC.map((q) => `<option value="${q.id}" ${q.id === sel ? 'selected' : ''}>${esc(q.nome)}</option>`).join('');
  function renderQuestoes() {
    const grupos = desempenho();
    const total = somaGrupo(Object.values(grupos));
    const recentes = st.questoes.slice().sort((a, b) => (a.data < b.data ? 1 : -1));
    const fracas = QDISC.filter((q) => grupos[q.id] && q.id !== 'misto' && (grupos[q.id].c + grupos[q.id].e + grupos[q.id].b) >= 10)
      .map((q) => ({ q, l: liquido(grupos[q.id]), a: acerto(grupos[q.id]) }))
      .sort((x, y) => x.l - y.l);
    const chute = fracas.filter((x) => x.a != null && x.a < 0.6);
    $('#aba-questoes').innerHTML = `
      <div><div class="secao-titulo"><h2>Registro de <em>questões</em></h2><p>Certo/Errado · um erro anula um acerto</p></div>
        <p class="intro">Anote cada bateria. O que importa é o <strong>líquido</strong>: (certos − errados) ÷ itens. Meta do plano: <strong>70% líquido nos específicos</strong> até o Simulado 2.</p></div>

      <form class="folha" id="form-questoes">
        <h3>Nova bateria</h3>
        <div class="formulario">
          <label class="campo"><span>Data</span><input type="date" name="data" value="${HOJE}" required></label>
          <label class="campo"><span>Disciplina</span><select name="disc">${opcoesDisc('b1')}</select></label>
          <label class="campo largo"><span>Assunto (opcional)</span><input type="text" name="assunto" placeholder="Ex.: LAI, prazos de resposta"></label>
          <label class="campo"><span>Certos</span><input type="number" name="c" min="0" value="0" required></label>
          <label class="campo"><span>Errados</span><input type="number" name="e" min="0" value="0" required></label>
          <label class="campo"><span>Em branco</span><input type="number" name="b" min="0" value="0" required></label>
          <label class="campo"><span>Fonte</span><select name="fonte"><option>Quadrix</option><option>Cebraspe</option><option>Outra banca</option><option>Autoral / curso</option></select></label>
          <button class="botao botao--cheio" type="submit">Registrar</button>
        </div>
      </form>

      <section class="folha"><h3>Aproveitamento por disciplina</h3>${graficoDesempenho(grupos)}</section>
      <div class="grade">
        <section class="folha"><h3>Leitura dos números</h3>
          <div class="indicadores" style="margin-bottom:1rem">
            ${indicador('Itens resolvidos', total.c + total.e + total.b, '', `${total.c} certos · ${total.e} errados · ${total.b} em branco`)}
            ${indicador('Líquido geral', pct(liquido(total)), '', `Acerto entre respondidas: ${pct(acerto(total))}`)}
          </div>
          <ul class="lista lista--marcadores">
            ${fracas.length ? `<li><strong>Onde focar:</strong> ${fracas.slice(0, 3).map((x) => `${esc(x.q.nome)} (${pct(x.l)})`).join(', ')}.</li>` : '<li>Com pelo menos 10 itens numa disciplina, aparece aqui onde focar.</li>'}
            ${chute.length ? `<li><strong>Cuidado com o chute</strong> em ${chute.map((x) => esc(x.q.nome)).join(', ')}: seu acerto entre as respondidas está abaixo de 60%. Na dúvida real, deixe em branco.</li>` : ''}
            <li>Com +1 e −1, chutar no escuro tem ganho esperado zero. Marque quando tiver mais de 50% de segurança.</li>
          </ul>
        </section>
      </div>

      <section class="folha"><h3>Histórico</h3>
        ${recentes.length ? `<div class="tabela-rolagem"><table>
          <thead><tr><th>Data</th><th>Disciplina</th><th>Assunto</th><th class="num">C</th><th class="num">E</th><th class="num">B</th><th class="num">Líquido</th><th>Fonte</th><th><span class="sr-only">Ações</span></th></tr></thead>
          <tbody>${recentes.map((r) => `<tr><td>${curta(r.data)}</td><td>${esc(QNOME[r.disc] || r.disc)}</td><td>${esc(r.assunto)}</td><td class="num">${r.c}</td><td class="num">${r.e}</td><td class="num">${r.b}</td><td class="num"><strong>${pct(liquido(r))}</strong></td><td>${esc(r.fonte)}</td><td><button class="botao-link" data-acao="apagar" data-lista="questoes" data-id="${r.id}">Apagar</button></td></tr>`).join('')}</tbody>
        </table></div>` : '<p class="vazio">Nenhuma bateria registrada ainda.</p>'}
      </section>`;
  }

  /* ---------------------------------------------------------------- CADERNO DE ERROS */
  let filtroErros = { disc: '', pend: false };
  function renderErros() {
    const lista = st.erros.filter((r) => (!filtroErros.disc || r.disc === filtroErros.disc) && (!filtroErros.pend || !r.revisado))
      .sort((a, b) => (a.data < b.data ? 1 : -1));
    const porMotivo = {}; st.erros.forEach((r) => { porMotivo[r.motivo] = (porMotivo[r.motivo] || 0) + 1; });
    const porAssunto = {}; st.erros.forEach((r) => { const k = `${QNOME[r.disc] || r.disc}${r.assunto ? ' · ' + r.assunto : ''}`; porAssunto[k] = (porAssunto[k] || 0) + 1; });
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const maxM = Math.max(1, ...Object.values(porMotivo));
    $('#aba-erros').innerHTML = `
      <div><div class="secao-titulo"><h2>Caderno de <em>erros</em></h2><p>${st.erros.length} anotações · ${st.erros.filter((r) => !r.revisado).length} a revisar</p></div>
        <p class="intro">Para cada item errado, escreva a regra correta e por que a afirmação enganou você. Releia no sábado, depois das questões, e marque como revisado quando já não cair na mesma armadilha.</p></div>

      <form class="folha" id="form-erros">
        <h3>Novo erro</h3>
        <div class="formulario">
          <label class="campo"><span>Data</span><input type="date" name="data" value="${HOJE}" required></label>
          <label class="campo"><span>Disciplina</span><select name="disc">${opcoesDisc('b1')}</select></label>
          <label class="campo"><span>Assunto</span><input type="text" name="assunto" placeholder="Ex.: crase"></label>
          <label class="campo"><span>Por que errei</span><select name="motivo">${MOTIVOS.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>
          <label class="campo largo"><span>O que o item dizia</span><textarea name="item" placeholder="Copie ou resuma a afirmação"></textarea></label>
          <label class="campo largo"><span>Regra correta</span><textarea name="regra" required placeholder="O que é certo, com a base legal quando houver"></textarea></label>
          <button class="botao botao--cheio" type="submit">Guardar no caderno</button>
        </div>
      </form>

      <div class="grade grade--2">
        <section class="folha"><h3>Por que você erra</h3>
          ${st.erros.length ? `<ul class="lista">${top(porMotivo).map(([m, n]) => `<li><div style="display:flex;justify-content:space-between;gap:1rem"><span>${esc(m)}</span><strong>${n}</strong></div>${barra(n, null, maxM)}</li>`).join('')}</ul>` : '<p class="vazio">Aparece quando houver erros anotados.</p>'}
        </section>
        <section class="folha"><h3>Assuntos com mais erros</h3>
          <p class="pequeno texto-suave" style="margin-bottom:.4rem">Use esta lista no fim da primeira passada (30/01) e depois do Simulado 1.</p>
          ${st.erros.length ? `<ol class="lista">${top(porAssunto).map(([a, n], i) => `<li><strong>${i + 1}.</strong> ${esc(a)} <span class="pequeno texto-suave">(${n})</span></li>`).join('')}</ol>` : '<p class="vazio">Sem dados ainda.</p>'}
        </section>
      </div>

      <section class="folha">
        <div class="linha-acoes" style="justify-content:space-between;margin-bottom:.6rem">
          <h3 style="margin:0">Anotações</h3>
          <div class="linha-acoes">
            <label class="campo" style="min-width:14rem"><span>Filtrar</span><select data-acao="filtro-erros-disc"><option value="">Todas as disciplinas</option>${opcoesDisc(filtroErros.disc)}</select></label>
            <label class="pequeno"><input type="checkbox" data-acao="filtro-erros-pend" ${filtroErros.pend ? 'checked' : ''}> Só as não revisadas</label>
          </div>
        </div>
        ${lista.length ? `<ul class="lista">${lista.map((r) => `<li class="tarefa ${r.revisado ? 'tarefa--feita' : ''}">
          <label class="marcar tarefa__marca"><input type="checkbox" data-acao="erro-revisado" data-id="${r.id}" ${r.revisado ? 'checked' : ''}><span></span><span class="sr-only">Revisado</span></label>
          <div class="tarefa__topo"><span class="tarefa__data">${curta(r.data)}</span> <span class="chip">${esc(QNOME[r.disc] || r.disc)}</span> ${r.assunto ? `<strong>${esc(r.assunto)}</strong>` : ''} <span class="pequeno texto-suave">· ${esc(r.motivo)}</span></div>
          <div style="grid-column:2">
            ${r.item ? `<p class="texto-suave"><em>“${esc(r.item)}”</em></p>` : ''}
            <p><strong>Regra:</strong> ${esc(r.regra)}</p>
            <button class="botao-link" data-acao="apagar" data-lista="erros" data-id="${r.id}">Apagar</button>
          </div></li>`).join('')}</ul>` : '<p class="vazio">Nada por aqui.</p>'}
      </section>`;
  }

  /* ---------------------------------------------------------------- REDAÇÕES */
  function renderRedacoes() {
    const s = semanaAtual(); const ss = statsSemana(s);
    const feitosTemas = new Set(st.redacoes.map((r) => r.tema));
    const notas = st.redacoes.filter((r) => r.nota !== '' && r.nota != null).map((r) => num(r.nota));
    const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
    const lista = st.redacoes.slice().sort((a, b) => (a.data < b.data ? 1 : -1));
    $('#aba-redacoes').innerHTML = `
      <div><div class="secao-titulo"><h2>Prova <em>discursiva</em></h2><p>10 pontos · 20 a 30 linhas · manuscrita</p></div>
        <p class="intro">Ritmo: 1 texto por semana até 31/01 e 2 por semana a partir de fevereiro, sempre cronometrado e à mão, em folha pautada de 30 linhas. A discursiva só é corrigida para quem fica entre os 33 melhores da ampla concorrência na objetiva.</p>
        <div class="indicadores" style="margin-top:1rem">
          ${indicador('Nesta semana', ss.red, `de ${ss.metaRed}`, ss.red >= ss.metaRed ? estado('ok', 'Meta batida') : 'Inclui redação de simulado', barra(ss.red, ss.metaRed, Math.max(ss.metaRed, ss.red)))}
          ${indicador('Textos escritos', st.redacoes.length, '', `${P.TEMAS_REDACAO.filter((t) => feitosTemas.has(t)).length} de ${P.TEMAS_REDACAO.length} temas treinados`)}
          ${indicador('Média da autoavaliação', media == null ? '–' : media.toFixed(1).replace('.', ','), media == null ? '' : 'de 10', 'Conteúdo, organização e língua')}
        </div>
      </div>

      <div class="grade grade--2">
        <form class="folha" id="form-redacoes">
          <h3>Registrar texto</h3>
          <div class="formulario">
            <label class="campo"><span>Data</span><input type="date" name="data" value="${HOJE}" required></label>
            <label class="campo largo"><span>Tema</span><select name="tema">${P.TEMAS_REDACAO.map((t) => `<option>${esc(t)}</option>`).join('')}<option>Outro tema</option></select></label>
            <label class="campo"><span>Linhas</span><input type="number" name="linhas" min="0" max="40" placeholder="20 a 30"></label>
            <label class="campo"><span>Minutos</span><input type="number" name="minutos" min="0" placeholder="até 70"></label>
            <label class="campo"><span>Nota (0 a 10)</span><input type="number" name="nota" min="0" max="10" step="0.5"></label>
            <fieldset class="largo" style="border:0;padding:0;margin:0"><legend class="campo"><span>O texto teve</span></legend>
              ${CRITERIOS_REDACAO.map((c, i) => `<label style="display:block"><input type="checkbox" name="crit" value="${i}"> ${esc(c)}</label>`).join('')}</fieldset>
            <label class="campo largo"><span>O que melhorar no próximo</span><textarea name="obs"></textarea></label>
            <button class="botao botao--cheio" type="submit">Registrar</button>
          </div>
        </form>
        <div class="pilha">
          <section class="folha"><h3>Temas para treinar</h3>
            <p class="pequeno texto-suave" style="margin-bottom:.4rem">Hipóteses a partir do edital, não previsões.</p>
            <ul class="lista">${P.TEMAS_REDACAO.map((t) => `<li>${feitosTemas.has(t) ? estado('ok', '') : estado('neutro', '')} ${esc(t)}</li>`).join('')}</ul></section>
          <section class="folha folha--vinho"><h3>Estrutura sugerida</h3>
            <ul class="lista lista--marcadores">
              <li><strong>Introdução</strong> com tese.</li>
              <li><strong>Dois parágrafos de desenvolvimento:</strong> conceito, exemplo prático e base legal quando couber.</li>
              <li><strong>Conclusão</strong> com proposta.</li>
              <li>Caneta esferográfica azul ou preta, de material transparente. <strong>Não assine</strong> nem faça marcas: isso anula a discursiva.</li>
            </ul></section>
        </div>
      </div>

      <section class="folha"><h3>Histórico</h3>
        ${lista.length ? `<div class="tabela-rolagem"><table><thead><tr><th>Data</th><th>Tema</th><th class="num">Linhas</th><th class="num">Min</th><th class="num">Nota</th><th>Critérios</th><th>Melhorar</th><th><span class="sr-only">Ações</span></th></tr></thead>
          <tbody>${lista.map((r) => `<tr><td>${curta(r.data)}</td><td>${esc(r.tema)}</td><td class="num">${esc(r.linhas)}</td><td class="num">${esc(r.minutos)}</td><td class="num"><strong>${esc(r.nota)}</strong></td><td>${(r.crit || []).length}/${CRITERIOS_REDACAO.length}</td><td>${esc(r.obs)}</td><td><button class="botao-link" data-acao="apagar" data-lista="redacoes" data-id="${r.id}">Apagar</button></td></tr>`).join('')}</tbody></table></div>`
          : '<p class="vazio">Nenhum texto registrado. O primeiro é a redação diagnóstica de 06/12.</p>'}
      </section>`;
  }

  /* ---------------------------------------------------------------- SIMULADOS */
  function avaliarSimulado(r) {
    const areas = P.PROVA_AREAS.map((a) => {
      const c = num(r[a.id + 'C']), e = num(r[a.id + 'E']);
      const pts = c - e;
      return { a, c, e, b: Math.max(0, a.itens - c - e), pts, ok: pts >= a.minimo };
    });
    const total = areas.reduce((t, x) => t + x.pts, 0);
    const esp = areas.find((x) => x.a.id === 'esp');
    return { areas, total, totalOk: total >= P.MINIMO_TOTAL, espLiq: esp.pts / esp.a.itens, aprovado: areas.every((x) => x.ok) && total >= P.MINIMO_TOTAL };
  }
  function renderSimulados() {
    const lista = st.simulados.slice().sort((a, b) => (a.data < b.data ? -1 : 1));
    $('#aba-simulados').innerHTML = `
      <div><div class="secao-titulo"><h2><em>Simulados</em></h2><p>Simulado 1 em 20/02 · Simulado 2 em 27/02 (condições reais)</p></div>
        <p class="intro">120 itens e uma redação em 4 horas. Sugestão de tempo: cerca de 150 min para os itens, 70 min para a redação (rascunho e texto final) e 20 min para a folha de respostas. A nota mínima é só o piso: o filtro real é ficar entre os 33 melhores na ampla concorrência.</p></div>

      <form class="folha" id="form-simulados">
        <h3>Registrar simulado</h3>
        <div class="formulario">
          <label class="campo"><span>Data</span><input type="date" name="data" value="${HOJE}" required></label>
          <label class="campo"><span>Nome</span><input type="text" name="nome" placeholder="Simulado 1" value="Simulado ${st.simulados.length + 1}"></label>
          ${P.PROVA_AREAS.map((a) => `
            <label class="campo"><span>${a.nome.replace('Conhecimentos ', '')}: certos (de ${a.itens})</span><input type="number" name="${a.id}C" min="0" max="${a.itens}" value="0" required></label>
            <label class="campo"><span>${a.nome.replace('Conhecimentos ', '')}: errados</span><input type="number" name="${a.id}E" min="0" max="${a.itens}" value="0" required></label>`).join('')}
          <label class="campo"><span>Discursiva (0 a 10, se fez)</span><input type="number" name="disc" min="0" max="10" step="0.5"></label>
          <label class="campo largo"><span>Lacunas e observações</span><textarea name="obs" placeholder="Assuntos para atacar na semana seguinte"></textarea></label>
          <button class="botao botao--cheio" type="submit">Calcular e guardar</button>
        </div>
      </form>

      ${lista.length ? `<div class="grade grade--2">${lista.map((r) => {
        const av = avaliarSimulado(r);
        return `<section class="folha"><div class="linha-acoes" style="justify-content:space-between"><h3 style="margin:0">${esc(r.nome)} <span class="pequeno texto-suave">· ${curta(r.data)}</span></h3>
            ${av.aprovado ? estado('ok', 'Passou em todos os mínimos') : estado('risco', 'Abaixo de algum mínimo')}</div>
          <div style="margin-top:.8rem">${av.areas.map((x) => `<div class="resultado-area"><span>${x.a.nome}<br><span class="pequeno texto-suave">${x.c} C · ${x.e} E · ${x.b} B</span></span>
            <strong style="font-family:var(--fonte-nome);font-size:1.5rem;color:var(--cor-vinho)">${x.pts}</strong>
            ${x.ok ? estado('ok', `mín. ${x.a.minimo}`) : estado('risco', `mín. ${x.a.minimo}`)}</div>`).join('')}
            <div class="resultado-area"><span><strong>Total da objetiva</strong><br><span class="pequeno texto-suave">de 120 pontos possíveis</span></span>
              <strong style="font-family:var(--fonte-nome);font-size:1.8rem;color:var(--cor-carmim)">${av.total}</strong>
              ${av.totalOk ? estado('ok', `mín. ${P.MINIMO_TOTAL}`) : estado('risco', `mín. ${P.MINIMO_TOTAL}`)}</div>
          </div>
          <p style="margin-top:.8rem">Líquido nos específicos: <strong>${pct(av.espLiq)}</strong> ${av.espLiq >= P.META_ESP ? estado('ok', 'meta de 70% batida') : estado('alerta', 'meta: 70%')}
            ${r.disc !== '' && r.disc != null ? `<br>Discursiva: <strong>${esc(r.disc)}</strong> de 10` : ''}</p>
          ${r.obs ? `<p class="texto-suave" style="margin-top:.5rem"><strong>Lacunas:</strong> ${esc(r.obs)}</p>` : ''}
          <p style="margin-top:.6rem"><button class="botao-link" data-acao="apagar" data-lista="simulados" data-id="${r.id}">Apagar</button></p>
        </section>`;
      }).join('')}</div>` : '<div class="folha"><p class="vazio">Os resultados aparecem aqui, com a conferência dos mínimos de cada área.</p></div>'}

      <section class="folha folha--vinho"><h3>Depois de cada simulado</h3>
        <ul class="lista lista--marcadores">
          <li>Corrija no dia seguinte e monte a <strong>lista de lacunas</strong> (campo acima).</li>
          <li>Leve cada erro para o <strong>caderno de erros</strong>, com a regra correta.</li>
          <li>Na semana seguinte, ataque as lacunas de segunda a sexta (teoria + questões).</li>
          <li>Compare os itens deixados em branco com os errados: se você erra muito no chute, deixe mais em branco.</li>
        </ul></section>`;
  }

  /* ---------------------------------------------------------------- ESTRATÉGIA */
  function renderGuia() {
    $('#aba-guia').innerHTML = `
      <div><div class="secao-titulo"><h2>Estratégia e <em>regras do jogo</em></h2><p>Resumo do edital e do plano</p></div></div>

      <div class="grade grade--2">
        <section class="folha"><h3>O que o edital pede</h3>
          <ul class="lista lista--marcadores">
            <li><strong>Vaga:</strong> 1 imediata + cadastro de reserva. Brasília, 40h, CLT, R$ 9.350,00 + benefícios.</li>
            <li><strong>Requisito:</strong> graduação em Comunicação Social, Jornalismo e afins. Confirmar o registro em conselho "quando aplicável" na inscrição.</li>
            <li><strong>Objetiva:</strong> 120 itens Certo/Errado: 40 básicos, 30 complementares, 50 específicos.</li>
            <li><strong>Pontuação:</strong> +1 certo, −1 errado, 0 em branco ou marcação dupla.</li>
            <li><strong>Mínimos:</strong> básicos ≥ 10, complementares ≥ 8, específicos ≥ 12, total ≥ 34.</li>
            <li><strong>Filtro real:</strong> só tem a discursiva corrigida quem fica entre os 33 melhores da ampla concorrência (99 no total, com as cotas).</li>
            <li><strong>Discursiva:</strong> 10 pontos, 20 a 30 linhas, tema dos específicos; avalia conteúdo, organização e língua.</li>
            <li><strong>Duração:</strong> 4 horas para objetiva e discursiva juntas.</li>
          </ul></section>
        <section class="folha"><h3>Onde o diploma ajuda e onde está o risco</h3>
          <ul class="lista lista--marcadores">
            <li><strong>Pontos fortes:</strong> Bloco 4 inteiro, parte do Bloco 6 (imprensa e porta-vozes) e Português. Por isso o Bloco 4 tem menos tempo.</li>
            <li><strong>Atenção:</strong> Blocos 2, 3 e 5 têm muito conteúdo técnico e legal (métricas, SEO, CMS, testes A/B, eMAG 3.1, WCAG 2.2, linguagem simples, direitos autorais, LGPD).</li>
            <li><strong>Matemática e raciocínio lógico</strong> costumam ser o maior risco nos básicos para quem vem de humanas. Não dá para ignorar: há nota mínima.</li>
            <li><strong>Estude uma vez só o que se repete:</strong> LAI e LGPD caem nos complementares e nos específicos.</li>
            <li><strong>Visão institucional:</strong> a banca cobra comunicação pública, não redação de jornal.</li>
          </ul></section>
      </div>

      <section class="folha"><h3>Rotina semanal-modelo (cerca de 17 h)</h3>
        <div class="tabela-rolagem"><table><thead><tr><th>Dia</th><th>Tempo</th><th>O que fazer</th></tr></thead>
          <tbody>${P.ROTINA.map((r) => `<tr><td><strong>${r.dia}</strong></td><td>${r.horas}</td><td>${esc(r.o)}</td></tr>`).join('')}</tbody></table></div>
        <p class="pequeno texto-suave" style="margin-top:.6rem">Se o seu tempo real for diferente, ajuste proporcionalmente. Nas semanas de Natal, virada de ano e Carnaval, a carga cai para cerca de 70%.</p></section>

      <div class="grade grade--2">
        <section class="folha folha--vinho"><h3>No dia da prova</h3>
          <ul class="lista lista--marcadores">
            <li><strong>Ponto de equilíbrio:</strong> com +1 e −1, o chute tem ganho esperado zero. Marque com mais de 50% de segurança; no escuro total, deixe em branco.</li>
            <li><strong>Comandos de bloco:</strong> julgue cada item só pelo comando do seu bloco.</li>
            <li><strong>Linguagem absoluta:</strong> desconfie de "sempre", "nunca", "somente" e "exclusivamente".</li>
            <li><strong>Tempo:</strong> ~150 min para os 120 itens, ~70 min para a redação, ~20 min para a folha de respostas.</li>
            <li><strong>Folha de respostas</strong> é o único documento válido: caneta transparente, um campo só (C ou E) por item.</li>
          </ul></section>
        <section class="folha"><h3>Como revisar</h3>
          <ul class="lista lista--marcadores">
            <li><strong>Revisão espaçada:</strong> 1, 7 e 30 dias depois de estudar (a aba Revisões agenda sozinha).</li>
            <li><strong>Caderno de erros:</strong> para cada item errado, a regra correta e por que a afirmação enganou você.</li>
            <li><strong>Legislação:</strong> leia o texto da lei com o edital ao lado. A banca costuma cobrar a letra da lei.</li>
            <li><strong>Simulado:</strong> meta de 70% de aproveitamento líquido nos específicos até o Simulado 2.</li>
          </ul></section>
      </div>

      <div class="grade grade--2">
        <section class="folha"><h3>Checklist da véspera</h3>
          <ul class="lista">${P.CHECKLIST_PROVA.map((c, i) => `<li class="tarefa ${st.checklist[i] ? 'tarefa--feita' : ''}" style="padding:.5rem 0">
            <label class="marcar tarefa__marca"><input type="checkbox" data-acao="checklist" data-i="${i}" ${st.checklist[i] ? 'checked' : ''}><span></span></label>
            <span class="tarefa__texto" style="grid-column:2">${esc(c)}</span></li>`).join('')}</ul></section>
        <section class="folha"><h3>Datas importantes</h3>
          <p class="pequeno texto-suave" style="margin-bottom:.4rem">Prováveis; acompanhe os comunicados da Quadrix.</p>
          <ul class="lista">${P.DATAS.map(itemData).join('')}</ul></section>
      </div>`;
  }

  /* ================================================================== CONTROLE */
  const RENDER = { painel: renderPainel, cronograma: renderCronograma, edital: renderEdital, revisoes: renderRevisoes, questoes: renderQuestoes, erros: renderErros, redacoes: renderRedacoes, simulados: renderSimulados, guia: renderGuia };
  let abaAtual = 'painel';

  function render() {
    renderContagem();
    // Preserva quais semanas estão abertas no cronograma
    const abertas = abaAtual === 'cronograma' ? [...document.querySelectorAll('#aba-cronograma details[open]')].map((d) => d.id) : null;
    const rolagem = window.scrollY;
    RENDER[abaAtual]();
    if (abertas) document.querySelectorAll('#aba-cronograma details').forEach((d) => { d.open = abertas.includes(d.id); });
    window.scrollTo(0, rolagem);
  }

  function mudarAba(id, foco) {
    abaAtual = id;
    document.querySelectorAll('.aba').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aba === id)));
    document.querySelectorAll('.painel-aba').forEach((p) => { p.hidden = p.dataset.painel !== id; });
    RENDER[id]();
    renderContagem();
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + id);
    if (foco) $('#conteudo').scrollIntoView({ block: 'start' });
  }

  function renderContagem() {
    const n = difDias(HOJE, P.PROVA);
    $('#contagem-numero').textContent = n > 0 ? n : n === 0 ? 'Hoje' : '✔';
    $('#contagem-rotulo').textContent = n > 1 ? 'dias para a prova' : n === 1 ? 'dia para a prova' : n === 0 ? 'é dia de prova' : 'prova realizada';
  }

  /* ---------- cronômetro */
  function decorrido() {
    const c = st.cronometro;
    return c.acumulado + (c.inicio ? Date.now() - c.inicio : 0);
  }
  function atualizarCronometro() {
    const el = $('#crono-tempo'); if (!el) return;
    const t = Math.floor(decorrido() / 1000);
    el.textContent = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
    const b = $('#crono-botao'); if (b) b.textContent = st.cronometro.inicio ? 'Pausar' : (st.cronometro.acumulado ? 'Continuar' : 'Começar');
    document.title = st.cronometro.inicio ? `⏱ ${el.textContent} · Caderno de estudos` : 'Caderno de estudos · CONFEF — Luisa Rany';
  }
  setInterval(() => {
    if (st.cronometro.inicio) atualizarCronometro();
    const h = hoje();
    if (h !== HOJE && !new URLSearchParams(location.search).get('hoje')) { HOJE = h; render(); }
  }, 500);

  /* ---------- eventos */
  document.addEventListener('click', (ev) => {
    const aba = ev.target.closest('.aba');
    if (aba) { mudarAba(aba.dataset.aba); return; }
    const alvo = ev.target.closest('[data-acao]');
    if (!alvo) return;
    const acao = alvo.dataset.acao;
    if (acao === 'topico') {
      st.topicos[alvo.dataset.id] = Number(alvo.dataset.v); salvar(); render();
    } else if (acao === 'apagar') {
      if (!confirm('Apagar este registro?')) return;
      st[alvo.dataset.lista] = st[alvo.dataset.lista].filter((r) => r.id !== alvo.dataset.id); salvar(); render();
    } else if (acao === 'crono-alternar') {
      const c = st.cronometro;
      if (c.inicio) { c.acumulado += Date.now() - c.inicio; c.inicio = null; } else { c.inicio = Date.now(); }
      salvar(); atualizarCronometro();
    } else if (acao === 'crono-zerar') {
      if (decorrido() > 60000 && !confirm('Zerar o cronômetro sem registrar?')) return;
      st.cronometro = { inicio: null, acumulado: 0 }; salvar(); atualizarCronometro();
    } else if (acao === 'crono-registrar') {
      const horas = Math.round((decorrido() / 3600000) * 100) / 100;
      if (horas < 0.02) { avisar('Ainda não há tempo para registrar.'); return; }
      const r = st.dias[HOJE] || (st.dias[HOJE] = {});
      const base = r.horas != null && r.horas !== '' ? num(r.horas) : 0;
      r.horas = Math.round((base + horas) * 100) / 100;
      st.cronometro = { inicio: null, acumulado: 0 };
      salvar(); render(); avisar(`${fmtH(horas)} somadas a hoje.`);
    }
  });

  document.addEventListener('change', (ev) => {
    const alvo = ev.target.closest('[data-acao]');
    if (!alvo) return;
    const acao = alvo.dataset.acao;
    if (acao === 'dia-feito') {
      const r = st.dias[alvo.dataset.data] || (st.dias[alvo.dataset.data] = {});
      r.feito = alvo.checked;
      if (alvo.checked) r.feitoEm = HOJE; else delete r.feitoEm;
      salvar(); render();
      if (alvo.checked) avisar(DIA[alvo.dataset.data] && SEMANA[DIA[alvo.dataset.data].semana].fase === 'f1' && DIA[alvo.dataset.data].disc.some((x) => P.DISC[x] && P.DISC[x].estudo) ? 'Feito! Revisões agendadas para 1, 7 e 30 dias.' : 'Feito!');
    } else if (acao === 'dia-horas') {
      const r = st.dias[alvo.dataset.data] || (st.dias[alvo.dataset.data] = {});
      if (alvo.value === '') delete r.horas; else r.horas = Math.max(0, num(alvo.value));
      salvar(); render();
    } else if (acao === 'revisao') {
      if (alvo.checked) st.revisoes[alvo.dataset.id] = HOJE; else delete st.revisoes[alvo.dataset.id];
      salvar(); render();
    } else if (acao === 'erro-revisado') {
      const r = st.erros.find((x) => x.id === alvo.dataset.id); if (r) r.revisado = alvo.checked; salvar(); render();
    } else if (acao === 'checklist') {
      st.checklist[alvo.dataset.i] = alvo.checked; salvar(); render();
    } else if (acao === 'filtro-erros-disc') {
      filtroErros.disc = alvo.value; render();
    } else if (acao === 'filtro-erros-pend') {
      filtroErros.pend = alvo.checked; render();
    }
  });

  document.addEventListener('submit', (ev) => {
    const f = ev.target; const dados = new FormData(f);
    const val = (k) => (dados.get(k) ?? '').toString().trim();
    const inteiro = (k) => Math.max(0, Math.round(num(val(k))));
    if (f.id === 'form-questoes') {
      ev.preventDefault();
      const r = { id: novoId(), data: val('data'), disc: val('disc'), assunto: val('assunto'), c: inteiro('c'), e: inteiro('e'), b: inteiro('b'), fonte: val('fonte') };
      if (r.c + r.e + r.b === 0) { avisar('Informe quantos itens você fez.'); return; }
      st.questoes.push(r); salvar(); render();
      avisar(`Registrado: ${r.c + r.e + r.b} itens, líquido ${pct(liquido(r))}.`);
    } else if (f.id === 'form-erros') {
      ev.preventDefault();
      st.erros.push({ id: novoId(), data: val('data'), disc: val('disc'), assunto: val('assunto'), motivo: val('motivo'), item: val('item'), regra: val('regra'), revisado: false });
      salvar(); render(); avisar('Guardado no caderno de erros.');
    } else if (f.id === 'form-redacoes') {
      ev.preventDefault();
      st.redacoes.push({ id: novoId(), data: val('data'), tema: val('tema'), linhas: val('linhas'), minutos: val('minutos'), nota: val('nota'), crit: dados.getAll('crit').map(Number), obs: val('obs') });
      salvar(); render(); avisar('Redação registrada.');
    } else if (f.id === 'form-simulados') {
      ev.preventDefault();
      const r = { id: novoId(), data: val('data'), nome: val('nome') || 'Simulado', disc: val('disc'), obs: val('obs') };
      let invalido = false;
      P.PROVA_AREAS.forEach((a) => { r[a.id + 'C'] = inteiro(a.id + 'C'); r[a.id + 'E'] = inteiro(a.id + 'E'); if (r[a.id + 'C'] + r[a.id + 'E'] > a.itens) invalido = a.nome; });
      if (invalido) { avisar(`${invalido}: certos + errados passam de ${AREA[P.PROVA_AREAS.find((a) => a.nome === invalido).id].itens}.`); return; }
      st.simulados.push(r); salvar(); render(); avisar(`${r.nome}: ${avaliarSimulado(r).total} pontos na objetiva.`);
    }
  });

  /* ---------- dica (tooltip) dos gráficos */
  const dica = $('#dica');
  function mostrarDica(el, x, y) {
    dica.innerHTML = el.dataset.dica; dica.hidden = false;
    const r = dica.getBoundingClientRect();
    dica.style.left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x + 12)) + 'px';
    dica.style.top = Math.max(8, y - r.height - 12) + 'px';
  }
  document.addEventListener('mousemove', (ev) => {
    const el = ev.target.closest && ev.target.closest('[data-dica]');
    if (el) mostrarDica(el, ev.clientX, ev.clientY); else dica.hidden = true;
  });
  document.addEventListener('focusin', (ev) => {
    const el = ev.target.closest && ev.target.closest('[data-dica]');
    if (el) { const r = el.getBoundingClientRect(); mostrarDica(el, r.left + r.width / 2, r.top); } else dica.hidden = true;
  });

  /* ---------- backup */
  $('#exportar').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(st, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `caderno-estudos-confef-${HOJE}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#importar').addEventListener('change', (ev) => {
    const arq = ev.target.files[0]; if (!arq) return;
    arq.text().then((txt) => {
      const novo = JSON.parse(txt);
      if (!novo || novo.v !== 1 || typeof novo.dias !== 'object') throw new Error('formato');
      if (!confirm('Substituir o progresso deste navegador pelo do arquivo?')) return;
      st = Object.assign(NOVO(), novo); salvar(); render(); avisar('Backup importado.');
    }).catch(() => avisar('Esse arquivo não parece um backup do caderno.'))
      .finally(() => { ev.target.value = ''; });
  });
  $('#zerar').addEventListener('click', () => {
    if (!confirm('Apagar TODO o progresso salvo neste navegador? Exporte um backup antes, se quiser guardar.')) return;
    st = NOVO(); salvar(); render(); avisar('Progresso apagado.');
  });

  // Teclado nas abas (setas)
  $('.abas__trilho').addEventListener('keydown', (ev) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(ev.key)) return;
    const abas = [...document.querySelectorAll('.aba')];
    const i = abas.findIndex((b) => b.dataset.aba === abaAtual);
    const prox = abas[(i + (ev.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length];
    prox.focus(); mudarAba(prox.dataset.aba);
  });

  /* ---------- início */
  const inicial = location.hash.slice(1);
  mudarAba(RENDER[inicial] ? inicial : 'painel');
})();
