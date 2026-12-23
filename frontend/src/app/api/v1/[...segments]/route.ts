import { randomBytes, scryptSync } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSession, deleteSession, loginLocked, passwordProblem, publicUser, recordLogin, sessionUser, setPassword, temporaryPassword, verifyCredentials } from "@/lib/auth";
import { googleConfigured, googleEmail, googleStartUrl } from "@/lib/google";
import { all, one, run, transaction, type UserRow } from "@/lib/db";
import { describeRun, isLevel, MAX_DAYS, MIN_DAYS } from "@/lib/plantModel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ segments: string[] }> };
type ApiQuestRow = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  learning_objective: string;
  presentation_mode: string;
  lab_kind: string;
  curriculum_phase: string;
  grade_band: string;
  world_slug: string;
  world_title: string;
};

function success<T>(data: T, status = 200) {
  return NextResponse.json({ data, message: "OK" }, { status });
}

function failure(message: string, status: number, fields: Array<{ field: string; message: string }> = []) {
  return NextResponse.json({ data: null, message, errors: fields }, { status });
}

function validSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || new URL(origin).origin === new URL(request.url).origin;
}

async function body(request: NextRequest) {
  try { return await request.json() as Record<string, unknown>; }
  catch { return null; }
}

async function userFor(request: NextRequest, role?: "student" | "teacher" | "admin") {
  const user = await sessionUser(request.cookies.get("astrova_session")?.value);
  if (!user) return { user: null, response: failure("Sesi berakhir. Masuk kembali untuk melanjutkan.", 401) };
  if (role && user.role !== role) return { user: null, response: failure("Akun tidak memiliki akses untuk tindakan ini.", 403) };
  return { user, response: null };
}

async function questPayload(questId: number) {
  const quest = await one<ApiQuestRow>(
    `SELECT quests.id, quests.slug, quests.title, quests.summary, quests.learning_objective,
            quests.presentation_mode, quests.lab_kind, quests.curriculum_phase, quests.grade_band,
            worlds.slug AS world_slug, worlds.title AS world_title
     FROM quests INNER JOIN worlds ON worlds.id = quests.world_id
     WHERE quests.id = ? AND quests.published = 1 AND worlds.published = 1`, questId,
  );
  if (!quest) return null;
  const question = await one<{ id: number; prompt: string; question_type: string; image_url: string | null; scenario_text: string | null; config_json: string }>(
    "SELECT id, prompt, question_type, image_url, scenario_text, config_json FROM questions WHERE quest_id = ?", questId,
  );
  let config: { pairs?: Array<{ left: string; right: string }>; items?: string[] } = {};
  try { if (question) config = JSON.parse(question.config_json) as typeof config; }
  catch { config = {}; }
  const shuffle = <T,>(items: T[]) => {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  };
  const options = question ? (await all<{ id: number; label: string }>(
    "SELECT id, label FROM answer_options WHERE question_id = ? ORDER BY position, id", question.id,
  )) : [];
  return {
    id: quest.id,
    slug: quest.slug,
    title: quest.title,
    summary: quest.summary,
    learning_objective: quest.learning_objective,
    presentation_mode: quest.presentation_mode,
    lab_kind: quest.lab_kind,
    curriculum_phase: quest.curriculum_phase,
    grade_band: quest.grade_band,
    world: { slug: quest.world_slug, title: quest.world_title },
    question: question ? {
      id: question.id,
      prompt: question.prompt,
      question_type: question.question_type,
      image_url: question.image_url,
      scenario_text: question.scenario_text,
      answer_options: options,
      matching_left: question.question_type === "matching" ? (config.pairs ?? []).map((pair) => pair.left) : [],
      matching_options: question.question_type === "matching" ? shuffle((config.pairs ?? []).map((pair) => pair.right)) : [],
      ordering_items: question.question_type === "ordering" ? shuffle(config.items ?? []) : [],
    } : null,
  };
}

async function registerStudent(input: Record<string, unknown> | null) {
  if (!input || typeof input.nickname !== "string" || typeof input.password !== "string" || typeof input.password_confirmation !== "string") {
    return failure("Lengkapi nama panggilan dan kata sandi.", 422);
  }
  const nickname = input.nickname.trim();
  const password = input.password;
  const fields: Array<{ field: string; message: string }> = [];
  if (!/^[\p{L}\p{N}_ -]{2,32}$/u.test(nickname)) fields.push({ field: "nickname", message: "Nama panggilan harus 2–32 karakter." });
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) fields.push({ field: "password", message: "Kata sandi perlu minimal 8 karakter, berisi huruf dan angka." });
  if (password !== input.password_confirmation) fields.push({ field: "password_confirmation", message: "Konfirmasi kata sandi belum cocok." });
  if ((await one("SELECT id FROM users WHERE lower(nickname) = lower(?)", nickname))) fields.push({ field: "nickname", message: "Nama panggilan sudah digunakan." });
  if (fields.length) return failure("Periksa kembali data pendaftaran.", 422, fields);

  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, salt, 64).toString("hex");
  const result = await run("INSERT INTO users (nickname, role, password_salt, password_hash, created_at) VALUES (?, 'student', ?, ?, ?)",
    nickname, salt, passwordHash, new Date().toISOString());
  await run("INSERT INTO student_profiles (user_id) VALUES (?)", result.lastInsertRowid);
  const user = { id: result.lastInsertRowid, nickname, role: "student" as const };
  const session = await createSession(user.id);
  const response = success(publicUser(user), 201);
  response.cookies.set("astrova_session", session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}

