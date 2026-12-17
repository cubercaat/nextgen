-- NEXTGEN — MODULE 05: OPENLAB (Open Research & Innovation Platform)

create type research_status as enum ('proposed', 'recruiting', 'active', 'under_review', 'completed', 'published');
create type review_state as enum ('unreviewed', 'mentor_review_requested', 'mentor_reviewed');
create type research_role as enum ('lead', 'researcher', 'data_analyst', 'developer', 'designer', 'writer', 'student', 'specialist');

-- Uzbekistan regions (administrative capitals; coordinates are the capital cities, not research sites)
create table public.regions (
  code text primary key,                 -- ISO 3166-2:UZ
  name_uz text not null, name_ru text not null, name_en text not null,
  capital text not null,
  lat numeric(8,5) not null,
  lng numeric(8,5) not null
);
alter table public.regions enable row level security;
create policy "regions read" on public.regions for select using (true);

insert into public.regions values
  ('UZ-TK','Toshkent shahri','г. Ташкент','Tashkent City','Toshkent',41.29950,69.24010),
  ('UZ-TO','Toshkent viloyati','Ташкентская обл.','Tashkent Region','Nurafshon',41.04000,69.35800),
  ('UZ-AN','Andijon viloyati','Андижанская обл.','Andijan Region','Andijon',40.78210,72.34420),
  ('UZ-FA','Farg''ona viloyati','Ферганская обл.','Fergana Region','Farg''ona',40.38420,71.78430),
  ('UZ-NG','Namangan viloyati','Наманганская обл.','Namangan Region','Namangan',40.99830,71.67260),
  ('UZ-SA','Samarqand viloyati','Самаркандская обл.','Samarkand Region','Samarqand',39.65420,66.95970),
  ('UZ-BU','Buxoro viloyati','Бухарская обл.','Bukhara Region','Buxoro',39.76810,64.45560),
  ('UZ-NW','Navoiy viloyati','Навоийская обл.','Navoiy Region','Navoiy',40.08440,65.37920),
  ('UZ-QA','Qashqadaryo viloyati','Кашкадарьинская обл.','Kashkadarya Region','Qarshi',38.86060,65.78910),
  ('UZ-SU','Surxondaryo viloyati','Сурхандарьинская обл.','Surkhandarya Region','Termiz',37.22420,67.27830),
  ('UZ-JI','Jizzax viloyati','Джизакская обл.','Jizzakh Region','Jizzax',40.11580,67.84220),
  ('UZ-SI','Sirdaryo viloyati','Сырдарьинская обл.','Syrdarya Region','Guliston',40.48970,68.78420),
  ('UZ-XO','Xorazm viloyati','Хорезмская обл.','Khorezm Region','Urganch',41.55000,60.63330),
  ('UZ-QR','Qoraqalpog''iston Respublikasi','Республика Каракалпакстан','Karakalpakstan','Nukus',42.46000,59.61000);

create table public.research_categories (
  key text primary key,
  name_uz text not null, name_ru text not null, name_en text not null,
  sort int not null default 0
);
alter table public.research_categories enable row level security;
create policy "rcat read" on public.research_categories for select using (true);
insert into public.research_categories values
  ('environment','Ekologiya fanlari','Экология','Environmental Science',1),
  ('ai','Sun''iy intellekt','Искусственный интеллект','Artificial Intelligence',2),
  ('cs','Kompyuter fanlari','Компьютерные науки','Computer Science',3),
  ('cyber_edu','Kiberxavfsizlik ta''limi','Образование в кибербезопасности','Cybersecurity Education',4),
  ('engineering','Muhandislik','Инженерия','Engineering',5),
  ('biology','Biologiya','Биология','Biology',6),
  ('agriculture','Qishloq xo''jaligi','Сельское хозяйство','Agriculture',7),
  ('economics','Iqtisodiyot','Экономика','Economics',8),
  ('sociology','Sotsiologiya','Социология','Sociology',9),
  ('linguistics','Tilshunoslik','Лингвистика','Linguistics',10),
  ('urban','Shaharsozlik','Городское развитие','Urban Development',11),
  ('public_health','Jamoat salomatligi tadqiqoti','Общественное здоровье','Public Health Research',12),
  ('energy','Energetika','Энергетика','Energy',13),
  ('climate','Iqlim tadqiqoti','Климат','Climate Research',14);

