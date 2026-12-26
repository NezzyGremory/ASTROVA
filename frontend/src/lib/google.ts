import { createHash, randomBytes } from "node:crypto";

// Login Google lewat Supabase Auth (PKCE). Untuk semua pengguna: email yang sudah tertaut masuk ke akunnya, email baru otomatis dibuatkan akun siswa.
const base = () => (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
export const googleConfigured = () => Boolean(base() && process.env.SUPABASE_ANON_KEY);

export function googleStartUrl(origin: string) {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const redirect = encodeURIComponent(`${origin}/api/v1/auth/google/callback`);
  return { verifier, url: `${base()}/auth/v1/authorize?provider=google&redirect_to=${redirect}&code_challenge=${challenge}&code_challenge_method=s256&prompt=select_account` };
}

// Mengembalikan email Google yang sudah terverifikasi, atau null.
export async function googleEmail(code: string, verifier: string) {
  const res = await fetch(`${base()}/auth/v1/token?grant_type=pkce`, {
    method: "POST",
    headers: { apikey: process.env.SUPABASE_ANON_KEY!, "content-type": "application/json" },
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
  });
  if (!res.ok) return null;
  const { user } = (await res.json()) as { user?: { email?: string; email_confirmed_at?: string; identities?: Array<{ provider: string }> } };
  if (!user?.email || !user.email_confirmed_at || !user.identities?.some((identity) => identity.provider === "google")) return null;
  return user.email.toLowerCase();
}