async function login(input: Record<string, unknown> | null) {
  if (!input || typeof input.nickname !== "string" || typeof input.password !== "string") return failure("Masukkan nama akun dan kata sandi.", 422);
  const key = input.nickname.trim().toLowerCase();
  if (loginLocked(key)) return failure("Terlalu banyak percobaan. Tunggu 10 menit atau minta guru mengatur ulang kata sandimu.", 429);
  const user = await verifyCredentials(input.nickname.trim(), input.password);
  recordLogin(key, !!user);
  if (!user) return failure("Nama akun atau kata sandi belum cocok.", 401);
  const session = await createSession(user.id);
  const response = success(publicUser(user));
  response.cookies.set("astrova_session", session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}

async function changePassword(userId: number, token: string | undefined, input: Record<string, unknown> | null) {
  const current = typeof input?.current_password === "string" ? input.current_password : "";
  const next = typeof input?.new_password === "string" ? input.new_password : "";
  const fields: Array<{ field: string; message: string }> = [];
  const account = await one<{ nickname: string }>("SELECT nickname FROM users WHERE id = ?", userId);
  if (!account || !(await verifyCredentials(account.nickname, current))) fields.push({ field: "current_password", message: "Kata sandi saat ini belum cocok." });
  const problem = passwordProblem(next);
  if (problem) fields.push({ field: "new_password", message: problem });
  else if (next !== input?.new_password_confirmation) fields.push({ field: "new_password_confirmation", message: "Konfirmasi kata sandi belum cocok." });
  if (fields.length) return failure("Periksa kembali data kata sandi.", 422, fields);
  await setPassword(userId, next, token);
  return success({ changed: true });
}

// Pengatur ulang menggantikan "lupa sandi lewat email": akun anak tidak menyimpan email.
async function resetPassword(actor: { id: number; role: string }, targetId: number) {
  const target = await one<{ id: number; nickname: string; role: string }>("SELECT id, nickname, role FROM users WHERE id = ?", targetId);
  if (!target || target.id === actor.id) return failure("Akun tidak ditemukan.", 404);
  if (actor.role === "teacher") {
    const mine = await one("SELECT 1 FROM class_members INNER JOIN classrooms ON classrooms.id = class_members.classroom_id WHERE class_members.student_id = ? AND classrooms.teacher_id = ?", targetId, actor.id);
    if (!mine || target.role !== "student") return failure("Akun tidak ditemukan atau bukan siswa di kelasmu.", 404);
  }
  const password = temporaryPassword();
  await setPassword(targetId, password);
  recordLogin(target.nickname.toLowerCase(), true);
  return success({ id: target.id, nickname: target.nickname, temporary_password: password });
}

async function worlds() {
  return success((await all<{ id: number; slug: string; title: string; description: string; quests_count: number }>(
    `SELECT worlds.id, worlds.slug, worlds.title, worlds.description,
            (SELECT COUNT(*) FROM quests WHERE quests.world_id = worlds.id AND quests.published = 1) AS quests_count
     FROM worlds WHERE worlds.published = 1 ORDER BY worlds.position, worlds.id`,
  )));
}

async function quests(request: NextRequest) {
  const worldSlug = new URL(request.url).searchParams.get("world") ?? "nature";
  const rows = await all<{ id: number }>(
    `SELECT quests.id FROM quests
     INNER JOIN worlds ON worlds.id = quests.world_id
     WHERE worlds.slug = ? AND worlds.published = 1 AND quests.published = 1
     ORDER BY quests.position, quests.id`, worldSlug,
  );
  return success((await Promise.all(rows.map((row) => questPayload(row.id)))).filter(Boolean));
}

async function dashboard(user: Pick<UserRow, "id" | "nickname">) {
  const counts = await one<{ total: number; completed: number; xp: number }>(
    `SELECT
       (SELECT COUNT(*) FROM quests WHERE published = 1) AS total,
       (SELECT COUNT(*) FROM quest_progress WHERE user_id = ? AND status = 'completed') AS completed,
       COALESCE((SELECT SUM(amount) FROM xp_transactions WHERE user_id = ?), 0) AS xp`, user.id, user.id,
  );
  const recommended = await one<{ id: number }>(
    `SELECT quests.id FROM quests
     WHERE quests.published = 1 AND NOT EXISTS (
       SELECT 1 FROM quest_progress WHERE quest_progress.quest_id = quests.id AND quest_progress.user_id = ? AND quest_progress.status = 'completed'
     ) ORDER BY quests.position, quests.id LIMIT 1`, user.id,
  );
  const assignments = await all<{ id: number; title: string; quest_title: string; due_at: string | null; status: "pending" | "completed"; submitted_at: string | null }>(
    `SELECT assignments.id, assignments.title, quests.title AS quest_title, assignments.due_at,
            COALESCE(assignment_submissions.status, 'pending') AS status, assignment_submissions.submitted_at
     FROM assignments INNER JOIN quests ON quests.id = assignments.quest_id
     INNER JOIN class_members ON class_members.classroom_id = assignments.classroom_id
     LEFT JOIN assignment_submissions ON assignment_submissions.assignment_id = assignments.id AND assignment_submissions.student_id = ?
     WHERE class_members.student_id = ? ORDER BY assignments.id DESC LIMIT 5`, user.id,
    user.id,
  );
  const xp = Number(counts?.xp ?? 0);
  return success({
    nickname: user.nickname,
    level: Math.floor(xp / 100) + 1,
    xp,
    completed_quests: Number(counts?.completed ?? 0),
    total_quests: Number(counts?.total ?? 0),
    recommended_quest: recommended ? (await questPayload(recommended.id)) : null,
    assignments,
  });
}

async function collection(userId: number) {
  const achievements = (await all<{ id: number; slug: string; title: string; description: string; unlocked: number }>(
    `SELECT achievements.id, achievements.slug, achievements.title, achievements.description,
            CASE WHEN student_achievements.student_id IS NULL THEN 0 ELSE 1 END AS unlocked
     FROM achievements LEFT JOIN student_achievements
       ON student_achievements.achievement_id = achievements.id AND student_achievements.student_id = ?
     WHERE achievements.published = 1 OR student_achievements.student_id IS NOT NULL ORDER BY achievements.id`, userId,
  )).map((item) => ({ ...item, unlocked: Boolean(item.unlocked) }));
  const items = (await all<{ id: number; slug: string; title: string; category: string; slot: string; option_key: string; unlocked: number; is_default: number; quests_required: number }>(
    `SELECT items.id, items.slug, items.title, items.category, items.slot, items.option_key,
            items.is_default, items.quests_required,
            CASE WHEN items.is_default = 1 OR student_inventory.student_id IS NOT NULL THEN 1 ELSE 0 END AS unlocked
     FROM items LEFT JOIN student_inventory
       ON student_inventory.item_id = items.id AND student_inventory.student_id = ?
     WHERE items.published = 1 OR items.is_default = 1 OR student_inventory.student_id IS NOT NULL ORDER BY items.slot, items.id`, userId,
  )).map((item) => ({ ...item, unlocked: Boolean(item.unlocked), is_default: Boolean(item.is_default) }));
  return success({ achievements, items });
}

async function profile(userId: number) {
  const row = await one<{ avatar_config: string; onboarded: number }>("SELECT avatar_config, onboarded FROM student_profiles WHERE user_id = ?", userId);
  if (!row) return failure("Profil siswa belum tersedia.", 404);
  let saved: Record<string, unknown> = {};
  try { saved = JSON.parse(row.avatar_config) as Record<string, unknown>; }
  catch { saved = {}; }
  const avatar = { presentation: "explorer", hair: "hair-comet", outfit: "outfit-starter", shoes: "shoes-starter", accessory: "accessory-none", ...saved };
  return success({ avatar, onboarding_complete: Boolean(row.onboarded) });
}

async function saveProfile(userId: number, input: Record<string, unknown> | null) {
  const avatar = input?.avatar;
  if (!avatar || typeof avatar !== "object" || Array.isArray(avatar)) return failure("Pilih tampilan avatar terlebih dahulu.", 422);
  const config = avatar as Record<string, unknown>;
  if (config.presentation !== "explorer" && config.presentation !== "explorerine") {
    return failure("Pilihan karakter tidak tersedia.", 422, [{ field: "presentation", message: "Pilih salah satu karakter awal." }]);
  }
  const requiredSlots = ["hair", "outfit", "shoes", "accessory"] as const;
  for (const slot of requiredSlots) {
    const key = config[slot];
    if (typeof key !== "string") return failure("Konfigurasi avatar belum lengkap.", 422, [{ field: slot, message: "Pilih item untuk slot ini." }]);
    const item = await one<{ id: number }>(
      `SELECT items.id FROM items WHERE items.option_key = ? AND items.slot = ?
       AND (items.is_default = 1 OR EXISTS (
         SELECT 1 FROM student_inventory WHERE student_inventory.item_id = items.id AND student_inventory.student_id = ?
       ))`, key, slot, userId,
    );
    if (!item) return failure("Item avatar ini belum terbuka.", 422, [{ field: slot, message: "Selesaikan quest untuk membuka item ini." }]);
  }
  const serialized = JSON.stringify({ presentation: config.presentation, hair: config.hair, outfit: config.outfit, shoes: config.shoes, accessory: config.accessory });
  await run("UPDATE student_profiles SET avatar_config = ?, onboarded = 1 WHERE user_id = ?", serialized, userId);
  return success({ avatar: JSON.parse(serialized) as Record<string, string>, onboarding_complete: true });
}

async function learningProgress(userId: number) {
  const summary = await one<{ total: number; completed: number; attempts: number; correct: number; experiments: number }>(
    `SELECT
       (SELECT COUNT(*) FROM quests WHERE published = 1) AS total,
       (SELECT COUNT(*) FROM quest_progress WHERE user_id = ? AND status = 'completed') AS completed,
       (SELECT COUNT(*) FROM attempts WHERE user_id = ?) AS attempts,
       (SELECT COUNT(*) FROM attempts WHERE user_id = ? AND is_correct = 1) AS correct,
       (SELECT COUNT(*) FROM simulation_runs WHERE user_id = ?) AS experiments`, userId, userId, userId, userId,
  );
  const objectives = (await all<{ quest_id: number; title: string; learning_objective: string; completed: number; attempts: number; correct: number }>(
    `SELECT quests.id AS quest_id, quests.title, quests.learning_objective,
            CASE WHEN quest_progress.status = 'completed' THEN 1 ELSE 0 END AS completed,
            COUNT(attempts.id) AS attempts,
            COALESCE(SUM(attempts.is_correct), 0) AS correct
     FROM quests LEFT JOIN quest_progress ON quest_progress.quest_id = quests.id AND quest_progress.user_id = ?
     LEFT JOIN attempts ON attempts.quest_id = quests.id AND attempts.user_id = ?
     WHERE quests.published = 1 GROUP BY quests.id, quest_progress.status ORDER BY quests.position, quests.id`, userId, userId,
  )).map((objective) => ({ ...objective, completed: Boolean(objective.completed) }));
  const history = (await all<{ id: number; quest_title: string; is_correct: number; reflection_text: string | null; submitted_at: string }>(
    `SELECT attempts.id, quests.title AS quest_title, attempts.is_correct, attempts.reflection_text, attempts.submitted_at
     FROM attempts INNER JOIN quests ON quests.id = attempts.quest_id
     WHERE attempts.user_id = ? ORDER BY attempts.id DESC LIMIT 20`, userId,
  )).map((attempt) => ({ ...attempt, is_correct: Boolean(attempt.is_correct) }));
  const achievements = await all<{ title: string; unlocked_at: string }>(
    `SELECT achievements.title, student_achievements.unlocked_at FROM student_achievements
     INNER JOIN achievements ON achievements.id = student_achievements.achievement_id
     WHERE student_achievements.student_id = ? ORDER BY student_achievements.unlocked_at DESC`, userId,
  );
  return success({
    summary: {
      quests_completed: Number(summary?.completed ?? 0),
      quests_total: Number(summary?.total ?? 0),
      quiz_attempts: Number(summary?.attempts ?? 0),
      correct_answers: Number(summary?.correct ?? 0),
      experiments: Number(summary?.experiments ?? 0),
    },
    objectives,
    history,
    achievement_history: achievements,
  });
}

async function teacherDashboard(userId: number, requestedClassroomId?: number) {
  const classrooms = (await all<{ id: number; name: string; invite_code: string; students_count: number }>(
    `SELECT classrooms.id, classrooms.name, classrooms.invite_code, COUNT(class_members.student_id) AS students_count
     FROM classrooms LEFT JOIN class_members ON class_members.classroom_id = classrooms.id
     WHERE classrooms.teacher_id = ? GROUP BY classrooms.id ORDER BY classrooms.id`, userId,
  )).map((classroom) => ({ ...classroom, students_count: Number(classroom.students_count) }));
  const classroom = requestedClassroomId
    ? classrooms.find((item) => item.id === requestedClassroomId)
    : classrooms[0];
  if (requestedClassroomId && !classroom) return failure("Kelas tidak ditemukan atau bukan bagian dari akunmu.", 404);
  const availableQuests = await all<{ id: number; title: string }>("SELECT id, title FROM quests WHERE published = 1 ORDER BY title");
  if (!classroom) return success({ classrooms, classroom_id: null, class_name: null, invite_code: null, students_count: 0, quest_completions: 0, objectives_to_review: 0, students: [], assignments: [], recent_attempts: [], difficult_concepts: [], available_quests: availableQuests });
  const completions = await one<{ count: number }>(
    `SELECT COUNT(*) AS count FROM quest_progress
     INNER JOIN class_members ON class_members.student_id = quest_progress.user_id
     WHERE class_members.classroom_id = ? AND quest_progress.status = 'completed'`, classroom.id,
  );
  const review = await one<{ count: number }>(
    `SELECT COUNT(*) AS count FROM questions
     WHERE EXISTS (
       SELECT 1 FROM attempts INNER JOIN class_members ON class_members.student_id = attempts.user_id
       WHERE attempts.question_id = questions.id AND attempts.is_correct = 0 AND class_members.classroom_id = ?
     ) AND NOT EXISTS (
       SELECT 1 FROM attempts INNER JOIN class_members ON class_members.student_id = attempts.user_id
       WHERE attempts.question_id = questions.id AND attempts.is_correct = 1 AND class_members.classroom_id = ?
     )`, classroom.id, classroom.id,
  );
  const students = (await all<{ id: number; nickname: string; quests_completed: number; quests_total: number; quiz_attempts: number; correct_answers: number; xp: number }>(
    `SELECT users.id, users.nickname,
       (SELECT COUNT(*) FROM quest_progress WHERE quest_progress.user_id = users.id AND quest_progress.status = 'completed') AS quests_completed,
       (SELECT COUNT(*) FROM quests WHERE quests.published = 1) AS quests_total,
       (SELECT COUNT(*) FROM attempts WHERE attempts.user_id = users.id) AS quiz_attempts,
       (SELECT COUNT(*) FROM attempts WHERE attempts.user_id = users.id AND attempts.is_correct = 1) AS correct_answers,
       COALESCE((SELECT SUM(amount) FROM xp_transactions WHERE xp_transactions.user_id = users.id), 0) AS xp
     FROM class_members INNER JOIN users ON users.id = class_members.student_id
     WHERE class_members.classroom_id = ? ORDER BY users.nickname`, classroom.id,
  )).map((student) => ({ ...student, quests_completed: Number(student.quests_completed), quests_total: Number(student.quests_total), quiz_attempts: Number(student.quiz_attempts), correct_answers: Number(student.correct_answers), xp: Number(student.xp) }));
  const assignments = (await all<{ id: number; title: string; quest_title: string; due_at: string | null; created_at: string; completed_students: number; students_count: number }>(
    `SELECT assignments.id, assignments.title, quests.title AS quest_title, assignments.due_at, assignments.created_at,
            (SELECT COUNT(*) FROM assignment_submissions WHERE assignment_submissions.assignment_id = assignments.id AND status = 'completed') AS completed_students,
            (SELECT COUNT(*) FROM class_members WHERE class_members.classroom_id = assignments.classroom_id) AS students_count
     FROM assignments INNER JOIN quests ON quests.id = assignments.quest_id
     WHERE assignments.classroom_id = ? ORDER BY assignments.id DESC`, classroom.id,
  )).map((assignment) => ({ ...assignment, completed_students: Number(assignment.completed_students), students_count: Number(assignment.students_count) }));
  const recentAttempts = (await all<{ id: number; nickname: string; quest_title: string; is_correct: number; submitted_at: string }>(
    `SELECT attempts.id, users.nickname, quests.title AS quest_title, attempts.is_correct, attempts.submitted_at
     FROM attempts INNER JOIN users ON users.id = attempts.user_id
     INNER JOIN quests ON quests.id = attempts.quest_id
     INNER JOIN class_members ON class_members.student_id = users.id
     WHERE class_members.classroom_id = ? ORDER BY attempts.id DESC LIMIT 8`, classroom.id,
  )).map((attempt) => ({ ...attempt, is_correct: Boolean(attempt.is_correct) }));
  const difficultConcepts = await all<{ quest_title: string; prompt: string; incorrect_answers: number }>(
    `SELECT quests.title AS quest_title, questions.prompt,
            SUM(CASE WHEN attempts.is_correct = 0 THEN 1 ELSE 0 END) AS incorrect_answers
     FROM attempts INNER JOIN questions ON questions.id = attempts.question_id
     INNER JOIN quests ON quests.id = attempts.quest_id
     INNER JOIN class_members ON class_members.student_id = attempts.user_id
     WHERE class_members.classroom_id = ? GROUP BY questions.id, quests.title
     HAVING SUM(CASE WHEN attempts.is_correct = 0 THEN 1 ELSE 0 END) > 0
        AND SUM(CASE WHEN attempts.is_correct = 1 THEN 1 ELSE 0 END) = 0
     ORDER BY incorrect_answers DESC LIMIT 5`, classroom.id,
  );
  return success({
    classrooms,
    classroom_id: classroom.id,
    class_name: classroom.name,
    invite_code: classroom.invite_code,
    students_count: Number(classroom.students_count),
    quest_completions: Number(completions?.count ?? 0),
    objectives_to_review: Number(review?.count ?? 0),
    students,
    assignments,
    recent_attempts: recentAttempts,
    difficult_concepts: difficultConcepts,
    available_quests: availableQuests,
  });
}

async function createClassroom(userId: number, input: Record<string, unknown> | null) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  if (name.length < 2 || name.length > 80) return failure("Nama kelas harus 2–80 karakter.", 422, [{ field: "name", message: "Masukkan nama kelas yang valid." }]);
  let inviteCode = "";
  do { inviteCode = `AV-${randomBytes(4).toString("hex").toUpperCase()}`; }
  while ((await one("SELECT id FROM classrooms WHERE invite_code = ?", inviteCode)));
  const result = await run("INSERT INTO classrooms (teacher_id, name, invite_code) VALUES (?, ?, ?)", userId, name, inviteCode);
  return success({ id: result.lastInsertRowid, name, invite_code: inviteCode }, 201);
}

