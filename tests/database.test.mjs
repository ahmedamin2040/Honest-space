// Runs supabase/security.sql on a throwaway in-memory Postgres and attacks it as a stranger and as another user.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const SQL = readFileSync(new URL('../supabase/security.sql', import.meta.url), 'utf8');
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';

async function open({ definer = true } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    create table public.user_workspace_data (user_id uuid primary key, space_data jsonb, cafe_data jsonb, updated_at timestamptz);
    create table public.profiles (user_id uuid primary key references auth.users (id), username text unique);
    create table public.friend_requests (id serial primary key, from_user uuid references public.profiles (user_id), to_user uuid references public.profiles (user_id));
    grant all on all tables in schema public to anon, authenticated;
    create policy "too open" on public.user_workspace_data for all using (true);
    create function public.hs_my_friends() returns bigint language sql ${definer ? 'security definer' : ''} as $$ select count(*) from public.friend_requests $$;
    insert into auth.users values ('${A}', 'a'), ('${B}', 'b');
    insert into public.user_workspace_data values ('${A}', '{"a":1}'), ('${B}', '{"b":1}');
    insert into public.profiles values ('${A}', 'a'), ('${B}', 'b');
    insert into public.friend_requests (from_user, to_user) values ('${A}', '${B}');`);
  db.as = async (role, uid, sql) => {
    await db.exec(`set test.uid = '${uid || ''}'; set role ${role}`);
    try { return (await db.query(sql)).rows; } finally { await db.exec('reset role'); }
  };
  return db;
}

test('a stranger reaches nothing', async () => {
  const db = await open(); await db.exec(SQL); await db.exec(SQL); // twice: it must be safe to run again
  for (const t of ['user_workspace_data', 'profiles', 'friend_requests']) await assert.rejects(db.as('anon', '', `select * from public.${t}`), /permission denied/);
  await assert.rejects(db.as('anon', '', 'select public.hs_delete_account()'), /permission denied/);
});

test('a signed-in person reaches only their own data', async () => {
  const db = await open();
  assert.equal((await db.as('authenticated', A, 'select * from public.user_workspace_data')).length, 2, 'the test starts from an open table');
  await db.exec(SQL);
  assert.deepEqual((await db.as('authenticated', A, 'select user_id from public.user_workspace_data')).map((r) => r.user_id), [A]);
  assert.equal((await db.as('authenticated', A, `update public.user_workspace_data set space_data = '{}' where user_id = '${B}' returning 1`)).length, 0);
  assert.equal((await db.as('authenticated', A, `delete from public.user_workspace_data where user_id = '${B}' returning 1`)).length, 0);
  await assert.rejects(db.as('authenticated', A, `update public.user_workspace_data set user_id = '${B}' where user_id = '${A}'`));
  assert.equal((await db.as('authenticated', A, `update public.user_workspace_data set space_data = '{"a":2}' where user_id = '${A}' returning 1`)).length, 1);
  await assert.rejects(db.as('authenticated', A, `insert into public.friend_requests (from_user, to_user) values ('${B}', '${A}')`), /permission denied/);
  assert.equal((await db.as('authenticated', A, 'select * from public.friend_requests')).length, 1);
});

test('deleting an account removes that person only, for good', async () => {
  const db = await open(); await db.exec(SQL);
  await db.as('authenticated', A, 'select public.hs_delete_account()');
  const n = async (t) => (await db.query(`select * from ${t}`)).rows.length;
  assert.deepEqual([await n('auth.users'), await n('public.user_workspace_data'), await n('public.profiles'), await n('public.friend_requests')], [1, 1, 1, 0]);
  await assert.rejects(db.as('authenticated', A, `insert into public.user_workspace_data (user_id) values ('${A}')`), /foreign key/);
  await assert.rejects(db.as('authenticated', '', 'select public.hs_delete_account()'), /Sign in first/);
});

test('friends are left alone when their functions need the caller rights', async () => {
  const db = await open({ definer: false }); await db.exec(SQL);
  assert.equal((await db.as('authenticated', A, 'select * from public.friend_requests')).length, 1);
});
