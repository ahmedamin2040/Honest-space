-- Honest Space: the ranking of the arcade games and the weekly study leaderboard, for signed-in people only.
-- Supabase > SQL Editor > New query > paste all of this > Run. Safe to run again.
-- It adds two new tables and two functions. Nobody's data is changed.

begin;

-- 1) The best score of each person in each game. A deleted account takes its scores with it.
create table if not exists public.arcade_scores (
  user_id    uuid not null references auth.users (id) on delete cascade,
  game       text not null,
  score      integer not null check (score > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
create index if not exists arcade_scores_order on public.arcade_scores (game, score desc, updated_at);

-- 2) Nobody reads or writes the table directly; only the function below does.
alter table public.arcade_scores enable row level security;
revoke all on public.arcade_scores from public, anon, authenticated;

-- 3) Save my best scores (they only go up) and give back the ranking: names and scores, never emails.
create or replace function public.hs_arcade(p_scores jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  games constant jsonb := '{"rocket": 5000000, "soccer": 5000000, "penalty": 5000000, "flight": 5000, "circus": 5000000, "island": 5000000, "cookies": 5000000, "breaker": 5000000, "maze": 5000000, "stack": 5000000, "boxes": 50000}';
  g record;
  n numeric;
  answer jsonb := '{}'::jsonb;
begin
  if uid is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  for g in select key, value::numeric as most from pg_catalog.jsonb_each_text(games) loop
    if pg_catalog.jsonb_typeof(p_scores -> g.key) = 'number' then
      n := pg_catalog.floor((p_scores ->> g.key)::numeric);
      if n >= 1 and n <= g.most then
        insert into public.arcade_scores as s (user_id, game, score) values (uid, g.key, n::integer)
        on conflict (user_id, game) do update set score = excluded.score, updated_at = pg_catalog.now() where s.score < excluded.score;
      end if;
    end if;
    answer := answer || pg_catalog.jsonb_build_object(g.key, (
      with ranked as (
        select s.user_id, s.score, pg_catalog.row_number() over (order by s.score desc, s.updated_at, s.user_id) as place
        from public.arcade_scores s where s.game = g.key
      )
      select pg_catalog.jsonb_build_object(
        'players', (select pg_catalog.count(*) from ranked),
        'mine', (select pg_catalog.jsonb_build_object('place', r.place, 'score', r.score) from ranked r where r.user_id = uid),
        'top', coalesce((
          select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
            'place', r.place, 'score', r.score, 'me', r.user_id = uid,
            'name', coalesce(nullif(p.j ->> 'display_name', ''), p.j ->> 'username', ''), 'username', coalesce(p.j ->> 'username', '')) order by r.place)
          from ranked r
          left join lateral (
            select pg_catalog.to_jsonb(x) as j from public.profiles x
            where coalesce(pg_catalog.to_jsonb(x) ->> 'user_id', pg_catalog.to_jsonb(x) ->> 'id') = r.user_id::text limit 1
          ) p on true
          where r.place <= 10), '[]'::jsonb))));
  end loop;
  return answer;
end $$;
revoke all on function public.hs_arcade(jsonb) from public, anon;
grant execute on function public.hs_arcade(jsonb) to authenticated;

-- 4) Study minutes of each person in each week (weeks start on Monday).
create table if not exists public.study_weeks (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       date not null check (extract(isodow from week) = 1),
  minutes    integer not null check (minutes > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);
create index if not exists study_weeks_order on public.study_weeks (week, minutes desc, updated_at);
alter table public.study_weeks enable row level security;
revoke all on public.study_weeks from public, anon, authenticated;

-- 5) Save my minutes of this week and give back the leaderboard. Nobody can have studied longer than the week has lasted.
create or replace function public.hs_study_week(p_week date, p_minutes integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  -- It is not the same day everywhere: this Monday in the earliest and in the latest place on earth
  latest date := pg_catalog.date_trunc('week', (pg_catalog.now() at time zone 'UTC') + interval '14 hours')::date;
  earliest date := pg_catalog.date_trunc('week', (pg_catalog.now() at time zone 'UTC') - interval '12 hours')::date;
  wk date := case when p_week in (latest, earliest) then p_week else earliest end;
  lasted integer := pg_catalog.floor(extract(epoch from (pg_catalog.now() at time zone 'UTC') + interval '14 hours' - wk::timestamp) / 60)::integer;
  mins integer := least(coalesce(p_minutes, 0), lasted, 10080);
begin
  if uid is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if p_week = wk then
    if mins > 0 then
      insert into public.study_weeks as s (user_id, week, minutes) values (uid, wk, mins)
      on conflict (user_id, week) do update set minutes = excluded.minutes, updated_at = pg_catalog.now() where s.minutes <> excluded.minutes;
    else
      delete from public.study_weeks s where s.user_id = uid and s.week = wk;
    end if;
  end if;
  return (
    with ranked as (
      select s.user_id, s.week, s.minutes, pg_catalog.row_number() over (partition by s.week order by s.minutes desc, s.updated_at, s.user_id) as place
      from public.study_weeks s where s.week in (wk, wk - 7)
    ), named as (
      select r.week, r.place, pg_catalog.jsonb_build_object('place', r.place, 'minutes', r.minutes, 'me', r.user_id = uid,
        'name', coalesce(nullif(p.j ->> 'display_name', ''), p.j ->> 'username', ''), 'username', coalesce(p.j ->> 'username', '')) as line
      from ranked r
      left join lateral (
        select pg_catalog.to_jsonb(x) as j from public.profiles x
        where coalesce(pg_catalog.to_jsonb(x) ->> 'user_id', pg_catalog.to_jsonb(x) ->> 'id') = r.user_id::text limit 1
      ) p on true
      where r.place <= case when r.week = wk then 20 else 3 end
    )
    select pg_catalog.jsonb_build_object(
      'week', wk,
      'players', (select pg_catalog.count(*) from ranked r where r.week = wk),
      'mine', (select pg_catalog.jsonb_build_object('place', r.place, 'minutes', r.minutes) from ranked r where r.user_id = uid and r.week = wk),
      'top', coalesce((select pg_catalog.jsonb_agg(n.line order by n.place) from named n where n.week = wk), '[]'::jsonb),
      'last', coalesce((select pg_catalog.jsonb_agg(n.line order by n.place) from named n where n.week = wk - 7), '[]'::jsonb)));
end $$;
revoke all on function public.hs_study_week(date, integer) from public, anon;
grant execute on function public.hs_study_week(date, integer) to authenticated;

commit;
notify pgrst, 'reload schema';

-- 6) The result: both rows should say OK.
select t.name as "table",
       case when c.relrowsecurity
             and not has_table_privilege('anon', c.oid, 'select') and not has_table_privilege('authenticated', c.oid, 'select')
             and has_function_privilege('authenticated', t.fn, 'execute') and not has_function_privilege('anon', t.fn, 'execute')
            then 'OK' else 'SEND THIS TO CLAUDE' end as result
from (values ('arcade_scores', 'public.hs_arcade(jsonb)'), ('study_weeks', 'public.hs_study_week(date, integer)')) as t (name, fn)
join pg_class c on c.oid = to_regclass('public.' || t.name);
