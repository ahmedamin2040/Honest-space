-- Honest Space: the ranking of the daily trivia, for signed-in people only.
-- Supabase > SQL Editor > New query > paste all of this > Run. Safe to run again.
-- It adds one new table and one function. Nobody's data is changed.

begin;

-- 1) The points of each person for the five questions of each day. A deleted account takes them with it.
create table if not exists public.trivia_days (
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null,
  points     smallint[] not null,
  total      smallint not null check (total between 0 and 500),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists trivia_days_order on public.trivia_days (day, total desc, created_at);

-- 2) Nobody reads or writes the table directly; only the function below does.
alter table public.trivia_days enable row level security;
revoke all on public.trivia_days from public, anon, authenticated;

-- 3) Save my points of today (the first try counts) and give back the rankings: names and points, never emails.
create or replace function public.hs_trivia(p_day date, p_points integer[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  utc timestamp := pg_catalog.now() at time zone 'UTC';
  today date := utc::date;
  shown date := case when p_day = today - 1 and utc::time < '01:00' then p_day else today end; -- a game that ran past midnight
begin
  if uid is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if p_day = shown and pg_catalog.array_ndims(p_points) = 1 and pg_catalog.cardinality(p_points) = 5
     and (select pg_catalog.bool_and(coalesce(x = 0 or x between 50 and 100, false)) from pg_catalog.unnest(p_points) x) then
    insert into public.trivia_days (user_id, day, points, total)
    values (uid, p_day, p_points::smallint[], (select pg_catalog.sum(x) from pg_catalog.unnest(p_points) x)::smallint)
    on conflict (user_id, day) do nothing;
  end if;
  return (
    with ranked as (
      select t.user_id, t.points, t.total, pg_catalog.row_number() over (order by t.total desc, t.created_at, t.user_id) as place
      from public.trivia_days t where t.day = shown
    ), sums as (
      select t.user_id, pg_catalog.sum(t.total) as total, pg_catalog.count(*) as days, pg_catalog.max(t.created_at) as last
      from public.trivia_days t group by t.user_id
    ), forever as (
      select s.*, pg_catalog.row_number() over (order by s.total desc, s.last, s.user_id) as place from sums s
    ), names as (
      select n.user_id, coalesce(nullif(p.j ->> 'display_name', ''), p.j ->> 'username', '') as name, coalesce(p.j ->> 'username', '') as username
      from (select r.user_id from ranked r where r.place <= 20 union select f.user_id from forever f where f.place <= 20) n
      left join lateral (
        select pg_catalog.to_jsonb(x) as j from public.profiles x
        where coalesce(pg_catalog.to_jsonb(x) ->> 'user_id', pg_catalog.to_jsonb(x) ->> 'id') = n.user_id::text limit 1
      ) p on true
    )
    select pg_catalog.jsonb_build_object(
      'day', shown,
      'players', (select pg_catalog.count(*) from ranked),
      'mine', (select pg_catalog.jsonb_build_object('place', r.place, 'points', pg_catalog.to_jsonb(r.points), 'total', r.total) from ranked r where r.user_id = uid),
      'top', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('place', r.place, 'points', pg_catalog.to_jsonb(r.points), 'total', r.total, 'me', r.user_id = uid, 'name', n.name, 'username', n.username) order by r.place)
        from ranked r join names n on n.user_id = r.user_id where r.place <= 20), '[]'::jsonb),
      'all', pg_catalog.jsonb_build_object(
        'players', (select pg_catalog.count(*) from forever),
        'mine', (select pg_catalog.jsonb_build_object('place', f.place, 'days', f.days, 'total', f.total) from forever f where f.user_id = uid),
        'top', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('place', f.place, 'days', f.days, 'total', f.total, 'me', f.user_id = uid, 'name', n.name, 'username', n.username) order by f.place)
          from forever f join names n on n.user_id = f.user_id where f.place <= 20), '[]'::jsonb))));
end $$;
revoke all on function public.hs_trivia(date, integer[]) from public, anon;
grant execute on function public.hs_trivia(date, integer[]) to authenticated;

commit;
notify pgrst, 'reload schema';

-- 4) The result should say OK.
select case when c.relrowsecurity
             and not has_table_privilege('anon', c.oid, 'select') and not has_table_privilege('authenticated', c.oid, 'select')
             and has_function_privilege('authenticated', 'public.hs_trivia(date, integer[])', 'execute') and not has_function_privilege('anon', 'public.hs_trivia(date, integer[])', 'execute')
            then 'OK' else 'SEND THIS TO CLAUDE' end as trivia
from pg_class c where c.oid = 'public.trivia_days'::regclass;
