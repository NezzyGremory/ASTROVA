import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes, scryptSync } from "node:crypto";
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

async function ready() {
  if (!g.astrovaReady) g.astrovaReady = process.env.NODE_ENV !== "production" ? seedLocalData().catch((error) => { g.astrovaReady = undefined; throw error; }) : Promise.resolve();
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

async function q<T = SqlRow>(sql: string, ...params: Param[]) { return (await exec(sql, params)).rows as T[]; }
async function qrun(sql: string, ...params: Param[]) { const r = await exec(sql, params); return { changes: r.changes, id: r.id }; }

function createPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}

async function seedUser(nickname: string, role: UserRole, password: string) {
  const existing = (await q<{ id: number }>("SELECT id FROM users WHERE lower(nickname) = lower(?)", nickname))[0];
  if (existing) return existing.id;
  const credentials = createPassword(password);
  return (await qrun("INSERT INTO users (nickname, role, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    nickname, role, credentials.salt, credentials.hash, new Date().toISOString())).id;
}

// Data contoh untuk pengembangan. Idempoten: aman dijalankan berkali-kali.
async function seedLocalData() {
  const studentId = await seedUser("astro-student", "student", "orbit-astrova");
  const teacherId = await seedUser("astro-teacher", "teacher", "orbit-astrova");
  await seedUser("astro-admin", "admin", "orbit-astrova");
  await qrun("INSERT OR IGNORE INTO student_profiles (user_id, grade, onboarded) VALUES (?, 5, 1)", studentId);

  await qrun("INSERT OR IGNORE INTO classrooms (teacher_id, name, invite_code) VALUES (?, 'Kelas Contoh', 'ASTROVA-01')", teacherId);
  const classroom = (await q<{ id: number }>("SELECT id FROM classrooms WHERE invite_code = 'ASTROVA-01'"))[0];
  await qrun("INSERT OR IGNORE INTO class_members (classroom_id, student_id, joined_at) VALUES (?, ?, ?)", classroom.id, studentId, new Date().toISOString());

  const worldSeeds = [
    ["nature", "Nature World", "Amati tumbuhan, hewan, ekosistem, dan hubungan di alam."],
    ["space", "Space Explorer", "Jelajahi planet, bulan, dan benda langit."],
    ["human", "Human Lab", "Kenali tubuh, pancaindra, dan cara menjaga kesehatan."],
    ["physics", "Physics Lab", "Coba konsep gaya, gerak, energi, cahaya, dan bunyi."],
    ["earth", "Earth Explorer", "Pelajari cuaca, siklus air, dan lingkungan bumi."],
    ["engineering", "Tech & Engineering", "Rancang mesin sederhana dan pecahkan tantangan rekayasa."],
  ] as const;
  for (const [index, [slug, title, description]] of worldSeeds.entries()) {
    await qrun("INSERT OR IGNORE INTO worlds (slug, title, description, position, published) VALUES (?, ?, ?, ?, 1)", slug, title, description, index + 1);
  }
  const world = (await q<{ id: number }>("SELECT id FROM worlds WHERE slug = 'nature'"))[0];
  await qrun("INSERT OR IGNORE INTO quests (world_id, slug, title, summary, learning_objective, xp_reward, position, published, presentation_mode, lab_kind, curriculum_phase, grade_band, review_status) VALUES (?, 'cahaya-untuk-tumbuh', 'Cahaya untuk Tumbuh', 'Kamu menemukan tanaman yang tumbuh di tempat dengan cahaya dan air berbeda. Coba bandingkan kondisi yang membantunya tumbuh.', 'Tumbuhan menggunakan cahaya, air, dan karbon dioksida untuk membuat makanan.', 25, 1, 1, 'simulation', 'plant-growth', 'Fase C', '4–5', 'reviewed')", world.id);
  const quest = (await q<{ id: number }>("SELECT id FROM quests WHERE slug = 'cahaya-untuk-tumbuh'"))[0];
  await qrun("INSERT OR IGNORE INTO questions (quest_id, prompt, explanation) VALUES (?, 'Apa yang dibutuhkan tumbuhan untuk membuat makanan melalui fotosintesis?', 'Cahaya membantu tumbuhan mengubah air dan karbon dioksida menjadi gula. Oksigen dilepaskan dalam proses ini.')", quest.id);
  const question = (await q<{ id: number }>("SELECT id FROM questions WHERE quest_id = ?", quest.id))[0];
  const options = [["Cahaya, air, dan karbon dioksida", 1], ["Oksigen, tanah, dan garam", 0], ["Hanya air dan tanah", 0]] as const;
  for (const [index, [label, correct]] of options.entries()) {
    await qrun("INSERT OR IGNORE INTO answer_options (question_id, label, is_correct, position) VALUES (?, ?, ?, ?)", question.id, label, correct, index + 1);
  }

  await qrun("INSERT OR IGNORE INTO achievements (slug, title, description, quests_required) VALUES ('penjaga-tunas', 'Penjaga Tunas', 'Selesaikan quest sains pertamamu.', 1)");
  const items = [
    ["hair-comet", "Rambut Kometa", "Rambut", "hair", "hair-comet", 1, 0],
    ["hair-orbit", "Rambut Orbit", "Rambut", "hair", "hair-orbit", 0, 3],
    ["hair-puff", "Rambut Pompom", "Rambut", "hair", "hair-puff", 1, 0],
    ["outfit-starter", "Jaket Penjelajah", "Pakaian", "outfit", "outfit-starter", 1, 0],
    ["outfit-garden", "Pakaian Penjaga Tunas", "Pakaian", "outfit", "outfit-garden", 1, 0],
    ["outfit-lab", "Jas Peneliti", "Pakaian", "outfit", "outfit-lab", 0, 1],
    ["shoes-starter", "Sepatu Jelajah", "Sepatu", "shoes", "shoes-starter", 1, 0],
    ["shoes-orbit", "Sepatu Orbit", "Sepatu", "shoes", "shoes-orbit", 0, 4],
    ["accessory-none", "Tanpa aksesori", "Aksesori", "accessory", "accessory-none", 1, 0],
    ["topi-penjelajah", "Topi Penjelajah", "Aksesori", "accessory", "topi-penjelajah", 0, 1],
    ["kacamata-lab", "Kacamata Lab", "Aksesori", "accessory", "kacamata-lab", 0, 2],
  ] as const;
  for (const item of items) await qrun("INSERT OR IGNORE INTO items (slug, title, category, slot, option_key, is_default, quests_required) VALUES (?, ?, ?, ?, ?, ?, ?)", ...item);
  for (const item of await q<{ id: number }>("SELECT id FROM items WHERE is_default = 1")) {
    await qrun("INSERT OR IGNORE INTO student_inventory (student_id, item_id, unlocked_at) VALUES (?, ?, ?)", studentId, item.id, new Date().toISOString());
  }
}
