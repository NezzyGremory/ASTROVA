import type {
  ApiEnvelope,
  AdminDashboard,
  AttemptResult,
  AvatarConfig,
  QuestionType,
  Quest,
  SimulationObservation,
  StudentDashboard,
  StudentCollection,
  StudentProfile,
  StudentProgress,
  TeacherDashboard,
  User,
  World,
} from "@/types/api";

const apiBase = "/api/v1";

type ApiQuest = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  learning_objective: string;
  presentation_mode: Quest["presentation_mode"];
  lab_kind: Quest["lab_kind"];
  curriculum_phase: string;
  grade_band: string;
  world?: { slug: string; title: string };
  question?: {
    id: number;
    prompt: string;
    question_type: QuestionType;
    image_url: string | null;
    scenario_text: string | null;
    matching_left: string[];
    matching_options: string[];
    ordering_items: string[];
    answer_options: Array<{ id: number; label: string }>;
  } | null;
};

function mapQuest(quest: ApiQuest): Quest {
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
    world_slug: quest.world?.slug ?? "",
    question: quest.question ? {
      id: quest.question.id,
      prompt: quest.question.prompt,
      question_type: quest.question.question_type,
      image_url: quest.question.image_url,
      scenario_text: quest.question.scenario_text,
      matching_left: quest.question.matching_left,
      matching_options: quest.question.matching_options,
      ordering_items: quest.question.ordering_items,
      options: quest.question.answer_options.map((option) => ({ id: option.id, text: option.label })),
    } : null,
  };
}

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
    throw new ApiError("Layanan ASTROVA belum terhubung. Muat ulang halaman lalu coba lagi.", 0);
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

export async function studentDashboard(): Promise<StudentDashboard> {
  const payload = await request<{
    nickname: string;
    level: number;
    xp: number;
    completed_quests: number;
    total_quests: number;
    recommended_quest: ApiQuest | null;
    assignments: Array<{ id: number; title: string; quest_title: string; due_at: string | null; status: "pending" | "completed"; submitted_at: string | null }>;
  }>("/student/dashboard");
  return { ...payload, recommended_quest: payload.recommended_quest ? mapQuest(payload.recommended_quest) : null };
}

export async function teacherDashboard(classroomId?: number): Promise<TeacherDashboard> {
  return request<TeacherDashboard>(`/teacher/dashboard${classroomId ? `?classroom_id=${classroomId}` : ""}`);
}

export async function createTeacherClassroom(name: string): Promise<{ id: number; name: string; invite_code: string }> {
  return request("/teacher/classrooms", { method: "POST", body: JSON.stringify({ name }) });
}

export async function renameTeacherClassroom(classroomId: number, name: string): Promise<{ id: number; name: string }> {
  return request(`/teacher/classrooms/${classroomId}`, { method: "PATCH", body: JSON.stringify({ name }) });
}

export async function createTeacherAssignment(title: string, questId: number, dueAt: string, classroomId: number): Promise<{ id: number }> {
  return request("/teacher/assignments", { method: "POST", body: JSON.stringify({ title, quest_id: questId, due_at: dueAt || null, classroom_id: classroomId }) });
}

export async function joinStudentClass(inviteCode: string): Promise<{ classroom_name: string }> {
  return request("/student/classes/join", { method: "POST", body: JSON.stringify({ invite_code: inviteCode }) });
}

export async function adminDashboard(): Promise<AdminDashboard> {
  return request<AdminDashboard>("/admin/overview");
}

export async function createAdminQuest(input: {
  world_slug: string;
  title: string;
  summary: string;
  learning_objective: string;
  presentation_mode: Quest["presentation_mode"];
  lab_kind: Quest["lab_kind"];
  curriculum_phase: string;
  grade_band: string;
  prompt: string;
  explanation: string;
  question_type: QuestionType;
  image_url: string;
  scenario_text: string;
  matching_pairs: Array<{ left: string; right: string }>;
  ordering_items: string[];
  answer_options: string[];
  correct_index: number;
}): Promise<{ id: number; slug: string; title: string; published: boolean }> {
  return request("/admin/quests", { method: "POST", body: JSON.stringify(input) });
}