create table public.research_projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,120}$'),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  category text not null references public.research_categories(key),
  region_code text references public.regions(code),
  title text not null check (char_length(title) between 5 and 200),
  problem text not null check (char_length(problem) >= 30),
  research_question text not null,
  objectives text[] not null default '{}',
  methodology text not null,
  expected_outcomes text,
  required_skills text[] not null default '{}',
  open_roles research_role[] not null default '{}',
  data_sources jsonb not null default '[]',      -- [{label,url,license}]
  timeline jsonb not null default '[]',          -- [{title,due,done}]
  progress int not null default 0 check (progress between 0 and 100),
  status research_status not null default 'proposed',
  involves_human_participants boolean not null default false,
  consent_plan text,                             -- required when human participants are involved
  ethics_ack boolean not null default false,
  published_results text,
  is_demo boolean not null default false,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint consent_required check (not involves_human_participants or char_length(coalesce(consent_plan,'')) >= 30),
  constraint ethics_required check (ethics_ack)
);
create trigger rproj_touch before update on public.research_projects for each row execute function touch_updated_at();
create index on public.research_projects (category, status);
create index on public.research_projects (region_code);

create table public.research_members (
  project_id uuid not null references public.research_projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role research_role not null default 'researcher',
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);
create or replace function public.is_research_member(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from research_members where project_id = p and user_id = auth.uid());
$$;
create or replace function public.is_research_lead(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from research_projects where id = p and owner_id = auth.uid());
$$;

-- join requests (direction=request) and invitations (direction=invite)
create table public.research_join_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.research_projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  direction text not null default 'request' check (direction in ('request','invite')),
  role research_role not null,
  message text check (char_length(message) <= 1500),
  status join_status not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (project_id, user_id)
);

create or replace function public.decide_research_request(req_id uuid, accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r research_join_requests;
begin
  select * into r from research_join_requests where id = req_id for update;
  if not found then raise exception 'not found'; end if;
  if r.status <> 'pending' then raise exception 'already decided'; end if;
  -- requests are decided by the lead; invitations by the invited user
  if (r.direction = 'request' and not is_research_lead(r.project_id))
     or (r.direction = 'invite' and r.user_id <> auth.uid()) then
    raise exception 'forbidden';
  end if;
  update research_join_requests set status = case when accept then 'accepted'::join_status else 'rejected'::join_status end,
         decided_at = now() where id = req_id;
  if accept then
    insert into research_members (project_id, user_id, role) values (r.project_id, r.user_id, r.role) on conflict do nothing;
  end if;
end $$;

-- Digital notebook: append-only, timestamped
create table public.notebook_entries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.research_projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('note','hypothesis','methodology','observation','experiment','data_ref','progress')),
  title text not null check (char_length(title) between 2 and 200),
  body text not null check (char_length(body) <= 20000),
  dataset_id uuid,
  created_at timestamptz not null default now()
);
create index on public.notebook_entries (project_id, created_at desc);

