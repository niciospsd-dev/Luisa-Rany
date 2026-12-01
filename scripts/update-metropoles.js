#!/usr/bin/env node
/**
 * Atualiza data/metropoles.json a partir do feed RSS da autora no Metrópoles.
 *
 * Como funciona:
 *  - O feed traz só as matérias mais recentes e NÃO informa o total.
 *  - Por isso guardamos a URL normalizada de cada matéria já vista.
 *  - total = contagemInicial + quantidade de matérias vistas desde o início do rastreio.
 *  - A mesma matéria nunca é contada duas vezes (a URL normalizada é a chave).
 *  - Se algo falhar (rede, XML inválido, feed vazio), NADA é alterado e o
 *    script sai com código 0, para não quebrar o GitHub Actions.
 *
 * Uso: node scripts/update-metropoles.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

// ---------------------------------------------------------------------------
// Configuração
// ---------------------------------------------------------------------------
const FEED_URL = 'https://www.metropoles.com/author/luisa-rany/feed';
const DATA_FILE = path.join(__dirname, '..', 'data', 'metropoles.json');

// User-Agent identificado (boa prática com sites de terceiros).
// Se quiser, troque a URL pelo endereço do repositório ou do site publicado.
const USER_AGENT =
  'LuisaRanyPortfolioBot/1.0 (atualizador diario de portfolio; 1 requisicao por dia)';

// Quantas matérias recentes guardar no JSON. O site exibe só 6, mas guardamos
// uma folga para o caso de algumas serem escondidas pelo filtro da vitrine.
const MAX_RECENTES = 30;

const TIMEOUT_MS = 20000;

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

/** Remove espaços/quebras de linha, query string e #fragmento; padroniza a URL. */
function normalizarUrl(bruta) {
  if (!bruta) return '';
  let url = String(bruta).replace(/\s+/g, '');
  url = url.split('#')[0].split('?')[0];
  try {
    const u = new URL(url);
    u.protocol = 'https:';
    u.hostname = u.hostname.toLowerCase();
    let caminho = u.pathname.replace(/\/+$/, '');
    return `${u.protocol}//${u.hostname}${caminho}`;
  } catch {
    return url.replace(/\/+$/, '');
  }
}

/** Texto limpo: trim + espaços internos colapsados. */
function limparTexto(valor) {
  if (valor == null) return '';
  if (typeof valor === 'object') valor = valor['#text'] ?? '';
  return String(valor).replace(/\s+/g, ' ').trim();
}

function comoLista(valor) {
  if (valor == null) return [];
  return Array.isArray(valor) ? valor : [valor];
}

function lerDados() {
  const texto = fs.readFileSync(DATA_FILE, 'utf8');
  const dados = JSON.parse(texto);
  if (typeof dados.contagemInicial !== 'number' || dados.contagemInicial < 0) {
    throw new Error('"contagemInicial" precisa ser um número >= 0 em data/metropoles.json');
  }
  dados.materiasVistas = Array.isArray(dados.materiasVistas) ? dados.materiasVistas : [];
  dados.recentes = Array.isArray(dados.recentes) ? dados.recentes : [];
  return dados;
}

function salvarDados(dados) {
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, DATA_FILE); // escrita atômica: nunca deixa o arquivo pela metade
}

/** Pega a melhor imagem do item (media:thumbnail ou media:content). */
function extrairImagem(item) {
  const candidatos = [...comoLista(item['media:thumbnail']), ...comoLista(item['media:content'])];
  for (const c of candidatos) {
    const url = c && (c['@_url'] || c.url);
    if (url) return String(url).trim();
  }
  return null;
}

