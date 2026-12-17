-- Portfolio v2: cover image, GitHub link, social links, rich project cards

alter table public.profiles add column if not exists cover_url text;
alter table public.profiles add column if not exists github_username text check (github_username is null or github_username ~ '^[A-Za-z0-9-]{1,39}$');
alter table public.profiles add column if not exists social_links jsonb not null default '{}';  -- {website, telegram, linkedin}

alter table public.portfolio_projects add column if not exists source text not null default 'manual'
  check (source in ('manual', 'github', 'proofit', 'openlab'));
alter table public.portfolio_projects add column if not exists repo_url text;
alter table public.portfolio_projects add column if not exists homepage_url text;
alter table public.portfolio_projects add column if not exists language text;
alter table public.portfolio_projects add column if not exists stars int not null default 0;
alter table public.portfolio_projects add column if not exists forks int not null default 0;
alter table public.portfolio_projects add column if not exists topics text[] not null default '{}';
alter table public.portfolio_projects add column if not exists featured boolean not null default false;
alter table public.portfolio_projects add column if not exists repo_updated_at timestamptz;
create unique index if not exists portfolio_projects_repo_uq on public.portfolio_projects (user_id, repo_url) where repo_url is not null;

-- Let owners replace / remove their own images
do $$ begin
  create policy "covers update own" on storage.objects for update using (
    bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "covers delete own" on storage.objects for delete using (
    bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
do $$ begin
  create policy "avatar delete own" on storage.objects for delete using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
exception when others then raise notice 'storage policy skipped: %', sqlerrm;
end $$;
