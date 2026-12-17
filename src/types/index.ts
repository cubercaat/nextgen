export type Locale = "uz" | "ru" | "en";

export type Role = "user" | "mentor" | "partner" | "moderator" | "admin";
export type EducationLevel = "school" | "graduate" | "bachelor" | "master" | "phd" | "professional" | "other";
export type Level = "beginner" | "intermediate" | "advanced";

export type OpportunityType =
  | "scholarship" | "grant_international" | "grant_local" | "internship" | "job" | "hackathon"
  | "competition" | "startup_program" | "accelerator" | "incubator" | "course" | "volunteer"
  | "exchange" | "research" | "conference" | "event";

export type Verification = "verified" | "unverified" | "demo";
export type ApplicationStatus =
  | "saved" | "planning" | "preparing" | "applied" | "interview" | "accepted" | "rejected" | "expired";

export interface Profile {
  id: string;
  username: string | null;
  full_name: string;
  avatar_url: string | null;
  headline: string | null;
  bio: string | null;
  city: string | null;
  age_range: string | null;
  education_level: EducationLevel | null;
  experience_level: Level | null;
  interests: string[];
  languages: string[];
  role: Role;
  onboarded: boolean;
  profile_visibility: "private" | "partners" | "public";
  locale: Locale;
  skills: { skill: string; level: Level }[];
  goals: { goal_key: string; title: string; is_primary: boolean }[];
}

export interface Opportunity {
  id: string;
  slug: string;
  type: OpportunityType;
  title: string;
  organization_name: string;
  summary: string;
  description: string;
  requirements: string[];
  eligibility: string[];
  required_documents: string[];
  language_requirements: string | null;
  funding_info: string | null;
  how_to_apply: string | null;
  official_url: string | null;
  cover_url: string | null;
  country: string | null;
  city: string | null;
  is_online: boolean;
  education_levels: EducationLevel[];
  skills: string[];
  languages: string[];
  tags: string[];
  deadline: string | null;
  verification: Verification;
  last_verified_at: string | null;
  is_sponsored: boolean;
  bookmark_count: number;
  published_at: string;
  status?: "draft" | "pending" | "published" | "rejected" | "archived";
}

export interface TrackedApplication {
  opportunity_id: string;
  status: ApplicationStatus;
  notes: string | null;
  updated_at: string;
}

export interface Criterion { key: string; label: string; weight: number; description: string }

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  skill_category: string;
  difficulty: Level;
  summary: string;
  description: string;
  instructions: string[];
  expected_result: string;
  evaluation_criteria: Criterion[];
  resources: { label: string; url: string }[];
  estimated_hours: number | null;
  deadline: string | null;
  is_sponsored: boolean;
  is_demo: boolean;
}

export interface Submission {
  id: string;
  challenge_id: string;
  user_id: string;
  explanation: string;
  links: { kind: string; url: string }[];
  status: "submitted" | "under_review" | "evaluated" | "needs_changes";
  scores: Record<string, number> | null;
  total_score: number | null;
  feedback: string | null;
  evaluation_source: "mentor" | "self" | "automated" | null;
  created_at: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  kind: "learn" | "practice" | "opportunity" | "milestone" | "research";
  resource_url: string | null;
  completed_at: string | null;
}
export interface RoadmapStage {
  id: string;
  position: number;
  title: string;
  description: string | null;
  skills: string[];
  estimated_weeks: number | null;
  tasks: RoadmapTask[];
}
export interface Roadmap {
  id: string;
  goal_key: string;
  title: string;
  objective: string;
  starting_level: Level;
  estimated_weeks: number | null;
  generated_by: "rules" | "ai" | "template";
  stages: RoadmapStage[];
}

export type ProjectStage = "idea" | "research" | "validation" | "prototype" | "mvp" | "development" | "launched";

export interface Idea {
  id: string;
  author: { id: string; full_name: string; avatar_url: string | null };
  title: string;
  problem: string;
  solution: string;
  audience: string;
  category: string;
  description: string | null;
  required_skills: string[];
  stage: ProjectStage;
  team_roles: string[];
  vote_count: number;
  comment_count: number;
  project_id: string | null;
  is_demo: boolean;
  created_at: string;
  has_voted?: boolean;
}

export interface ProjectTask {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  assignee: string | null;
  due_on: string | null;
}

export interface Project {
  id: string;
  idea_id: string | null;
  name: string;
  summary: string | null;
  stage: ProjectStage;
  progress: number;
  owner_id: string;
  members: { user_id: string; full_name: string; role: string; title: string | null }[];
  milestones: { title: string; due: string | null; done: boolean }[];
  resources: { label: string; url: string }[];
  tasks: ProjectTask[];
  is_demo: boolean;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

/* ── OPENLAB ─────────────────────────────────────── */
export type ResearchStatus = "proposed" | "recruiting" | "active" | "under_review" | "completed" | "published";
export type ResearchRole = "lead" | "researcher" | "data_analyst" | "developer" | "designer" | "writer" | "student" | "specialist";

export interface Region { code: string; name: string; capital: string; lat: number; lng: number }

export interface ResearchProject {
  id: string;
  slug: string;
  owner_id: string;
  owner_name: string;
  category: string;
  region_code: string | null;
  title: string;
  problem: string;
  research_question: string;
  objectives: string[];
  methodology: string;
  expected_outcomes: string | null;
  required_skills: string[];
  open_roles: ResearchRole[];
  data_sources: { label: string; url?: string; license?: string }[];
  timeline: { title: string; due: string | null; done: boolean }[];
  progress: number;
  status: ResearchStatus;
  involves_human_participants: boolean;
  consent_plan: string | null;
  published_results: string | null;
  members: { user_id: string; full_name: string; role: ResearchRole }[];
  is_demo: boolean;
  created_at: string;
}

export interface NotebookEntry {
  id: string;
  kind: "note" | "hypothesis" | "methodology" | "observation" | "experiment" | "data_ref" | "progress";
  title: string;
  body: string;
  author_name: string;
  created_at: string;
}

export interface Dataset {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  region_code: string | null;
  format: "csv" | "xlsx" | "json" | "pdf";
  external_url: string | null;
  source_name: string;
  source_url: string | null;
  license: string;
  is_official: boolean;
  is_demo: boolean;
  row_count: number | null;
  columns: string[] | null;
  sample_csv?: string;
  download_count: number;
  created_at: string;
}

export interface Publication {
  id: string;
  slug: string;
  project_id: string | null;
  kind: "report" | "poster" | "data_analysis" | "documentation" | "summary";
  title: string;
  abstract: string;
  keywords: string[];
  methodology: string;
  results: string;
  references_list: string[];
  authors: string[];
  review: "unreviewed" | "mentor_review_requested" | "mentor_reviewed";
  reviewer_name: string | null;
  is_demo: boolean;
  published_at: string;
}

export interface Mentor {
  user_id: string;
  full_name: string;
  title: string;
  affiliation: string | null;
  expertise: string[];
  bio: string;
  verified: boolean;
  accepting: boolean;
  is_demo: boolean;
}

export interface ResearchChallenge {
  id: string;
  slug: string;
  title: string;
  org_name: string | null;
  category: string;
  brief: string;
  deliverables: string[];
  team_allowed: boolean;
  max_team_size: number;
  deadline: string | null;
  is_demo: boolean;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; demo?: boolean; fieldErrors?: Record<string, string> };
