// Feriados nacionais do Brasil (fixos + móveis calculados a partir da Páscoa).
// Inclui Carnaval, Sexta-feira Santa e Corpus Christi, que são tratados como feriado no calendário.

// Algoritmo anônimo gregoriano (Meeus/Jones/Butcher). Retorna a data da Páscoa.
function pascoa(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const cache = new Map();

// Retorna Map<'AAAA-MM-DD', nome> dos feriados do ano.
export function feriados(year) {
  if (cache.has(year)) return cache.get(year);
  const p = pascoa(year);
  const list = [
    [`${year}-01-01`, 'Confraternização Universal'],
    [iso(addDays(p, -48)), 'Carnaval'],
    [iso(addDays(p, -47)), 'Carnaval'],
    [iso(addDays(p, -2)), 'Sexta-feira Santa'],
    [iso(p), 'Páscoa'],
    [`${year}-04-21`, 'Tiradentes'],
    [`${year}-05-01`, 'Dia do Trabalho'],
    [iso(addDays(p, 60)), 'Corpus Christi'],
    [`${year}-09-07`, 'Independência do Brasil'],
    [`${year}-10-12`, 'Nossa Senhora Aparecida'],
    [`${year}-11-02`, 'Finados'],
    [`${year}-11-15`, 'Proclamação da República'],
    [`${year}-11-20`, 'Consciência Negra'],
    [`${year}-12-25`, 'Natal'],
  ];
  const map = new Map(list);
  cache.set(year, map);
  return map;
}
