// Dados das 60 oportunidades + ausencia de bloqueios anti-inspecao.
// Rodar com `node --test test/`. Sem dependências.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../', import.meta.url);
const ler = (p) => readFileSync(new URL(p, raiz), 'utf8');
const app = ler('app.js');
const index = ler('index.html');

// Extrai o literal do array _0x por casamento de colchetes (ignorando strings).
function extrairArray(fonte) {
  const ini = fonte.indexOf('const a=[');
  assert.ok(ini >= 0, 'array _0x nao encontrado');
  const start = fonte.indexOf('[', ini);
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < fonte.length; i++) {
    const c = fonte[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) return fonte.slice(start, i + 1);
    }
  }
  throw new Error('array nao fechado');
}
const oportunidades = vm.runInNewContext(`(${extrairArray(app)})`);

const TAGS = ['pis-cofins', 'icms', 'irpj-csll', 'previdenciario', 'ipi', 'ibs-cbs', 'outros'];

test('exatamente 60 oportunidades, ids 1..60 sequenciais', () => {
  assert.equal(oportunidades.length, 60);
  assert.deepEqual([...oportunidades.map((o) => o.id)], Array.from({ length: 60 }, (_, i) => i + 1));
});

test('todas tem titulo/teses/oportunidade/plano e tags conhecidas', () => {
  for (const op of oportunidades) {
    assert.ok(op.titulo && op.oportunidade && Array.isArray(op.teses) && op.teses.length, `id ${op.id}`);
    assert.ok(Array.isArray(op.plano) && op.plano.length, `plano id ${op.id}`);
    assert.ok(op.tags.every((t) => TAGS.includes(t)), `tag desconhecida id ${op.id}`);
  }
});

test('detailUrl nos cards detalhados, com arquivos existentes e rotulo Ver Mais', () => {
  const comDetalhe = oportunidades.filter((o) => o.detailUrl);
  assert.deepEqual([...comDetalhe.map((o) => o.id)], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 29, 31, 39, 44, 53, 54, 55, 57, 58, 59, 60]);
  for (const op of comDetalhe) assert.ok(existsSync(new URL(op.detailUrl, raiz)), op.detailUrl);
  for (const op of comDetalhe) {
    if (op.id !== 22) assert.equal(op.detailLabel, 'Ver Mais', `rotulo do id ${op.id}`);
  }
  const pag1 = ler('oportunidade-01.html');
  assert.ok(pag1.includes('LC 224/2025'), 'pagina 01 deve tratar da LC 224/2025');
  assert.ok(!pag1.includes('oncontextmenu'), 'pagina 01 sem bloqueio de clique direito');
});

test('sem bloqueios de clique direito/devtools/debugger', () => {
  assert.ok(!app.includes('contextmenu'));
  assert.ok(!app.includes('debugger'));
  assert.ok(!index.includes('oncontextmenu'));
  const pag22 = ler('oportunidade-22.html');
  assert.ok(!pag22.includes('contextmenu'));
  assert.ok(!pag22.includes('oncontextmenu'));
});

test('estrutura acessivel: skip/main, labels, aria-pressed nos chips', () => {
  assert.ok(index.includes('id="conteudo" tabindex="-1"'));
  assert.ok(index.includes('for="searchInput"'));
  assert.ok((index.match(/aria-pressed=/g) || []).length >= 8);
  assert.ok(app.includes('setAttribute("aria-expanded"'));
  assert.ok(app.includes('semAcento'));
});