async function renameClassroom(userId: number, classroomId: number, input: Record<string, unknown> | null) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  if (name.length < 2 || name.length > 80) return failure("Nama kelas harus 2–80 karakter.", 422, [{ field: "name", message: "Masukkan nama kelas yang valid." }]);
  const classroom = await one<{ id: number }>("SELECT id FROM classrooms WHERE id = ? AND teacher_id = ?", classroomId, userId);
  if (!classroom) return failure("Kelas tidak ditemukan atau bukan bagian dari akunmu.", 404);
  await run("UPDATE classrooms SET name = ? WHERE id = ?", name, classroomId);
  return success({ id: classroomId, name });
}

async function createAssignment(userId: number, input: Record<string, unknown> | null) {
  const requestedClassroomId = Number(input?.classroom_id);
  const classroom = Number.isInteger(requestedClassroomId) && requestedClassroomId > 0
    ? (await one<{ id: number }>("SELECT id FROM classrooms WHERE id = ? AND teacher_id = ?", requestedClassroomId, userId))
    : (await one<{ id: number }>("SELECT id FROM classrooms WHERE teacher_id = ? ORDER BY id LIMIT 1", userId));
  if (!classroom) return failure("Buat kelas terlebih dahulu sebelum memberikan tugas.", 409);
  const questId = Number(input?.quest_id);
  if (!Number.isInteger(questId) || questId < 1) return failure("Pilih quest untuk tugas ini.", 422, [{ field: "quest_id", message: "Quest wajib dipilih." }]);
  const quest = await one<{ title: string }>("SELECT title FROM quests WHERE id = ? AND published = 1", questId);
  if (!quest) return failure("Quest belum diterbitkan.", 422, [{ field: "quest_id", message: "Pilih quest yang tersedia." }]);
  const rawTitle = typeof input?.title === "string" ? input.title.trim() : "";
  if (rawTitle.length > 100) return failure("Nama tugas terlalu panjang.", 422, [{ field: "title", message: "Gunakan maksimal 100 karakter." }]);
  const title = rawTitle || `Pelajari: ${quest.title}`;
  const rawDueAt = typeof input?.due_at === "string" ? input.due_at.trim() : "";
  const dueAtDate = rawDueAt ? new Date(`${rawDueAt}T00:00:00.000Z`) : null;
  if (rawDueAt && (!/^\d{4}-\d{2}-\d{2}$/.test(rawDueAt) || Number.isNaN(dueAtDate?.valueOf()) || dueAtDate?.toISOString().slice(0, 10) !== rawDueAt)) {
    return failure("Tanggal batas waktu tidak valid.", 422, [{ field: "due_at", message: "Pilih tanggal kalender yang valid." }]);
  }
  const dueAt = rawDueAt || null;
  const result = await run("INSERT INTO assignments (classroom_id, quest_id, title, due_at, created_at) VALUES (?, ?, ?, ?, ?)",
    classroom.id, questId, title, dueAt, new Date().toISOString());
  await run(`INSERT OR IGNORE INTO assignment_submissions (assignment_id, student_id, status, submitted_at)
       SELECT ?, class_members.student_id,
         CASE WHEN quest_progress.status = 'completed' THEN 'completed' ELSE 'pending' END,
         quest_progress.completed_at
       FROM class_members LEFT JOIN quest_progress ON quest_progress.user_id = class_members.student_id AND quest_progress.quest_id = ?
       WHERE class_members.classroom_id = ?`, result.lastInsertRowid, questId, classroom.id);
  return success({ id: result.lastInsertRowid, title, quest_title: quest.title, due_at: dueAt }, 201);
}