function parsearFeed(xml) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    cdataPropName: false,
    trimValues: true,
    processEntities: true,
    htmlEntities: true,
  });
  const doc = parser.parse(xml);
  const canal = doc && doc.rss && doc.rss.channel;
  if (!canal) throw new Error('XML não parece ser um feed RSS válido.');

  return comoLista(canal.item)
    .map((item) => {
      const url = normalizarUrl(limparTexto(item.link) || limparTexto(item.guid));
      const dataPub = new Date(limparTexto(item.pubDate));
      return {
        url,
        titulo: limparTexto(item.title),
        data: isNaN(dataPub) ? null : dataPub.toISOString(),
        categorias: comoLista(item.category).map(limparTexto).filter(Boolean),
        resumo: limparTexto(item.description),
        imagem: extrairImagem(item),
      };
    })
    .filter((m) => m.url.startsWith('https://www.metropoles.com/') && m.titulo);
}

// ---------------------------------------------------------------------------
// Execução
// ---------------------------------------------------------------------------
async function main() {
  let dados;
  try {
    dados = lerDados();
  } catch (erro) {
    // Sem dados válidos não dá para continuar com segurança, mas não quebramos o Action.
    console.error(`[ERRO] Não consegui ler ${DATA_FILE}: ${erro.message}`);
    return;
  }

  // Uma única requisição por execução.
  let xml;
  try {
    const resposta = await fetch(FEED_URL, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/rss+xml, application/xml;q=0.9' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    xml = await resposta.text();
  } catch (erro) {
    console.warn(`[AVISO] Falha ao buscar o feed (${erro.message}). Dados anteriores mantidos.`);
    return;
  }

  let doFeed;
  try {
    doFeed = parsearFeed(xml);
  } catch (erro) {
    console.warn(`[AVISO] Falha ao ler o XML (${erro.message}). Dados anteriores mantidos.`);
    return;
  }
  if (doFeed.length === 0) {
    console.warn('[AVISO] O feed veio sem matérias. Dados anteriores mantidos.');
    return;
  }

  // --- Contagem: só entram URLs nunca vistas -------------------------------
  const vistas = new Set(dados.materiasVistas.map(normalizarUrl));
  const novas = [];
  for (const m of doFeed) {
    if (!vistas.has(m.url)) {
      vistas.add(m.url);
      novas.push(m);
    }
  }

  // --- Lista de recentes: junta feed + recentes antigas, sem duplicar -------
  const porUrl = new Map();
  for (const m of dados.recentes) porUrl.set(normalizarUrl(m.url), m);
  for (const m of doFeed) porUrl.set(m.url, m); // dados do feed atualizam títulos editados
  const recentes = [...porUrl.values()]
    .sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')))
    .slice(0, MAX_RECENTES);

  const recentesMudaram = JSON.stringify(recentes) !== JSON.stringify(dados.recentes);

  const totalCorreto = dados.contagemInicial + vistas.size;
  if (novas.length === 0 && !recentesMudaram && dados.total === totalCorreto) {
    console.log(`[OK] Nenhuma matéria nova. Total continua ${dados.total}.`);
    return; // nada muda no arquivo -> o Action não faz commit
  }

  const agora = new Date().toISOString();
  const atualizado = {
    _leiaMe:
      'contagemInicial = matérias publicadas ANTES do início do rastreio (edite à mão). ' +
      'total = contagemInicial + materiasVistas.length (calculado pelo script; não edite). ' +
      'Veja o README.',
    contagemInicial: dados.contagemInicial,
    inicioRastreio: dados.inicioRastreio || agora,
    total: totalCorreto,
    ultimaAtualizacao: agora,
    recentes,
    materiasVistas: [...vistas],
  };

  salvarDados(atualizado);
  console.log(
    `[OK] ${doFeed.length} matérias no feed, ${novas.length} nova(s). ` +
      `Total: ${atualizado.total} (inicial ${atualizado.contagemInicial} + ${vistas.size} rastreadas).`
  );
  for (const m of novas) console.log(`  + ${m.data ? m.data.slice(0, 10) : '????-??-??'}  ${m.titulo}`);
}

main().catch((erro) => {
  // Rede de segurança final: nunca derruba o workflow.
  console.error(`[ERRO] Inesperado: ${erro && erro.stack ? erro.stack : erro}`);
});
