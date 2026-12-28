// Opens the real pages in a browser. Accounts and the database are a small stand-in, so nobody's data is touched.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
    async rpc(name, args) { calls.push(name);
      if (name === 'hs_study_week') { window.__studied = args; return window.__week ? { data: window.__week(args), error: null } : { data: null, error: { code: 'PGRST202' } }; }
      if (name === 'hs_trivia') { (window.__trivia ||= []).push(args); return window.__quiz ? { data: window.__quiz(args), error: null } : { data: null, error: { code: 'PGRST202' } }; }
      if (name === 'hs_arcade') { if (!window.__ranks) return { data: null, error: { code: 'PGRST202' } }; window.__sent = args.p_scores; return { data: window.__ranks(args.p_scores), error: null }; }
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

const TUBE = '<body style="background:#035"></body>';

test('café TV: Adventure Time full episodes run by the clock, beside the live channel', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const urls = [];
  await page.route(/www\.youtube\.com/, (r) => {
    const u = new URL(r.request().url()), id = u.pathname.split('/').pop(); urls.push(u);
    return r.fulfill({ contentType: 'text/html', body: `<script>const say = (id) => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info: { videoData: { video_id: id, title: 't', author: 'a', isLive: ${id === 'DCOwDr3NaeA'}, isPlayable: true } } }), '*');
      addEventListener('message', () => say('${id}')); addEventListener('click', () => say('suggested01'));</script>` });
  });
  const frame = await cafe(page);
  await frame.evaluate(() => CafeTV.show());
  assert.equal(await frame.locator('.ctv-parts').isVisible(), false);
  await frame.click('[data-tv-group="kids"]'); await frame.click('[data-tv-channel="adventure-time"]');
  assert.deepEqual(await frame.locator('[data-tv-part]').allInnerTexts(), ['Live', 'Seasons 1–5', 'Seasons 6–10']);
  assert.equal(await frame.locator('[data-tv-group="kids"]').innerText(), 'Cartoon');
  await frame.click('[data-tv-part="35uAzkqTyp4"]');
  assert.equal(urls.length, 0, 'nothing loads before the channel is opened');
  await frame.click('[data-tv-open]');
  const now = frame.locator('.ctv-now');
  await now.getByText('Seasons 1–5').waitFor(); await now.getByText('Nonstop').waitFor();
  const clock = Math.floor(Date.now() / 1000) % 28376, start = Number(urls[0].searchParams.get('start'));
  assert.ok(Math.abs(clock - start) < 10, `starts at ${start}, the clock says ${clock}`);
  assert.equal(urls[0].searchParams.get('playlist'), '35uAzkqTyp4');
  // Longer than the wait for "that broadcast is over": the show must stay on
  await page.waitForTimeout(2600);
  assert.equal(urls.length, 1);
  const box = await frame.locator('.ctv-screen').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); // opens a suggested video
  await page.waitForTimeout(500);
  assert.deepEqual(urls.map((u) => u.pathname), ['/embed/35uAzkqTyp4', '/embed/35uAzkqTyp4']);
  await frame.click('[data-tv-part="FGkoMZa0vtw"]'); await now.getByText('Seasons 6–10').waitFor();
  await frame.click('[data-tv-part=""]'); await now.getByText('Live').waitFor();
  assert.equal(await frame.locator('.ctv-screen iframe').count(), 1);
  assert.ok(await frame.evaluate(() => { const b = document.querySelector('.ctv').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && document.querySelector('.ctv').scrollWidth <= document.querySelector('.ctv').clientWidth; }));
  await frame.click('[data-tv-channel="wb-kids"]');
  assert.equal(await frame.locator('.ctv-parts').isVisible(), false);
  assert.deepEqual(errors, []);
});

test('café TV: a tap on an episode opens the video at its start', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const urls = [];
  await page.route(/www\.youtube\.com/, (r) => {
    const u = new URL(r.request().url()), id = u.pathname.split('/').pop(); urls.push(`${id} ${u.searchParams.get('start')}`);
    return r.fulfill({ contentType: 'text/html', body: `<script>window.cmds = []; window.say = (info) => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info }), '*');
      addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.event === 'listening') say({ playerState: 1, videoData: { video_id: '${id}', title: 't', author: 'a', isLive: false, isPlayable: true } }); else cmds.push([m.func, ...m.args]); });</script>` });
  });
  const frame = await cafe(page), now = frame.locator('.ctv-now'), tube = () => page.frames().find((f) => f.url().includes('youtube.com/embed'));
  await frame.evaluate(() => CafeTV.show());
  await frame.click('[data-tv-group="kids"]'); await frame.click('[data-tv-channel="adventure-time"]');
  const before = await frame.locator('.ctv-screen').boundingBox();
  await frame.click('[data-tv-eps]');
  assert.equal((await frame.locator('.ctv-screen').boundingBox()).height, before.height, 'the picture keeps its size');
  assert.ok(await frame.evaluate(() => document.querySelector('.ctv').getBoundingClientRect().bottom <= innerHeight));
  assert.equal(await frame.locator('[data-tv-season]').count(), 10);
  await frame.click('text=Slumber Party Panic');
  await now.getByText('S1 E1 · Slumber Party Panic').waitFor();
  assert.deepEqual(urls, ['35uAzkqTyp4 0']);
  // Same video: it jumps, without loading the player again
  await frame.click('[data-tv-season="3"]'); await frame.click('text=Fionna and Cake');
  await now.getByText('S3 E9 · Fionna and Cake').waitFor();
  assert.deepEqual(await tube().evaluate(() => cmds.filter((c) => c[0] === 'seekTo')), [['seekTo', 15610, true]]);
  assert.equal(urls.length, 1);
  await frame.click('[data-tv-season="10"]'); await frame.click('text=Marcy & Hunson');
  await now.getByText('S10 E7 · Marcy & Hunson').waitFor();
  assert.equal(urls[1], 'FGkoMZa0vtw 27798');
  assert.equal(await frame.locator('.ctv-ep-list [aria-pressed="true"]').innerText().then((x) => x.replace(/\s+/g, ' ')), '7 Marcy & Hunson');
  // The name follows the picture into the next episode
  await page.waitForTimeout(2200); await tube().evaluate(() => say({ currentTime: 28050 }));
  await now.getByText('S10 E8 · The First Investigation').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await frame.locator('.ctv-list').isVisible(), true);
  await frame.click('[data-tv-part="FGkoMZa0vtw"]'); await now.getByText('Nonstop').waitFor();
  const clock = Math.floor(Date.now() / 1000) % 29626;
  assert.ok(Math.abs(clock - Number(urls[2].split(' ')[1])) < 10, 'back on the clock');
  assert.deepEqual(errors, []);
});

test('café: Bald is a hair style, it is saved and wears hats', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const frame = await cafe(page);
  await frame.evaluate(() => navigate('/wardrobe'));
  const bald = frame.locator('[data-hair-style="bald"]');
  assert.equal((await bald.innerText()).trim(), 'Bald');
  await bald.click();
  assert.equal(await frame.evaluate(() => state.avatar.hairStyle), 'bald');
  // The colour of the hair is nowhere on the head, except in the eyebrows, which mix it with brown
  const figure = (extra) => frame.evaluate((extra) => renderAvatarFigure({ ...state.avatar, hairColor: '#12fe34', headwear: 'none', ...extra }), extra);
  assert.match(await figure({ hairStyle: 'short' }), /#12fe34/i); assert.doesNotMatch(await figure({}), /#12fe34/i);
  for (const headwear of await frame.evaluate(() => HEADWEAR_ITEMS)) assert.doesNotMatch(await figure({ headwear }), /undefined|NaN/);
  assert.deepEqual(errors, []);
});

test('café: a big body reshapes the guest, is saved, and leaves the regular body as it was', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const frame = await cafe(page);
  await frame.evaluate(() => navigate('/wardrobe'));
  assert.deepEqual((await frame.locator('[data-body-type]').allInnerTexts()).map((x) => x.trim()), ['Regular', 'Big']);
  await frame.click('[data-body-type="big"]');
  assert.equal(await frame.evaluate(() => state.avatar.bodyType), 'big');
  await frame.click('#randomize-avatar-btn');
  assert.equal(await frame.evaluate(() => state.avatar.bodyType), 'big');
  const r = await frame.evaluate(() => {
    const draw = (x, legs = 68) => renderAvatarFigure({ ...DEFAULT_AVATAR, ...x }, legs);
    const width = (bodyType) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.innerHTML = draw({ bodyType, outfit: 'polo', pants: 'slim', hairStyle: 'short' }); document.body.append(s); const w = s.firstElementChild.getBBox().width; s.remove(); return w; };
    const old = { ...DEFAULT_AVATAR }; delete old.bodyType;
    return {
      broken: BODY_TYPES.flatMap((bodyType) => OUTFITS.flatMap((outfit) => PANTS.flatMap((pants) => [0, 68].map((legs) => draw({ bodyType, outfit, pants }, legs))))).filter((x) => /NaN|undefined|Infinity/.test(x)).length,
      same: ['regular', 'constructor', 'nonsense', null].every((bodyType) => draw({ bodyType }) === renderAvatarFigure(old, 68)),
      regular: width('regular'), big: width('big'),
    };
  });
  assert.equal(r.broken, 0); assert.equal(r.same, true);
  assert.ok(r.regular < r.big, JSON.stringify(r));
  assert.deepEqual(errors, []);
});

