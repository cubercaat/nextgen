-- NEXTGEN — initial schema
-- Youth Opportunity & Development Ecosystem
-- Run with: supabase db push   (or paste into Supabase SQL editor)

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- ─────────────────────────────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────────────────────────────
create type user_role as enum ('user', 'mentor', 'partner', 'moderator', 'admin');
create type account_status as enum ('active', 'suspended', 'deleted');
create type education_level as enum ('school', 'graduate', 'bachelor', 'master', 'phd', 'professional', 'other');
create type experience_level as enum ('beginner', 'intermediate', 'advanced');
create type visibility as enum ('private', 'partners', 'public');

create type opportunity_type as enum (
  'scholarship', 'grant_international', 'grant_local', 'internship', 'job', 'hackathon',
  'competition', 'startup_program', 'accelerator', 'incubator', 'course', 'volunteer',
  'exchange', 'research', 'conference', 'event'
);
create type publish_status as enum ('draft', 'pending', 'published', 'rejected', 'archived');
create type verification_status as enum ('verified', 'unverified', 'demo');
create type application_status as enum (
  'saved', 'planning', 'preparing', 'applied', 'interview', 'accepted', 'rejected', 'expired'
);

create type difficulty as enum ('beginner', 'intermediate', 'advanced');
create type submission_status as enum ('submitted', 'under_review', 'evaluated', 'needs_changes');
create type evaluation_source as enum ('mentor', 'self', 'automated');

create type task_status as enum ('todo', 'in_progress', 'done');
create type project_stage as enum ('idea', 'research', 'validation', 'prototype', 'mvp', 'development', 'launched');
create type member_role as enum ('owner', 'maintainer', 'member');
create type join_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');

create type report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type org_type as enum ('university', 'company', 'education', 'ngo', 'incubator', 'sponsor');

-- ─────────────────────────────────────────────────────────────
-- HELPERS
-- ─────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ─────────────────────────────────────────────────────────────
-- PROFILES & PREFERENCES
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,30}$'),
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_url text,
  headline text check (char_length(headline) <= 160),
  bio text check (char_length(bio) <= 1200),
  city text,
  country text default 'UZ',
  age_range text check (age_range in ('14-17', '18-21', '22-25', '26-30', '30+')),
  education_level education_level,
  experience_level experience_level,
  interests text[] not null default '{}',
  languages text[] not null default '{}',
  role user_role not null default 'user',
  status account_status not null default 'active',
  onboarded boolean not null default false,
  profile_visibility visibility not null default 'private',
  locale text not null default 'uz' check (locale in ('uz', 'ru', 'en')),
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function touch_updated_at();

-- Role checks (security definer so RLS policies can call them without recursion)
create or replace function public.current_role_is(roles user_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = any(roles) and status = 'active');
$$;
create or replace function public.is_admin() returns boolean
language sql stable as $$ select public.current_role_is(array['admin']::user_role[]) $$;
create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.current_role_is(array['admin','moderator']::user_role[]) $$;

-- Users can never change their own role/status
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null for the SQL editor / service role (used to bootstrap the first admin)
  if auth.uid() is not null and (new.role is distinct from old.role or new.status is distinct from old.status) and not public.is_admin() then
    raise exception 'not allowed to change role or status';
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles for each row execute function protect_profile_columns();

-- New auth user → profile row
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_categories opportunity_type[] not null default '{}',
  preferred_locations text[] not null default '{}',
  remote_ok boolean not null default true,
  notify_deadlines boolean not null default true,
  notify_deadline_days int not null default 7 check (notify_deadline_days between 1 and 30),
  notify_matches boolean not null default true,
  notify_messages boolean not null default true,
  notify_projects boolean not null default true,
  notify_email boolean not null default false,
  show_portfolio_to_partners boolean not null default false,
  allow_messages_from text not null default 'connections' check (allow_messages_from in ('everyone','connections','nobody')),
  updated_at timestamptz not null default now()
);
create trigger prefs_touch before update on public.user_preferences for each row execute function touch_updated_at();

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill text not null check (char_length(skill) between 1 and 60),
  level experience_level not null default 'beginner',
  created_at timestamptz not null default now(),
  unique (user_id, skill)
);
create index on public.user_skills (user_id);

create table public.user_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_key text not null,           -- e.g. software_engineer, study_abroad, custom
  title text not null check (char_length(title) between 2 and 140),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.user_goals (user_id);

