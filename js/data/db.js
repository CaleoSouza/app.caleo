// SQLite (sql.js / WebAssembly) com persistência do arquivo no IndexedDB.
import { SQL_DIR, IDB_NAME, IDB_STORE, IDB_KEY } from './config.js';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS events (
    uuid         TEXT PRIMARY KEY,
    titulo       TEXT NOT NULL,
    cliente      TEXT NOT NULL,
    descricao    TEXT,
    data_inicio  TEXT,
    data_fim     TEXT,
    local        TEXT,
    local_exib   TEXT,
    hora         TEXT,
    categoria    TEXT,
    status       TEXT,
    criado_em    TEXT,
    busca_evento TEXT,
    busca_local  TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_events_data ON events (data_inicio);
  CREATE INDEX IF NOT EXISTS idx_events_categoria ON events (categoria);
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`;

let db;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.head.append(s);
  });
}

function idb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet() {
  const conn = await idb();
  return new Promise((resolve, reject) => {
    const req = conn.transaction(IDB_STORE).objectStore(IDB_STORE).get(IDB_KEY);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(bytes) {
  const conn = await idb();
  return new Promise((resolve, reject) => {
    const tx = conn.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(bytes, IDB_KEY);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

export async function openDb() {
  if (db) return db;
  await loadScript(`${SQL_DIR}sql-wasm.js`);
  const SQL = await window.initSqlJs({ locateFile: (f) => `${SQL_DIR}${f}` });
  const saved = await idbGet().catch(() => null);
  db = saved ? new SQL.Database(saved) : new SQL.Database();
  db.run(SCHEMA);
  return db;
}

export function persist() {
  return idbPut(db.export()).catch((err) => console.warn('Não foi possível salvar o SQLite', err));
}

export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    return rows;
  } finally {
    stmt.free();
  }
}

export function run(sql, params = []) {
  db.run(sql, params);
}

export function transaction(fn) {
  db.run('BEGIN');
  try {
    fn();
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}