test('café: the thobe is one piece, worn from either list and taken off in one go', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const frame = await cafe(page);
  await frame.evaluate(() => navigate('/wardrobe'));
  const worn = () => frame.evaluate(() => [state.avatar.outfit, state.avatar.pants, state.avatar.outfitColor]);
  await frame.click('[data-outfit="hoodie"]'); await frame.click('[data-pants="cargo"]'); await frame.click('[data-outfit-color="#5f7896"]');
  await frame.click('[data-outfit="thobe"]');
  assert.deepEqual(await worn(), ['thobe', 'thobe', '#f7f4ec']);
  await frame.click('[data-pants="slim"]');
  assert.deepEqual(await worn(), ['hoodie', 'slim', '#5f7896']);
  await frame.click('[data-pants="thobe"]');
  assert.deepEqual(await worn(), ['thobe', 'thobe', '#f7f4ec']);
  await frame.click('[data-outfit-color="#1c1c21"]'); await frame.click('[data-outfit="polo"]');
  assert.deepEqual(await worn(), ['polo', 'slim', '#1c1c21']);
  // Half a thobe is never drawn, whatever another device sends
  assert.equal(await frame.evaluate(() => { const a = { ...DEFAULT_AVATAR, outfitColor: '#5f7896' }, d = (x) => renderAvatarFigure({ ...a, ...x }, 68), both = d({ outfit: 'thobe', pants: 'thobe' }); return d({ outfit: 'thobe' }) === both && d({ pants: 'thobe' }) === both; }), true);
  assert.deepEqual(errors, []);
});

test('café TV: a floating broadcast that YouTube gives up on comes back by itself', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 1200, height: 736 } });
  await page.clock.install();
  let loads = 0;
  await page.route(/www\.youtube\.com/, (r) => { loads++; const id = new URL(r.request().url()).pathname.split('/').pop(); return r.fulfill({ contentType: 'text/html', body: `<body><input><script>window.cmds = []; window.say = (info) => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info }), '*');
    addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.event === 'listening') say({ playerState: 1, currentTime: 5, videoData: { video_id: '${id}', title: 't', author: 'a', isLive: true, isPlayable: true } }); else if (m.func !== 'addEventListener') cmds.push([m.func, ...m.args]); });</script>` }); });
  const frame = await cafe(page), tube = () => page.frames().find((f) => f.url().includes('youtube.com/embed'));
  const say = async (info) => { await tube().evaluate((i) => say(i), info); await page.waitForTimeout(30); }, cmds = () => tube().evaluate(() => window.cmds.splice(0));
  const wait = async (s) => { await page.clock.runFor(s * 1000); await page.waitForTimeout(80); };
  await frame.evaluate(() => CafeTV.show());
  await frame.click('[data-tv-group="kids"]'); await frame.click('[data-tv-channel="clarence"]'); await frame.click('[data-tv-open]');
  await page.waitForTimeout(300); await wait(1); await frame.click('[data-tv-float]');
  assert.equal(await frame.evaluate(() => CafeTV.live), true);
  // Playing well: it is left alone
  for (let i = 1; i <= 8; i++) { await say({ playerState: 1, currentTime: 5 + i }); await wait(10); }
  assert.deepEqual(await cmds(), []); assert.equal(loads, 1);
  // "Ended": the same player starts it again; if that does not help, a new player; then the channel's other broadcast
  await say({ playerState: 0 }); await wait(4);
  assert.deepEqual(await cmds(), [['loadVideoById', 'HaxHLsTuQsw']]); assert.equal(loads, 1);
  await wait(14); assert.equal(loads, 2); assert.match(tube().url(), /HaxHLsTuQsw/);
  await wait(2); await say({ playerState: 0 }); await wait(16); assert.equal(loads, 3); assert.match(tube().url(), /rcAuQyhBZaI/);
  // Loading for ever
  await wait(2); await say({ playerState: 3 }); await wait(12); assert.deepEqual(await cmds(), []);
  await wait(14); assert.deepEqual(await cmds(), [['loadVideoById', 'rcAuQyhBZaI']]);
  // A pause nobody asked for is undone once; a pause after a tap on the player stays
  await say({ playerState: 1, currentTime: 50 }); await say({ playerState: 2 }); await wait(4); assert.deepEqual(await cmds(), [['playVideo']]);
  await say({ playerState: 1, currentTime: 60 }); await say({ playerState: 2 }); await wait(6); assert.deepEqual(await cmds(), []);
  await say({ playerState: 1, currentTime: 70 }); await wait(40); await tube().focus('input'); await say({ playerState: 2 }); await wait(30); assert.deepEqual(await cmds(), []);
  assert.equal(loads, 3); assert.deepEqual(errors, []);
});

test('café TV: five sections, each with its channels, and nothing loads before it is opened', async (t) => {
  for (const viewport of [{ width: 1200, height: 736 }, { width: 390, height: 736 }]) {
    const { page, errors } = await open(t, { viewport });
    const urls = [];
    await page.route(/www\.youtube\.com/, (r) => { urls.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: TUBE }); });
    const frame = await cafe(page);
    await frame.evaluate(() => CafeTV.show());
    assert.deepEqual((await frame.locator('[data-tv-group]').allInnerTexts()).map((x) => x.trim()), ['Documentaries', 'Sports', 'News', 'Cartoon', 'Cinema']);
    const list = await frame.evaluate(() => CAFE_TV_CHANNELS.map((c) => ({ id: c.id, group: c.group, name: c.name, ok: (/^UC[\w-]{22}$/.test(c.channel) || c.films?.length > 5) && (c.films || []).every((f) => /^[\w-]{11}$/.test(f.id) && f.seconds >= 600 && f.name) && c.videos.every((v) => /^[\w-]{11}$/.test(v)) && Boolean(c.art && c.color && c.about) })));
    assert.deepEqual(list.filter((c) => !c.ok), []);
    assert.equal(new Set(list.map((c) => c.id)).size, list.length);
    for (const group of ['docs', 'sports', 'news', 'kids', 'cinema']) {
      await frame.click(`[data-tv-group="${group}"]`);
      const mine = list.filter((c) => c.group === group);
      const arabic = mine.some((c) => /[\u0600-\u06ff]/.test(c.name));
      if (group === 'cinema') assert.deepEqual(mine.map((c) => c.id), ['house', 'maspero-drama', 'air-bud', 'elvira']);
      else if (group === 'kids') assert.deepEqual(mine.map((c) => c.id), ['wb-kids', 'adventure-time', 'gumball', 'clarence', 'bare-bears', 'regular-show']);
      else assert.ok(mine.length >= 9 && arabic, `${group}: enough channels, some in Arabic`);
      for (const c of mine) { await frame.click(`[data-tv-channel="${c.id}"]`); assert.match(await frame.locator('.ctv-ident strong').innerText(), new RegExp(c.name)); }
      const box = await frame.locator('.ctv').boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= viewport.height, `${group} fits the window`);
      const picture = await frame.locator('.ctv-screen').boundingBox();
      assert.ok(box.height - picture.height < 210, `the buttons take ${Math.round(box.height - picture.height)}px`);
      const last = await frame.locator(`[data-tv-channel="${mine.at(-1).id}"]`).boundingBox();
      assert.ok(last.x >= box.x && last.x + last.width <= box.x + box.width, 'the picked channel is in sight');
    }
    assert.ok(await frame.evaluate(() => { const l = document.querySelector('.ctv-list'); return l.scrollWidth <= l.clientWidth; }), 'the sections fit in their row');
    assert.equal(urls.length, 0);
    await frame.click('[data-tv-open]'); await page.waitForTimeout(300);
    assert.equal(urls.length, 1);
    assert.deepEqual(errors, []);
  }
});

// A stand-in for YouTube's player: it answers like the real one and can be told what to say
const PLAYER = (id) => `<body style="background:#035"><script>window.say = (info) => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info }), '*');
  addEventListener('message', (e) => { if (JSON.parse(e.data).event === 'listening') say({ playerState: 1, videoData: { video_id: '${id}', title: 't', author: 'a', isLive: false, isPlayable: true } }); });</script>`;

