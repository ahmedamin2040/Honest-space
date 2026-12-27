// Opens the real pages in a browser. Accounts and the database are a small stand-in, so nobody's data is touched.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const need = createRequire(import.meta.url);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const LIB = { lucide: readFileSync(need.resolve('lucide/dist/umd/lucide.min.js')), peerjs: readFileSync(need.resolve('peerjs/dist/peerjs.min.js')) };

// Stand-in for Supabase: one account (me@test / secret1) and one table
const FAKE = `(() => {
  const user = { id: 'u-1', email: 'me@test' }, rows = {}, calls = window.__calls = [], subs = [];
  let session = JSON.parse(localStorage.getItem('sb-test-auth-token') || 'null');
  const tell = (e) => subs.forEach((f) => f(e, session));
  const table = () => { const q = { op: 'select' }; const o = {
    select() { return o; }, eq(k, v) { q[k] = v; return o; }, is() { return o; },
    insert(p) { q.op = 'insert'; q.p = p; return o; }, update(p) { q.op = 'update'; q.p = p; return o; },
    async maybeSingle() { return { data: rows[q.user_id] || null, error: null }; },
    then(ok, no) { calls.push(q.op); rows[q.p.user_id] = q.p; return Promise.resolve({ data: [{ updated_at: q.p.updated_at }], error: null }).then(ok, no); } }; return o; };
  window.__rows = rows;
  window.supabase = { createClient: () => ({
    from: table, removeChannel() {}, channel: () => { const c = { on: () => c, subscribe: () => c, send() {}, track() {}, untrack() {}, presenceState: () => ({}) }; return c; },
    async rpc(name) { calls.push(name);
      if (name === 'hs_delete_account') { if (window.__noDelete) return { data: null, error: { code: 'PGRST202' } }; delete rows[user.id]; return { data: { ok: true }, error: null }; }
      return { data: { friends: [], incoming: [], outgoing: [], me: null }, error: null }; },
    auth: { getSession: async () => ({ data: { session } }), onAuthStateChange(f) { subs.push(f); setTimeout(() => f('INITIAL_SESSION', session), 0); },
      async signInWithPassword({ password }) { if (password !== 'secret1') return { data: {}, error: { code: 'invalid_credentials' } };
        session = { user }; localStorage.setItem('sb-test-auth-token', JSON.stringify(session)); tell('SIGNED_IN'); return { data: { user, session }, error: null }; },
      async signUp() { return { data: {}, error: null }; }, async signOut() { session = null; tell('SIGNED_OUT'); return {}; } } }) };
  window.__supabaseLoaded && window.__supabaseLoaded();
})()`;

let browser, server, base;
before(async () => {
  server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, 'http://x').pathname);
    const file = join(ROOT, path === '/' ? 'index.html' : path);
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'text/plain' }).end(body); } catch { res.writeHead(404).end(); }
  }).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

async function open(t, { path = '', viewport = { width: 1366, height: 768 } } = {}) {
  const context = await browser.newContext({ viewport });
  t.after(() => context.close());
  const errors = [];
  await context.route((u) => u.hostname !== 'localhost', (r) => {
    const url = r.request().url();
    const body = url.includes('lucide') ? LIB.lucide : url.includes('peerjs') ? LIB.peerjs : url.includes('supabase-js') ? FAKE : null;
    return body ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body }) : r.abort();
  });
  // Notifications are recorded instead of shown
  await context.addInitScript(() => {
    window.__shown = [];
    let allowed = 'default';
    window.Notification = class { constructor(title, o) { window.__shown.push([title, o.body]); } close() {} static get permission() { return allowed; } static async requestPermission() { return (allowed = window.__deny ? 'denied' : 'granted'); } };
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistration = async () => undefined;
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + path);
  if (!path) await page.waitForFunction(() => { try { return Boolean(Store.data && SupabaseSync.client); } catch { return false; } });
  return { page, errors };
}
const away = (page, yes) => page.evaluate((yes) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => yes }); document.hasFocus = () => !yes; }, yes);
const finishStudyTimer = (page) => page.evaluate(() => { const ts = Store.data.timerState; if (ts.status !== 'running') toggleTimerStartPause(); ts.startedAtMs = Date.now() - ts.durationSeconds * 1000; tickTimer(); });
async function signIn(page) {
  await page.evaluate(() => openAuthModal());
  await page.fill('#auth-email-input', 'me@test'); await page.fill('#auth-password-input', 'secret1'); await page.click('#auth-submit-btn');
  await page.waitForFunction(() => SupabaseSync.ready && SupabaseSync.status === 'synced');
  assert.ok(await page.locator('#hs-auth-modal').isHidden(), 'the sign-in window closes by itself');
  await page.evaluate(() => navigateTo('settings'));
}
async function cafe(page) {
  await page.evaluate(() => navigateTo('cafe'));
  await page.waitForFunction(() => document.getElementById('cafe-frame')?.dataset.ready === '1');
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.evaluate(() => { navigate('/cafe'); render(); });
  return frame;
}

