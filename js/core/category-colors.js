// Cores por tipo de categoria (traçado do calendário).
import { normalize } from './text.js';

export const TIPOS = [
  { id: 'particular', cor: '#2e7d32', nome: 'Particular' },
  { id: 'atendimento', cor: '#ef6c00', nome: 'Atendimento' },
  { id: 'reuniao', cor: '#9c27b0', nome: 'Reunião' },
  { id: 'ferias', cor: '#fbc02d', nome: 'Férias' },
  { id: 'evento', cor: '#1a73e8', nome: 'Evento' }, // demais: 15 anos, casamento, formatura…
];

const POR_CATEGORIA = new Map([
  ['particular', 'particular'],
  ['atendimento', 'atendimento'],
  ['reuniao', 'reuniao'],
  ['ferias', 'ferias'],
]);

const byId = new Map(TIPOS.map((t) => [t.id, t]));

export const tipoDe = (categoria) => byId.get(POR_CATEGORIA.get(normalize(categoria)) ?? 'evento');
export const corDe = (categoria) => tipoDe(categoria).cor;

// Anel dividido em fatias iguais, uma por tipo presente no dia (na ordem de TIPOS).
export function aneis(eventos) {
  const presentes = new Set(eventos.map((e) => tipoDe(e.categoria).id));
  const cores = TIPOS.filter((t) => presentes.has(t.id)).map((t) => t.cor);
  if (cores.length <= 1) return cores[0] ?? 'transparent';
  const passo = 100 / cores.length;
  const paradas = cores.map((c, i) => `${c} ${i * passo}% ${(i + 1) * passo}%`);
  return `conic-gradient(from 0deg, ${paradas.join(', ')})`;
}