test('café TV: Cinema runs films by the clock, one after the other, and skips a blocked one', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const urls = [];
  await page.route(/www\.youtube\.com/, (r) => { const u = new URL(r.request().url()), id = u.pathname.split('/').pop(); urls.push([id, Number(u.searchParams.get('start'))]); return r.fulfill({ contentType: 'text/html', body: PLAYER(id) }); });
  const frame = await cafe(page), now = frame.locator('.ctv-now'), tube = () => page.frames().find((f) => f.url().includes('youtube.com/embed'));
  await frame.evaluate(() => CafeTV.show());
  await frame.click('[data-tv-group="cinema"]'); await frame.click('[data-tv-channel="house"]');
  assert.deepEqual(await frame.locator('.ctv-parts button').allInnerTexts(), ['Cases, nonstop', 'Pick a season']);
  const films = await frame.evaluate(() => CafeTV.channel().films);
  const expected = () => { let at = Math.floor(Date.now() / 1000) % films.reduce((a, f) => a + f.seconds, 0), i = 0; while (at >= films[i].seconds) at -= films[i++].seconds; return films[i].seconds - at < 60 ? [(i + 1) % films.length, 0] : [i, at]; };
  await frame.click('[data-tv-open]'); await now.getByText('On now').waitFor();
  const [i, at] = expected();
  assert.equal(urls[0][0], films[i].id); assert.ok(Math.abs(urls[0][1] - at) < 10);
  await tube().evaluate(() => say({ playerState: 0 })); await now.getByText(films[(i + 1) % films.length].name).waitFor();
  assert.deepEqual(urls[1], [films[(i + 1) % films.length].id, 0]);
  await tube().evaluate(() => parent.postMessage(JSON.stringify({ event: 'onError', info: 150 }), '*')); await now.getByText(films[(i + 2) % films.length].name).waitFor();
  assert.equal(urls.length, 3);
  // Every video is in one of the three lists
  await frame.click('[data-tv-eps]');
  let listed = 0;
  for (const name of ['Seasons', 'Long cases', 'Short cases', 'Seasons']) { await frame.click(`[data-tv-season][aria-label="${name}"]`); assert.equal(await frame.locator('.ctv-ep-list b').first().innerText(), '1'); if (name !== 'Seasons' || !listed) listed += await frame.locator('.ctv-ep-list button').count(); }
  assert.equal(listed, films.length); assert.ok(films.length > 100); assert.equal(new Set(films.map((f) => f.id)).size, films.length);
  await frame.locator('.ctv-ep-list button').nth(3).click(); await now.getByText('Playing').waitFor();
  assert.deepEqual(urls.at(-1), [films[3].id, 0]);
  await frame.click('[data-tv-back]');
  await frame.click('[data-tv-part="films"]'); await now.getByText('On now').waitFor();
  await frame.click('[data-tv-group="kids"]'); await frame.click('[data-tv-channel="adventure-time"]'); await frame.click('[data-tv-eps]');
  assert.equal(await frame.locator('[data-tv-season]').count(), 10, 'Adventure Time keeps its seasons');
  assert.deepEqual(errors, []);
});

