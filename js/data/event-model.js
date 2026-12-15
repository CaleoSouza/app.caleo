// Converte um item do JSON de eventos no formato gravado no SQLite.
import { normalize, titleCase } from '../core/text.js';

// Remove caracteres invisíveis (zero-width, word joiner, BOM) que aparecem nos dados.
const INVISIVEIS = /[\u200B-\u200D\u2060\uFEFF]/g;
const limpar = (s) => String(s ?? '').replace(INVISIVEIS, '').trim();

// "Casamento Maria e João" + categoria "casamento" => "Maria e João"
export function nomeCliente(titulo, categoria) {
  const t = limpar(titulo);
  const cat = normalize(categoria);
  if (!cat) return t;
  const palavras = t.split(/\s+/);
  const n = cat.split(' ').length;
  if (normalize(palavras.slice(0, n).join(' ')) === cat && palavras.length > n) {
    return palavras.slice(n).join(' ');
  }
  return t;
}

// Prefere "Cidade/UF". Procura no campo local e, depois, em "Local...: ..." da descrição.
export function localExibicao(local, descricao) {
  const candidatos = [local];
  for (const m of String(descricao ?? '').matchAll(/^.*local[^:\n]*:(.*)$/gim)) candidatos.push(m[1]);
  candidatos.push(descricao);
  for (const c of candidatos) {
    const m = limpar(c).match(/(\p{L}[\p{L} .']*?)\s*\/\s*([A-Z]{2})\b/u);
    if (m) return `${m[1].split(/\s+em\s+/i).pop().trim()}/${m[2]}`;
  }
  return limpar(local);
}

// "15:31h" / "9:00h" / "16:40" => "15:31" / "09:00" / "16:40"
export function horaInicio(inicia) {
  const m = limpar(inicia).match(/(\d{1,2})\s*[:h]\s*(\d{2})?/i);
  return m ? `${m[1].padStart(2, '0')}:${m[2] ?? '00'}` : '';
}

export function toRow(e) {
  const exib = localExibicao(e.local, e.descricao);
  return [
    e.uuid,
    limpar(e.titulo),
    nomeCliente(e.titulo, e.categoria),
    e.descricao ?? '',
    e.data_inicio || '',
    e.data_fim || '',
    limpar(e.local),
    exib,
    horaInicio(e.inicia_as),
    limpar(e.categoria).toLowerCase(),
    e.status ?? '',
    e.criado_em ?? '',
    normalize(`${e.titulo} ${e.categoria} ${e.descricao}`),
    normalize(`${e.local} ${exib}`),
  ];
}

export const categoriaNome = (cat) => titleCase(cat);
