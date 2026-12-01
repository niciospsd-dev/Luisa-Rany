#!/usr/bin/env node
/**
 * OPCIONAL — tenta descobrir quantas matérias a autora já publicou no Metrópoles
 * navegando pela página de autora, para sugerir um valor para "contagemInicial".
 *
 * Respeita o robots.txt do site: antes de cada URL, confere se ela é permitida
 * (o /wp-json, o /api e o /_next estão bloqueados por lá, então não são usados).
 * Faz pausas entre as requisições e para assim que a paginação deixa de funcionar.
 *
 * Situação em dez/2026: o site redireciona /author/luisa-rany/page/N para a
 * página 1, ignora ?page=N, e o botão "Ver mais notícias" carrega mais itens
 * pelo navegador, por rotas bloqueadas no robots.txt. Ou seja: este script
 * provavelmente vai informar que não conseguiu, e você deve ajustar
 * "contagemInicial" à mão em data/metropoles.json (veja o README).
 *
 * Uso:
 *   node scripts/backfill-metropoles.js            # só mostra o resultado
 *   node scripts/backfill-metropoles.js --gravar   # grava contagemInicial se der certo
 */

'use strict';

const fs = require('fs');
const path = require('path');

const BASE = 'https://www.metropoles.com';
const AUTORA = '/author/luisa-rany';
const USER_AGENT = 'LuisaRanyPortfolioBot/1.0 (backfill manual e pontual de portfolio)';
const DATA_FILE = path.join(__dirname, '..', 'data', 'metropoles.json');
const PAUSA_MS = 3000;
const MAX_PAGINAS = 200;

// Estratégias de paginação testadas, em ordem.
const ESTRATEGIAS = [
  { nome: '/page/N', url: (n) => `${AUTORA}/page/${n}` },
  { nome: '?page=N', url: (n) => `${AUTORA}?page=${n}` },
  { nome: '?paged=N', url: (n) => `${AUTORA}?paged=${n}` },
];

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function baixar(caminho) {
  const r = await fetch(BASE + caminho, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'manual', // queremos perceber redirecionamentos para a página 1
    signal: AbortSignal.timeout(20000),
  });
  return { status: r.status, local: r.headers.get('location'), texto: r.status === 200 ? await r.text() : '' };
}

/** Regras Disallow/Allow para "User-agent: *" (suporta * e $). */
function lerRobots(texto) {
  const regras = [];
  let valendo = false;
  for (const linhaBruta of texto.split(/\r?\n/)) {
    const linha = linhaBruta.replace(/#.*/, '').trim();
    const m = linha.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const campo = m[1].toLowerCase();
    const valor = m[2].trim();
    if (campo === 'user-agent') valendo = valor === '*';
    else if (valendo && (campo === 'disallow' || campo === 'allow') && valor) {
      const re = new RegExp(
        '^' + valor.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\\\$$/, '$').replace(/\*/g, '.*')
      );
      regras.push({ permite: campo === 'allow', tamanho: valor.length, re });
    }
  }
  // Regra mais específica (mais longa) vence; empate favorece Allow.
  return (caminho) => {
    let melhor = null;
    for (const r of regras) {
      if (r.re.test(caminho) && (!melhor || r.tamanho > melhor.tamanho || (r.tamanho === melhor.tamanho && r.permite)))
        melhor = r;
    }
    return !melhor || melhor.permite;
  };
}

/** IDs de posts presentes no HTML da página de autora. */
function idsDaPagina(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\\?"id\\?":(\d{6,}),\\?"category\\?"/g)) ids.add(m[1]);
  return ids;
}

async function main() {
  console.log('Lendo robots.txt...');
  const robots = await baixar('/robots.txt');
  if (robots.status !== 200) {
    console.log('Não consegui ler o robots.txt; por cautela, nada será tentado.');
    return;
  }
  const permitido = lerRobots(robots.texto);

  await dormir(PAUSA_MS);
  const p1 = await baixar(AUTORA);
  if (p1.status !== 200) {
    console.log(`Página de autora respondeu HTTP ${p1.status}. Encerrando.`);
    return;
  }
  const idsP1 = idsDaPagina(p1.texto);
  console.log(`Página 1: ${idsP1.size} matérias encontradas.`);

  for (const est of ESTRATEGIAS) {
    const caminho2 = est.url(2);
    if (!permitido(caminho2)) {
      console.log(`- ${est.nome}: bloqueado pelo robots.txt, pulando.`);
      continue;
    }
    await dormir(PAUSA_MS);
    const p2 = await baixar(caminho2);
    const ids2 = idsDaPagina(p2.texto);
    const repetida = ids2.size > 0 && [...ids2].every((id) => idsP1.has(id));
    if (p2.status !== 200 || ids2.size === 0 || repetida) {
      const motivo = p2.status >= 300 && p2.status < 400 ? `redireciona para ${p2.local}` : repetida ? 'devolve a página 1' : `HTTP ${p2.status}`;
      console.log(`- ${est.nome}: não funciona (${motivo}).`);
      continue;
    }

    // Estratégia funciona: percorre até acabar.
    console.log(`- ${est.nome}: funciona! Percorrendo páginas...`);
    const todos = new Set([...idsP1, ...ids2]);
    for (let n = 3; n <= MAX_PAGINAS; n++) {
      const c = est.url(n);
      if (!permitido(c)) break;
      await dormir(PAUSA_MS);
      const pg = await baixar(c);
      const ids = idsDaPagina(pg.texto);
      const novos = [...ids].filter((id) => !todos.has(id));
      if (pg.status !== 200 || novos.length === 0) break;
      novos.forEach((id) => todos.add(id));
      process.stdout.write(`  página ${n}: total parcial ${todos.size}\r`);
    }
    console.log(`\nTotal histórico encontrado: ${todos.size} matérias.`);
    sugerir(todos.size);
    return;
  }

  console.log(
    '\nNão foi possível descobrir o histórico completo respeitando o robots.txt.\n' +
      'Edite "contagemInicial" à mão em data/metropoles.json (veja o README).'
  );
}

function sugerir(totalHistorico) {
  const dados = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const rastreadas = (dados.materiasVistas || []).length;
  // As matérias já rastreadas também aparecem no histórico; não contar duas vezes.
  const inicial = Math.max(0, totalHistorico - rastreadas);
  console.log(`Sugestão: contagemInicial = ${totalHistorico} - ${rastreadas} já rastreadas = ${inicial}`);
  if (process.argv.includes('--gravar')) {
    dados.contagemInicial = inicial;
    dados.total = inicial + rastreadas;
    fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2) + '\n', 'utf8');
    console.log('Gravado em data/metropoles.json.');
  } else {
    console.log('Rode de novo com --gravar para salvar.');
  }
}

main().catch((e) => {
  console.error(`Falhou: ${e.message}`);
});
