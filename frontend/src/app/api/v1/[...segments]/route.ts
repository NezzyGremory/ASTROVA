import { randomBytes, scryptSync } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSession, deleteSession, loginLocked, passwordProblem, publicUser, recordLogin, sessionUser, setPassword, verifyCredentials } from "@/lib/auth";
import { googleConfigured, googleEmail, googleStartUrl } from "@/lib/google";
import { all, one, run, transaction } from "@/lib/db";
import { completionCheck, isMilestone, STAGE_XP } from "@/lib/journey";
import quran from "@/content/quran.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ segments: string[] }> };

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

async function userFor(request: NextRequest) {
  const user = await sessionUser(request.cookies.get("astrova_session")?.value);
  if (!user) return { user: null, response: failure("Sesi berakhir. Masuk kembali untuk melanjutkan.", 401) };
  return { user, response: null };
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
  if (loginLocked(key)) return failure("Terlalu banyak percobaan. Tunggu 10 menit, atau masuk dengan Google.", 429);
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

// Akun baru dari Google: nama panggilan diambil dari bagian depan email, diberi angka bila sudah dipakai.
// Sandi acak yang tidak diketahui siapa pun; akun ini hanya bisa masuk lewat Google.
async function createGoogleUser(email: string) {
  const base = (email.split("@")[0].replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "Pelajar").padEnd(2, "x");
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(randomBytes(24).toString("hex"), salt, 64).toString("hex");
  for (let attempt = 0; attempt < 8; attempt++) {
    const nickname = attempt === 0 ? base : `${base}${Math.floor(Math.random() * 9000) + 1000}`;
    if (await one("SELECT id FROM users WHERE lower(nickname) = lower(?)", nickname)) continue;
    try {
      const result = await run("INSERT INTO users (nickname, role, password_salt, password_hash, google_email, created_at) VALUES (?, 'student', ?, ?, ?, ?)", nickname, salt, hash, email, new Date().toISOString());
      await run("INSERT INTO student_profiles (user_id) VALUES (?)", result.lastInsertRowid);
      return result.lastInsertRowid;
    } catch { /* nama atau email bentrok dengan permintaan lain: coba lagi */ }
  }
  return null;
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
    if (!user) return home("masuk-dulu");
    if (await one("SELECT id FROM users WHERE lower(google_email) = ? AND id != ?", email, user.id)) return home("sudah-dipakai");
    await run("UPDATE users SET google_email = ? WHERE id = ?", email, user.id);
    return home("terhubung");
  }
  const owner = await one<{ id: number }>("SELECT id FROM users WHERE lower(google_email) = ?", email);
  const userId = owner?.id ?? (await createGoogleUser(email)) ?? (await one<{ id: number }>("SELECT id FROM users WHERE lower(google_email) = ?", email))?.id;
  if (!userId) return home("gagal");
  const session = await createSession(userId);
  const response = home(owner ? "ok" : "baru");
  response.cookies.set("astrova_session", session.token, { ...cookieOpts, path: "/", maxAge: session.maxAge });
  return response;
}

const STAGE_TOTAL = quran.stages.length;

async function journeyState(userId: number) {
  const rows = await all<{ stage_no: number; completed_at: string }>("SELECT stage_no, completed_at FROM stage_progress WHERE user_id = ? ORDER BY stage_no", userId);
  const xp = await one<{ xp: number }>("SELECT COALESCE(SUM(amount), 0) AS xp FROM xp_transactions WHERE user_id = ?", userId);
  return { completed: rows.map((row) => Number(row.stage_no)), xp: Number(xp?.xp ?? 0), dates: Object.fromEntries(rows.map((row) => [Number(row.stage_no), String(row.completed_at)])) };
}

async function completeStage(userId: number, input: Record<string, unknown> | null) {
  const stage = Number(input?.stage);
  const { completed } = await journeyState(userId);
  const check = completionCheck(STAGE_TOTAL, completed, stage);
  if (check === "invalid") return failure("Tahap tidak dikenal.", 422, [{ field: "stage", message: "Tahap tidak dikenal." }]);
  if (check === "locked") return failure("Selesaikan tahap sebelumnya dulu.", 409);
  let xpAwarded = 0;
  if (check === "ok") {
    const now = new Date().toISOString();
    await transaction(async () => {
      await run("INSERT OR IGNORE INTO stage_progress (user_id, stage_no, completed_at) VALUES (?, ?, ?)", userId, stage, now);
      const reward = await run("INSERT OR IGNORE INTO xp_transactions (user_id, quest_id, amount, reason, dedupe_key, created_at) VALUES (?, NULL, ?, 'stage_complete', ?, ?)", userId, STAGE_XP, `stage:${userId}:${stage}`, now);
      if (reward.changes > 0) xpAwarded = STAGE_XP;
    });
  }
  const state = await journeyState(userId);
  return success({ ...state, xp_awarded: xpAwarded, milestone: check === "ok" && isMilestone(state.completed.length), finished: state.completed.length === STAGE_TOTAL });
}

async function dispatch(request: NextRequest, segments: string[]) {
  const method = request.method.toUpperCase();
  const path = segments.join("/");
  if (method !== "GET" && !validSameOrigin(request)) return failure("Asal permintaan tidak cocok.", 403);
  const input = method === "POST" ? await body(request) : null;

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
  if (path === "me" && method === "GET") {
    const { user, response } = await userFor(request);
    return response ?? success(publicUser(user!));
  }
  if (path === "journey" && method === "GET") {
    const { user, response } = await userFor(request);
    return response ?? success(await journeyState(user!.id));
  }
  if (path === "journey/complete" && method === "POST") {
    const { user, response } = await userFor(request);
    return response ?? (await completeStage(user!.id, input));
  }
  return failure("Endpoint tidak ditemukan.", 404);
}

async function handle(request: NextRequest, context: Context) {
  try {
    const { segments } = await context.params;
    return await dispatch(request, segments);
  } catch (error) {
    console.error("AYALUNA API error", error instanceof Error ? error.message : error);
    return failure("Layanan belum siap. Coba lagi sebentar.", 500);
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