async function joinClass(userId: number, input: Record<string, unknown> | null) {
  const inviteCode = typeof input?.invite_code === "string" ? input.invite_code.trim().toUpperCase() : "";
  const classroom = await one<{ id: number; name: string }>("SELECT id, name FROM classrooms WHERE invite_code = ?", inviteCode);
  if (!classroom) return failure("Kode kelas tidak ditemukan.", 404, [{ field: "invite_code", message: "Periksa kembali kode dari gurumu." }]);
  await run("INSERT OR IGNORE INTO class_members (classroom_id, student_id, joined_at) VALUES (?, ?, ?)", classroom.id, userId, new Date().toISOString());
  await run(`INSERT OR IGNORE INTO assignment_submissions (assignment_id, student_id, status, submitted_at)
       SELECT assignments.id, ?,
         CASE WHEN quest_progress.status = 'completed' THEN 'completed' ELSE 'pending' END,
         quest_progress.completed_at
       FROM assignments LEFT JOIN quest_progress ON quest_progress.user_id = ? AND quest_progress.quest_id = assignments.quest_id
       WHERE assignments.classroom_id = ?`, userId, userId, classroom.id);
  return success({ classroom_name: classroom.name });
}

async function adminOverview() {
  const count = async (sql: string) => Number(((await one<{ count: number }>(sql))?.count) ?? 0);
  const worlds = await all<{ id: number; slug: string; title: string; description: string; published: number; quests_count: number }>(
    `SELECT worlds.id, worlds.slug, worlds.title, worlds.description, worlds.published,
            (SELECT COUNT(*) FROM quests WHERE quests.world_id = worlds.id) AS quests_count
     FROM worlds ORDER BY worlds.position, worlds.id`,
  );
  const quests = await all<{ id: number; slug: string; title: string; summary: string; learning_objective: string; world_title: string; published: number; xp_reward: number; curriculum_phase: string; grade_band: string; review_status: string }>(
    `SELECT quests.id, quests.slug, quests.title, quests.summary, quests.learning_objective, worlds.title AS world_title, quests.published, quests.xp_reward,
            quests.curriculum_phase, quests.grade_band, quests.review_status
     FROM quests INNER JOIN worlds ON worlds.id = quests.world_id ORDER BY worlds.position, quests.position`,
  );
  const users = await all<{ id: number; nickname: string; role: string }>("SELECT id, nickname, role FROM users ORDER BY role, nickname");
  const achievements = await all<{ id: number; slug: string; title: string; description: string; quests_required: number; published: number }>("SELECT id, slug, title, description, quests_required, published FROM achievements ORDER BY id");
  const items = await all<{ id: number; slug: string; title: string; category: string; slot: string; option_key: string; quests_required: number; is_default: number; published: number }>(
    "SELECT id, slug, title, category, slot, option_key, quests_required, is_default, published FROM items ORDER BY slot, id",
  );
  return success({
    users_count: (await count("SELECT COUNT(*) AS count FROM users")),
    students: (await count("SELECT COUNT(*) AS count FROM users WHERE role = 'student'")),
    teachers: (await count("SELECT COUNT(*) AS count FROM users WHERE role = 'teacher'")),
    classrooms: (await count("SELECT COUNT(*) AS count FROM classrooms")),
    worlds: worlds.map((world) => ({ ...world, published: Boolean(world.published) })),
    quests: await Promise.all(quests.map(async (quest) => {
      const question = await one<{ prompt: string; explanation: string; question_type: string; scenario_text: string | null; image_url: string | null; config_json: string }>(
        "SELECT prompt, explanation, question_type, scenario_text, image_url, config_json FROM questions WHERE quest_id = ?", quest.id,
      );
      let config: { pairs?: Array<{ left: string; right: string }>; items?: string[] } = {};
      try { if (question) config = JSON.parse(question.config_json) as typeof config; }
      catch { config = {}; }
      const answerOptions = question ? (await all<{ label: string; is_correct: number }>("SELECT label, is_correct FROM answer_options WHERE question_id = (SELECT id FROM questions WHERE quest_id = ?) ORDER BY position", quest.id))
        .filter((option) => option.label !== "Jawaban interaktif")
        .map((option) => ({ ...option, is_correct: Boolean(option.is_correct) })) : [];
      return {
        ...quest,
        published: Boolean(quest.published),
        question: question ? {
          question_type: question.question_type,
          prompt: question.prompt,
          explanation: question.explanation,
          scenario_text: question.scenario_text,
          image_url: question.image_url,
          answer_options: answerOptions,
          matching_pairs: config.pairs ?? [],
          ordering_items: config.items ?? [],
        } : null,
      };
    })),
    users,
    achievements: achievements.map((achievement) => ({ ...achievement, published: Boolean(achievement.published) })),
    items: items.map((item) => ({ ...item, is_default: Boolean(item.is_default), published: Boolean(item.published) })),
  });
}

