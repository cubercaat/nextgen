-- Social layer: follows, stars (free reputation), feed posts, comments

alter table public.profiles add column if not exists discoverable boolean not null default true;
alter table public.profiles add column if not exists star_count int not null default 0;
alter table public.profiles add column if not exists follower_count int not null default 0;
alter table public.profiles add column if not exists following_count int not null default 0;
-- Minors are not discoverable by default
update public.profiles set discoverable = false where age_range = '14-17';

-- Public projection now also carries reputation + cover (still no city/age/contacts)
create or replace view public.public_profiles with (security_invoker = false) as
  select id, username, full_name, avatar_url, headline, interests, experience_level,
         cover_url, star_count, follower_count, following_count, discoverable
  from public.profiles where status = 'active';
grant select on public.public_profiles to anon, authenticated;

-- ── FOLLOWS ─────────────────────────────────────────────
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);
create index if not exists follows_following_idx on public.follows (following_id);
alter table public.follows enable row level security;
create policy "follows read" on public.follows for select using (auth.uid() is not null);
create policy "follows own insert" on public.follows for insert with check (
  follower_id = auth.uid()
  and not exists (select 1 from user_blocks b where (b.blocker_id = following_id and b.blocked_id = auth.uid())
                                                 or (b.blocker_id = auth.uid() and b.blocked_id = following_id)));
create policy "follows own delete" on public.follows for delete using (follower_id = auth.uid());

create or replace function public.sync_follow_counts() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update profiles set follower_count = follower_count + 1 where id = new.following_id;
    update profiles set following_count = following_count + 1 where id = new.follower_id;
    insert into notifications (user_id, type, title, link)
      select new.following_id, 'community', coalesce(nullif(p.full_name, ''), 'Kimdir') || ' sizni kuzata boshladi', '/u/' || new.follower_id
      from profiles p where p.id = new.follower_id;
  else
    update profiles set follower_count = greatest(follower_count - 1, 0) where id = old.following_id;
    update profiles set following_count = greatest(following_count - 1, 0) where id = old.follower_id;
  end if;
  return null;
end $$;
drop trigger if exists follows_counts on public.follows;
create trigger follows_counts after insert or delete on public.follows for each row execute function sync_follow_counts();

-- ── FEED POSTS ──────────────────────────────────────────
create table if not exists public.feed_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'update' check (kind in ('update', 'win', 'finding', 'project', 'question', 'resource')),
  body text not null check (char_length(body) between 1 and 2000),
  link_url text check (link_url is null or link_url ~ '^https://'),
  image_url text,
  star_count int not null default 0,
  comment_count int not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists feed_posts_created_idx on public.feed_posts (created_at desc);
create index if not exists feed_posts_author_idx on public.feed_posts (author_id, created_at desc);
alter table public.feed_posts enable row level security;
create policy "feed read" on public.feed_posts for select using (
  (not is_hidden and not exists (select 1 from user_blocks b where b.blocker_id = auth.uid() and b.blocked_id = author_id))
  or author_id = auth.uid() or is_staff());
create policy "feed insert own" on public.feed_posts for insert with check (author_id = auth.uid() and not is_hidden and star_count = 0 and comment_count = 0);
create policy "feed delete own" on public.feed_posts for delete using (author_id = auth.uid() or is_staff());
create policy "feed moderate" on public.feed_posts for update using (is_staff());

create table if not exists public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feed_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists feed_comments_post_idx on public.feed_comments (post_id, created_at);
alter table public.feed_comments enable row level security;
create policy "fc read" on public.feed_comments for select using (not is_hidden or author_id = auth.uid() or is_staff());
create policy "fc insert own" on public.feed_comments for insert with check (author_id = auth.uid() and not is_hidden);
create policy "fc delete own" on public.feed_comments for delete using (author_id = auth.uid() or is_staff());

create or replace function public.on_feed_comment() returns trigger
language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  if tg_op = 'INSERT' then
    update feed_posts set comment_count = comment_count + 1 where id = new.post_id returning author_id into owner;
    if owner is not null and owner <> new.author_id then
      insert into notifications (user_id, type, title, body, link)
      select owner, 'community', coalesce(nullif(p.full_name, ''), 'Kimdir') || ' postingizga izoh yozdi', left(new.body, 120), '/feed?post=' || new.post_id
      from profiles p where p.id = new.author_id;
    end if;
  else
    update feed_posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;
