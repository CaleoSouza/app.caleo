// Normaliza texto para busca: sem acentos, minúsculo e sem pontuação/símbolos.
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function tokens(text) {
  const n = normalize(text);
  return n ? n.split(' ') : [];
}

export function slug(text) {
  return normalize(text).replace(/ /g, '-');
}

export function titleCase(text) {
  return String(text ?? '').replace(/(^|\s)(\p{L})/gu, (_, sp, ch) => sp + ch.toUpperCase());
}
