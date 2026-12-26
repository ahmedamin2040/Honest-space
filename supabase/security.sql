-- Honest Space: database protection + "Delete my account".
-- Supabase > SQL Editor > New query > paste all of this > Run. Safe to run again.
-- It changes rules only: no study data is changed or deleted by running it.

begin;

-- 1) Workspace data: each signed-in person reaches their own row and nobody else's.
alter table public.user_workspace_data enable row level security;
do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'user_workspace_data' loop
    execute format('drop policy %I on public.user_workspace_data', p.policyname);
  end loop;
end $$;
create policy "own row: read"   on public.user_workspace_data for select to authenticated using ((select auth.uid())::text = user_id::text);
create policy "own row: create" on public.user_workspace_data for insert to authenticated with check ((select auth.uid())::text = user_id::text);
create policy "own row: change" on public.user_workspace_data for update to authenticated
  using ((select auth.uid())::text = user_id::text) with check ((select auth.uid())::text = user_id::text);
create policy "own row: delete" on public.user_workspace_data for delete to authenticated using ((select auth.uid())::text = user_id::text);
revoke all on public.user_workspace_data from anon;
revoke truncate, references, trigger on public.user_workspace_data from authenticated;
grant select, insert, update, delete on public.user_workspace_data to authenticated;

-- 2) Friends and profiles are written only by the hs_ functions. Lock the tables themselves,
--    but only when those functions run with their own rights, so friends keep working.
do $$
declare t text;
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname like 'hs\_%' and not p.prosecdef) then
    raise notice 'Some hs_ functions use the rights of the caller: friends and profiles were left as they are.';
    return;
  end if;
  foreach t in array array['friend_requests', 'profiles'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke insert, update, delete, truncate on public.%I from authenticated', t);
  end loop;
  -- Live friend updates need each person to see the requests they are part of
  if to_regclass('public.friend_requests') is not null
     and not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'friend_requests' and cmd in ('SELECT', 'ALL')) then
    create policy "requests I am part of" on public.friend_requests for select to authenticated
      using ((select auth.uid())::text in (from_user::text, to_user::text));
  end if;
end $$;

-- 3) A deleted account cannot be written back by a device that is still signed in.
do $$
begin
  if (select data_type from information_schema.columns where table_schema = 'public' and table_name = 'user_workspace_data' and column_name = 'user_id') = 'uuid'
     and not exists (select 1 from pg_constraint where conrelid = 'public.user_workspace_data'::regclass and contype = 'f' and confrelid = 'auth.users'::regclass) then
    alter table public.user_workspace_data add constraint user_workspace_data_owner_fkey
      foreign key (user_id) references auth.users (id) on delete cascade not valid;
  end if;
end $$;

-- 4) "Delete my account": removes the person who calls it, and nobody else.
create or replace function public.hs_delete_account()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  c record;
begin
  if uid is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  for c in
    select cl.relname as tab, a.attname as col
    from pg_catalog.pg_class cl
    join pg_catalog.pg_namespace n on n.oid = cl.relnamespace and n.nspname = 'public'
    join pg_catalog.pg_attribute a on a.attrelid = cl.oid and a.attnum > 0 and not a.attisdropped
    where cl.relkind = 'r' and (
      (cl.relname = 'user_workspace_data' and a.attname = 'user_id')
      or (cl.relname = 'friend_requests' and a.attname in ('from_user', 'to_user'))
      or (cl.relname = 'profiles' and a.attname in ('id', 'user_id') and a.atttypid = 'pg_catalog.uuid'::pg_catalog.regtype))
    order by cl.relname = 'profiles'
  loop
    execute pg_catalog.format('delete from public.%I where %I::text = $1', c.tab, c.col) using uid::text;
  end loop;
  delete from auth.users where id = uid;
  return pg_catalog.jsonb_build_object('ok', true);
end $$;
revoke all on function public.hs_delete_account() from public, anon;
grant execute on function public.hs_delete_account() to authenticated;

commit;
notify pgrst, 'reload schema';

-- 5) The result. Every row should say OK.
select c.relname as "table",
       case when not c.relrowsecurity then 'NOT PROTECTED: send this to Claude'
            when exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname
                         and (p.qual = 'true' or p.with_check = 'true')) then 'CHECK: open to everyone signed in'
            else 'OK' end as result,
       (select string_agg(p.policyname || ' [' || p.cmd || ']', ', ') from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as rules
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' order by 1;
