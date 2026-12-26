import { AsyncLocalStorage } from "node:async_hooks";
import pg from "pg";

export type SqlRow = Record<string, unknown>;
export type UserRole = "student" | "teacher" | "admin";
export type UserRow = { id: number; nickname: string; role: UserRole; password_salt: string; password_hash: string };
type Param = string | number | bigint | null;

// bigint (COUNT) dan numeric (SUM) dikirim pg sebagai teks; kode aplikasi mengharapkan angka.
pg.types.setTypeParser(20, Number);
pg.types.setTypeParser(1700, Number);

type Global = typeof globalThis & { astrovaPool?: pg.Pool; astrovaReady?: Promise<void> };
const g = globalThis as Global;
const tx = new AsyncLocalStorage<pg.PoolClient>();
// Tabel dengan kolom id otomatis: INSERT ke tabel ini mengembalikan id baru (pengganti lastInsertRowid).
const identityTables = new Set(["users", "classrooms", "worlds", "quests", "questions", "answer_options", "attempts", "xp_transactions", "achievements", "items", "simulation_runs", "assignments"]);

function pool() {
  if (!g.astrovaPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum diisi. Salin dari Supabase: Connect > Transaction pooler, lalu taruh di frontend/.env.local.");
    g.astrovaPool = new pg.Pool({ connectionString: url, max: 5, ssl: { rejectUnauthorized: false } });
  }
  return g.astrovaPool;
}

// "?" di luar tanda kutip menjadi $1, $2, ... ; INSERT OR IGNORE menjadi ON CONFLICT DO NOTHING.
function translate(sql: string) {
  let out = "", n = 0, quoted = false;
  for (const ch of sql) {
    if (ch === "'") quoted = !quoted;
    out += ch === "?" && !quoted ? `$${++n}` : ch;
  }
  const ignore = /^\s*INSERT OR IGNORE INTO/i.test(out);
  if (ignore) out = out.replace(/INSERT OR IGNORE INTO/i, "INSERT INTO").replace(/;?\s*$/, " ON CONFLICT DO NOTHING");
  const table = /^\s*INSERT INTO (\w+)/i.exec(out)?.[1];
  if (table && identityTables.has(table)) out += " RETURNING id";
  return { text: out.replace(/;\s*$/, ""), table };
}

async function exec(sql: string, params: Param[]) {
  const { text, table } = translate(sql);
  const result = await (tx.getStore() ?? pool()).query(text, params);
  return { rows: result.rows, changes: result.rowCount ?? 0, id: table && identityTables.has(table) ? Number(result.rows[0]?.id ?? 0) : 0 };
}

// Tabel AYALUNA dibuat idempoten di semua lingkungan. Tidak ada data contoh: akun dibuat lewat daftar atau Google.
async function init() {
  await exec("CREATE TABLE IF NOT EXISTS stage_progress (user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, stage_no INTEGER NOT NULL, completed_at TEXT NOT NULL, PRIMARY KEY (user_id, stage_no))", []);
}

async function ready() {
  if (!g.astrovaReady) g.astrovaReady = init().catch((error) => { g.astrovaReady = undefined; throw error; });
  await g.astrovaReady;
}

export async function all<T = SqlRow>(sql: string, ...params: Param[]) { await ready(); return (await exec(sql, params)).rows as T[]; }
export async function one<T = SqlRow>(sql: string, ...params: Param[]) { await ready(); return (await exec(sql, params)).rows[0] as T | undefined; }
export async function run(sql: string, ...params: Param[]) {
  await ready();
  const result = await exec(sql, params);
  return { changes: result.changes, lastInsertRowid: result.id };
}

// Semua run/one/all di dalam fn memakai satu koneksi dan satu transaksi; gagal berarti dibatalkan semua.
export async function transaction<T>(fn: () => Promise<T>) {
  await ready();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await tx.run(client, fn);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