-- ─────────────────────────────────────────────────────────────
-- ORGANIZATIONS (partner portal)
-- ─────────────────────────────────────────────────────────────
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null check (char_length(name) between 2 and 140),
  type org_type not null,
  description text,
  website text,
  logo_url text,
  country text default 'UZ',
  city text,
  verified boolean not null default false,
  verified_at timestamptz,
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger orgs_touch before update on public.organizations for each row execute function touch_updated_at();

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create or replace function public.is_org_member(org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from organization_members where organization_id = org and user_id = auth.uid());
$$;

-- ─────────────────────────────────────────────────────────────
-- OPPORTUNITIES
-- ─────────────────────────────────────────────────────────────
create table public.opportunity_categories (
  type opportunity_type primary key,
  name_uz text not null, name_ru text not null, name_en text not null,
  icon text not null default 'sparkles',
  sort int not null default 0
);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,120}$'),
  type opportunity_type not null references public.opportunity_categories(type),
  title text not null check (char_length(title) between 4 and 200),
  organization_id uuid references public.organizations(id) on delete set null,
  organization_name text not null,
  summary text not null check (char_length(summary) <= 320),
  description text not null,
  requirements text[] not null default '{}',
  eligibility text[] not null default '{}',
  required_documents text[] not null default '{}',
  language_requirements text,
  funding_info text,                          -- only filled when verified
  how_to_apply text,
  official_url text check (official_url is null or official_url ~ '^https://'),
  cover_url text,
  country text,
  city text,
  is_online boolean not null default false,
  education_levels education_level[] not null default '{}',
  skills text[] not null default '{}',
  languages text[] not null default '{}',
  tags text[] not null default '{}',
  deadline date,
  starts_on date,
  status publish_status not null default 'pending',
  verification verification_status not null default 'unverified',
  last_verified_at timestamptz,
  verified_by uuid references public.profiles(id) on delete set null,
  is_sponsored boolean not null default false,
  submitted_by uuid references public.profiles(id) on delete set null,
  rejection_reason text,
  view_count int not null default 0,
  bookmark_count int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('simple', coalesce(organization_name,'')), 'B') ||
    setweight(to_tsvector('simple', coalesce(summary,'')), 'C')
  ) stored,
  constraint verified_needs_source check (verification <> 'verified' or (official_url is not null and last_verified_at is not null))
);
create trigger opps_touch before update on public.opportunities for each row execute function touch_updated_at();
create index opps_search_idx on public.opportunities using gin (search);
create index opps_status_deadline_idx on public.opportunities (status, deadline);
create index opps_type_idx on public.opportunities (type);
create index opps_title_trgm on public.opportunities using gin (title gin_trgm_ops);

create table public.opportunity_bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);
create index on public.opportunity_bookmarks (opportunity_id);

-- Personal application tracker. Tracking here NEVER means the application was sent to the organization.
create table public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status application_status not null default 'saved',
  notes text check (char_length(notes) <= 2000),
  reminder_on date,
  status_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);
create trigger apps_touch before update on public.opportunity_applications for each row execute function touch_updated_at();

create or replace function public.sync_bookmark_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update opportunities set bookmark_count = bookmark_count + 1 where id = new.opportunity_id;
  else
    update opportunities set bookmark_count = greatest(bookmark_count - 1, 0) where id = old.opportunity_id;
  end if;
  return null;
end $$;
create trigger bookmarks_count after insert or delete on public.opportunity_bookmarks
for each row execute function sync_bookmark_count();

-- ─────────────────────────────────────────────────────────────
-- PROOFIT
-- ─────────────────────────────────────────────────────────────
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  skill_category text not null,
  difficulty difficulty not null,
  summary text not null,
  description text not null,
  instructions text[] not null default '{}',
  expected_result text not null,
  evaluation_criteria jsonb not null default '[]',   -- [{key,label,weight,description}]
  resources jsonb not null default '[]',             -- [{label,url}]
  estimated_hours int check (estimated_hours between 1 and 200),
  deadline timestamptz,
  is_sponsored boolean not null default false,
  sponsor_org_id uuid references public.organizations(id) on delete set null,
  is_demo boolean not null default false,
  status publish_status not null default 'published',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger challenges_touch before update on public.challenges for each row execute function touch_updated_at();
create index on public.challenges (skill_category, difficulty);

