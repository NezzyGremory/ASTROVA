export type Role = "student" | "teacher" | "admin";

export interface ApiEnvelope<T> {
  data: T | null;
  message?: string;
  errors?: Array<{ code?: string; field?: string; message: string }> | Record<string, string[]>;
}

export interface User {
  id: number;
  nickname: string;
  role: Role;
}