async function updateAchievement(id: number, input: Record<string, unknown> | null) {
  const current = await one<{ id: number }>("SELECT id FROM achievements WHERE id = ?", id);
  if (!current) return failure("Lencana tidak ditemukan.", 404);
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const description = typeof input?.description === "string" ? input.description.trim() : "";
  const questsRequired = Number(input?.quests_required);
  const published = typeof input?.published === "boolean" ? input.published : null;
  const errors: Array<{ field: string; message: string }> = [];
  if (title.length < 3 || title.length > 80) errors.push({ field: "title", message: "Nama lencana perlu 3–80 karakter." });
  if (description.length < 8 || description.length > 240) errors.push({ field: "description", message: "Deskripsi perlu 8–240 karakter." });
  if (!Number.isInteger(questsRequired) || questsRequired < 1 || questsRequired > 100) errors.push({ field: "quests_required", message: "Syarat quest perlu angka 1–100." });
  if (published === null) errors.push({ field: "published", message: "Pilih status terbit lencana." });
  if (errors.length) return failure("Periksa kembali aturan lencana.", 422, errors);
  await run("UPDATE achievements SET title = ?, description = ?, quests_required = ?, published = ? WHERE id = ?", title, description, questsRequired, published ? 1 : 0, id);
  if (published) {
    const eligibleStudents = await all<{ id: number }>(
      `SELECT users.id FROM users WHERE users.role = 'student' AND
       (SELECT COUNT(*) FROM quest_progress WHERE quest_progress.user_id = users.id AND quest_progress.status = 'completed') >= ?`, questsRequired,
    );
    for (const student of eligibleStudents) await run("INSERT OR IGNORE INTO student_achievements (student_id, achievement_id, unlocked_at) VALUES (?, ?, ?)", student.id, id, new Date().toISOString());
  }
  return success({ id, title, description, quests_required: questsRequired, published });
}

async function updateItem(id: number, input: Record<string, unknown> | null) {
  const current = await one<{ id: number }>("SELECT id FROM items WHERE id = ?", id);
  if (!current) return failure("Item wardrobe tidak ditemukan.", 404);
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const category = typeof input?.category === "string" ? input.category.trim() : "";
  const questsRequired = Number(input?.quests_required);
  const published = typeof input?.published === "boolean" ? input.published : null;
  const errors: Array<{ field: string; message: string }> = [];
  if (title.length < 3 || title.length > 80) errors.push({ field: "title", message: "Nama item perlu 3–80 karakter." });
  if (category.length < 2 || category.length > 40) errors.push({ field: "category", message: "Kategori perlu 2–40 karakter." });
  if (!Number.isInteger(questsRequired) || questsRequired < 0 || questsRequired > 100) errors.push({ field: "quests_required", message: "Syarat quest perlu angka 0–100." });
  if (published === null) errors.push({ field: "published", message: "Pilih status terbit item." });
  if (errors.length) return failure("Periksa kembali aturan item.", 422, errors);
  await run("UPDATE items SET title = ?, category = ?, quests_required = ?, published = ? WHERE id = ?", title, category, questsRequired, published ? 1 : 0, id);
  if (published) {
    const eligibleStudents = await all<{ id: number }>(
      `SELECT users.id FROM users WHERE users.role = 'student' AND
       (SELECT COUNT(*) FROM quest_progress WHERE quest_progress.user_id = users.id AND quest_progress.status = 'completed') >= ?`, questsRequired,
    );
    for (const student of eligibleStudents) await run("INSERT OR IGNORE INTO student_inventory (student_id, item_id, unlocked_at) VALUES (?, ?, ?)", student.id, id, new Date().toISOString());
  }
  return success({ id, title, category, quests_required: questsRequired, published });
}

async function updateWorld(id: number, input: Record<string, unknown> | null) {
  const current = await one<{ id: number }>("SELECT id FROM worlds WHERE id = ?", id);
  if (!current) return failure("Dunia belajar tidak ditemukan.", 404);
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const description = typeof input?.description === "string" ? input.description.trim() : "";
  const published = typeof input?.published === "boolean" ? input.published : null;
  const errors: Array<{ field: string; message: string }> = [];
  if (title.length < 3 || title.length > 60) errors.push({ field: "title", message: "Nama dunia perlu 3–60 karakter." });
  if (description.length < 12 || description.length > 280) errors.push({ field: "description", message: "Deskripsi perlu 12–280 karakter." });
  if (published === null) errors.push({ field: "published", message: "Pilih status terbit dunia." });
  if (errors.length) return failure("Periksa kembali informasi dunia.", 422, errors);
  if (!published) {
    const linkedAssignments = Number((await one<{ count: number }>(
      "SELECT COUNT(*) AS count FROM assignments INNER JOIN quests ON quests.id = assignments.quest_id WHERE quests.world_id = ?", id,
    ))?.count ?? 0);
    if (linkedAssignments > 0) return failure("Dunia masih digunakan oleh tugas kelas yang sudah dibuat.", 409);
  }
  await run("UPDATE worlds SET title = ?, description = ?, published = ? WHERE id = ?", title, description, published ? 1 : 0, id);
  return success({ id, title, description, published });
}

async function updateUserRole(adminId: number, userId: number, input: Record<string, unknown> | null) {
  const role = input?.role;
  if (userId === adminId) return failure("Peran akun administrator yang sedang digunakan tidak dapat diubah.", 409);
  if (role !== "student" && role !== "teacher" && role !== "admin") return failure("Peran akun tidak valid.", 422, [{ field: "role", message: "Pilih siswa, guru, atau admin." }]);
  if (!(await one("SELECT id FROM users WHERE id = ?", userId))) return failure("Akun tidak ditemukan.", 404);
  try { await run("UPDATE users SET role = ? WHERE id = ?", role, userId); }
  catch (error) {
    // Database guard: an account that still has student data (profile, class membership) cannot change role.
    if (error instanceof Error && error.message.includes("masih tercatat")) return failure("Akun ini masih punya data siswa (profil atau kelas), jadi peran belum bisa diubah.", 409);
    throw error;
  }
  return success({ id: userId, role });
}

