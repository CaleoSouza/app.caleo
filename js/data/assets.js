// Catálogos estáticos (imagens de categoria, loja e PDFs de orçamentos) descritos em data/assets.json.
// O manifesto é gerado por tools/gerar-manifesto.mjs.
import { normalize, tokens } from '../core/text.js';

let manifesto = { categorias: [], loja: [], capas: [], albuns: [], orcamentos: {} };
let categoriasIdx = [];
const cacheImagem = new Map();

const semExtensao = (arquivo) => arquivo.replace(/\.[^.]+$/, '');
const url = (pasta, arquivo) => `img/${pasta}/${encodeURIComponent(arquivo)}`;

export async function loadAssets() {
  try {
    const res = await fetch('data/assets.json', { cache: 'no-cache' });
    if (res.ok) manifesto = await res.json();
  } catch {
    // sem manifesto: catálogos vazios e categorias sem foto
  }
  categoriasIdx = manifesto.categorias.map((arquivo) => {
    const norm = normalize(semExtensao(arquivo));
    return { arquivo, norm, tokens: norm.split(' ') };
  });
}

// Foto da categoria: nome igual (sem acento/maiúscula) ou, na falta, o arquivo cujas palavras
// estão todas no nome da categoria (ex.: "familia" para "sessão família").
export function categoriaImagem(categoria) {
  const key = normalize(categoria);
  if (cacheImagem.has(key)) return cacheImagem.get(key);
  const palavras = new Set(key.split(' '));
  const achado =
    categoriasIdx.find((f) => f.norm === key) ??
    categoriasIdx
      .filter((f) => f.tokens.every((t) => palavras.has(t)))
      .sort((a, b) => b.tokens.length - a.tokens.length)[0];
  const resultado = achado ? url('categorias', achado.arquivo) : null;
  cacheImagem.set(key, resultado);
  return resultado;
}

export const loja = () =>
  manifesto.loja.map((arquivo) => ({ arquivo, nome: semExtensao(arquivo), url: url('loja', arquivo) }));

// "capa-01.png" => "Capa 01"; "album-05.jpg" => "Álbum 05"
const nomePortfolio = (arquivo) =>
  semExtensao(arquivo)
    .replace(/[-_]+/g, ' ')
    .replace(/^album/i, 'Álbum')
    .replace(/^./, (c) => c.toUpperCase());

const portfolio = (pasta, arquivos = []) =>
  arquivos.map((arquivo) => ({ arquivo, nome: nomePortfolio(arquivo), url: url(pasta, arquivo) }));

export const capas = () => portfolio('capas', manifesto.capas);
export const albuns = () => portfolio('albuns', manifesto.albuns);

export const anosOrcamentos = () => Object.keys(manifesto.orcamentos).sort();

// "Orçamento Casamento 2026.pdf" => "Casamento"
const tituloOrcamento = (arquivo) =>
  semExtensao(arquivo)
    .replace(/^Or[çc]amento\s+/i, '')
    .replace(/\s+\d{4}$/, '');

export function orcamentos(ano) {
  return (manifesto.orcamentos[ano] ?? []).map(({ arquivo, bytes }) => ({
    ano,
    arquivo,
    bytes,
    titulo: tituloOrcamento(arquivo),
    url: `img/orcamentos/${ano}/${encodeURIComponent(arquivo)}`,
  }));
}

const todosOrcamentos = () => anosOrcamentos().flatMap(orcamentos);

function filtrar(itens, query, texto) {
  const toks = tokens(query);
  if (!toks.length) return [];
  return itens.filter((i) => {
    const alvo = normalize(texto(i));
    return toks.every((t) => alvo.includes(t));
  });
}

export const buscarOrcamentos = (query) => filtrar(todosOrcamentos(), query, (o) => `${o.titulo} ${o.ano} orcamento`);
export const buscarLoja = (query) => filtrar(loja(), query, (i) => i.nome);

export function tamanho(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.round(bytes / 1024)} KB`;
}