create table public.challenge_submissions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  explanation text not null check (char_length(explanation) between 20 and 8000),
  links jsonb not null default '[]',      -- [{kind:'github'|'project'|'portfolio'|'other', url}]
  files text[] not null default '{}',     -- storage paths in bucket "submissions"
  status submission_status not null default 'submitted',
  reviewer_id uuid references public.profiles(id) on delete set null,
  scores jsonb,                           -- {criterionKey: 0-5}
  total_score numeric(5,2),
  feedback text,
  evaluation_source evaluation_source,
  evaluated_at timestamptz,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);
create trigger subs_touch before update on public.challenge_submissions for each row execute function touch_updated_at();
create index on public.challenge_submissions (status);

create table public.portfolios (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  slug text unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  title text,
  about text,
  experience jsonb not null default '[]',
  education jsonb not null default '[]',
  links jsonb not null default '[]',
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
create trigger portfolios_touch before update on public.portfolios for each row execute function touch_updated_at();

create table public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  submission_id uuid references public.challenge_submissions(id) on delete set null,
  title text not null,
  description text,
  skills text[] not null default '{}',
  evidence_url text,
  cover_url text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.portfolio_projects (user_id);

-- ─────────────────────────────────────────────────────────────
-- FUTUREMAP
-- ─────────────────────────────────────────────────────────────
create table public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_key text not null,
  title text not null,
  objective text not null,
  starting_level experience_level not null default 'beginner',
  estimated_weeks int,
  generated_by text not null default 'rules' check (generated_by in ('rules','ai','template')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger roadmaps_touch before update on public.roadmaps for each row execute function touch_updated_at();
create index on public.roadmaps (user_id, is_active);

create table public.roadmap_stages (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  position int not null,
  title text not null,
  description text,
  skills text[] not null default '{}',
  estimated_weeks int,
  created_at timestamptz not null default now(),
  unique (roadmap_id, position)
);

create table public.roadmap_tasks (
  id uuid primary key default gen_random_uuid(),
  stage_id uuid not null references public.roadmap_stages(id) on delete cascade,
  position int not null,
  title text not null,
  kind text not null default 'learn' check (kind in ('learn','practice','opportunity','milestone')),
  resource_url text,
  challenge_id uuid references public.challenges(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.roadmap_tasks (stage_id);

-- ─────────────────────────────────────────────────────────────
-- IDEA FACTORY
-- ─────────────────────────────────────────────────────────────
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  problem text not null check (char_length(problem) between 20 and 3000),
  solution text not null check (char_length(solution) between 20 and 3000),
  audience text not null,
  category text not null,
  description text,
  required_skills text[] not null default '{}',
  stage project_stage not null default 'idea',
  cover_url text,
  team_roles text[] not null default '{}',
  status publish_status not null default 'published',
  vote_count int not null default 0,
  comment_count int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger ideas_touch before update on public.ideas for each row execute function touch_updated_at();
create index on public.ideas (category, stage);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid unique references public.ideas(id) on delete set null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  summary text,
  stage project_stage not null default 'idea',
  progress int not null default 0 check (progress between 0 and 100),
  resources jsonb not null default '[]',
  milestones jsonb not null default '[]',   -- [{title,due,done}]
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger projects_touch before update on public.projects for each row execute function touch_updated_at();

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role member_role not null default 'member',
  title text,
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create or replace function public.is_project_member(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from project_members where project_id = p and user_id = auth.uid());
$$;
create or replace function public.is_project_owner(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from project_members where project_id = p and user_id = auth.uid() and role in ('owner','maintainer'));
$$;

create table public.project_applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_title text not null,
  message text not null check (char_length(message) between 10 and 2000),
  status join_status not null default 'pending',
  decided_by uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (project_id, user_id)
);

create table public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 200),
  description text,
  status task_status not null default 'todo',
  assignee_id uuid references public.profiles(id) on delete set null,
  due_on date,
  position int not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger ptasks_touch before update on public.project_tasks for each row execute function touch_updated_at();
create index on public.project_tasks (project_id, status);

-- Accept an application atomically (owner only)
create or replace function public.decide_project_application(app_id uuid, accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare a project_applications;
begin
  select * into a from project_applications where id = app_id for update;
  if not found then raise exception 'application not found'; end if;
  if not is_project_owner(a.project_id) then raise exception 'forbidden'; end if;
  if a.status <> 'pending' then raise exception 'already decided'; end if;
  update project_applications
     set status = case when accept then 'accepted'::join_status else 'rejected'::join_status end,
         decided_by = auth.uid(), decided_at = now()
   where id = app_id;
  if accept then
    insert into project_members (project_id, user_id, role, title)
    values (a.project_id, a.user_id, 'member', a.role_title) on conflict do nothing;
  end if;
  insert into notifications (user_id, type, title, body, link)
  values (a.user_id, 'team_application',
          case when accept then 'Arizangiz qabul qilindi' else 'Arizangiz rad etildi' end,
          a.role_title, '/ideas');
end $$;

-- ─────────────────────────────────────────────────────────────
-- COMMUNITY
-- ─────────────────────────────────────────────────────────────
create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'discussion' check (kind in ('discussion','question','project','event','learning')),
  topic text not null,
  title text not null check (char_length(title) between 5 and 200),
  body text not null check (char_length(body) between 10 and 10000),
  idea_id uuid references public.ideas(id) on delete cascade,
  is_hidden boolean not null default false,
  comment_count int not null default 0,
  reaction_count int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger posts_touch before update on public.community_posts for each row execute function touch_updated_at();
create index on public.community_posts (topic, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.community_posts(id) on delete cascade,
  idea_id uuid references public.ideas(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, idea_id) = 1)
);
create index on public.comments (post_id);
create index on public.comments (idea_id);

create table public.reactions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','idea')),
  target_id uuid not null,
  kind text not null default 'up' check (kind in ('up','insightful','support')),
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);
create index on public.reactions (target_type, target_id);

create or replace function public.sync_idea_votes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.target_type = 'idea' then
    update ideas set vote_count = vote_count + 1 where id = new.target_id;
  elsif tg_op = 'DELETE' and old.target_type = 'idea' then
    update ideas set vote_count = greatest(vote_count - 1, 0) where id = old.target_id;
  end if;
  return null;
end $$;
create trigger reactions_idea_votes after insert or delete on public.reactions for each row execute function sync_idea_votes();

create table public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ─────────────────────────────────────────────────────────────
-- MESSAGING
-- ─────────────────────────────────────────────────────────────
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'direct' check (kind in ('direct','project')),
  project_id uuid references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);