async function createAdminQuest(input: Record<string, unknown> | null) {
  const worldSlug = typeof input?.world_slug === "string" ? input.world_slug : "";
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const summary = typeof input?.summary === "string" ? input.summary.trim() : "";
  const objective = typeof input?.learning_objective === "string" ? input.learning_objective.trim() : "";
  const prompt = typeof input?.prompt === "string" ? input.prompt.trim() : "";
  const explanation = typeof input?.explanation === "string" ? input.explanation.trim() : "";
  const presentationMode = typeof input?.presentation_mode === "string" ? input.presentation_mode : "simulation";
  const curriculumPhase = typeof input?.curriculum_phase === "string" ? input.curriculum_phase.trim() : "Fase C";
  const gradeBand = typeof input?.grade_band === "string" ? input.grade_band.trim() : "4–5";
  const labKind = typeof input?.lab_kind === "string" ? input.lab_kind : "none";
  const questionType = typeof input?.question_type === "string" ? input.question_type : "multiple_choice";
  const imageUrl = typeof input?.image_url === "string" ? input.image_url.trim() : "";
  const scenarioText = typeof input?.scenario_text === "string" ? input.scenario_text.trim() : "";
  const answerOptions = Array.isArray(input?.answer_options) ? input.answer_options : [];
  const matchingPairs: Array<{ left: string; right: string }> = [];
  if (Array.isArray(input?.matching_pairs)) {
    for (const item of input.matching_pairs) {
      if (item && typeof item === "object" && "left" in item && "right" in item && typeof item.left === "string" && typeof item.right === "string") {
        matchingPairs.push({ left: item.left.trim(), right: item.right.trim() });
      }
    }
  }
  const orderingItems = Array.isArray(input?.ordering_items)
    ? input.ordering_items.filter((item): item is string => typeof item === "string").map((item) => item.trim())
    : [];
  const errors: Array<{ field: string; message: string }> = [];
  if (!(await one("SELECT id FROM worlds WHERE slug = ?", worldSlug))) errors.push({ field: "world_slug", message: "Pilih dunia yang tersedia." });
  if (title.length < 4 || title.length > 160) errors.push({ field: "title", message: "Judul harus 4–160 karakter." });
  if (summary.length < 10) errors.push({ field: "summary", message: "Tulis ringkasan minimal 10 karakter." });
  if (objective.length < 10) errors.push({ field: "learning_objective", message: "Tujuan belajar minimal 10 karakter." });
  if (prompt.length < 10 || explanation.length < 10) errors.push({ field: "prompt", message: "Pertanyaan dan penjelasan wajib diisi." });
  if (!["visualization", "simulation", "story", "analogy", "challenge"].includes(presentationMode)) errors.push({ field: "presentation_mode", message: "Pilih mode penyajian yang tersedia." });
  if (!["none", "plant-growth"].includes(labKind)) errors.push({ field: "lab_kind", message: "Pilih pengalaman lab yang tersedia." });
  if (!curriculumPhase || curriculumPhase.length > 40 || !gradeBand || gradeBand.length > 24) errors.push({ field: "curriculum_phase", message: "Isi metadata kurikulum dengan format singkat." });
  if (!["multiple_choice", "true_false", "image", "matching", "ordering", "scenario"].includes(questionType)) errors.push({ field: "question_type", message: "Pilih format kuis yang tersedia." });
  const structured = questionType === "matching" || questionType === "ordering";
  if (!structured && (answerOptions.length < 2 || answerOptions.length > 6 || answerOptions.some((option) => typeof option !== "string" || option.trim().length < 2))) errors.push({ field: "answer_options", message: "Isi 2–6 pilihan jawaban." });
  if (questionType === "true_false" && answerOptions.length !== 2) errors.push({ field: "answer_options", message: "Kuis benar atau salah perlu dua pilihan." });
  if (questionType === "image" && !/^https?:\/\//i.test(imageUrl)) errors.push({ field: "image_url", message: "Masukkan alamat gambar yang dimulai dengan http:// atau https://." });
  if (questionType === "scenario" && (scenarioText.length < 10 || scenarioText.length > 1000)) errors.push({ field: "scenario_text", message: "Skenario perlu 10–1.000 karakter." });
  if (questionType === "matching" && (matchingPairs.length < 2 || matchingPairs.length > 6 || matchingPairs.some((pair) => pair.left.length < 1 || pair.right.length < 1) || new Set(matchingPairs.map((pair) => pair.left)).size !== matchingPairs.length || new Set(matchingPairs.map((pair) => pair.right)).size !== matchingPairs.length)) errors.push({ field: "matching_pairs", message: "Isi 2–6 pasangan dengan label kiri dan kanan yang unik." });
  if (questionType === "ordering" && (orderingItems.length < 3 || orderingItems.length > 8 || orderingItems.some((item) => item.length < 1) || new Set(orderingItems).size !== orderingItems.length)) errors.push({ field: "ordering_items", message: "Urutan perlu 3–8 langkah yang berbeda." });
  const correctIndex = Number(input?.correct_index);
  if (!structured && (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= answerOptions.length)) errors.push({ field: "correct_index", message: "Tentukan satu jawaban benar." });
  if (errors.length) return failure("Periksa kembali konten quest.", 422, errors);
  const world = (await one<{ id: number }>("SELECT id FROM worlds WHERE slug = ?", worldSlug))!;
  const slug = `${worldSlug}-${title.toLocaleLowerCase("id-ID").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`.slice(0, 100);
  if ((await one("SELECT id FROM quests WHERE slug = ?", slug))) return failure("Judul quest sudah digunakan di dunia ini.", 409);
  const position = Number((await one<{ next_position: number }>("SELECT COALESCE(MAX(position), 0) + 1 AS next_position FROM quests WHERE world_id = ?", world.id))?.next_position ?? 1);
  const quest = await run("INSERT INTO quests (world_id, slug, title, summary, learning_objective, presentation_mode, lab_kind, curriculum_phase, grade_band, review_status, xp_reward, position, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 15, ?, 0)", world.id, slug, title, summary, objective, presentationMode, labKind, curriculumPhase, gradeBand, position);
  const config = { pairs: matchingPairs, items: orderingItems };
  const question = await run("INSERT INTO questions (quest_id, prompt, explanation, question_type, image_url, scenario_text, config_json) VALUES (?, ?, ?, ?, ?, ?, ?)",
    quest.lastInsertRowid, prompt, explanation, questionType, questionType === "image" ? imageUrl : null, questionType === "scenario" ? scenarioText : null, JSON.stringify(config));
  const addOption = (label: string, ok: number, pos: number) => run("INSERT INTO answer_options (question_id, label, is_correct, position) VALUES (?, ?, ?, ?)", question.lastInsertRowid, label, ok, pos);
  if (structured) await addOption("Jawaban interaktif", 1, 1);
  else for (const [index, option] of answerOptions.entries()) await addOption(String(option).trim(), index === correctIndex ? 1 : 0, index + 1);
  return success({ id: quest.lastInsertRowid, slug, title, published: false }, 201);
}

async function publishAdminQuest(questId: number, input: Record<string, unknown> | null) {
  const quest = await one<{ id: number; question_id: number | null; question_type: string | null; config_json: string | null }>(
    "SELECT quests.id, questions.id AS question_id, questions.question_type, questions.config_json FROM quests LEFT JOIN questions ON questions.quest_id = quests.id WHERE quests.id = ?", questId,
  );
  if (!quest) return failure("Quest tidak ditemukan.", 404);
  const shouldPublish = input?.published !== false;
  if (!shouldPublish) {
    const linkedAssignments = Number((await one<{ count: number }>(
      "SELECT COUNT(*) AS count FROM assignments WHERE quest_id = ?", questId,
    ))?.count ?? 0);
    if (linkedAssignments > 0) return failure("Quest masih digunakan oleh tugas kelas yang sudah dibuat.", 409);
    await run("UPDATE quests SET published = 0 WHERE id = ?", questId);
    return success({ id: questId, published: false });
  }
  const answerCount = Number((await one<{ count: number }>("SELECT COUNT(*) AS count FROM answer_options WHERE question_id = ?", quest.question_id ?? 0))?.count ?? 0);
  const correctCount = Number((await one<{ count: number }>("SELECT COUNT(*) AS count FROM answer_options WHERE question_id = ? AND is_correct = 1", quest.question_id ?? 0))?.count ?? 0);
  let config: { pairs?: Array<{ left: string; right: string }>; items?: string[] } = {};
  try { if (quest.config_json) config = JSON.parse(quest.config_json) as typeof config; }
  catch { config = {}; }
  const matchingReady = quest.question_type === "matching" && (config.pairs?.length ?? 0) >= 2 && answerCount === 1 && correctCount === 1;
  const orderingReady = quest.question_type === "ordering" && (config.items?.length ?? 0) >= 3 && answerCount === 1 && correctCount === 1;
  const choiceReady = ["multiple_choice", "true_false", "image", "scenario"].includes(quest.question_type ?? "") && answerCount >= 2 && correctCount === 1;
  if (!quest.question_id || !(matchingReady || orderingReady || choiceReady)) return failure("Quest belum siap diterbitkan. Periksa pertanyaan dan kunci jawabannya.", 422);
  await run("UPDATE quests SET published = 1, review_status = 'reviewed' WHERE id = ?", questId);
  return success({ id: questId, published: true });
}

async function observe(userId: number, input: Record<string, unknown> | null) {
  const level = input?.light_level;
  const water = input?.water_level;
  const days = Number(input?.duration_days ?? 3);
  if (!isLevel(level)) return failure("Pilih tingkat cahaya yang tersedia.", 422, [{ field: "light_level", message: "Gunakan low, medium, atau high." }]);
  if (!isLevel(water)) return failure("Pilih tingkat air yang tersedia.", 422, [{ field: "water_level", message: "Gunakan low, medium, atau high." }]);
  if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) return failure("Pilih durasi antara satu sampai tujuh hari.", 422, [{ field: "duration_days", message: "Durasi harus 1–7 hari." }]);
  const result = describeRun(level, water, days);
  await run("INSERT INTO simulation_runs (user_id, simulation_slug, light_level, water_level, duration_days, created_at) VALUES (?, 'plant-growth', ?, ?, ?, ?)",
    userId, level, water, days, new Date().toISOString());
  return success({
    light_level: level,
    water_level: water,
    duration_days: days,
    estimated_height_cm: result.estimated_height_cm,
    observation: result.observation,
    model_note: `${result.model_note} Ini model sederhana untuk membandingkan kondisi, bukan prediksi pertumbuhan tanaman nyata.`,
  });
}

