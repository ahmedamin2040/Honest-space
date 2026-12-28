-- Honest Space: the ranking of the arcade games, for signed-in people only.
-- Supabase > SQL Editor > New query > paste all of this > Run. Safe to run again.
-- It adds one new table and one function. Nothing that is already there is changed.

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
  games constant jsonb := '{"flight": 5000, "circus": 5000000, "island": 5000000, "cookies": 5000000, "breaker": 5000000, "maze": 5000000, "stack": 5000000, "boxes": 50000}';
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

commit;
notify pgrst, 'reload schema';

-- 4) The result: it should say OK.
select case when c.relrowsecurity
             and not has_table_privilege('anon', c.oid, 'select') and not has_table_privilege('authenticated', c.oid, 'select')
             and has_function_privilege('authenticated', 'public.hs_arcade(jsonb)', 'execute')
             and not has_function_privilege('anon', 'public.hs_arcade(jsonb)', 'execute')
            then 'OK' else 'SEND THIS TO CLAUDE' end as arcade
from pg_class c where c.oid = 'public.arcade_scores'::regclass;