create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);
create or replace function public.in_conversation(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversation_participants where conversation_id = c and user_id = auth.uid());
$$;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text check (char_length(body) <= 4000),
  file_path text,
  created_at timestamptz not null default now(),
  check (body is not null or file_path is not null)
);
create index on public.messages (conversation_id, created_at);

-- ─────────────────────────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────────────────────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('opportunity_match','deadline','project_invite','team_application',
                                     'challenge_evaluated','message','roadmap_milestone','community','system')),
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, read_at, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- SPONSORSHIP, MODERATION, AUDIT
-- ─────────────────────────────────────────────────────────────
create table public.sponsored_campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  target_type text not null check (target_type in ('opportunity','challenge','event')),
  target_id uuid not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  budget_uzs bigint check (budget_uzs >= 0),
  status text not null default 'pending' check (status in ('pending','active','ended','rejected')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','idea','message','user','opportunity','submission')),
  target_id uuid not null,
  reason text not null check (reason in ('spam','harassment','fraud','inappropriate','misinformation','other')),
  details text check (char_length(details) <= 1000),
  status report_status not null default 'open',
  handled_by uuid references public.profiles(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
create index on public.reports (status, created_at);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references public.profiles(id),
  report_id uuid references public.reports(id) on delete set null,
  target_type text not null,
  target_id uuid not null,
  action text not null check (action in ('hide','restore','warn','suspend','unsuspend','delete','approve','reject','verify','expire','role_change')),
  reason text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.audit_logs (created_at desc);

-- Simple DB-backed rate limiter: returns true when allowed
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);
create or replace function public.hit_rate_limit(bucket text, max_hits int, window_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / window_seconds) * window_seconds);
        k text := bucket || ':' || coalesce(auth.uid()::text, 'anon');
        n int;
begin
  insert into rate_limits (key, window_start, hits) values (k, w, 1)
  on conflict (key, window_start) do update set hits = rate_limits.hits + 1
  returning hits into n;
  delete from rate_limits where window_start < now() - interval '1 day';
  return n <= max_hits;
