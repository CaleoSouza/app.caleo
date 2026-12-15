const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

export const mesNome = (m) => MESES[m];
export const mesCurto = (m) => MESES_CURTOS[m];

const pad = (n) => String(n).padStart(2, '0');

export function toISO(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function hojeISO() {
  const d = new Date();
  return toISO(d.getFullYear(), d.getMonth(), d.getDate());
}

function parts(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: m - 1, d };
}

export function dataCurta(iso) {
  if (!iso) return '';
  const { m, d } = parts(iso);
  return `${d} ${MESES_CURTOS[m]}`;
}

export function dataLonga(iso) {
  if (!iso) return '';
  const { y, m, d } = parts(iso);
  return `${d} de ${MESES[m]} de ${y}`;
}

export function diaSemana(iso) {
  const { y, m, d } = parts(iso);
  return DIAS[new Date(y, m, d).getDay()];
}
