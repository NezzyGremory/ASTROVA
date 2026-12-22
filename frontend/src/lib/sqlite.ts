import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

export type SqlRow = Record<string, unknown>;
export type UserRole = "student" | "teacher" | "admin";
export type UserRow = { id: number; nickname: string; role: UserRole; password_salt: string; password_hash: string };

type AstrovaGlobal = typeof globalThis & { astrovaSqlite?: DatabaseSync; astrovaSeeded?: boolean };
const globalForAstrova = globalThis as AstrovaGlobal;

function createSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT NOT NULL COLLATE NOCASE UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS student_profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      grade INTEGER,
      avatar_config TEXT NOT NULL DEFAULT '{"presentation":"explorer","hair":"hair-comet","outfit":"outfit-starter","shoes":"shoes-starter","accessory":"accessory-none"}',
      onboarded INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS classrooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      invite_code TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS class_members (
      classroom_id INTEGER NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at TEXT NOT NULL,
      PRIMARY KEY (classroom_id, student_id)
    );
    CREATE TABLE IF NOT EXISTS worlds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS quests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      world_id INTEGER NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      learning_objective TEXT NOT NULL,
      presentation_mode TEXT NOT NULL DEFAULT 'simulation',
      lab_kind TEXT NOT NULL DEFAULT 'none',
      curriculum_phase TEXT NOT NULL DEFAULT 'Fase C',
      grade_band TEXT NOT NULL DEFAULT '4–5',
      review_status TEXT NOT NULL DEFAULT 'pending',
      xp_reward INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quest_id INTEGER NOT NULL UNIQUE REFERENCES quests(id) ON DELETE CASCADE,
      prompt TEXT NOT NULL,
      explanation TEXT NOT NULL,
      question_type TEXT NOT NULL DEFAULT 'multiple_choice',
      image_url TEXT,
      scenario_text TEXT,
      config_json TEXT NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS answer_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0,
      UNIQUE (question_id, position)
    );
    CREATE TABLE IF NOT EXISTS quest_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quest_id INTEGER NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'in_progress',
      completed_at TEXT,
      PRIMARY KEY (user_id, quest_id)
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quest_id INTEGER NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      answer_option_id INTEGER NOT NULL REFERENCES answer_options(id),
      answer_json TEXT,
      is_correct INTEGER NOT NULL,
      reflection_text TEXT,
      submitted_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS xp_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quest_id INTEGER REFERENCES quests(id) ON DELETE SET NULL,
      amount INTEGER NOT NULL,
      reason TEXT NOT NULL,
      dedupe_key TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      quests_required INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS student_achievements (
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (student_id, achievement_id)
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      quests_required INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS student_inventory (
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (student_id, item_id)
    );
    CREATE TABLE IF NOT EXISTS simulation_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      simulation_slug TEXT NOT NULL,
      light_level TEXT NOT NULL,
      water_level TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      classroom_id INTEGER NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
      quest_id INTEGER NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      due_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS assignment_submissions (
      assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
      submitted_at TEXT,
      PRIMARY KEY (assignment_id, student_id)
    );
    CREATE INDEX IF NOT EXISTS quests_world_published_idx ON quests(world_id, published, position);
    CREATE INDEX IF NOT EXISTS attempts_user_quest_idx ON attempts(user_id, quest_id);
    CREATE INDEX IF NOT EXISTS assignments_classroom_idx ON assignments(classroom_id, due_at);
    CREATE INDEX IF NOT EXISTS assignment_submissions_student_idx ON assignment_submissions(student_id, status);
    CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
  `);

  const columns = db.prepare("PRAGMA table_info(student_profiles)").all() as Array<{ name: string }>;
  if (!columns.some((column) => column.name === "onboarded")) {
    db.exec("ALTER TABLE student_profiles ADD COLUMN onboarded INTEGER NOT NULL DEFAULT 0");
  }
  const itemColumns = db.prepare("PRAGMA table_info(items)").all() as Array<{ name: string }>;
  if (!itemColumns.some((column) => column.name === "slot")) db.exec("ALTER TABLE items ADD COLUMN slot TEXT NOT NULL DEFAULT 'accessory'");
  if (!itemColumns.some((column) => column.name === "option_key")) db.exec("ALTER TABLE items ADD COLUMN option_key TEXT NOT NULL DEFAULT 'accessory-none'");
  if (!itemColumns.some((column) => column.name === "is_default")) db.exec("ALTER TABLE items ADD COLUMN is_default INTEGER NOT NULL DEFAULT 0");
  const attemptColumns = db.prepare("PRAGMA table_info(attempts)").all() as Array<{ name: string }>;
  if (!attemptColumns.some((column) => column.name === "reflection_text")) db.exec("ALTER TABLE attempts ADD COLUMN reflection_text TEXT");
  if (!attemptColumns.some((column) => column.name === "answer_json")) db.exec("ALTER TABLE attempts ADD COLUMN answer_json TEXT");
  const questionColumns = db.prepare("PRAGMA table_info(questions)").all() as Array<{ name: string }>;
  if (!questionColumns.some((column) => column.name === "question_type")) db.exec("ALTER TABLE questions ADD COLUMN question_type TEXT NOT NULL DEFAULT 'multiple_choice'");
  if (!questionColumns.some((column) => column.name === "image_url")) db.exec("ALTER TABLE questions ADD COLUMN image_url TEXT");
  if (!questionColumns.some((column) => column.name === "scenario_text")) db.exec("ALTER TABLE questions ADD COLUMN scenario_text TEXT");
  if (!questionColumns.some((column) => column.name === "config_json")) db.exec("ALTER TABLE questions ADD COLUMN config_json TEXT NOT NULL DEFAULT '{}'");
  const questColumns = db.prepare("PRAGMA table_info(quests)").all() as Array<{ name: string }>;
  if (!questColumns.some((column) => column.name === "presentation_mode")) db.exec("ALTER TABLE quests ADD COLUMN presentation_mode TEXT NOT NULL DEFAULT 'simulation'");
  if (!questColumns.some((column) => column.name === "curriculum_phase")) db.exec("ALTER TABLE quests ADD COLUMN curriculum_phase TEXT NOT NULL DEFAULT 'Fase C'");
  if (!questColumns.some((column) => column.name === "grade_band")) db.exec("ALTER TABLE quests ADD COLUMN grade_band TEXT NOT NULL DEFAULT '4–5'");
  if (!questColumns.some((column) => column.name === "review_status")) db.exec("ALTER TABLE quests ADD COLUMN review_status TEXT NOT NULL DEFAULT 'pending'");
  if (!questColumns.some((column) => column.name === "lab_kind")) db.exec("ALTER TABLE quests ADD COLUMN lab_kind TEXT NOT NULL DEFAULT 'none'");
  db.exec("UPDATE quests SET lab_kind = 'plant-growth' WHERE slug = 'cahaya-untuk-tumbuh' AND lab_kind = 'none'");
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS answer_options_question_position_unique ON answer_options(question_id, position)");
  db.exec(`
    INSERT OR IGNORE INTO assignment_submissions (assignment_id, student_id, status, submitted_at)
    SELECT assignments.id, class_members.student_id,
      CASE WHEN quest_progress.status = 'completed' THEN 'completed' ELSE 'pending' END,
      quest_progress.completed_at
    FROM assignments
    INNER JOIN class_members ON class_members.classroom_id = assignments.classroom_id
    LEFT JOIN quest_progress ON quest_progress.user_id = class_members.student_id AND quest_progress.quest_id = assignments.quest_id;
  `);
  db.exec("UPDATE items SET slot = 'accessory', option_key = 'topi-penjelajah', is_default = 0 WHERE slug = 'topi-penjelajah'");
}

function createPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}

function seedUser(db: DatabaseSync, nickname: string, role: UserRole, password: string) {
  const existing = db.prepare("SELECT id FROM users WHERE nickname = ?").get(nickname);
  if (existing) return Number((existing as { id: number }).id);
  const credentials = createPassword(password);
  const result = db.prepare("INSERT INTO users (nickname, role, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(nickname, role, credentials.salt, credentials.hash, new Date().toISOString());
  return Number(result.lastInsertRowid);
}

function seedLocalData(db: DatabaseSync) {
  const studentId = seedUser(db, "astro-student", "student", "orbit-astrova");
  const teacherId = seedUser(db, "astro-teacher", "teacher", "orbit-astrova");
  seedUser(db, "astro-admin", "admin", "orbit-astrova");
  db.prepare("INSERT OR IGNORE INTO student_profiles (user_id, grade, onboarded) VALUES (?, 5, 1)").run(studentId);
  db.prepare("UPDATE student_profiles SET onboarded = 1 WHERE user_id = ?").run(studentId);

  db.prepare("INSERT OR IGNORE INTO classrooms (teacher_id, name, invite_code) VALUES (?, 'Kelas Contoh', 'ASTROVA-01')").run(teacherId);
  const classroom = db.prepare("SELECT id FROM classrooms WHERE invite_code = 'ASTROVA-01'").get() as { id: number };
  db.prepare("INSERT OR IGNORE INTO class_members (classroom_id, student_id, joined_at) VALUES (?, ?, ?)")
    .run(classroom.id, studentId, new Date().toISOString());

  const worldSeeds = [
    ["nature", "Nature World", "Amati tumbuhan, hewan, ekosistem, dan hubungan di alam."],
    ["space", "Space Explorer", "Jelajahi planet, bulan, dan benda langit."],
    ["human", "Human Lab", "Kenali tubuh, pancaindra, dan cara menjaga kesehatan."],
    ["physics", "Physics Lab", "Coba konsep gaya, gerak, energi, cahaya, dan bunyi."],
    ["earth", "Earth Explorer", "Pelajari cuaca, siklus air, dan lingkungan bumi."],
    ["engineering", "Tech & Engineering", "Rancang mesin sederhana dan pecahkan tantangan rekayasa."],
  ] as const;
  const insertWorld = db.prepare("INSERT OR IGNORE INTO worlds (slug, title, description, position, published) VALUES (?, ?, ?, ?, 1)");
  worldSeeds.forEach(([slug, title, description], index) => insertWorld.run(slug, title, description, index + 1));
  const world = db.prepare("SELECT id FROM worlds WHERE slug = 'nature'").get() as { id: number };
  db.prepare("INSERT OR IGNORE INTO quests (world_id, slug, title, summary, learning_objective, xp_reward, position, published) VALUES (?, 'cahaya-untuk-tumbuh', 'Cahaya untuk Tumbuh', 'Amati pengaruh cahaya pada proses fotosintesis.', 'Tumbuhan menggunakan cahaya, air, dan karbon dioksida untuk membuat makanan.', 25, 1, 1)").run(world.id);
  db.prepare("UPDATE quests SET summary = 'Kamu menemukan tanaman yang tumbuh di tempat dengan cahaya dan air berbeda. Coba bandingkan kondisi yang membantunya tumbuh.', presentation_mode = 'simulation', lab_kind = 'plant-growth', curriculum_phase = 'Fase C', grade_band = '4–5', review_status = 'reviewed' WHERE slug = 'cahaya-untuk-tumbuh'").run();
  const quest = db.prepare("SELECT id FROM quests WHERE slug = 'cahaya-untuk-tumbuh'").get() as { id: number };
  db.prepare("INSERT OR IGNORE INTO questions (quest_id, prompt, explanation) VALUES (?, 'Apa yang dibutuhkan tumbuhan untuk membuat makanan melalui fotosintesis?', 'Cahaya membantu tumbuhan mengubah air dan karbon dioksida menjadi gula. Oksigen dilepaskan dalam proses ini.')").run(quest.id);
  const question = db.prepare("SELECT id FROM questions WHERE quest_id = ?").get(quest.id) as { id: number };
  const options = [
    ["Cahaya, air, dan karbon dioksida", 1],
    ["Oksigen, tanah, dan garam", 0],
    ["Hanya air dan tanah", 0],
  ] as const;
  const optionCount = db.prepare("SELECT COUNT(*) AS count FROM answer_options WHERE question_id = ?").get(question.id) as { count: number };
  if (Number(optionCount.count) === 0) {
    const insertOption = db.prepare("INSERT OR IGNORE INTO answer_options (question_id, label, is_correct, position) VALUES (?, ?, ?, ?)");
    options.forEach(([label, correct], index) => insertOption.run(question.id, label, correct, index + 1));
  }

  db.prepare("INSERT OR IGNORE INTO achievements (slug, title, description, quests_required) VALUES ('penjaga-tunas', 'Penjaga Tunas', 'Selesaikan quest sains pertamamu.', 1)").run();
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
  const insertItem = db.prepare("INSERT OR IGNORE INTO items (slug, title, category, slot, option_key, is_default, quests_required) VALUES (?, ?, ?, ?, ?, ?, ?)");
  items.forEach((item) => insertItem.run(...item));
  const defaultItems = db.prepare("SELECT id FROM items WHERE is_default = 1").all() as Array<{ id: number }>;
  const inventoryInsert = db.prepare("INSERT OR IGNORE INTO student_inventory (student_id, item_id, unlocked_at) VALUES (?, ?, ?)");
  for (const item of defaultItems) inventoryInsert.run(studentId, item.id, new Date().toISOString());
}

export function getDb() {
  if (process.env.VERCEL) {
    throw new Error("Database SQLite lokal tidak bisa dipakai di Vercel. Sambungkan Supabase sebelum deployment.");
  }
  if (!globalForAstrova.astrovaSqlite) {
    const location = join(process.cwd(), "data", "astrova.sqlite");
    mkdirSync(dirname(location), { recursive: true });
    const db = new DatabaseSync(location);
    createSchema(db);
    globalForAstrova.astrovaSqlite = db;
  }
  if (process.env.NODE_ENV !== "production" && !globalForAstrova.astrovaSeeded) {
    seedLocalData(globalForAstrova.astrovaSqlite);
    globalForAstrova.astrovaSeeded = true;
  }
  return globalForAstrova.astrovaSqlite;
}

export function all<T = SqlRow>(sql: string, ...params: SQLInputValue[]) {
  return getDb().prepare(sql).all(...params) as T[];
}

export function one<T = SqlRow>(sql: string, ...params: SQLInputValue[]) {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function run(sql: string, ...params: SQLInputValue[]) {
  const result = getDb().prepare(sql).run(...params);
  return { changes: Number(result.changes), lastInsertRowid: Number(result.lastInsertRowid) };
}
