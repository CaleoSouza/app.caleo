import { all, run, transaction, persist } from './db.js';
import { EVENTS_URL } from './config.js';
import { toRow } from './event-model.js';
import { tokens } from '../core/text.js';

const COLS = 'uuid, titulo, cliente, descricao, data_inicio, data_fim, local, local_exib, hora, categoria, status, criado_em';
const ORDER = "ORDER BY data_inicio, CASE WHEN hora = '' THEN 1 ELSE 0 END, hora";

// Baixa o JSON e espelha no SQLite (o JSON é a fonte da verdade).
export async function syncEvents() {
  const res = await fetch(EVENTS_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { eventos = [], updated_at: updatedAt = '' } = await res.json();
  const rows = eventos.filter((e) => e.uuid).map(toRow);
  const marks = rows[0]?.map(() => '?').join(',');

  transaction(() => {
    run('DELETE FROM events');
    for (const row of rows) {
      run(`INSERT INTO events (${COLS}, busca_evento, busca_local) VALUES (${marks})`, row);
    }
    run("INSERT OR REPLACE INTO meta (key, value) VALUES ('updated_at', ?)", [updatedAt]);
  });
  await persist();
  return rows.length;
}

export const countEvents = () => all('SELECT COUNT(*) AS n FROM events')[0].n;

// Próximos eventos a partir de uma data, podendo excluir categorias (ex.: férias no banner da Home).
export function upcoming(fromISO, limit = 12, exclude = []) {
  const notIn = exclude.length ? ` AND categoria NOT IN (${exclude.map(() => '?').join(',')})` : '';
  return all(`SELECT ${COLS} FROM events WHERE data_inicio >= ?${notIn} ${ORDER} LIMIT ?`, [fromISO, ...exclude, limit]);
}

export const listAll = () => all(`SELECT ${COLS} FROM events ${ORDER}`);

export const byId = (uuid) => all(`SELECT ${COLS} FROM events WHERE uuid = ?`, [uuid])[0];

export const categories = () =>
  all("SELECT categoria, COUNT(*) AS total FROM events WHERE categoria <> '' GROUP BY categoria ORDER BY total DESC, categoria");

export function yearRange() {
  const row = all("SELECT MIN(substr(data_inicio, 1, 4)) AS min, MAX(substr(data_inicio, 1, 4)) AS max FROM events WHERE data_inicio <> ''")[0];
  return { min: Number(row.min) || null, max: Number(row.max) || null };
}

// Eventos do mês, opcionalmente filtrados por categorias.
export function inMonth(year, month, cats = []) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const inCats = cats.length ? ` AND categoria IN (${cats.map(() => '?').join(',')})` : '';
  return all(`SELECT ${COLS} FROM events WHERE data_inicio LIKE ?${inCats} ${ORDER}`, [`${prefix}%`, ...cats]);
}

// Busca por qualquer palavra, ignorando acentos/pontuação/caixa.
// scopes: 'eventos' (título, descrição, categoria) | 'locais'. Orçamentos e loja são buscados em assets.js.
export function search(query, scopes) {
  const toks = tokens(query);
  if (!toks.length) return [];
  const columns = [];
  if (scopes.includes('eventos')) columns.push('busca_evento');
  if (scopes.includes('locais')) columns.push('busca_local');
  if (!columns.length) return [];
  const where = columns
    .map((col) => '(' + toks.map(() => `${col} LIKE ?`).join(' AND ') + ')')
    .join(' OR ');
  const params = columns.flatMap(() => toks.map((t) => `%${t}%`));
  return all(`SELECT ${COLS} FROM events WHERE ${where} ${ORDER} LIMIT 100`, params);
}