end $$;

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_skills enable row level security;
alter table public.user_goals enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.opportunity_categories enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_bookmarks enable row level security;
alter table public.opportunity_applications enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_submissions enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_stages enable row level security;
alter table public.roadmap_tasks enable row level security;
alter table public.ideas enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_applications enable row level security;
alter table public.project_tasks enable row level security;
alter table public.community_posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.user_blocks enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.sponsored_campaigns enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.rate_limits enable row level security;  -- no policies: only via security definer fn

-- profiles: owner + staff see all columns; others only see public profiles (via public_profiles view)
create policy "profiles self read" on public.profiles for select using (id = auth.uid() or is_staff());
create policy "profiles self update" on public.profiles for update using (id = auth.uid() or is_admin());

-- Safe public projection — no city/age/contact columns exposed
create view public.public_profiles with (security_invoker = false) as
  select id, username, full_name, avatar_url, headline, interests, experience_level
  from public.profiles where status = 'active';
grant select on public.public_profiles to anon, authenticated;

create policy "prefs own" on public.user_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "skills own" on public.user_skills for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "skills public portfolio" on public.user_skills for select using (
  exists (select 1 from portfolios p where p.user_id = user_skills.user_id and p.is_public));
create policy "goals own" on public.user_goals for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "orgs read" on public.organizations for select using (true);
create policy "orgs create" on public.organizations for insert with check (auth.uid() is not null and created_by = auth.uid() and verified = false);
create policy "orgs edit" on public.organizations for update using (is_org_member(id) or is_admin());
create policy "org members read" on public.organization_members for select using (user_id = auth.uid() or is_org_member(organization_id) or is_admin());
create policy "org members admin" on public.organization_members for all using (is_admin()) with check (is_admin());

create policy "categories read" on public.opportunity_categories for select using (true);
create policy "categories admin" on public.opportunity_categories for all using (is_admin()) with check (is_admin());

create policy "opps read published" on public.opportunities for select using (
  status = 'published' or submitted_by = auth.uid() or is_staff()
  or (organization_id is not null and is_org_member(organization_id)));
create policy "opps submit" on public.opportunities for insert with check (
  auth.uid() is not null and submitted_by = auth.uid() and status = 'pending' and verification = 'unverified' and is_sponsored = false);
create policy "opps staff manage" on public.opportunities for update using (is_staff()) with check (is_staff());
create policy "opps admin delete" on public.opportunities for delete using (is_admin());

create policy "bookmarks own" on public.opportunity_bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "applications own" on public.opportunity_applications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "challenges read" on public.challenges for select using (status = 'published' or is_staff());
create policy "challenges staff" on public.challenges for all using (is_staff()) with check (is_staff());

create policy "subs own read" on public.challenge_submissions for select using (
  user_id = auth.uid() or reviewer_id = auth.uid() or is_staff()
  or (is_public and exists (select 1 from portfolios p where p.user_id = challenge_submissions.user_id and p.is_public)));
create policy "subs own insert" on public.challenge_submissions for insert with check (
  user_id = auth.uid() and status = 'submitted' and scores is null and total_score is null and reviewer_id is null);
create policy "subs own edit before review" on public.challenge_submissions for update
  using (user_id = auth.uid() and status in ('submitted','needs_changes'))
  with check (user_id = auth.uid() and status in ('submitted','needs_changes') and scores is null);
create policy "subs reviewer evaluate" on public.challenge_submissions for update
  using (reviewer_id = auth.uid() or is_staff()) with check (reviewer_id = auth.uid() or is_staff());

create policy "portfolio own" on public.portfolios for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "portfolio public" on public.portfolios for select using (is_public);
create policy "pprojects own" on public.portfolio_projects for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pprojects public" on public.portfolio_projects for select using (
  exists (select 1 from portfolios p where p.user_id = portfolio_projects.user_id and p.is_public));

create policy "roadmaps own" on public.roadmaps for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "stages own" on public.roadmap_stages for all
  using (exists (select 1 from roadmaps r where r.id = roadmap_id and r.user_id = auth.uid()))
  with check (exists (select 1 from roadmaps r where r.id = roadmap_id and r.user_id = auth.uid()));