export async function publishAdminQuest(questId: number, published = true): Promise<{ id: number; published: boolean }> {
  return request(`/admin/quests/${questId}/publish`, { method: "PATCH", body: JSON.stringify({ published }) });
}

export async function updateAdminUserRole(userId: number, role: "student" | "teacher" | "admin"): Promise<{ id: number; role: string }> {
  return request(`/admin/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
}

export async function updateAdminAchievement(id: number, input: { title: string; description: string; quests_required: number; published: boolean }): Promise<void> {
  await request(`/admin/achievements/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export async function updateAdminItem(id: number, input: { title: string; category: string; quests_required: number; published: boolean }): Promise<void> {
  await request(`/admin/items/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export async function updateAdminWorld(id: number, input: { title: string; description: string; published: boolean }): Promise<void> {
  await request(`/admin/worlds/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export async function studentCollection(): Promise<StudentCollection> {
  return request<StudentCollection>("/student/collection");
}

export async function studentProfile(): Promise<StudentProfile> {
  return request<StudentProfile>("/student/profile");
}

export async function saveStudentProfile(avatar: AvatarConfig): Promise<StudentProfile> {
  return request<StudentProfile>("/student/profile", {
    method: "PATCH",
    body: JSON.stringify({ avatar }),
  });
}

export async function studentProgress(): Promise<StudentProgress> {
  return request<StudentProgress>("/student/progress");
}

export async function worlds(): Promise<World[]> {
  const data = await request<Array<{ id: number; slug: string; title: string; description: string; quests_count: number }>>("/worlds");
  return data.map((world) => ({
    id: world.id,
    slug: world.slug,
    name: world.title,
    description: world.description,
    available: world.quests_count > 0,
    quests_count: world.quests_count,
  }));
}

export async function quests(world = "nature"): Promise<Quest[]> {
  const data = await request<ApiQuest[]>(`/quests?world=${encodeURIComponent(world)}`);
  return data.map(mapQuest);
}

export async function observePhotosynthesis(
  lightLevel: SimulationObservation["light_level"],
  waterLevel: SimulationObservation["water_level"],
  durationDays: number,
): Promise<SimulationObservation> {
  const result = await request<{
    light_level: SimulationObservation["light_level"];
    water_level: SimulationObservation["water_level"];
    duration_days: number;
    estimated_height_cm: number;
    observation: string;
    model_note: string;
  }>("/simulations/photosynthesis/observe", {
    method: "POST",
    body: JSON.stringify({ light_level: lightLevel, water_level: waterLevel, duration_days: durationDays }),
  });
  return { ...result, explanation: result.model_note };
}

export type StructuredAnswer = { matches: Record<string, string> } | { order: string[] };

export async function submitQuestAttempt(questId: number, answerId: number, reflection = "", answerValue?: StructuredAnswer): Promise<AttemptResult> {
  const result = await request<{ is_correct: boolean; explanation: string; xp_awarded: number }>(`/quests/${questId}/attempts`, {
    method: "POST",
    body: JSON.stringify({ answer_id: answerId, reflection, answer_value: answerValue }),
  });
  return {
    correct: result.is_correct,
    feedback: result.is_correct ? `Benar. ${result.explanation}` : `Coba lagi. ${result.explanation}`,
    xp_awarded: result.xp_awarded,
    learning_objective_complete: result.is_correct,
  };
}

export async function changePassword(current: string, next: string, confirmation: string): Promise<void> {
  await request("/auth/change-password", { method: "POST", body: JSON.stringify({ current_password: current, new_password: next, new_password_confirmation: confirmation }) });
}

export async function resetPassword(role: "teacher" | "admin", userId: number): Promise<{ nickname: string; temporary_password: string }> {
  return request(`/${role}/${role === "teacher" ? "students" : "users"}/${userId}/reset-password`, { method: "POST", body: "{}" });
}