test('café TV: it floats, moves, resizes and stays on every page without reloading', async (t) => {
  for (const viewport of [{ width: 1200, height: 736 }, { width: 390, height: 736 }]) {
    const { page, errors } = await open(t, { viewport });
    let loads = 0;
    await page.route(/www\.youtube\.com/, (r) => { loads++; return r.fulfill({ contentType: 'text/html', body: PLAYER(new URL(r.request().url()).pathname.split('/').pop()) }); });
    const frame = await cafe(page), box = () => frame.locator('.ctv').boundingBox(), bar = frame.locator('.ctv-mini-name');
    const inside = (b) => b.x >= 0 && b.y >= 0 && b.x + b.width <= viewport.width && b.y + b.height <= viewport.height;
    const near = (a, b, d = 3) => assert.ok(Math.abs(a.x - b.x) <= d && Math.abs(a.y - b.y) <= d && Math.abs(a.width - b.width) <= d, `${JSON.stringify(a)} ${JSON.stringify(b)}`);
    const drag = async (dx, dy) => { const b = await bar.boundingBox(), x = b.x + 20, y = b.y + 10; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 8 }); await page.mouse.up(); };
    await frame.evaluate(() => CafeTV.show());
    await frame.click('[data-tv-group="cinema"]'); await frame.click('[data-tv-channel="house"]');
    assert.equal(await frame.locator('[data-tv-float]').isVisible(), false);
    await frame.click('[data-tv-open]'); await frame.click('[data-tv-float]');
    // The room stands still behind the big set, and lives on behind the floating one
    const moving = () => frame.evaluate(() => !document.body.classList.contains('room-still') && document.getAnimations().filter((m) => m.playState === 'running' && m.effect.target?.closest('#cafe-scroller')).length > 10);
    assert.equal(await moving(), true);
    let a = await box(); assert.ok(inside(a) && a.width < viewport.width * 0.75);
    await drag(-40, 150); let b = await box(); near(b, { ...a, x: Math.max(b.x, a.x - 40), y: a.y + 150 });
    await drag(3000, -3000); assert.ok(inside(await box()), 'it cannot be lost off the screen'); await drag(-60, 120);
    a = await box(); await frame.click('[data-tv-size="-1"]'); assert.ok((await box()).width < a.width);
    await frame.click('[data-tv-size="1"]'); assert.ok(Math.abs((await box()).width - a.width) < 4);
    await frame.focus('.ctv-mini'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape');
    // The room behind it still works
    assert.equal(await frame.evaluate(() => Boolean(document.elementFromPoint(30, innerHeight - 200).closest('#cafe-tv-backdrop'))), false);
    a = await box(); await frame.evaluate(() => navigate('/wardrobe')); await page.waitForTimeout(600); near(await box(), a);
    // Other pages of the site
    await page.evaluate(() => navigateTo('tasks')); await page.waitForTimeout(600);
    b = await box(); near(b, a); assert.ok(inside(b)); assert.equal(await moving(), false, 'nothing moves while nobody can see the room');
    assert.equal(await page.locator('#view-tasks').isVisible(), true);
    await drag(-30, 60); a = await box(); near(a, { ...b, x: Math.max(a.x, b.x - 30), y: b.y + 60 });
    await page.evaluate(() => navigateTo('today')); near(await box(), a);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/float-${viewport.width}.png` });
    await page.evaluate(() => navigateTo('cafe')); near(await box(), a);
    await frame.evaluate(() => navigate('/cafe')); await page.waitForTimeout(500); assert.equal(await moving(), true, 'back in the room, it lives on');
    await page.evaluate(() => navigateTo('gym')); await frame.click('[data-tv-dock]');
    await frame.locator('.ctv-list').waitFor(); await page.waitForTimeout(300); assert.equal(await moving(), false);
    assert.equal(await page.locator('#view-cafe').evaluate((v) => v.className.includes('hidden') || v.className.includes('cafe-float')), false);
    assert.equal(await frame.evaluate(() => currentRoute), '/cafe');
    assert.equal(loads, 1, 'the same player all the way');
    // Off, from another page: nothing is left behind
    await frame.click('[data-tv-float]'); await page.evaluate(() => navigateTo('tasks')); await frame.locator('.ctv-mini [data-tv-close]').click();
    assert.equal(await page.locator('#view-cafe').isVisible(), false);
    await page.evaluate(() => navigateTo('cafe'));
    assert.equal(await frame.evaluate(() => CafeTV.open || CafeTV.playing || document.documentElement.classList.contains('tv-only')), false);
    const v = await page.locator('#view-cafe').boundingBox(); assert.ok(v.width > viewport.width * 0.6 && v.height > 500);
    // Not floating: leaving the café still turns it off
    await frame.evaluate(() => CafeTV.show()); await frame.click('[data-tv-open]'); await page.evaluate(() => navigateTo('tasks')); await page.waitForTimeout(700);
    assert.equal(await frame.evaluate(() => CafeTV.open), false);
    assert.deepEqual(errors, []);
  }
});

test('café TV: every listed episode has a place inside its video', async (t) => {
  const { page } = await open(t);
  const frame = await cafe(page);
  assert.deepEqual(await frame.evaluate(() => CAFE_TV_EPISODES.flat().filter((x) => { const m = CAFE_TV_CHANNELS.find((c) => c.marathons).marathons[x.season < 6 ? 0 : 1]; return !(x.name && x.n && x.at >= 0 && x.at < m.seconds); })), []);
});

test('café radio: Huberman is in Podcast and opens its playlist', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 390, height: 844 } });
  const urls = [];
  await page.route(/open\.spotify\.com/, (r) => { urls.push(new URL(r.request().url()).pathname); return r.fulfill({ contentType: 'text/html', body: '' }); });
  const frame = await cafe(page);
  await frame.evaluate(() => openCafeRadioPanel());
  await frame.click('[data-radio-section="podcast"]');
  await frame.getByText('Huberman', { exact: true }).first().click();
  await page.waitForTimeout(400);
  assert.ok(urls.includes('/embed/playlist/2nmSjM2AKvHTP4GN43x1n0'), urls.join());
  assert.deepEqual(errors, []);
});

test('the seagull flies in smoothly, hits the glass and leaves', async (t) => {
  const { page, errors } = await open(t, { viewport: { width: 1200, height: 736 } });
  const frame = await cafe(page);
  const r = await frame.evaluate(() => {
    spawnAmbientSeagull();
    cancelAnimationFrame(seagullRuntime.rafId);
    seagullRuntime.startMs = 0;
    const real = window.requestAnimationFrame, el = (id) => document.getElementById(id), at = [];
    window.requestAnimationFrame = () => 0;
    for (let s = 0; s < SEAGULL_FLIGHT_SEC; s += 1 / 60) {
      stepSeagullAnimation(s * 1000);
      at.push(el('sg-bird').getAttribute('transform').match(/-?[\d.]+/g).map(Number));
    }
    const bad = el('sg-fly').innerHTML.includes('NaN') || at.flat().some(Number.isNaN);
    stepSeagullAnimation((SEAGULL_FLIGHT_SEC + 0.05) * 1000);
    const splat = el('sg-splat').style.display, ring = Number(el('sg-ring').getAttribute('opacity'));
    stepSeagullAnimation((SEAGULL_FLIGHT_SEC + 5.7) * 1000);
    window.requestAnimationFrame = real;
    return { bad, at, splat, ring, left: !el('sg-bird') };
  });
  assert.equal(r.bad, false);
  assert.ok(r.at.every(([x, y], i) => !i || Math.hypot(x - r.at[i - 1][0], y - r.at[i - 1][1]) < 9), 'no jumps');
  const [x, y, size] = r.at.at(-1);
  assert.ok(Math.hypot(x, y) < 6 && size > 1.2, `ends at the glass: ${x}, ${y}, ${size}`);
  assert.equal(r.splat, 'inline');
  assert.ok(r.ring > 0.5 && r.left);
  assert.deepEqual(errors, []);
});

test('nobody cuts the room into layers: R3d sniffing, and a sunset', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => {
    state.achievements.activeStudySeconds = 61 * 3600; navigate('/cafe'); render();
    ['pigeon_family', 'orange_cat_mouse', 'mohsen_persian', 'r3d_kitten'].forEach((s) => Life.borrow(s));
    Life.actors.forEach((a) => { if (a.y > 820) a.set('sit'); });
  });
  await page.waitForTimeout(1000);
  const cdp = await page.context().newCDPSession(page);
  let changes = 0, count = 0;
  cdp.on('LayerTree.layerTreeDidChange', (e) => { if (!e.layers) return; if (count && e.layers.length !== count) changes += 1; count = e.layers.length; });
  await cdp.send('DOM.enable'); await cdp.send('LayerTree.enable');
  await page.waitForTimeout(400);
  await frame.evaluate(() => Life.get('r3d').set('sniff'));
  await page.waitForTimeout(150); changes = 0;
  await page.waitForTimeout(2600);
  assert.ok(count > 0); assert.equal(changes, 0);
  // Night falls: the sky fades by itself, without CSS transitions, and arrives
  const sky = () => frame.evaluate(() => [...document.querySelectorAll('[data-dn="clear"], [data-dn="rain"]')].map((e) => Number(e.style.opacity)));
  await frame.evaluate(() => { state.achievements.activeStudySeconds = 59 * 3600; skyRuntime.phase = null; skyRuntime.turnedAt = 0; Life.sceneId = () => ''; updateDayNightCycle(); });
  await page.waitForTimeout(1800);
  assert.deepEqual(await sky(), [1, 0]);
  await frame.evaluate(() => { state.achievements.activeStudySeconds = 60 * 3600 + 5; updateDayNightCycle(); skyRuntime.turnedAt -= 60000; updateDayNightCycle(); });
  const [clear] = await sky();
  assert.ok(clear > 0.5 && clear < 1, `no jump: ${clear}`);
  await page.waitForTimeout(1800);
  assert.deepEqual(await sky(), [0, 0.52]);
  assert.equal(await frame.evaluate(() => [...document.querySelectorAll('[data-dn]')].some((e) => e.getAnimations().length)), false);
  assert.deepEqual(errors, []);
});

test('the arcade stands by the wall, and whoever sat on the football moved with it', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  const room = await frame.evaluate(() => {
    navigate('/cafe'); render();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, seatId: 'football-pouf' }));
    const mine = loadState().seatId;
    state.seatId = mine; state.friends = []; render();
    const box = (id) => document.getElementById(id).getBBox();
    const arcade = document.getElementById('cafe-arcade').getCTM(), floor = document.getElementById('life-floor-actors').getCTM();
    return { mine, sat: Boolean(document.querySelector('#slot-occ-bookshelf-pouf-seat .anim-sit')), ids: TABLE_SPOTS.flatMap((s) => s.seats.map((x) => x.id)),
      left: (arcade.e - floor.e) / floor.a + box('cafe-arcade').x, wall: (arcade.f - floor.f) / floor.d };
  });
  assert.equal(room.mine, 'bookshelf-pouf-seat'); assert.equal(room.sat, true);
  assert.ok(!room.ids.includes('football-pouf'));
  assert.ok(room.left > 930, `clear of the sill animals: ${room.left}`);
  assert.ok(room.wall >= 660 && room.wall <= 672, `on the wall: ${room.wall}`);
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

test('the arcade address changes with the games, so nobody is left with an old copy', () => {
  const file = readFileSync(new URL('../arcade.js', import.meta.url));
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(page.match(/arcade\.js\?v=([0-9a-f]{8})/)[1], createHash('sha256').update(file).digest('hex').slice(0, 8));
});

test('all eleven arcade games open from the machine and can be played', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  assert.equal(await frame.evaluate(() => Boolean(window.HonestArcade)), false, 'the games are not loaded before somebody asks');
  await frame.locator('#cafe-arcade').focus();
  await page.keyboard.press('Enter');
  await frame.waitForSelector('#arcade [data-arc=play]');
  await frame.waitForFunction(() => document.body.classList.contains('room-still'));
  assert.equal(await frame.locator('#arcade [data-arc=play]').count(), 11);
  const played = await frame.evaluate(() => HonestArcade.GAMES.map((game) => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 720, height: 540 }).getContext('2d');
    const go = (seed) => { const run = new HonestArcade.Run(game, { seed }); for (let i = 0; i < 2400 && !run.over; i++) { run.step(run.play.bot()); if (i % 60 === 0) run.draw(ctx); } return run; };
    const a = go(5), b = go(5);
    return { id: game.id, title: GAME_TITLES['arc-' + game.id] === game.name, score: a.g.score, same: a.g.score === b.g.score, boxes: (a.play.levels || []).every(([, m]) => m.split('$').length === m.split('.').length && m.split('@').length === 2) };
  }));
  for (const g of played) {
    assert.ok(g.title && g.same && g.boxes, `${g.id}: ${JSON.stringify(g)}`); // the same seed gives both players the same game
    if (g.id !== 'boxes') assert.ok(g.score > 0, `${g.id} gives points`);
  }
  // On a phone every card shows its whole Play button
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await frame.evaluate(() => [...document.querySelectorAll('.arc-card')].every((c) => c.querySelector('[data-arc=ask]').getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom)));
  await page.setViewportSize({ width: 1366, height: 768 });
  // A real go with the keyboard; the best score is kept and the machine gives the focus back
  await frame.click('[data-arc=play][data-game=island]');
  await frame.click('[data-arc=begin]');
  await page.keyboard.down('ArrowRight');
  await frame.waitForFunction(() => Arcade.app.run.play.at().x > 60);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('p');
  assert.equal(await frame.locator('.arc-over h3').textContent(), 'Paused');
  await page.keyboard.press('p');
  await frame.evaluate(() => { Arcade.app.run.g.score = 700; Arcade.app.run.over = true; });
  await frame.waitForFunction(() => document.querySelector('.arc-over h3')?.textContent === 'New best!');
  assert.equal(await frame.evaluate(() => state.arcade.island), 700);
  // Boxes: the rooms already done keep their points on the next visit
  assert.deepEqual(await frame.evaluate(() => { const g = new HonestArcade.Run(HonestArcade.GAMES.find((x) => x.id === 'boxes'), { from: 3, fromScore: 2100 }).g; return [g.level, g.score]; }), [4, 2100]);
  // Two devices played apart: the higher score stays, they are never added up
  assert.deepEqual(await page.evaluate(() => SyncMerge.merge('cafe', SyncMerge.fingerprints('cafe', { arcade: { island: 100 } }), { arcade: { island: 700, maze: 40 } }, { arcade: { island: 400, stack: 9 } }).arcade), { island: 700, maze: 40, stack: 9 });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  assert.deepEqual(await frame.evaluate(() => [Arcade.open, document.querySelector('#arcade'), document.activeElement.id]), [false, null, 'cafe-arcade']);
  assert.deepEqual(errors, []);
});

test('two friends play one arcade game against each other', async (t) => {
  const { page, errors } = await open(t);
  const a = await cafe(page);
  const other = await page.context().newPage();
  other.on('pageerror', (e) => errors.push(e.message));
  await other.goto(page.url());
  await other.waitForFunction(() => { try { return Boolean(Store.data && SupabaseSync.client); } catch { return false; } });
  const b = await cafe(other);
  const [idA, idB] = [await a.evaluate(() => tabId), await b.evaluate(() => tabId)];
  const meet = (frame, id, name) => frame.evaluate(([id, name]) => { p2pRoom.code = 'ROOM1'; state.friends = [{ id, name, status: 'present' }]; }, [id, name]);
  await meet(a, idB, 'Omar'); await meet(b, idA, 'Mona');
  await a.evaluate(() => Arcade.show());
  await a.click('[data-arc=ask][data-game=cookies]');
  await a.click('[data-arc=send]');
  await b.click('#cafe-floating-challenge [data-challenge-action=accept]');
  for (const f of [a, b]) await f.waitForFunction(() => Arcade.app?.run && Arcade.app.duel?.startAt);
  assert.deepEqual(await a.evaluate(() => Arcade.app.run.play && HonestArcade.GAMES.length && [Arcade.app.duel.foeName, Arcade.app.duel.id]), ['Omar', await b.evaluate(() => Arcade.app.duel.id)]);
  // A stranger cannot write the other side's points
  await a.evaluate(() => Arcade.app.hear('cookies', { m: Arcade.app.duel.id, by: 'stranger', r: 1, sc: 9999999, out: true }));
  await a.evaluate(() => { Arcade.app.run.g.score = 300; Arcade.app.run.over = true; });
  await b.waitForFunction(() => /300\s*Mona/.test(document.querySelector('.arc-vs').innerText));
  await b.evaluate(() => { Arcade.app.run.g.score = 120; Arcade.app.run.over = true; });
  await a.waitForFunction(() => document.querySelector('.arc-over h3')?.textContent === 'You won!');
  await b.waitForFunction(() => document.querySelector('.arc-over h3')?.textContent === 'Mona won');
  // Another round needs both; leaving ends it
  await a.click('[data-arc=rematch]'); await b.click('[data-arc=rematch]');
  for (const f of [a, b]) await f.waitForFunction(() => Arcade.app.run && Arcade.app.duel.round === 2);
  await b.evaluate(() => Arcade.close());
  await a.waitForFunction(() => /left/.test(document.querySelector('.arc-vs').innerText));
  assert.deepEqual(errors, []);
});

test('the arcade: games in order, harder as they go, sound with its own switch', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => { audioMixer.muted = false; return Arcade.show(); });
  assert.deepEqual(await frame.evaluate(() => [...document.querySelectorAll('[data-arc=play]')].map((b) => b.dataset.game).slice(0, 6)), ['rocket', 'soccer', 'penalty', 'flight', 'circus', 'island']);
  await frame.click('[data-arc=play][data-game=stack]');
  await frame.click('[data-arc=begin]');
  await frame.waitForFunction(() => Arcade.app.tuneOut);
  await page.keyboard.press('p');
  assert.equal(await frame.evaluate(() => Boolean(Arcade.app.tuneOut)), false, 'the tune waits with the game');
  await page.keyboard.press('p');
  await frame.click('[data-arc=sound]');
  assert.equal(await frame.evaluate(() => Boolean(Arcade.app.tuneOut)), false);
  await frame.evaluate(() => { Arcade.close(); return Arcade.show(); });
  assert.equal(await frame.getAttribute('[data-arc=sound]', 'aria-pressed'), 'false', 'the choice is remembered');
  // A page left open since before an update still gets the newest games: they must open there too
  await frame.evaluate(() => { Arcade.close(); const app = HonestArcade.open({ me: () => 'x', best: () => 0, saveBest: () => false, load: (k, other) => other, keep() {}, audio: () => null, friends: () => [], ended() {}, send() {}, close() {} }); app.solo('flight'); app.close(); });
  // The pigeon flies faster through narrower gaps the further it gets; the same go is easy at first
  const levels = await frame.evaluate(() => ['flight', 'stack', 'cookies', 'island'].map((id) => { const run = new HonestArcade.Run(HonestArcade.GAMES.find((g) => g.id === id), { seed: 9 }); for (let i = 0; i < 60 * 150 && !run.over; i++) run.step(run.play.bot()); return run.g.level; }));
  assert.ok(levels.every((l) => l > 1), `levels ${levels}`);
  assert.deepEqual(errors, []);
});

test('the arcade ranking is for people with an account', async (t) => {
  const { page, errors } = await open(t);
  let frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  await frame.click('.arc-top [data-arc=ranks]');
  assert.match(await frame.locator('.arc-rank').innerText(), /Sign in, or create one/);
  assert.ok(!(await page.evaluate(() => __calls.includes('hs_arcade'))), 'nothing is asked for a visitor');
  await frame.click('[data-arc=signin]');
  await page.waitForSelector('#auth-password, input[type=password]');
  await page.evaluate(async () => { closeModal(); await SupabaseSync.client.auth.signInWithPassword({ email: 'me@test', password: 'secret1' }); });
  await page.waitForFunction(() => FriendHub.ready());
  frame = await cafe(page);
  // Before the database file has been run
  await frame.evaluate(() => { state.arcade = { flight: 31 }; return Arcade.show(); });
  await frame.click('[data-arc=ranks][data-game=flight]');
  await frame.waitForFunction(() => /not switched on yet/.test(document.querySelector('.arc-rank').innerText));
  await page.evaluate(() => { window.__ranks = (mine) => ({ flight: { players: 12, mine: { place: 11, score: mine.flight }, top: [{ place: 1, name: '<img src=x onerror=boom()>', username: 'omar', score: 90, me: false }] } }); });
  await frame.click('.arc-top [data-arc=menu]');
  await frame.click('[data-arc=ranks][data-game=flight]');
  await frame.waitForSelector('.arc-rank li.is-me');
  assert.deepEqual(await page.evaluate(() => __sent), { flight: 31 });
  assert.match(await frame.locator('.arc-rank').innerText(), /12 players · you are number 11/);
  assert.equal(await frame.locator('.arc-rank img').count(), 0, 'a name is only text');
  await page.keyboard.press('Escape');
  assert.match(await frame.locator('.arc-lead[data-game=flight]').innerText(), /1st .*90\s*12 players/);
  // After a go it says where you stand
  await frame.click('[data-arc=play][data-game=flight]');
  await frame.click('[data-arc=begin]');
  await frame.evaluate(() => { Arcade.app.run.g.score = 44; Arcade.app.run.over = true; });
  await frame.waitForFunction(() => document.querySelector('.arc-place')?.textContent === 'You are number 11 of 12 players');
  assert.equal(await page.evaluate(() => __sent.flight), 44);
  assert.deepEqual(errors, []);
});

test('rocket football: the bot is strong, and a controller drives', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  // The bot against somebody who only runs after the ball
  const [me, bot] = await frame.evaluate(() => {
    const game = HonestArcade.GAMES.find((g) => g.id === 'rocket'); let a = 0, b = 0;
    for (const seed of [1, 2, 3]) { const run = new HonestArcade.Run(game, { seed, mode: 'bot' }); const S = run.play.state; for (let i = 0; i < 60 * 60; i++) { const dx = S[8] - S[16]; run.step({ right: dx > 3, left: dx < -3, a: dx > 0 && dx < 40 && S[9] < 225, b: dx > 50 }); if (run.g.level > 1 || run.g.lives < 2) break; } const [x, y] = run.play.goals(); a += x; b += y; }
    return [a, b];
  });
  assert.ok(bot > me + 5, `bot ${bot}, simple driver ${me}`);
  await frame.evaluate(() => { const button = (on) => ({ pressed: on, value: on ? 1 : 0 }); window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => button(false)) }; window.__hold = (i, on) => { __pad.buttons[i] = button(on); }; navigator.getGamepads = () => [__pad]; });
  const tap = async (i) => { await frame.evaluate((i) => __hold(i, true), i); await page.waitForTimeout(120); await frame.evaluate((i) => __hold(i, false), i); await page.waitForTimeout(120); };
  await frame.focus('[data-arc=play][data-game=rocket]');
  await tap(0); // A opens the game
  assert.match(await frame.locator('.arc-over').innerText(), /Play the bot/);
  await frame.click('.arc-how [data-dev=pad]'); await frame.focus('[data-arc=mode][data-mode=bot]');
  await tap(0); // and A chooses the bot
  await frame.waitForFunction(() => Arcade.app.run?.play.state[0] === 1);
  const from = await frame.evaluate(() => { __pad.axes[0] = 1; __hold(7, true); return Arcade.app.run.play.state[16]; });
  await frame.waitForFunction((x) => Arcade.app.run.play.state[16] > x + 30, from);
  assert.ok(await frame.evaluate(() => Arcade.app.run.play.state[16 + 13] & 32), 'the right trigger is the rocket');
  await tap(9);
  assert.equal(await frame.locator('.arc-over h3').textContent(), 'Paused');
  await frame.evaluate(() => { __pad.axes[0] = 0; __hold(7, false); });
  // Two people on one keyboard
  await frame.evaluate(() => Arcade.app.solo('rocket', 'local', true)); // Blue: W A S D, Orange: controller, as one is connected
  assert.match(await frame.locator('.arc-keys').innerText(), /Blue[^]*J\s+Jump[^]*Orange[^]*A \/ ✕\s+Jump/);
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  await page.keyboard.down('d'); await frame.evaluate(() => { __pad.axes[0] = -1; });
  await frame.waitForFunction(() => Arcade.app.run.play.state[16] > 110 && Arcade.app.run.play.state[32] < 290);
  await page.keyboard.up('d');
  assert.deepEqual(errors, []);
});

test('two friends share one match of rocket football, football and penalties', async (t) => {
  const { page, errors } = await open(t);
  const a = await cafe(page), other = await page.context().newPage();
  other.on('pageerror', (e) => errors.push(e.message));
  await other.goto(page.url());
  await other.waitForFunction(() => { try { return Boolean(Store.data && SupabaseSync.client); } catch { return false; } });
  const b = await cafe(other);
  for (const [f, g, name] of [[a, b, 'Omar'], [b, a, 'Mona']]) { const id = await g.evaluate(() => tabId); await f.evaluate(([id, name]) => { p2pRoom.code = 'ROOM2'; state.friends = [{ id, name, status: 'present' }]; }, [id, name]); }
  await a.evaluate(() => Arcade.show());
  for (const game of ['rocket', 'soccer', 'penalty']) {
    await page.bringToFront();
    await a.click(`[data-arc=ask][data-game=${game}]`);
    await a.click('[data-arc=send]');
    await b.click('#cafe-floating-challenge [data-challenge-action=accept]');
    for (const f of [a, b]) await f.waitForFunction((game) => Arcade.app?.game?.id === game && Arcade.app.run?.play.state[0] === 1, game);
    // What Mona presses on the second device happens on the first
    await other.bringToFront();
    const where = { rocket: 32, soccer: null, penalty: 10 }[game]; // her car, or where her keeper stands
    const from = await a.evaluate((w) => { const S = Arcade.app.run.play.state; return S[w ?? 32 + (S[19] - 1) * 8]; }, where);
    await b.evaluate(() => { Arcade.app.keys.left = true; });
    if (game === 'soccer') await a.waitForFunction(() => { const S = Arcade.app.run.play.state; return S[32 + (S[19] - 1) * 8 + 2] < -40; }); // her player runs left
    else await a.waitForFunction(([w, from]) => Arcade.app.run.play.state[w] < from, [where, from]);
    await b.evaluate(() => { Arcade.app.keys.left = false; });
    // The first device keeps the score; the match ends the same on both
    await a.evaluate((game) => { const S = Arcade.app.run.play.state; S[3] = 1; S[4] = 2; if (game === 'penalty') { S[8] = 9; S[0] = 2; S[1] = 0.05; } else { S[2] = 0.05; if (game === 'soccer') S[18 - 4] = 1; } }, game);
    await a.waitForFunction(() => document.querySelector('.arc-over h3')?.textContent === 'Omar won', null, { timeout: 15000 });
    await b.waitForFunction(() => document.querySelector('.arc-over h3')?.textContent === 'You won!');
    assert.match(await b.locator('.arc-over').innerText(), /You 2 · Mona 1/);
    assert.equal(await a.evaluate((g) => state.arcade?.[g], game), undefined, 'goals against a friend are not a ranking score');
    for (const f of [a, b]) await f.evaluate(() => Arcade.app.menu());
  }
  assert.deepEqual(errors, []);
});

test('every game says what to press, for touch, keyboard and controller', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  // The same card for every game, with a list for each way to play
  for (const id of await frame.evaluate(() => HonestArcade.GAMES.map((g) => g.id))) {
    await frame.evaluate((id) => Arcade.app.solo(id), id);
    for (const dev of ['touch', 'pad', 'keys']) {
      await frame.click(`.arc-how [data-dev=${dev}]`);
      assert.ok(await frame.locator('.arc-how li kbd').count() > 0, `${id} ${dev}`);
    }
    assert.ok(await frame.locator('.arc-keys kbd').count() > 0, id);
  }
  // Only the buttons a game needs
  const buttons = (id) => frame.evaluate((id) => { Arcade.app.solo(id); return [...document.querySelectorAll('.arc-stage i[data-k]')].map((b) => b.dataset.k).sort().join(' '); }, id);
  assert.equal(await buttons('flight'), 'a');
  assert.equal(await buttons('maze'), 'down left right up');
  assert.equal(await buttons('circus'), 'a left right');
  assert.equal(await buttons('soccer'), 'a b c d down left right up');
  // The card asks before every game, remembers the last answer, and playing again does not ask
  await frame.evaluate(() => Arcade.app.solo('maze'));
  await frame.click('.arc-how [data-dev=touch]');
  await frame.click('[data-arc=begin]');
  assert.ok(await frame.locator('.arc-pad').isVisible());
  await page.keyboard.press('p'); await frame.click('[data-arc=again]');
  assert.ok(await frame.evaluate(() => Boolean(Arcade.app.run)));
  await frame.evaluate(() => Arcade.close()); await frame.evaluate(() => Arcade.show());
  await frame.evaluate(() => Arcade.app.solo('maze'));
  assert.equal(await frame.locator('.arc-how [aria-pressed=true]').innerText(), 'Touch');
  // Football: the words follow the ball; sprint runs faster; the long ball leaves the foot; another player by hand
  await frame.evaluate(() => { Arcade.app.solo('soccer', 'bot'); });
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  assert.equal(await frame.locator('.arc-ab [data-k=a]').innerText(), 'Pass');
  const r = await frame.evaluate(() => {
    const G = HonestArcade.GAMES.find((g) => g.id === 'soccer'), run = (keys, n) => { const m = new HonestArcade.Run(G, { seed: 3, mode: 'local' }); while (m.play.state[0] !== 1) m.step({}); for (let i = 0; i < n; i++) m.step(keys(i)); return m.play.state; };
    const x = (S) => S[32 + 3 * 8], far = run(() => ({ right: true, d: true }), 30), slow = run(() => ({ right: true }), 30), long = run((i) => ({ c: i === 5 }), 9);
    const sw = new HonestArcade.Run(G, { seed: 3, mode: 'local' }); while (sw.play.state[0] !== 1) sw.step({}); sw.play.state[14] = 10; const a = sw.play.state[18]; sw.step({}); sw.step({ c: true }); return [x(far) > x(slow) + 3, long[14], long[13] > 0, a !== sw.play.state[18]];
  });
  assert.deepEqual(r, [true, 0, true, true]);
  await frame.evaluate(() => { const S = Arcade.app.run.play.state; S[14] = 10; S[25] = 0; });
  await frame.waitForFunction(() => document.querySelector('.arc-ab [data-k=a]').textContent === 'Tackle');
  // Rocket football: one button flips, one turns the car round
  assert.deepEqual(await frame.evaluate(() => { const m = new HonestArcade.Run(HonestArcade.GAMES.find((g) => g.id === 'rocket'), { seed: 3, mode: 'local' }), S = m.play.state; while (S[0] !== 1) m.step({}); m.step({ d: true }); const face = S[22]; m.step({}); m.step({ c: true }); return [face, S[26] > 0, S[23]]; }), [-1, true, 0]);
  assert.deepEqual(errors, []);
});

test('only what was chosen plays, and the keys on the screen never change by themselves', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  // Something that looks like a controller, leans to a side and holds a button
  await frame.evaluate(async () => { window.__pad = { index: 0, id: 'Ghost', connected: true, axes: [-0.7, 0.6], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 7, value: i === 7 ? 1 : 0 })) }; navigator.getGamepads = () => [__pad]; await Arcade.show(); Arcade.app.solo('soccer'); });
  await frame.click('.arc-how [data-dev=keys]');
  await frame.click('[data-arc=mode][data-mode=bot]');
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  const line = () => frame.locator('.arc-keys').innerText(), press = async (i) => { for (const on of [true, false]) { await frame.evaluate(([i, on]) => { __pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, [i, on]); await page.waitForTimeout(100); } };
  const first = await line();
  assert.match(first, /W A S D\s+Run\s+J\s+Pass \/ Tackle\s+K\s+Shoot \/ Slide\s+H\s+Long ball \/ Switch\s+L\s+Sprint/);
  const now = () => frame.evaluate(() => { const i = Arcade.app.input(); return Object.keys(i).filter((k) => i[k]); });
  assert.deepEqual(await now(), []);
  for (const k of ['a', 'j', 'k']) { await page.keyboard.press(k, { delay: 60 }); assert.equal(await line(), first, `after ${k}`); }
  await press(0); await press(1);
  assert.equal(await line(), first, 'a controller changes nothing when the keyboard was chosen');
  assert.deepEqual(await now(), []);
  // Choosing the controller in the pause card
  await page.keyboard.press('p');
  await frame.click('.arc-how [data-dev=pad]');
  await frame.click('.arc-over [data-arc=pause]');
  await frame.evaluate(() => { __pad.axes = [0, 0]; __pad.buttons[7] = { pressed: false, value: 0 }; });
  const second = await line();
  assert.match(second, /Left stick\s+Run/);
  await page.keyboard.down('j'); assert.deepEqual(await now(), ['a'], 'a keyboard is never dead'); await page.keyboard.up('j'); assert.deepEqual(await now(), []);
  await frame.evaluate(() => { __pad.axes = [1, 0]; }); assert.deepEqual(await now(), ['right']);
  assert.equal(await line(), second);
  assert.deepEqual(errors, []);
});

// Reads the line under the screen, presses what is written there, and looks whether the match got it
const KEY = { J: 16, K: 32, H: 64, L: 128 }, BESIDE = { '< ,': ['Comma', 16], '> .': ['Period', 32], '? /': ['Slash', 64], Enter: ['Enter', 128] }, CODES = { '←': ['ArrowLeft', 1], '→': ['ArrowRight', 2], '↑': ['ArrowUp', 4], '↓': ['ArrowDown', 8] };
async function pressAllWritten(page, frame, row, host, who, bot) {
  const chips = await frame.evaluate((row) => { const el = document.querySelector('.arc-keys'), at = row === null ? el : el.children[row]; return [...at.querySelectorAll('span')].filter((s) => s.querySelector('kbd')).map((s) => s.querySelector('kbd').textContent.trim()); }, row);
  const keys = [];
  chips.filter((c) => c !== 'P').forEach((c, n) => {
    if (n === 0) (c.includes('W') ? [['KeyA', 1], ['KeyD', 2], ['KeyW', 4], ['KeyS', 8]] : c.split(/\s+/).map((k) => CODES[k])).forEach((k) => keys.push(k));
    else keys.push(BESIDE[c] || [`Key${c}`, KEY[c]]);
  });
  assert.equal(keys.length, 8, chips.join());
  for (const [code, bit] of keys) {
    await host.evaluate(() => { const run = Arcade.app.run; if (run.spy) return; run.spy = true; run.bits = [-1, -1]; const step = run.step.bind(run); run.step = (...a) => { step(...a); const S = run.play.state, r = Arcade.app.game.id === 'rocket'; run.bits = [0, 1].map((i) => (r ? S[16 + i * 16 + 13] : S[22 + i])); }; });
    await page.keyboard.down(code);
    await host.waitForFunction(([bit, who, bot]) => Arcade.app.run.bits[who] === bit && (bot || Arcade.app.run.bits[1 - who] === 0), [bit, who, bot], { timeout: 4000, polling: 15 }).catch(() => { throw new Error(`${code} did not arrive for player ${who}`); });
    await page.keyboard.up(code);
    await host.waitForFunction((who) => Arcade.app.run.bits[who] === 0, who, { timeout: 4000, polling: 15 });
  }
}

test('football and rocket: every key that is written works, alone, for two here and for two online', async (t) => {
  const { page, errors } = await open(t);
  const a = await cafe(page);
  await a.evaluate(() => Arcade.show());
  for (const game of ['soccer', 'rocket']) {
    // Alone: W A S D with J K H L
    await a.evaluate((g) => Arcade.app.solo(g, 'bot'), game);
    await a.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
    await pressAllWritten(page, a, null, a, 0, true);
    // Two on this device: both choose
    await a.evaluate((g) => Arcade.app.solo(g, 'local'), game);
    await a.click('[data-arc=begin]');
    await a.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
    for (const who of [0, 1]) await pressAllWritten(page, a, who, a, who);
  }
  // Online: Mona presses on her device, the match on Omar's device gets it
  const other = await page.context().newPage();
  other.on('pageerror', (e) => errors.push(e.message));
  await other.goto(page.url());
  await other.waitForFunction(() => { try { return Boolean(Store.data && SupabaseSync.client); } catch { return false; } });
  const b = await cafe(other);
  for (const [f, g, name] of [[a, b, 'Omar'], [b, a, 'Mona']]) { const id = await g.evaluate(() => tabId); await f.evaluate(([id, name]) => { p2pRoom.code = 'ROOM2'; state.friends = [{ id, name, status: 'present' }]; }, [id, name]); }
  for (const game of ['soccer', 'rocket']) {
    await page.bringToFront(); await a.evaluate(() => Arcade.app.menu());
    await a.click(`[data-arc=ask][data-game=${game}]`); await a.click('[data-arc=send]');
    await b.click('#cafe-floating-challenge [data-challenge-action=accept]');
    for (const f of [a, b]) await f.waitForFunction((game) => Arcade.app?.game?.id === game && Arcade.app.run?.play.state[0] === 1, game);
    await pressAllWritten(page, a, null, a, 0);
    await other.bringToFront();
    await pressAllWritten(other, b, null, a, 1);
  }
  assert.deepEqual(errors, []);
});

test('before a game: B on the controller stays on the card, and a tablet with a keyboard shows the keys', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(async () => { window.__pad = { index: 0, id: 'Xbox', mapping: 'standard', connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [__pad]; await Arcade.show(); Arcade.app.device('touch'); Arcade.app.solo('rocket'); });
  await page.keyboard.press('ArrowRight');
  assert.equal(await frame.locator('.arc-how [aria-pressed=true]').innerText(), 'Keyboard');
  assert.match(await frame.locator('.arc-keys').innerText(), /K\s+Rocket/);
  await frame.click('.arc-how [data-dev=pad]');
  assert.match(await frame.locator('.arc-how').innerText(), /press any button/);
  await page.waitForTimeout(150);
  for (const on of [true, false]) { await frame.evaluate((on) => { __pad.buttons[1] = { pressed: on, value: Number(on) }; }, on); await page.waitForTimeout(150); }
  assert.doesNotMatch(await frame.locator('.arc-how').innerText(), /press any button/);
  // And B is the rocket, as written
  await frame.click('[data-arc=mode][data-mode=bot]');
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  await frame.evaluate(() => { __pad.buttons[1] = { pressed: true, value: 1 }; });
  await frame.waitForFunction(() => Arcade.app.run.play.state[16 + 13] === 32);
  assert.deepEqual(errors, []);
});

test('football: every pass ends at a player and every shot goes to the goal, whatever is pressed', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  const ends = await frame.evaluate(() => {
    const G = HonestArcade.GAMES.find((g) => g.id === 'soccer'), out = { player: 0, shot: 0, lost: 0 }; let x = 7; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let g = 1; g <= 12; g++) {
      const run = new HonestArcade.Run(G, { seed: g, mode: 'local' }), S = run.play.state, keys = [{}, {}]; let open = '', wait = 0;
      for (let n = 0; n < 7000 && S[0] !== 3; n++) {
        if (n % 12 === 0) for (const i of [0, 1]) keys[i] = { left: rnd() < 0.35, right: rnd() < 0.35, up: rnd() < 0.3, down: rnd() < 0.3, a: rnd() < 0.15, b: rnd() < 0.2, c: rnd() < 0.12, d: rnd() < 0.3 };
        run.step(keys[0], keys[1]);
        const e = S[6], had = open; if (open && (wait++ > 300 || S[0] === 4)) { out.lost++; open = ''; } // out of play, or nobody got it
        else if (open && (S[14] || S[0] === 2 || e & 48)) { out[open]++; open = ''; } // somebody has it, a goal, a save or a block
        if (!open && !S[14] && !(had && e & 48) && e & 6) { open = e & 2 ? 'player' : 'shot'; wait = 0; }
        else if (open && e & 64) open = ''; // the post
      }
    }
    return out;
  });
  assert.equal(ends.lost, 0, JSON.stringify(ends));
  assert.ok(ends.player > 100 && ends.shot > 30, JSON.stringify(ends));
  assert.deepEqual(errors, []);
});

test('football and penalties: whole matches end, and the buttons do what they say', async (t) => {
  const { page, errors } = await open(t);
  const frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  // A person who stands still loses twice and the game is over
  for (const id of ['soccer', 'penalty']) {
    const end = await frame.evaluate((id) => { const run = new HonestArcade.Run(HonestArcade.GAMES.find((g) => g.id === id), { seed: 5, mode: 'bot' }); let n = 0; while (!run.over && n < 60 * 900) { run.step({}); n++; } return [run.over, run.g.lives, run.play.state.every(Number.isFinite)]; }, id);
    assert.deepEqual(end, [true, 0, true], id);
  }
  // Football: hold B and let go: a shot. A: a pass
  await frame.evaluate(() => Arcade.app.solo('soccer', 'local', true));
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  assert.equal(await frame.evaluate(() => Arcade.app.run.play.state[14]), 4, 'blue kicks off');
  await page.keyboard.press('j', { delay: 60 });
  await frame.waitForFunction(() => Arcade.app.run.play.state[14] !== 4);
  // Penalties: choose left, hold for power, let go
  await frame.evaluate(() => Arcade.app.solo('penalty', 'local', true));
  await frame.waitForFunction(() => Arcade.app.run.play.state[0] === 1);
  await page.keyboard.press('a', { delay: 60 });
  await page.keyboard.press('ArrowRight', { delay: 60 });
  assert.deepEqual(await frame.evaluate(() => [...Arcade.app.run.play.state.slice(9, 11)]), [3, 5]);
  await page.keyboard.down('j'); await frame.waitForFunction(() => Arcade.app.run.play.state[12] > 0.4); await page.keyboard.up('j');
  await frame.waitForFunction(() => Arcade.app.run.play.state[8] === 1 && Arcade.app.run.play.state[0] === 1, null, { timeout: 15000 });
  assert.deepEqual(errors, []);
});

test('the trivia questions: enough for half a year, none twice, four different answers', () => {
  const file = readFileSync(new URL('../trivia.js', import.meta.url), 'utf8');
  const bank = new Function('window', `${file}; return window.HonestTriviaBank;`)({});
  assert.equal(bank.length, 5);
  const seen = new Set();
  bank.forEach((list) => {
    assert.ok(list.length >= 180, `${list.length} questions`);
    list.forEach((q) => { assert.equal(q.length, 5, q[0]); assert.equal(new Set(q.slice(1).map((x) => x.trim().toLowerCase())).size, 4, q[0]); assert.ok(q.every((x) => x.trim() === x && x), q[0]); assert.ok(!seen.has(q[0]), `twice: ${q[0]}`); seen.add(q[0]); });
  });
  assert.match(readFileSync(new URL('../arcade.js', import.meta.url), 'utf8'), new RegExp(`trivia\\.js\\?v=${createHash('sha256').update(file).digest('hex').slice(0, 8)}"`));
});

