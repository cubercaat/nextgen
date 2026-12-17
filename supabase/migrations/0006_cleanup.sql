-- Week-1 fixes after the 30-persona review
-- 1) Report reason for unsafe vulnerability disclosure
alter table public.reports drop constraint if exists reports_reason_check;
alter table public.reports add constraint reports_reason_check
  check (reason in ('spam','harassment','fraud','inappropriate','misinformation','security_disclosure','other'));

-- 2) Merge "Hamjamiyat" into the Lenta: copy real community posts into feed_posts
--    (no follower notifications for old posts)
alter table public.feed_posts disable trigger feed_post_trg;
insert into public.feed_posts (author_id, kind, body, created_at)
select author_id,
       case kind when 'question' then 'question' when 'project' then 'project' else 'update' end,
       left(title || E'\n\n' || body, 2000),
       created_at
from public.community_posts
where not is_demo and not is_hidden;
alter table public.feed_posts enable trigger feed_post_trg;

-- 3) Star abuse limits: account must be at least 24h old, max 30 stars per day
create or replace function public.stars_set_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from profiles where id = new.giver_id and created_at > now() - interval '24 hours') then
    raise exception 'star: account too new';
  end if;
  if (select count(*) from stars where giver_id = new.giver_id and created_at > now() - interval '24 hours') >= 30 then
    raise exception 'star: daily limit';
  end if;
  new.owner_id := case new.target_type
    when 'user' then (select id from profiles where id = new.target_id)
    when 'post' then (select author_id from feed_posts where id = new.target_id)
    when 'project' then (select user_id from portfolio_projects where id = new.target_id)
  end;
  if new.owner_id is null then raise exception 'target not found'; end if;
  if new.owner_id = new.giver_id then raise exception 'cannot star yourself'; end if;
  return new;
end $$;
