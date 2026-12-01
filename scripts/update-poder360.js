#!/usr/bin/env node
/**
 * Completa data/poder360.json com título, resumo (linha fina), data e editoria de cada
 * matéria, lendo as tags Open Graph da própria página no Poder360.
 *
 * Você só precisa colocar o "link". Campos escritos à mão NUNCA são sobrescritos.
 * "tituloProvisorio" é usado pelo site só até o título real ser encontrado; depois é removido.
 * Só busca matérias com campos faltando. Links repetidos são removidos.
 * Se o site não responder, nada é alterado e o script sai sem erro.
 *
 * Uso:
 *   node scripts/update-poder360.js           # só busca o que falta
 *   node scripts/update-poder360.js --forcar  # rebusca o que veio do site (sem tocar no que é manual)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'poder360.json');
const USER_AGENT = 'LuisaRanyPortfolioBot/1.0 (indice de portfolio; poucas requisicoes)';
const PAUSA_MS = 2000;
const CAMPOS = ['titulo', 'resumo', 'data', 'editoria'];

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function normalizarLink(bruto) {
  return String(bruto || '').replace(/\s+/g, '').split('#')[0].split('?')[0];
}

function decodificar(texto) {
  return String(texto)
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&').trim();
}

function meta(html, chave) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${chave}["'][^>]*content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${chave}["']`, 'i');
  const m = html.match(re) || html.match(re2);
  return m ? decodificar(m[1]) : '';
}

/** Extrai os campos do HTML da matéria. Exportada para teste. */
function extrair(html) {
  const titulo = (meta(html, 'og:title') || (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '')
    .replace(/\s*[|–-]\s*Poder360\s*$/i, '');
  const publicado = meta(html, 'article:published_time');
  return {
    titulo: decodificar(titulo),
    resumo: meta(html, 'og:description') || meta(html, 'description'),
    data: publicado ? publicado.slice(0, 10) : '',
    editoria: meta(html, 'article:section'),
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

  const vistos = new Set();
  dados.materias = (dados.materias || []).filter((m) => {
    m.link = normalizarLink(m.link);
    if (!m.link || vistos.has(m.link)) {
      if (m.link) console.log(`- repetida, removida: ${m.link}`);
      return false;
    }
    vistos.add(m.link);
    return true;
  });

  let primeira = true;
  for (const m of dados.materias) {
    m._auto = m._auto || {};
    const faltando = CAMPOS.filter((c) => !m[c] || (forcar && m._auto[c]));
    if (!faltando.length) continue;
    if (!primeira) await dormir(PAUSA_MS);
    primeira = false;
    try {
      const r = await fetch(m.link, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const doSite = extrair(await r.text());
      for (const c of faltando) {
        if (doSite[c]) {
          m[c] = doSite[c];
          m._auto[c] = true;
        }
      }
      if (m.titulo) delete m.tituloProvisorio;
      console.log(`+ ${m.titulo || m.tituloProvisorio}`);
    } catch (e) {
      console.warn(`[AVISO] ${m.link}: ${e.message}. Mantido como está.`);
    }
    if (!Object.keys(m._auto).length) delete m._auto;
  }
  for (const m of dados.materias) if (m._auto && !Object.keys(m._auto).length) delete m._auto;

  if (JSON.stringify(dados) === original) {
    console.log('[OK] Nada a atualizar no Poder360.');
    return;
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2) + '\n', 'utf8');
  console.log(`[OK] ${dados.materias.length} matérias do Poder360 salvas.`);
}

module.exports = { extrair };
if (require.main === module) main().catch((e) => console.error(`[ERRO] ${e.message}`));