create policy "rtasks own" on public.roadmap_tasks for all
  using (exists (select 1 from roadmap_stages s join roadmaps r on r.id = s.roadmap_id where s.id = stage_id and r.user_id = auth.uid()))
  with check (exists (select 1 from roadmap_stages s join roadmaps r on r.id = s.roadmap_id where s.id = stage_id and r.user_id = auth.uid()));

create policy "ideas read" on public.ideas for select using (status = 'published' or author_id = auth.uid() or is_staff());
create policy "ideas create" on public.ideas for insert with check (author_id = auth.uid() and vote_count = 0);
create policy "ideas edit" on public.ideas for update using (author_id = auth.uid() or is_staff());
create policy "ideas delete" on public.ideas for delete using (author_id = auth.uid() or is_staff());

create policy "projects read" on public.projects for select using (true);
create policy "projects create" on public.projects for insert with check (owner_id = auth.uid());
create policy "projects edit" on public.projects for update using (is_project_owner(id) or is_staff());

create policy "members read" on public.project_members for select using (true);
create policy "members owner add self" on public.project_members for insert with check (
  user_id = auth.uid() and role = 'owner' and exists (select 1 from projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "members owner remove" on public.project_members for delete using (is_project_owner(project_id) or user_id = auth.uid());

create policy "papps read" on public.project_applications for select using (user_id = auth.uid() or is_project_owner(project_id));
create policy "papps apply" on public.project_applications for insert with check (
  user_id = auth.uid() and status = 'pending' and not is_project_member(project_id));
create policy "papps withdraw" on public.project_applications for update using (user_id = auth.uid())
  with check (user_id = auth.uid() and status = 'withdrawn');

create policy "ptasks members" on public.project_tasks for all using (is_project_member(project_id)) with check (is_project_member(project_id));

create policy "posts read" on public.community_posts for select using (
  (not is_hidden and not exists (select 1 from user_blocks b where b.blocker_id = auth.uid() and b.blocked_id = author_id))
  or author_id = auth.uid() or is_staff());
create policy "posts create" on public.community_posts for insert with check (author_id = auth.uid() and not is_hidden);
create policy "posts edit" on public.community_posts for update using (author_id = auth.uid() or is_staff());
create policy "posts delete" on public.community_posts for delete using (author_id = auth.uid() or is_staff());

create policy "comments read" on public.comments for select using (not is_hidden or author_id = auth.uid() or is_staff());
create policy "comments create" on public.comments for insert with check (author_id = auth.uid() and not is_hidden);
create policy "comments delete" on public.comments for delete using (author_id = auth.uid() or is_staff());
create policy "comments moderate" on public.comments for update using (is_staff());

create policy "reactions read" on public.reactions for select using (true);
create policy "reactions own" on public.reactions for insert with check (user_id = auth.uid());
create policy "reactions remove" on public.reactions for delete using (user_id = auth.uid());

create policy "blocks own" on public.user_blocks for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

create policy "conv read" on public.conversations for select using (in_conversation(id));
create policy "conv participants read" on public.conversation_participants for select using (in_conversation(conversation_id));
create policy "conv participants self update" on public.conversation_participants for update using (user_id = auth.uid());
create policy "messages read" on public.messages for select using (in_conversation(conversation_id));
create policy "messages send" on public.messages for insert with check (
  sender_id = auth.uid() and in_conversation(conversation_id)
  and not exists (
    select 1 from conversation_participants p join user_blocks b on b.blocker_id = p.user_id
    where p.conversation_id = messages.conversation_id and b.blocked_id = auth.uid()));

create policy "notifications own read" on public.notifications for select using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update using (user_id = auth.uid());
create policy "notifications own delete" on public.notifications for delete using (user_id = auth.uid());

create policy "campaigns org" on public.sponsored_campaigns for select using (is_org_member(organization_id) or is_admin());
create policy "campaigns org create" on public.sponsored_campaigns for insert with check (is_org_member(organization_id) and status = 'pending');
create policy "campaigns admin" on public.sponsored_campaigns for update using (is_admin());

create policy "reports create" on public.reports for insert with check (reporter_id = auth.uid() and status = 'open');
create policy "reports own read" on public.reports for select using (reporter_id = auth.uid() or is_staff());
create policy "reports staff" on public.reports for update using (is_staff());

create policy "modactions staff" on public.moderation_actions for all using (is_staff()) with check (is_staff() and moderator_id = auth.uid());
create policy "audit admin read" on public.audit_logs for select using (is_admin());
create policy "audit staff write" on public.audit_logs for insert with check (is_staff() and actor_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- STORAGE
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('submissions', 'submissions', false, 10485760, array['application/pdf','image/png','image/jpeg','image/webp']),
  ('covers', 'covers', true, 4194304, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

do $$ begin
  create policy "avatar read" on storage.objects for select using (bucket_id = 'avatars');
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "avatar write own" on storage.objects for insert with check (
  bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "avatar update own" on storage.objects for update using (
  bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "submissions own" on storage.objects for all using (
  bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()))
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "covers read" on storage.objects for select using (bucket_id = 'covers');
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "covers write own" on storage.objects for insert with check (
  bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;

-- ─────────────────────────────────────────────────────────────
-- REFERENCE DATA
-- ─────────────────────────────────────────────────────────────
insert into public.opportunity_categories (type, name_uz, name_ru, name_en, icon, sort) values
  ('scholarship','Stipendiyalar','Стипендии','Scholarships','graduation-cap',1),
  ('grant_international','Xalqaro grantlar','Международные гранты','International grants','globe',2),
  ('grant_local','Mahalliy grantlar','Местные гранты','Local grants','landmark',3),
  ('internship','Amaliyotlar','Стажировки','Internships','briefcase',4),
  ('job','Ish o''rinlari','Вакансии','Jobs','building-2',5),
  ('hackathon','Xakatonlar','Хакатоны','Hackathons','code',6),
  ('competition','Tanlovlar','Конкурсы','Competitions','trophy',7),
  ('startup_program','Startap dasturlari','Стартап-программы','Startup programs','rocket',8),
  ('accelerator','Akseleratorlar','Акселераторы','Accelerators','gauge',9),
  ('incubator','Inkubatorlar','Инкубаторы','Incubators','sprout',10),
  ('course','Bepul kurslar','Бесплатные курсы','Free courses','book-open',11),
  ('volunteer','Volontyorlik','Волонтёрство','Volunteering','heart-handshake',12),
  ('exchange','Almashinuv dasturlari','Программы обмена','Exchange programs','plane',13),
  ('research','Tadqiqot','Исследования','Research','flask-conical',14),
  ('conference','Konferensiyalar','Конференции','Conferences','mic',15),
  ('event','Yoshlar tadbirlari','Молодёжные события','Youth events','calendar',16);

-- Self-service account deletion (cascades through profiles → all user content)
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into audit_logs (actor_id, action, entity, entity_id) values (null, 'account.deleted', 'profile', auth.uid()::text);
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Start (or reuse) a direct conversation, respecting blocks and the recipient's message settings
create or replace function public.start_direct_conversation(other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid; pref text;
begin
  if auth.uid() is null or other = auth.uid() then raise exception 'invalid'; end if;
  if exists (select 1 from user_blocks where (blocker_id = other and blocked_id = auth.uid()) or (blocker_id = auth.uid() and blocked_id = other)) then
    raise exception 'blocked'; end if;
  select allow_messages_from into pref from user_preferences where user_id = other;
  if pref = 'nobody' then raise exception 'not accepting'; end if;
  if pref = 'connections' and not exists (
      select 1 from project_members a join project_members b on a.project_id = b.project_id where a.user_id = auth.uid() and b.user_id = other) then
    raise exception 'not accepting'; end if;
  select c.id into cid from conversations c
    join conversation_participants p1 on p1.conversation_id = c.id and p1.user_id = auth.uid()
    join conversation_participants p2 on p2.conversation_id = c.id and p2.user_id = other
   where c.kind = 'direct' limit 1;
  if cid is null then
    insert into conversations (kind) values ('direct') returning id into cid;
    insert into conversation_participants (conversation_id, user_id) values (cid, auth.uid()), (cid, other);
  end if;
  return cid;
end $$;

create or replace function public.touch_conversation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update conversations set last_message_at = new.created_at where id = new.conversation_id;
  insert into notifications (user_id, type, title, body, link)
    select p.user_id, 'message', 'Yangi xabar', left(coalesce(new.body, 'Fayl'), 120), '/messages?c=' || new.conversation_id
      from conversation_participants p
      join user_preferences up on up.user_id = p.user_id and up.notify_messages
     where p.conversation_id = new.conversation_id and p.user_id <> new.sender_id;
  return new;
end $$;
create trigger messages_touch after insert on public.messages for each row execute function touch_conversation();