create table public.datasets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  category text not null references public.research_categories(key),
  region_code text references public.regions(code),
  format text not null check (format in ('csv','xlsx','json','pdf')),
  file_path text,                       -- storage path (bucket "datasets")
  external_url text check (external_url is null or external_url ~ '^https://'),
  source_name text not null,            -- attribution is mandatory
  source_url text,
  license text not null,                -- e.g. CC BY 4.0, ODbL, "Unknown – not for redistribution"
  is_official boolean not null default false,   -- only set by staff after checking the publisher
  contains_personal_data boolean not null default false,
  personal_data_authorization text,
  row_count int,
  columns jsonb,
  uploaded_by uuid references public.profiles(id) on delete set null,
  status publish_status not null default 'pending',
  is_demo boolean not null default false,
  download_count int not null default 0,
  created_at timestamptz not null default now(),
  constraint file_or_link check (file_path is not null or external_url is not null),
  constraint pd_authorized check (not contains_personal_data or char_length(coalesce(personal_data_authorization,'')) >= 30)
);
create index on public.datasets (category, status);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  project_id uuid references public.research_projects(id) on delete set null,
  kind text not null check (kind in ('report','poster','data_analysis','documentation','summary')),
  title text not null,
  abstract text not null check (char_length(abstract) between 50 and 3000),
  keywords text[] not null default '{}',
  methodology text not null,
  results text not null,
  references_list text[] not null default '{}',
  file_path text,
  review review_state not null default 'unreviewed',
  reviewer_id uuid references public.profiles(id) on delete set null,
  review_notes text,
  reviewed_at timestamptz,
  status publish_status not null default 'published',
  is_demo boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table public.publication_authors (
  publication_id uuid not null references public.publications(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  position int not null default 1,
  primary key (publication_id, user_id)
);

create table public.research_challenges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  organization_id uuid references public.organizations(id) on delete set null,
  title text not null,
  category text not null references public.research_categories(key),
  brief text not null,
  deliverables text[] not null default '{}',
  dataset_ids uuid[] not null default '{}',
  team_allowed boolean not null default true,
  max_team_size int not null default 4,
  deadline date,
  status publish_status not null default 'pending',
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.research_challenge_entries (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.research_challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.research_projects(id) on delete set null,
  summary text,
  submission_url text,
  created_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);

create table public.mentor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  title text not null,
  affiliation text,
  expertise text[] not null default '{}',
  bio text not null,
  credentials_url text,
  verified boolean not null default false,        -- set by staff only
  verified_at timestamptz,
  accepting boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.mentor_profiles(user_id) on delete cascade,
  mentee_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid references public.research_projects(id) on delete set null,
  kind text not null default 'guidance' check (kind in ('guidance','feedback','publication_review','session')),
  message text not null check (char_length(message) between 20 and 2000),
  status text not null default 'pending' check (status in ('pending','accepted','declined','completed')),
  created_at timestamptz not null default now()
);

-- Cross-module links (OPENLAB → PROOFIT / IDEA FACTORY)
alter table public.portfolio_projects add column research_project_id uuid references public.research_projects(id) on delete set null;
alter table public.ideas add column source_research_id uuid references public.research_projects(id) on delete set null;
alter table public.roadmap_tasks drop constraint roadmap_tasks_kind_check;
alter table public.roadmap_tasks add constraint roadmap_tasks_kind_check check (kind in ('learn','practice','opportunity','milestone','research'));

-- Trust columns are staff-only
create or replace function public.protect_trust_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    if tg_table_name = 'datasets' and (new.is_official is distinct from old.is_official or new.status is distinct from old.status) then
      raise exception 'only staff can change official/status';
    elsif tg_table_name = 'mentor_profiles' and new.verified is distinct from old.verified then
      raise exception 'only staff can verify mentors';
    elsif tg_table_name = 'publications' and (new.review = 'mentor_reviewed' and old.review <> 'mentor_reviewed')
          and not exists (select 1 from mentor_profiles m where m.user_id = auth.uid() and m.verified) then
      raise exception 'only verified mentors can mark reviewed';
    end if;
  end if;
  return new;
end $$;
create trigger datasets_protect before update on public.datasets for each row execute function protect_trust_columns();
create trigger mentors_protect before update on public.mentor_profiles for each row execute function protect_trust_columns();
create trigger pubs_protect before update on public.publications for each row execute function protect_trust_columns();

-- RLS
alter table public.research_projects enable row level security;
alter table public.research_members enable row level security;
alter table public.research_join_requests enable row level security;
alter table public.notebook_entries enable row level security;
alter table public.datasets enable row level security;
alter table public.publications enable row level security;
alter table public.publication_authors enable row level security;
alter table public.research_challenges enable row level security;
alter table public.research_challenge_entries enable row level security;
alter table public.mentor_profiles enable row level security;
alter table public.mentorship_requests enable row level security;