drop trigger if exists feed_comment_trg on public.feed_comments;
create trigger feed_comment_trg after insert or delete on public.feed_comments for each row execute function on_feed_comment();

-- Followers get a notification when someone they follow posts (capped fan-out)
create or replace function public.on_feed_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, type, title, body, link)
  select f.follower_id, 'community', coalesce(nullif(p.full_name, ''), 'Kimdir') || ' yangi post joyladi', left(new.body, 120), '/feed?post=' || new.id
    from follows f join profiles p on p.id = new.author_id
   where f.following_id = new.author_id
   limit 1000;
  return null;
end $$;
drop trigger if exists feed_post_trg on public.feed_posts;
create trigger feed_post_trg after insert on public.feed_posts for each row execute function on_feed_post();

-- ── STARS (free, one per person per thing; owner is derived on the server) ──
create table if not exists public.stars (
  giver_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('user', 'post', 'project')),
  target_id uuid not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (giver_id, target_type, target_id),
  check (giver_id <> owner_id)
);
create index if not exists stars_owner_idx on public.stars (owner_id);
alter table public.stars enable row level security;
create policy "stars read" on public.stars for select using (auth.uid() is not null);
create policy "stars give" on public.stars for insert with check (giver_id = auth.uid());
create policy "stars take back" on public.stars for delete using (giver_id = auth.uid());

create or replace function public.stars_set_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.owner_id := case new.target_type
    when 'user' then (select id from profiles where id = new.target_id)
    when 'post' then (select author_id from feed_posts where id = new.target_id)
    when 'project' then (select user_id from portfolio_projects where id = new.target_id)
  end;
  if new.owner_id is null then raise exception 'target not found'; end if;
  if new.owner_id = new.giver_id then raise exception 'cannot star yourself'; end if;
  return new;
end $$;
drop trigger if exists stars_owner_trg on public.stars;
create trigger stars_owner_trg before insert on public.stars for each row execute function stars_set_owner();

create or replace function public.sync_star_counts() returns trigger
language plpgsql security definer set search_path = public as $$
declare d int := case when tg_op = 'INSERT' then 1 else -1 end; r stars;
begin
  r := case when tg_op = 'INSERT' then new else old end;
  update profiles set star_count = greatest(star_count + d, 0) where id = r.owner_id;
  if r.target_type = 'post' then update feed_posts set star_count = greatest(star_count + d, 0) where id = r.target_id; end if;
  if tg_op = 'INSERT' and r.target_type = 'user' then
    insert into notifications (user_id, type, title, link)
      select r.owner_id, 'community', coalesce(nullif(p.full_name, ''), 'Kimdir') || ' sizga ⭐ berdi', '/u/' || r.giver_id from profiles p where p.id = r.giver_id;
  end if;
  return null;
end $$;
drop trigger if exists stars_counts on public.stars;
create trigger stars_counts after insert or delete on public.stars for each row execute function sync_star_counts();

-- Project stars (NEXTGEN stars, separate from GitHub stars)
alter table public.portfolio_projects add column if not exists ng_stars int not null default 0;
create or replace function public.sync_project_stars() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.target_type = 'project' then update portfolio_projects set ng_stars = ng_stars + 1 where id = new.target_id; end if;
  if tg_op = 'DELETE' and old.target_type = 'project' then update portfolio_projects set ng_stars = greatest(ng_stars - 1, 0) where id = old.target_id; end if;
  return null;
end $$;
drop trigger if exists stars_project_trg on public.stars;
create trigger stars_project_trg after insert or delete on public.stars for each row execute function sync_project_stars();

-- Reports may target feed posts / comments
alter table public.reports drop constraint if exists reports_target_type_check;
alter table public.reports add constraint reports_target_type_check check (target_type in
  ('post','comment','idea','message','user','opportunity','submission','research','dataset','publication','feed_post','feed_comment'));
