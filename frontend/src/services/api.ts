import type { ApiEnvelope, User } from "@/types/api";

const apiBase = "/api/v1";

export class ApiError extends Error {
  status: number;
  fields: Record<string, string[]>;

  constructor(message: string, status: number, fields: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Requested-With", "XMLHttpRequest");

  if (init.body) headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      method,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Layanan AYALUNA belum terhubung. Muat ulang halaman lalu coba lagi.", 0);
  }

  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !payload || !Object.prototype.hasOwnProperty.call(payload, "data")) {
    const errorList = Array.isArray(payload?.errors) ? payload.errors : [];
    const message = payload?.message ?? errorList[0]?.message ??
      (response.status === 401 ? "Sesi berakhir. Masuk kembali untuk melanjutkan." : "Permintaan belum berhasil. Coba lagi.");
    throw new ApiError(message, response.status, errorList.reduce<Record<string, string[]>>((fields, error) => {
      if (error.field && error.message) fields[error.field] = [...(fields[error.field] ?? []), error.message];
      return fields;
    }, {}));
  }

  return payload.data as T;
}

export async function currentUser(): Promise<User> {
  return request<User>("/me");
}

export async function login(nickname: string, password: string): Promise<User> {
  return request<User>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ nickname, password }),
  });
}

export async function registerStudent(nickname: string, password: string, passwordConfirmation: string): Promise<User> {
  return request<User>("/auth/register-student", {
    method: "POST",
    body: JSON.stringify({ nickname, password, password_confirmation: passwordConfirmation }),
  });
}

export async function logout(): Promise<void> {
  await request<null>("/auth/logout", { method: "POST", body: "{}" });
}


export async function changePassword(current: string, next: string, confirmation: string): Promise<void> {
  await request("/auth/change-password", { method: "POST", body: JSON.stringify({ current_password: current, new_password: next, new_password_confirmation: confirmation }) });
}


export type JourneyState = { completed: number[]; xp: number; dates?: Record<number, string> };
export type StageCompletion = JourneyState & { xp_awarded: number; milestone: boolean; finished: boolean };

export async function journey(): Promise<JourneyState> {
  return request<JourneyState>("/journey");
}

export async function completeStage(stage: number): Promise<StageCompletion> {
  return request<StageCompletion>("/journey/complete", { method: "POST", body: JSON.stringify({ stage }) });
}
