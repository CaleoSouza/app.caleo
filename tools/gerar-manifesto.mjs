// Gera data/assets.json com a lista de imagens/PDFs publicados (site estático não lista pastas).
// Uso: node tools/gerar-manifesto.mjs
import { readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ordenar = (a, b) => a.localeCompare(b, 'pt', { numeric: true, sensitivity: 'base' });

function arquivos(pasta, extensoes) {
  const dir = join(raiz, pasta);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((nome) => extensoes.includes(extname(nome).toLowerCase()))
    .sort(ordenar);
}

const IMAGENS = ['.jpg', '.jpeg', '.png', '.webp'];

const orcamentos = {};
const dirOrc = join(raiz, 'img', 'orcamentos');
if (existsSync(dirOrc)) {
  for (const ano of readdirSync(dirOrc).filter((n) => /^\d{4}$/.test(n)).sort()) {
    orcamentos[ano] = arquivos(`img/orcamentos/${ano}`, ['.pdf']).map((arquivo) => ({
      arquivo,
      bytes: statSync(join(dirOrc, ano, arquivo)).size,
    }));
  }
}

const manifesto = {
  categorias: arquivos('img/categorias', IMAGENS),
  loja: arquivos('img/loja', IMAGENS),
  capas: arquivos('img/capas', IMAGENS),
  albuns: arquivos('img/albuns', IMAGENS),
  orcamentos,
};

mkdirSync(join(raiz, 'data'), { recursive: true });
writeFileSync(join(raiz, 'data', 'assets.json'), JSON.stringify(manifesto, null, 2) + '\n');
console.log(
  `assets.json: ${manifesto.categorias.length} categorias, ${manifesto.loja.length} itens de loja, ` +
    `${manifesto.capas.length} capas, ${manifesto.albuns.length} álbuns, ` +
    `${Object.values(orcamentos).flat().length} orçamentos em ${Object.keys(orcamentos).length} ano(s)`
);