async function submitAttempt(userId: number, questId: number, input: Record<string, unknown> | null) {
  const answerId = Number(input?.answer_id);
  const question = await one<{ id: number; explanation: string; xp_reward: number; question_type: string; config_json: string }>(
    `SELECT questions.id, questions.explanation, questions.question_type, questions.config_json, quests.xp_reward FROM questions
     INNER JOIN quests ON quests.id = questions.quest_id
     WHERE quests.id = ? AND quests.published = 1`, questId,
  );
  if (!question) return failure("Quest ini tidak tersedia.", 404);
  const structured = question.question_type === "matching" || question.question_type === "ordering";
  if (!Number.isInteger(answerId) || answerId <= 0) return failure("Pilih atau susun jawaban terlebih dahulu.", 422, [{ field: "answer_id", message: "Jawaban wajib dikirim." }]);
  const answer = await one<{ id: number; is_correct: number }>(
    "SELECT id, is_correct FROM answer_options WHERE id = ? AND question_id = ?", answerId, question.id,
  );
  if (!answer) return failure("Pilihan jawaban tidak ditemukan.", 422, [{ field: "answer_id", message: "Pilih jawaban dari quest ini." }]);
  const reflection = typeof input?.reflection === "string" ? input.reflection.trim() : "";
  if (reflection.length > 400) return failure("Catatan refleksi terlalu panjang.", 422, [{ field: "reflection", message: "Gunakan maksimal 400 karakter." }]);

  let correct = Boolean(answer.is_correct);
  let answerJson: string | null = null;
  if (structured) {
    const answerValue = input?.answer_value;
    if (!answerValue || typeof answerValue !== "object" || Array.isArray(answerValue)) return failure("Jawaban interaktif belum lengkap.", 422, [{ field: "answer_value", message: "Lengkapi semua pasangan atau langkah." }]);
    let config: { pairs?: Array<{ left: string; right: string }>; items?: string[] } = {};
    try { config = JSON.parse(question.config_json) as typeof config; }
    catch { return failure("Format soal belum valid.", 500); }
    if (question.question_type === "matching") {
      const pairs = config.pairs ?? [];
      const submitted = (answerValue as { matches?: unknown }).matches;
      if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) return failure("Jawaban pasangan belum lengkap.", 422);
      const matches = submitted as Record<string, unknown>;
      const rights = pairs.map((pair) => pair.right);
      const validShape = Object.keys(matches).length === pairs.length
        && pairs.every((pair) => typeof matches[pair.left] === "string" && rights.includes(matches[pair.left] as string))
        && new Set(Object.values(matches)).size === pairs.length;
      if (!validShape) return failure("Lengkapi setiap pasangan dengan pilihan yang tersedia.", 422);
      correct = pairs.every((pair) => matches[pair.left] === pair.right);
    } else {
      const items = config.items ?? [];
      const submitted = (answerValue as { order?: unknown }).order;
      if (!Array.isArray(submitted) || submitted.length !== items.length || submitted.some((item) => typeof item !== "string") || new Set(submitted).size !== items.length || submitted.some((item) => !items.includes(item as string))) {
        return failure("Susun semua langkah sebelum mengirim jawaban.", 422);
      }
      correct = items.every((item, index) => submitted[index] === item);
    }
    answerJson = JSON.stringify(answerValue);
  }
  const now = new Date().toISOString();
  return await transaction(async () => {
    await run("INSERT INTO attempts (user_id, quest_id, question_id, answer_option_id, answer_json, is_correct, reflection_text, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      userId, questId, question.id, answerId, answerJson, correct ? 1 : 0, reflection || null, now);
    await run("INSERT OR IGNORE INTO quest_progress (user_id, quest_id, status) VALUES (?, ?, 'in_progress')", userId, questId);
    let xpAwarded = 0;
    if (correct) {
      await run("UPDATE quest_progress SET status = 'completed', completed_at = COALESCE(completed_at, ?) WHERE user_id = ? AND quest_id = ?", now, userId, questId);
      await run(`UPDATE assignment_submissions SET status = 'completed', submitted_at = COALESCE(submitted_at, ?)
           WHERE student_id = ? AND assignment_id IN (SELECT id FROM assignments WHERE quest_id = ?)`, now, userId, questId);
      const reward = await run("INSERT OR IGNORE INTO xp_transactions (user_id, quest_id, amount, reason, dedupe_key, created_at) VALUES (?, ?, ?, 'quest_complete', ?, ?)",
        userId, questId, question.xp_reward, `quest:${userId}:${questId}`, now);
      if (reward.changes > 0) xpAwarded = question.xp_reward;
      const completed = await one<{ count: number }>("SELECT COUNT(*) AS count FROM quest_progress WHERE user_id = ? AND status = 'completed'", userId);
      const completedCount = Number(completed?.count ?? 0);
      const achievementRows = await all<{ id: number }>("SELECT id FROM achievements WHERE published = 1 AND quests_required <= ?", completedCount);
      for (const achievement of achievementRows) {
        await run("INSERT OR IGNORE INTO student_achievements (student_id, achievement_id, unlocked_at) VALUES (?, ?, ?)", userId, achievement.id, now);
      }
      const itemRows = await all<{ id: number }>("SELECT id FROM items WHERE published = 1 AND quests_required <= ?", completedCount);
      for (const item of itemRows) await run("INSERT OR IGNORE INTO student_inventory (student_id, item_id, unlocked_at) VALUES (?, ?, ?)", userId, item.id, now);
    }
    return success({ is_correct: correct, explanation: question.explanation, xp_awarded: xpAwarded });
  });
}

const cookieOpts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };

async function googleStart(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode") === "link" ? "link" : "login";
  const home = (note: string) => NextResponse.redirect(new URL(`/?google=${note}`, request.nextUrl.origin));
  if (!googleConfigured()) return home("mati");
  if (mode === "link" && !(await userFor(request)).user) return home("masuk-dulu");
  const { verifier, url } = googleStartUrl(request.nextUrl.origin);
  const response = NextResponse.redirect(url);
  response.cookies.set("astrova_google", `${mode}.${verifier}`, { ...cookieOpts, path: "/api/v1/auth/google", maxAge: 600 });
  return response;
}