test('daily trivia: five questions, one try, points for speed, and a ranking for each question', async (t) => {
  const { page, errors } = await open(t);
  let frame = await cafe(page);
  await frame.evaluate(() => Arcade.show());
  await frame.click('[data-arc=trivia]');
  await frame.click('[data-arc=quizgo]');
  const right = () => frame.evaluate(() => Arcade.app.quizNow.q.right);
  // Quick and right with the keyboard, wrong with a click, then too late
  await page.keyboard.press(String((await right()) + 1));
  assert.match(await frame.locator('.arc-qsay').innerText(), /Right! \+(9\d|100)/);
  await page.keyboard.press('Enter');
  await frame.click(`[data-arc=answer][data-n="${((await right()) + 1) % 4}"]`);
  assert.match(await frame.locator('.arc-qsay').innerText(), /Not this time\. It is:/);
  assert.equal(await frame.locator('.arc-qs .is-right').count(), 1);
  await frame.click('[data-arc=quiznext]');
  // Leaving a question does not stop its clock
  await frame.evaluate(() => Arcade.close());
  await frame.evaluate(() => { const k = 'honest-arcade:trivia-guest', s = JSON.parse(localStorage.getItem(k)); s.at -= 10000; localStorage.setItem(k, JSON.stringify(s)); return Arcade.show(); });
  await frame.click('[data-arc=trivia]');
  assert.match(await frame.locator('.arc-qtop').innerText(), /3 of 5[^]*(10|9)s/);
  await frame.click(`[data-arc=answer][data-n="${await right()}"]`);
  assert.match(await frame.locator('.arc-qsay').innerText(), /Right! \+7\d/);
  await frame.click('[data-arc=quiznext]');
  await frame.evaluate(() => { Arcade.app.quizNow.s.at -= 20000; });
  await frame.waitForFunction(() => /Time is up/.test(document.querySelector('.arc-qsay').textContent));
  await frame.click('[data-arc=quiznext]');
  await frame.click(`[data-arc=answer][data-n="${await right()}"]`);
  await frame.click('[data-arc=quiznext]');
  const points = await frame.locator('.arc-qmine b').allInnerTexts();
  assert.equal(points[1], '0'); assert.equal(points[3], '0');
  assert.match(await frame.locator('.arc-quiz').innerText(), /Sign in today and your points join/);
  assert.ok(!(await page.evaluate(() => __calls.includes('hs_trivia'))), 'nothing is sent for a visitor');
  // No second try
  await frame.click('.arc-top [data-arc=menu]');
  assert.match(await frame.locator('.arc-daily').innerText(), /You got \d+ of 500 today/);
  // Signing in afterwards: the points come along, to the first account only
  await page.evaluate(async () => { await SupabaseSync.client.auth.signInWithPassword({ email: 'me@test', password: 'secret1' }); });
  await page.waitForFunction(() => FriendHub.ready());
  frame = await cafe(page);
  await page.evaluate(() => { window.__quiz = ({ p_day, p_points }) => ({ day: p_day, players: 2, mine: p_points && { place: 2, points: p_points, total: 240 }, top: [{ place: 1, name: '<img src=x onerror=boom()>', username: 'omar', points: [100, 90, 80, 0, 99], total: 369, me: false }, ...(p_points ? [{ place: 2, name: 'Me', username: 'me', points: p_points, total: 240, me: true }] : [])], all: { players: 9, mine: { place: 4, days: 3, total: 700 }, top: [{ place: 1, name: 'Omar', username: 'omar', days: 6, total: 2100, me: false }] } }); });
  await frame.evaluate(() => Arcade.show());
  await frame.click('[data-arc=trivia]');
  await frame.waitForSelector('.arc-quiz li.is-me');
  assert.deepEqual(await page.evaluate(() => __trivia.at(-1).p_points), points.map(Number));
  assert.equal(await page.evaluate(() => __trivia.at(-1).p_day), new Date().toISOString().slice(0, 10));
  assert.deepEqual(await frame.locator('.arc-quiz li').first().locator('.arc-qcells i').allInnerTexts(), ['100', '90', '80', '0', '99']);
  assert.equal(await frame.locator('.arc-quiz img').count(), 0, 'a name is only text');
  await frame.click('[data-tab=all]');
  assert.match(await frame.locator('.arc-quiz .arc-rank').innerText(), /9 players · you are number 4[^]*6 days\s*2100/);
  assert.equal(await frame.evaluate(() => JSON.parse(localStorage.getItem('honest-arcade:trivia-guest')).of), 1);
  // Tomorrow there are five others
  const texts = await frame.evaluate(() => [0, 1, 180].map((d) => Arcade.app.quizOf(Arcade.app.today() + d).map((q) => q.text)));
  assert.equal(new Set(texts.flat()).size, 15);
  assert.deepEqual(errors, []);
});

