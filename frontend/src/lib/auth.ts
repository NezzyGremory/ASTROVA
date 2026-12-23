import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { one, run, type UserRow } from "@/lib/db";

const sessionLifetimeMs = 1000 * 60 * 60 * 12;

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function publicUser(user: Pick<UserRow, "id" | "nickname" | "role">) {
  return { id: user.id, nickname: user.nickname, role: user.role };
}

export async function verifyCredentials(nickname: string, password: string) {
  const user = await one<UserRow>("SELECT id, nickname, role, password_salt, password_hash FROM users WHERE lower(nickname) = lower(?)", nickname);
  if (!user) return null;
  const actual = scryptSync(password, user.password_salt, 64);
  const expected = Buffer.from(user.password_hash, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected) ? user : null;
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await run("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    tokenHash(token), userId, Date.now() + sessionLifetimeMs, new Date().toISOString());
  return { token, maxAge: Math.floor(sessionLifetimeMs / 1000) };
}

export async function sessionUser(token: string | undefined) {
  if (!token) return null;
  return (await one<Pick<UserRow, "id" | "nickname" | "role">>(
    `SELECT users.id, users.nickname, users.role
     FROM sessions INNER JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    tokenHash(token), Date.now(),
  )) ?? null;
}

export async function deleteSession(token: string | undefined) {
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", tokenHash(token));
}

export function passwordProblem(password: string) {
  return password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)
    ? "Kata sandi perlu minimal 8 karakter, berisi huruf dan angka." : null;
}

// keepToken: sesi yang tetap hidup (pengguna yang mengganti sandinya sendiri); semua sesi lain dicabut.
export async function setPassword(userId: number, password: string, keepToken?: string) {
  const salt = randomBytes(16).toString("hex");
  await run("UPDATE users SET password_salt = ?, password_hash = ? WHERE id = ?", salt, scryptSync(password, salt, 64).toString("hex"), userId);
  await run("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?", userId, keepToken ? tokenHash(keepToken) : "");
}

// Tanpa karakter yang mudah tertukar (0/O, 1/l/I) supaya mudah dibacakan guru ke siswa.
export function temporaryPassword() {
  const letters = "abcdefghjkmnpqrstuvwxyz", digits = "23456789";
  const pick = (set: string) => set[randomBytes(1)[0] % set.length];
  return Array.from({ length: 6 }, () => pick(letters)).join("") + Array.from({ length: 3 }, () => pick(digits)).join("");
}

// shortcut: penghitung di memori proses, hilang saat server restart dan tidak dibagi antar instance; pindahkan ke tabel saat deploy multi-instance.
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 5, LOCK_MS = 10 * 60 * 1000;
export function loginLocked(key: string) {
  const entry = failures.get(key);
  return !!entry && entry.count >= MAX_FAILURES && entry.until > Date.now();
}
export function recordLogin(key: string, ok: boolean) {
  if (ok) { failures.delete(key); return; }
  const entry = failures.get(key);
  const count = entry && entry.until > Date.now() ? entry.count + 1 : 1;
  failures.set(key, { count, until: Date.now() + LOCK_MS });
}