async function googleCallback(request: NextRequest) {
  const home = (note: string) => {
    const response = NextResponse.redirect(new URL(`/?google=${note}`, request.nextUrl.origin));
    response.cookies.set("astrova_google", "", { ...cookieOpts, path: "/api/v1/auth/google", maxAge: 0 });
    return response;
  };
  const [mode, verifier] = (request.cookies.get("astrova_google")?.value ?? "").split(".");
  const code = request.nextUrl.searchParams.get("code");
  if (!code || !verifier) return home("gagal");
  const email = await googleEmail(code, verifier);
  if (!email) return home("gagal");
  if (mode === "link") {
    const { user } = await userFor(request);
    if (!user || user.role === "student") return home("masuk-dulu");
    if (await one("SELECT id FROM users WHERE lower(google_email) = ? AND id != ?", email, user.id)) return home("sudah-dipakai");
    await run("UPDATE users SET google_email = ? WHERE id = ?", email, user.id);
    return home("terhubung");
  }
  const owner = await one<{ id: number; role: string }>("SELECT id, role FROM users WHERE lower(google_email) = ?", email);
  if (!owner || owner.role === "student") return home("belum-terdaftar");
  const session = await createSession(owner.id);
  const response = home("ok");
  response.cookies.set("astrova_session", session.token, { ...cookieOpts, path: "/", maxAge: session.maxAge });
  return response;
}

async function dispatch(request: NextRequest, segments: string[]) {
  const method = request.method.toUpperCase();
  const path = segments.join("/");
  if (method !== "GET" && !validSameOrigin(request)) return failure("Asal permintaan tidak cocok.", 403);
  const input = method === "POST" || method === "PATCH" ? await body(request) : null;

  if (path === "auth/google/start" && method === "GET") return await googleStart(request);
  if (path === "auth/google/callback" && method === "GET") return await googleCallback(request);
  if (path === "auth/register-student" && method === "POST") return await registerStudent(input);
  if (path === "auth/login" && method === "POST") return await login(input);
  if (path === "auth/logout" && method === "POST") {
    await deleteSession(request.cookies.get("astrova_session")?.value);
    const response = success(null);
    response.cookies.set("astrova_session", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
    return response;
  }
  if (path === "auth/change-password" && method === "POST") {
    const { user, response } = await userFor(request);
    return response ?? (await changePassword(user!.id, request.cookies.get("astrova_session")?.value, input));
  }
  if (segments.length === 4 && segments[0] === "teacher" && segments[1] === "students" && segments[3] === "reset-password" && method === "POST") {
    const { user, response } = await userFor(request, "teacher");
    return response ?? (await resetPassword(user!, Number(segments[2])));
  }
  if (segments.length === 4 && segments[0] === "admin" && segments[1] === "users" && segments[3] === "reset-password" && method === "POST") {
    const { user, response } = await userFor(request, "admin");
    return response ?? (await resetPassword(user!, Number(segments[2])));
  }
  if (path === "me" && method === "GET") {
    const { user, response } = await userFor(request);
    return response ?? success(publicUser(user!));
  }
  if (path === "worlds" && method === "GET") return await worlds();
  if (path === "quests" && method === "GET") return await quests(request);

  if (path === "student/dashboard" && method === "GET") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await dashboard(user!));
  }
  if (path === "student/collection" && method === "GET") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await collection(user!.id));
  }
  if (path === "student/classes/join" && method === "POST") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await joinClass(user!.id, input));
  }
  if (path === "student/profile" && method === "GET") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await profile(user!.id));
  }
  if (path === "student/profile" && method === "PATCH") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await saveProfile(user!.id, input));
  }
  if (path === "student/progress" && method === "GET") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await learningProgress(user!.id));
  }
  if (path === "teacher/dashboard" && method === "GET") {
    const { user, response } = await userFor(request, "teacher");
    const rawClassroomId = new URL(request.url).searchParams.get("classroom_id");
    const classroomId = rawClassroomId === null ? undefined : Number(rawClassroomId);
    if (rawClassroomId !== null && (!Number.isInteger(classroomId) || Number(classroomId) < 1)) return failure("Kelas tidak ditemukan.", 404);
    return response ?? (await teacherDashboard(user!.id, classroomId));
  }
  if (path === "teacher/classrooms" && method === "POST") {
    const { user, response } = await userFor(request, "teacher");
    return response ?? (await createClassroom(user!.id, input));
  }
  if (segments.length === 3 && segments[0] === "teacher" && segments[1] === "classrooms" && method === "PATCH") {
    const { user, response } = await userFor(request, "teacher");
    const classroomId = Number(segments[2]);
    if (!Number.isInteger(classroomId) || classroomId < 1) return failure("Kelas tidak ditemukan.", 404);
    return response ?? (await renameClassroom(user!.id, classroomId, input));
  }
  if (path === "teacher/assignments" && method === "POST") {
    const { user, response } = await userFor(request, "teacher");
    return response ?? (await createAssignment(user!.id, input));
  }
  if (path === "admin/overview" && method === "GET") {
    const { response } = await userFor(request, "admin");
    return response ?? (await adminOverview());
  }
  if (path === "admin/quests" && method === "POST") {
    const { response } = await userFor(request, "admin");
    return response ?? (await createAdminQuest(input));
  }
  if (segments.length === 4 && segments[0] === "admin" && segments[1] === "quests" && segments[3] === "publish" && method === "PATCH") {
    const { response } = await userFor(request, "admin");
    const questId = Number(segments[2]);
    return response ?? (await publishAdminQuest(questId, input));
  }
  if (segments.length === 4 && segments[0] === "admin" && segments[1] === "users" && segments[3] === "role" && method === "PATCH") {
    const { user, response } = await userFor(request, "admin");
    const userId = Number(segments[2]);
    if (!Number.isInteger(userId) || userId < 1) return failure("Akun tidak ditemukan.", 404);
    return response ?? (await updateUserRole(user!.id, userId, input));
  }
  if (segments.length === 3 && segments[0] === "admin" && segments[1] === "achievements" && method === "PATCH") {
    const { response } = await userFor(request, "admin");
    const achievementId = Number(segments[2]);
    if (!Number.isInteger(achievementId) || achievementId < 1) return failure("Lencana tidak ditemukan.", 404);
    return response ?? (await updateAchievement(achievementId, input));
  }
  if (segments.length === 3 && segments[0] === "admin" && segments[1] === "items" && method === "PATCH") {
    const { response } = await userFor(request, "admin");
    const itemId = Number(segments[2]);
    if (!Number.isInteger(itemId) || itemId < 1) return failure("Item tidak ditemukan.", 404);
    return response ?? (await updateItem(itemId, input));
  }
  if (segments.length === 3 && segments[0] === "admin" && segments[1] === "worlds" && method === "PATCH") {
    const { response } = await userFor(request, "admin");
    const worldId = Number(segments[2]);
    if (!Number.isInteger(worldId) || worldId < 1) return failure("Dunia tidak ditemukan.", 404);
    return response ?? (await updateWorld(worldId, input));
  }
  if (path === "simulations/photosynthesis/observe" && method === "POST") {
    const { user, response } = await userFor(request, "student");
    return response ?? (await observe(user!.id, input));
  }
  if (segments.length === 3 && segments[0] === "quests" && segments[2] === "attempts" && method === "POST") {
    const { user, response } = await userFor(request, "student");
    const questId = Number(segments[1]);
    if (!Number.isInteger(questId) || questId < 1) return failure("Quest tidak ditemukan.", 404);
    return response ?? (await submitAttempt(user!.id, questId, input));
  }
  return failure("Endpoint tidak ditemukan.", 404);
}

async function handle(request: NextRequest, context: Context) {
  try {
    const { segments } = await context.params;
    return await dispatch(request, segments);
  } catch (error) {
    console.error("ASTROVA API error", error instanceof Error ? error.message : error);
    return failure("Layanan belum siap. Coba lagi sebentar.", 500);
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
