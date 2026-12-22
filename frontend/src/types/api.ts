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

export interface World {
  id: number;
  slug: string;
  name: string;
  description: string;
  available: boolean;
  quests_count: number;
}

export interface AnswerOption {
  id: number;
  text: string;
}

export type QuestionType = "multiple_choice" | "true_false" | "image" | "matching" | "ordering" | "scenario";

export interface QuestQuestion {
  id: number;
  prompt: string;
  question_type: QuestionType;
  image_url: string | null;
  scenario_text: string | null;
  options: AnswerOption[];
  matching_left: string[];
  matching_options: string[];
  ordering_items: string[];
}

export type LabKind = "none" | "plant-growth";

export interface Quest {
  id: number;
  slug: string;
  title: string;
  summary: string;
  learning_objective: string;
  presentation_mode: "visualization" | "simulation" | "story" | "analogy" | "challenge";
  lab_kind: LabKind;
  curriculum_phase: string;
  grade_band: string;
  world_slug: string;
  question: QuestQuestion | null;
}

export interface StudentDashboard {
  nickname: string;
  level: number;
  xp: number;
  completed_quests: number;
  total_quests: number;
  recommended_quest: Quest | null;
  assignments: Array<{ id: number; title: string; quest_title: string; due_at: string | null; status: "pending" | "completed"; submitted_at: string | null }>;
}

export interface TeacherStudent {
  id: number;
  nickname: string;
  quests_completed: number;
  quests_total: number;
  quiz_attempts: number;
  correct_answers: number;
  xp: number;
}

export interface TeacherAssignment {
  id: number;
  title: string;
  quest_title: string;
  due_at: string | null;
  created_at: string;
  completed_students: number;
  students_count: number;
}

export interface TeacherClassroom {
  id: number;
  name: string;
  invite_code: string;
  students_count: number;
}

export interface TeacherDashboard {
  classrooms: TeacherClassroom[];
  classroom_id: number | null;
  class_name: string | null;
  invite_code: string | null;
  students_count: number;
  quest_completions: number;
  objectives_to_review: number;
  students: TeacherStudent[];
  assignments: TeacherAssignment[];
  recent_attempts: Array<{ id: number; nickname: string; quest_title: string; is_correct: boolean; submitted_at: string }>;
  difficult_concepts: Array<{ quest_title: string; prompt: string; incorrect_answers: number }>;
  available_quests: Array<{ id: number; title: string }>;
}

export interface AdminDashboard {
  users_count: number;
  students: number;
  teachers: number;
  classrooms: number;
  worlds: Array<{ id: number; slug: string; title: string; description: string; published: boolean; quests_count: number }>;
  quests: Array<{
    id: number;
    slug: string;
    title: string;
    summary: string;
    learning_objective: string;
    world_title: string;
    published: boolean;
    xp_reward: number;
    curriculum_phase: string;
    grade_band: string;
    review_status: string;
    question: null | {
      question_type: QuestionType;
      prompt: string;
      explanation: string;
      scenario_text: string | null;
      image_url: string | null;
      answer_options: Array<{ label: string; is_correct: boolean }>;
      matching_pairs: Array<{ left: string; right: string }>;
      ordering_items: string[];
    };
  }>;
  users: Array<{ id: number; nickname: string; role: Role }>;
  achievements: Array<{ id: number; slug: string; title: string; description: string; quests_required: number; published: boolean }>;
  items: Array<{ id: number; slug: string; title: string; category: string; slot: CollectionItem["slot"]; option_key: string; quests_required: number; is_default: boolean; published: boolean }>;
}

export interface SimulationObservation {
  light_level: "low" | "medium" | "high";
  water_level: "low" | "medium" | "high";
  duration_days: number;
  estimated_height_cm: number;
  observation: string;
  explanation: string;
}

export interface AvatarConfig {
  presentation: "explorer" | "explorerine";
  hair: string;
  outfit: string;
  shoes: string;
  accessory: string;
}

export interface StudentProfile {
  avatar: AvatarConfig;
  onboarding_complete: boolean;
}

export interface StudentProgress {
  summary: {
    quests_completed: number;
    quests_total: number;
    quiz_attempts: number;
    correct_answers: number;
    experiments: number;
  };
  objectives: Array<{
    quest_id: number;
    title: string;
    learning_objective: string;
    completed: boolean;
    attempts: number;
    correct: number;
  }>;
  history: Array<{ id: number; quest_title: string; is_correct: boolean; reflection_text: string | null; submitted_at: string }>;
  achievement_history: Array<{ title: string; unlocked_at: string }>;
}

export interface AttemptResult {
  correct: boolean;
  feedback: string;
  xp_awarded: number;
  learning_objective_complete: boolean;
}

export interface CollectionAchievement {
  id: number;
  slug: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface CollectionItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  slot: "hair" | "outfit" | "shoes" | "accessory";
  option_key: string;
  unlocked: boolean;
  is_default: boolean;
  quests_required: number;
}

export interface StudentCollection {
  achievements: CollectionAchievement[];
  items: CollectionItem[];
}