create policy "rp read" on public.research_projects for select using (not is_hidden or owner_id = auth.uid() or is_staff());
create policy "rp create" on public.research_projects for insert with check (owner_id = auth.uid() and not is_hidden);
create policy "rp edit" on public.research_projects for update using (owner_id = auth.uid() or is_staff());
create policy "rp delete" on public.research_projects for delete using (owner_id = auth.uid() or is_staff());

create policy "rm read" on public.research_members for select using (true);
create policy "rm lead add self" on public.research_members for insert with check (user_id = auth.uid() and is_research_lead(project_id));
create policy "rm leave/remove" on public.research_members for delete using (user_id = auth.uid() or is_research_lead(project_id));

create policy "rjr read" on public.research_join_requests for select using (user_id = auth.uid() or is_research_lead(project_id));
create policy "rjr request" on public.research_join_requests for insert with check (
  (direction = 'request' and user_id = auth.uid() and not is_research_member(project_id))
  or (direction = 'invite' and is_research_lead(project_id)));

create policy "nb members read" on public.notebook_entries for select using (is_research_member(project_id) or is_research_lead(project_id) or is_staff());
create policy "nb members write" on public.notebook_entries for insert with check (
  author_id = auth.uid() and (is_research_member(project_id) or is_research_lead(project_id)));
-- no update/delete policy → notebook is append-only for history integrity

create policy "ds read" on public.datasets for select using (status = 'published' or uploaded_by = auth.uid() or is_staff());
create policy "ds upload" on public.datasets for insert with check (
  uploaded_by = auth.uid() and status = 'pending' and is_official = false);
create policy "ds edit" on public.datasets for update using (uploaded_by = auth.uid() or is_staff());

create policy "pub read" on public.publications for select using (status = 'published' or is_staff()
  or exists (select 1 from publication_authors a where a.publication_id = id and a.user_id = auth.uid()));
create policy "pub create" on public.publications for insert with check (auth.uid() is not null and review in ('unreviewed','mentor_review_requested'));
create policy "pub edit" on public.publications for update using (
  is_staff() or reviewer_id = auth.uid()
  or exists (select 1 from publication_authors a where a.publication_id = id and a.user_id = auth.uid()));
create policy "pauth read" on public.publication_authors for select using (true);
create policy "pauth add" on public.publication_authors for insert with check (user_id = auth.uid() or is_staff());

create policy "rc read" on public.research_challenges for select using (status = 'published' or is_staff()
  or (organization_id is not null and is_org_member(organization_id)));
create policy "rc create" on public.research_challenges for insert with check (
  status = 'pending' and created_by = auth.uid() and (organization_id is null or is_org_member(organization_id)));
create policy "rc staff" on public.research_challenges for update using (is_staff());
create policy "rce own" on public.research_challenge_entries for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "mentor read" on public.mentor_profiles for select using (true);
create policy "mentor own" on public.mentor_profiles for insert with check (user_id = auth.uid() and verified = false);
create policy "mentor edit" on public.mentor_profiles for update using (user_id = auth.uid() or is_staff());
create policy "mreq parties" on public.mentorship_requests for select using (mentee_id = auth.uid() or mentor_id = auth.uid());
create policy "mreq create" on public.mentorship_requests for insert with check (mentee_id = auth.uid() and status = 'pending');
create policy "mreq mentor update" on public.mentorship_requests for update using (mentor_id = auth.uid());

-- Storage for datasets (private; public datasets are served through signed URLs after status check)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('datasets', 'datasets', false, 26214400, array[
    'text/csv','application/json','application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do nothing;
do $$ begin
  create policy "datasets upload own" on storage.objects for insert with check (
  bucket_id = 'datasets' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "datasets read own or staff" on storage.objects for select using (
  bucket_id = 'datasets' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;

-- Allow reporting OPENLAB content
alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check check (target_type in
  ('post','comment','idea','message','user','opportunity','submission','research','dataset','publication'));