for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  test(`every page opens without errors at ${viewport.width}px`, async (t) => {
    const { page, errors } = await open(t, { viewport });
    for (const view of ['today', 'calendar', 'tasks', 'gym', 'study', 'insights', 'settings']) {
      await page.evaluate((v) => navigateTo(v), view);
      assert.equal(await page.evaluate(() => AppState.currentView), view);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${view} is wider than the screen`);
    }
    await cafe(page);
    assert.deepEqual(errors, []);
  });
}

test('a finished focus session is logged once and moves to a break', async (t) => {
  const { page } = await open(t);
  await finishStudyTimer(page);
  assert.deepEqual(await page.evaluate(() => [Store.data.studySessions.length, Store.data.timerState.mode, Store.data.timerState.status]), [1, 'shortBreak', 'idle']);
});

test('timer notification: only when asked for, and only when you are elsewhere', async (t) => {
  const { page } = await open(t);
  const shown = () => page.evaluate(() => __shown);
  await away(page, true); await finishStudyTimer(page); await page.waitForTimeout(80);
  assert.deepEqual(await shown(), [], 'off until switched on');
  await away(page, false);
  await page.evaluate(() => navigateTo('settings')); await page.check('#timer-notify-toggle');
  await page.waitForFunction(() => TimerAlarm.on());
  assert.ok(await page.isChecked('#timer-notify-toggle'));
  await finishStudyTimer(page); await page.waitForTimeout(80);
  assert.deepEqual(await shown(), [], 'nothing while you look at the page');
  await away(page, true); await finishStudyTimer(page); await page.waitForTimeout(80);
  assert.equal((await shown())[0][0], 'Focus session complete');
  await page.reload(); await page.waitForFunction(() => { try { return Boolean(Store.data); } catch { return false; } });
  assert.equal(await page.evaluate(() => localStorage.getItem(TimerAlarm.KEY)), '1');
});

test('a blocked notification permission leaves the switch off and says why', async (t) => {
  const { page } = await open(t);
  await page.evaluate(() => { window.__deny = true; navigateTo('settings'); });
  await page.click('#timer-notify-toggle');
  await page.getByText('Notifications are blocked for this site').waitFor();
  assert.equal(await page.isChecked('#timer-notify-toggle'), false);
});

test('the background alarm ends the timer even when the page clock stands still', async (t) => {
  const { page } = await open(t);
  await page.evaluate(() => {
    toggleTimerStartPause();
    const ts = Store.data.timerState; ts.startedAtMs = Date.now() - (ts.durationSeconds - 1) * 1000;
    startTimerLoop(); clearInterval(AppState.timerIntervalId);
  });
  await page.waitForFunction(() => Store.data.studySessions.length === 1, null, { timeout: 4000 });
});

test('the café timer notifies too', async (t) => {
  const { page } = await open(t);
  await page.evaluate(() => TimerAlarm.set(true));
  const frame = await cafe(page);
  await away(page, true);
  await frame.evaluate(() => { timer.secondsLeft = 1; startTimer(); clearInterval(timer.intervalId); });
  await page.waitForFunction(() => __shown.length === 1, null, { timeout: 4000 });
  assert.equal((await page.evaluate(() => __shown))[0][0], 'Café focus session complete');
});

test('café: the study book stays beside a drink and a sweet', async (t) => {
  const { page } = await open(t);
  const frame = await cafe(page);
  for (const [drink, sweet] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    await frame.evaluate(([d, w]) => { state.seatId = 'recliner-left'; state.drinkId = d ? DRINKS[2].id : 'none'; state.dessertId = w ? DESSERTS[2].id : 'none'; state.drinkStartedAt = state.dessertStartedAt = Date.now(); render(); }, [drink, sweet]);
    assert.equal(await frame.locator('[data-prop="study-book"]').count(), 1);
  }
});

// A stand-in YouTube player: a tap inside it opens a suggested video, like "More videos" does
const TUBE = `<body style="margin:0;height:100vh;background:#035"><script>
  let id = 'live0000001', by = 'BBC Earth', live = true, state = -1;
  const say = (m) => parent.postMessage(JSON.stringify(m), '*');
  const info = () => say({ event: 'infoDelivery', info: { playerState: state, videoData: { video_id: id, title: 't', author: by, isLive: live, isPlayable: true } } });
  const go = (n) => { state = n; say({ event: 'onStateChange', info: n }); };
  addEventListener('message', (e) => { const m = JSON.parse(e.data); (window.cmds ||= []).push(m.func);
    if (m.event === 'listening') { info(); setTimeout(() => go(1), 50); } if (m.func === 'pauseVideo') go(2); if (m.func === 'playVideo') go(1); });
  addEventListener('click', () => { window.tapped = 1; id = 'other000001'; by = 'Someone'; live = false; info(); });
</script>`;

for (const phone of [false, true]) test(`café TV: YouTube suggestions cannot take over (${phone ? 'touch' : 'mouse'})`, async (t) => {
  const { page, errors } = await open(t, phone ? { viewport: { width: 390, height: 844 } } : {});
  let loads = 0;
  await page.route(/www\.youtube\.com/, (r) => { loads++; return r.fulfill({ contentType: 'text/html', body: TUBE }); });
  const frame = await cafe(page);
  const tube = () => page.frames().find((f) => f.url().includes('youtube.com/embed'));
  const visible = (sel) => frame.locator(sel).isVisible();
  await frame.evaluate(() => { CafeTV.show(); CafeTV.picked = 'bbc-earth'; CafeTV.play(); });
  await frame.waitForFunction(() => CafeTV.locked);
  const screen = await frame.locator('.ctv-screen').boundingBox();
  const tap = () => page.mouse.click(screen.x + screen.width / 2, screen.y + 30);
  await tap();
  assert.equal(await tube().evaluate(() => window.tapped), undefined, 'the tap stays out of YouTube');
  assert.ok(await visible('.ctv-paused'));
  assert.equal(await tube().evaluate(() => cmds.at(-1)), 'pauseVideo');
  await tap();
  assert.equal(await visible('.ctv-paused'), false);
  assert.equal(await tube().evaluate(() => cmds.at(-1)), 'playVideo');
  await frame.click('[data-tv-mute]');
  assert.equal(await tube().evaluate(() => cmds.at(-1)), 'mute');
  // Even when taps are let in to skip an ad, a suggestion only brings the channel back
  await frame.click('[data-tv-touch]'); await tap();
  await frame.waitForFunction(() => CafeTV.locked && CafeTV.videoId === 'live0000001');
  assert.equal(loads, 2);
  assert.match(await frame.locator('.ctv-now').innerText(), /BBC Earth[\s\S]*Live/);
  assert.equal(await tube().evaluate(() => cmds.includes('mute')), true, 'stays muted');
  assert.ok(await frame.evaluate(() => document.querySelector('.ctv').scrollWidth <= document.querySelector('.ctv').clientWidth));
  await frame.click('[data-tv-close]');
  assert.equal(tube(), undefined);
  assert.deepEqual(errors, []);
});

test('deleting an account needs the right password, then leaves nothing behind', async (t) => {
  const { page, errors } = await open(t);
  await signIn(page);
  await page.evaluate(() => { Store.data.tasks.push({ id: 'secret-task', title: 'secret-task' }); Store.save(); return SupabaseSync.pushNow(); });
  await page.click('text=Delete my account…');
  await page.fill('#delete-account-password', 'wrong'); await page.click('#delete-account-btn');
  await page.getByText('Wrong email or password.').waitFor();
  assert.equal(await page.evaluate(() => __calls.includes('hs_delete_account')), false);
  await page.fill('#delete-account-password', 'secret1'); await page.click('#delete-account-btn');
  await page.getByText('Your account and everything in it was deleted.').waitFor();
  await page.waitForTimeout(1500); // nothing may be uploaded again
  const left = await page.evaluate(() => ({ rows: Object.keys(__rows), user: SupabaseSync.user, storage: JSON.stringify(localStorage) }));
  assert.deepEqual([left.rows, left.user], [[], null]);
  assert.doesNotMatch(left.storage, /secret-task|auth-token/);
  assert.deepEqual(errors, []);
});

test('when the server cannot delete yet, it says so and keeps everything', async (t) => {
  const { page } = await open(t);
  await signIn(page);
  await page.evaluate(() => { window.__noDelete = true; });
  await page.click('text=Delete my account…');
  await page.fill('#delete-account-password', 'secret1'); await page.click('#delete-account-btn');
  await page.getByText('Nothing was deleted.').waitFor();
  assert.deepEqual(await page.evaluate(() => [Object.keys(__rows).length, Boolean(SupabaseSync.user)]), [1, true]);
});

test('the privacy page opens, fits a phone and leads back', async (t) => {
  const { page } = await open(t, { path: 'privacy.html', viewport: { width: 360, height: 740 } });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click('text=Back to Honest Space');
  await page.waitForURL(base);
});
