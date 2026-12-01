#!/usr/bin/env node
/**
 * Preenche data/destaques.json com título, subtítulo, data, editoria e imagem
 * de cada matéria, lendo as tags Open Graph da própria página da matéria.
 *
 * Você só precisa colocar a URL. Campos que você preencher à mão
 * (ex.: um "titulo" mais curto ou um "tema") NUNCA são sobrescritos.
 * Só busca matérias com campos faltando. URLs repetidas são removidas.
 *
 * Uso:
 *   node scripts/update-destaques.js           # só busca o que falta
 *   node scripts/update-destaques.js --forcar  # rebusca tudo (ainda sem sobrescrever o que é manual)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'destaques.json');
const USER_AGENT = 'LuisaRanyPortfolioBot/1.0 (destaques de portfolio; poucas requisicoes)';
const PAUSA_MS = 2000;
const CAMPOS = ['titulo', 'resumo', 'data', 'categoria', 'imagem'];

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function normalizarUrl(bruta) {
  return String(bruta || '').replace(/\s+/g, '').split('#')[0].split('?')[0].replace(/\/+$/, '');
}

function decodificar(texto) {
  return String(texto)
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&').trim();
}

function meta(html, chave) {
  const re = new RegExp(`<meta[^>]+(?:property|name)="${chave}"[^>]*content="([^"]*)"`, 'i');
  const re2 = new RegExp(`<meta[^>]+content="([^"]*)"[^>]*(?:property|name)="${chave}"`, 'i');
  const m = html.match(re) || html.match(re2);
  return m ? decodificar(m[1]) : '';
}

async function buscar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const html = await r.text();
  const autor = meta(html, 'article:author');
  if (autor && !/luisa\s*rany/i.test(autor)) console.warn(`  ! autor no site: "${autor}"`);
  return {
    titulo: meta(html, 'og:title'),
    resumo: meta(html, 'og:description') || meta(html, 'description'),
    data: meta(html, 'article:published_time'),
    categoria: meta(html, 'article:section'),
    imagem: meta(html, 'og:image'),
  };
}

async function main() {
  let dados;
  try {
    dados = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    console.error(`[ERRO] Não consegui ler ${DATA_FILE}: ${e.message}`);
    return;
  }
  const forcar = process.argv.includes('--forcar');
  const original = JSON.stringify(dados);

  // Remove repetidas, mantendo a primeira ocorrência (a ordem é a ordem do site).
  const vistas = new Set();
  dados.materias = (dados.materias || []).filter((m) => {
    m.url = normalizarUrl(m.url);
    if (!m.url || vistas.has(m.url)) {
      if (m.url) console.log(`- repetida, removida: ${m.url}`);
      return false;
    }
    vistas.add(m.url);
    return true;
  });

  let primeira = true;
  for (const m of dados.materias) {
    m._auto = m._auto || {}; // registra quais campos vieram do site
    const faltando = CAMPOS.filter((c) => !m[c] || (forcar && m._auto[c]));
    if (!faltando.length) continue;
    if (!primeira) await dormir(PAUSA_MS);
    primeira = false;
    try {
      const doSite = await buscar(m.url);
      for (const c of faltando) {
        if (doSite[c]) {
          m[c] = doSite[c];
          m._auto[c] = true;
        }
      }
      console.log(`+ ${m.titulo}`);
    } catch (e) {
      console.warn(`[AVISO] ${m.url}: ${e.message}. Mantido como está.`);
    }
  }

  if (JSON.stringify(dados) === original) {
    console.log('[OK] Nada a atualizar nos destaques.');
    return;
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2) + '\n', 'utf8');
  console.log(`[OK] ${dados.materias.length} destaques salvos.`);
}

main().catch((e) => console.error(`[ERRO] ${e.message}`));