test('the weekly study leaderboard needs an account and counts timers only', async (t) => {
  const { page, errors } = await open(t);
  let frame = await cafe(page);
  assert.equal(await frame.locator('#leaderboard-btn-label').innerText(), 'Sign in to view the leaderboard');
  await frame.click('#open-leaderboard-btn');
  await page.waitForSelector('#auth-email-input');
  assert.ok(!(await page.evaluate(() => __calls.includes('hs_study_week'))));
  await page.evaluate(async () => { closeModal(); await SupabaseSync.client.auth.signInWithPassword({ email: 'me@test', password: 'secret1' }); });
  await page.waitForFunction(() => FriendHub.ready());
  frame = await cafe(page);
  await frame.waitForFunction(() => document.getElementById('leaderboard-btn-label')?.textContent === 'Leaderboard');
  await frame.click('#open-leaderboard-btn');
  await page.waitForFunction(() => /not switched on yet/.test(document.getElementById('study-ranks')?.innerText));
  await page.evaluate(() => {
    closeModal();
    const day = DateUtils.todayKey(), old = DateUtils.addDays(StudyRanks.week(), -1), one = (id, date, durationMinutes, o) => ({ id, date, durationMinutes, subjectId: 'x', createdAt: new Date().toISOString(), ...o });
    Store.data.studySessions = [one('a', day, 50, { sessionType: 'focus', focusRunId: 'r1' }), one('b', day, 25, { sessionType: 'focus', focusRunId: 'cafe_2' }), one('c', day, 600, { sessionType: 'manual' }), one('d', old, 90, { sessionType: 'focus', focusRunId: 'r3' })];
    window.__week = ({ p_week, p_minutes }) => ({ week: p_week, players: 30, mine: { place: 24, minutes: p_minutes }, top: [{ place: 1, name: '<img src=x>', username: 'omar', minutes: 1500, me: false }], last: [{ place: 1, name: 'Nour', minutes: 1200, me: false }] });
  });
  await frame.click('#open-leaderboard-btn');
  await page.waitForFunction(() => /30 students/.test(document.getElementById('study-ranks')?.innerText));
  assert.deepEqual(await page.evaluate(() => [__studied.p_minutes, new Date(__studied.p_week + 'T12:00').getDay()]), [75, 1]);
  const text = await page.locator('#study-ranks').innerText();
  assert.match(text, /@omar/); assert.match(text, /24\s*You/); assert.match(text, /Last week: 1\. Nour/);
  assert.equal(await page.locator('#study-ranks img').count(), 0);
  // More study time goes there without opening anything
  await page.evaluate(() => { closeModal(); Store.data.studySessions[0].durationMinutes = 60; StudyRanks.tick(); });
  assert.equal(await page.evaluate(() => __studied.p_minutes), 85);
  assert.deepEqual(errors, []);
});
