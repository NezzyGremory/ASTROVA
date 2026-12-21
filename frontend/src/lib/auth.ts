import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { one, run, type UserRow } from "@/lib/sqlite";

const sessionLifetimeMs = 1000 * 60 * 60 * 12;

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function publicUser(user: Pick<UserRow, "id" | "nickname" | "role">) {
  return { id: user.id, nickname: user.nickname, role: user.role };
}

export function verifyCredentials(nickname: string, password: string) {
  const user = one<UserRow>("SELECT id, nickname, role, password_salt, password_hash FROM users WHERE nickname = ?", nickname);
  if (!user) return null;
  const actual = scryptSync(password, user.password_salt, 64);
  const expected = Buffer.from(user.password_hash, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected) ? user : null;
}

export function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  run("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    tokenHash(token), userId, Date.now() + sessionLifetimeMs, new Date().toISOString());
  return { token, maxAge: Math.floor(sessionLifetimeMs / 1000) };
}

export function sessionUser(token: string | undefined) {
  if (!token) return null;
  return one<Pick<UserRow, "id" | "nickname" | "role">>(
    `SELECT users.id, users.nickname, users.role
     FROM sessions INNER JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    tokenHash(token), Date.now(),
  ) ?? null;
}

export function deleteSession(token: string | undefined) {
  if (token) run("DELETE FROM sessions WHERE token_hash = ?", tokenHash(token));
}
