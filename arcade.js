// Honest Arcade: eight small games for the machine in the café. This file is loaded only when somebody opens the machine.
// The games are our own: classic ways to play, with our names, drawings and sounds.
(() => {
  "use strict";
  const W = 240, H = 180, K = 3, STEP = 1 / 60, TOP = 12;

  // ------------------------------------------------------------------ colours and pictures
  const PAL = { k: "#1b1622", w: "#fffaf0", g: "#4b464b", s: "#b9b2aa", o: "#e88f42", O: "#b75d20", r: "#d9483b", R: "#8c2a22", y: "#f2c14e", Y: "#c98e2b", b: "#4a7eb0", B: "#26406b",
    n: "#8a5834", N: "#4a2c1a", l: "#a9e0c2", e: "#5fb98c", E: "#2f6f4f", p: "#f0a0a8", c: "#f1e4cb", v: "#8f6bb5", t: "#e2b26b", m: "#9fd0f0", h: "#8a94a2", H: "#5c6675" };
  const GREENS = ["#12301d", "#33603a", "#83a94c", "#d3e48f"];
  let green = false;
  const greenOf = new Map();
  const tone = (c) => { // the old four-green screen
    if (!green || c[0] !== "#") return c;
    let v = greenOf.get(c);
    if (!v) {
      const n = parseInt(c.slice(1), 16), lum = 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
      greenOf.set(c, v = GREENS[lum < 62 ? 0 : lum < 122 ? 1 : lum < 196 ? 2 : 3]);
    }
    return v;
  };

  const ART = {
    cat1: ["..........D...D.", "..........DD.DD.", "T.........DFFFD.", "TT.......FFFFFFF", ".T.......FFkFFkF", ".T.......FFFFNFF", ".TFFFFFFFFFFFFF.", "..FFDDFFFFFLLL..", "..FFDDDFFFFFLF..", "..FFFDDFFFFFFF..", "..FF.FF..FF.FF..", "..F...F..F...F.."],
    cat2: ["..........D...D.", "..........DD.DD.", ".T........DFFFD.", ".T.......FFFFFFF", "TT.......FFkFFkF", "TT.......FFFFNFF", ".TFFFFFFFFFFFFF.", "..FFDDFFFFFLLL..", "..FFDDDFFFFFLF..", "..FFFDDFFFFFFF..", "...FFF....FFF...", "....FF.....FF..."],
    head: ["D.......D", "DD.....DD", "DFFFFFFFD", "FFFFFFFFF", "FkFFFFFkF", "FkFFFFFkF", "FFFFNFFFF", ".FFLLLFF.", "..FFFFF.."],
    scared: ["m.......m", "mm.....mm", "mmmmmmmmm", "mmmmmmmmm", "mwmmmmmwm", "mwmmmmmwm", "mmmmmmmmm", ".mwmwmwm.", "..mmmmm.."],
    mouse1: [".....pp..", "....pssp.", ".sssssss.", "sssssssks", "ssssssssp", "p.s...s.."],
    mouse2: [".....pp..", "....pssp.", ".sssssss.", "sssssssks", "ssssssssp", "p..s.s..."],
    bird1: ["......HH........", ".....HHHH.......", "....HHHHh..ee...", "...HHHHhh.eeee..", "hh.hHHhhhheewkoo", "hhhhhhhhhhhvee..", ".hhhhhhhhhhhv...", "...hhhhhhhhh....", ".....hhhhh......", "......r.r......."],
    bird2: ["................", "...........ee...", "..........eeee..", "hh..hhhhhheewkoo", "hhhhhhhhhhhvee..", ".hhhHHHhhhhhv...", "...hHHHHhhhh....", "....HHHhhhh.....", "....HHH.........", "....HH.r.r......"],
    cookie: ["...ttttt...", "..ttNtttt..", ".ttttttNtt.", ".tNtttttwt.", ".wttttNttt.", ".tttNttttt.", "..tttttNt..", "...ttttt..."],
    donut: ["...ppppp...", "..pwpppyp..", ".ppppppppp.", ".pyp...pwp.", ".ppp...ppp.", ".tppwpppyt.", "..ttttttt..", "...ttttt..."],
    cake: ["....rr.....", "....rr.....", "..wwwwwww..", ".wwwwwwwww.", ".wwppwppww.", "..vvvvvvv..", "..vhvhvhv..", "...vvvvv..."],
    eyes: ["w.w", "k.k"],
    cup: ["..w...w....", "...w.w.....", "...........", "eeeeeeee...", "eeeeeeeeee.", "elllllle.e.", "eeeeeeee.e.", "eeeeeeeee..", ".eeeeee....", "..eeee....."],
    apple: ["....n..", "..rnee.", ".rrrrr.", "rrwrrrr", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..r.r.."],
    banana: [".....n.", ".....yy", "....yyy", "...yyyy", "y.yyyyY", "yyyyyY.", ".yyyY..", "......."],
    orange: ["...ee..", "..oooo.", ".oowooo", ".owoooo", ".oooooO", ".ooooOO", "..oOOO.", "......."],
    egg: ["...www...", "..wwwww..", ".wwwwpww.", ".wpwwwww.", "wwwwwwwww", "wwwwpwwww", "wpwwwwwpw", ".wwwpwww.", "..wwwww.."],
    egg2: ["w..w...ww", "ww.ww.www", "wwwwwwwww", "wpwwwwwpw", ".wwwpwww.", "..wwwww.."],
    yarn: ["..rrr..", ".rRrRr.", "rRrRrRr", "rrRrRrr", "rRrRrRr", ".rRrRr.", "..rrr.."],
    board: ["bb..........bb", ".bbbbbbbbbbbb.", "...yy....yy..."],
    snail: ["......nnn...", ".....nYnYn..", "k.k.nYnnnYn.", "l.l.nYnYnYn.", "llllnYnnnYn.", "llllllnnnlll", ".lllllllllll"],
    toad: ["..kw..kw..", ".eeeeeeee.", "eeeeeeeeee", "eEeeeeeeEe", "eellllllee", "Ee.eeee.eE", "EE......EE"],
    crow1: ["....kk......", "....kkk.....", "....kkkk.kk.", "kk..kkkkkkwY", ".kkkkkkkkkk.", "..kkkkkkk...", "....k.k....."],
    crow2: ["............", ".........kk.", "kk.kkkkkkkwY", ".kkkkkkkkkk.", "..kkkkkkk...", "....kkk.....", "....kk......"],
    fire1: ["...r....", "..rr.r..", ".rorrr..", ".rooror.", "rooyoorr", "royyyoor", "royywyor", ".oywwyo.", ".nnnnnn.", "nNnnNnNn"],
    fire2: ["....r...", ".r.rr...", ".rrror..", ".roroor.", "rrooyoor", "rooyyyor", "roywyyor", ".oywwyo.", ".nnnnnn.", "nNnnNnNn"],
    stone: ["...ssss...", "..shhhhs..", ".shhhhhHs.", "shhHhhhhHs", "shhhhhHhHs", "shHhhhhhHs", "shhhhHhHHs", ".shhhhhHs.", "..sHHHHs..", "...ssss..."],
    cloud: ["......wwww......", "...wwwwwwwww....", ".wwwwwwwwwwwwww.", "wwwwwwwwwwwwwwww"],
    crate: ["NNNNNNNNNNNNNN", "NnnttttttttnnN", "NtnnttttttnntN", "NttnnttttnnttN", "NtttnnttnntttN", "NttttnnnnttttN", "NtttttnntttttN", "NttttnnnnttttN", "NtttnnttnntttN", "NttnnttttnnttN", "NtnnttttttnntN", "NnnnnnnnnnnnnN", "NNNNNNNNNNNNNN"],
    cheese: [".....yy..", "...yyyyy.", ".yyyyyyyy", "yyyYyyyyy", "yyyyyyYyy", "yYyyyyyyy", "yyyyyyyyy"],
    sugar: ["wwwwwwww", "wmwwwwmw", "wwwwwwww", "wwwmwwww", "wwwwwwww", "wmwwwmww", "ssssssss"],
  };
  const COATS = {
    r3d: { F: "w", D: "g", T: "g", L: "w", N: "p" }, tabby: { F: "o", D: "O", T: "O", L: "c", N: "p" },
    mohsen: { F: "w", D: "s", T: "w", L: "w", N: "p" }, grey: { F: "h", D: "H", T: "H", L: "s", N: "p" }, black: { F: "g", D: "k", T: "k", L: "s", N: "p" },
  };
  const shots = new Map();
  function sprite(name, coat) {
    const key = `${name}|${coat || ""}|${green}`;
    let c = shots.get(key);
    if (c) return c;
    const rows = ART[name], map = COATS[coat] || {};
    c = document.createElement("canvas"); c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length;
    const x = c.getContext("2d");
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const color = PAL[map[ch] || ch]; if (ch !== "." && color) { x.fillStyle = tone(color); x.fillRect(i, j, 1, 1); } }));
    shots.set(key, c);
    return c;
  }

  // What a game draws with. Places are in the 240 x 180 picture of the old screen.
  function pen(ctx) {
    const p = {
      rect(x, y, w, h, c) { ctx.fillStyle = tone(c); ctx.fillRect(Math.round(x * K) / K, Math.round(y * K) / K, w, h); },
      circle(x, y, r, c, line = 0) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (line) { ctx.lineWidth = line; ctx.strokeStyle = tone(c); ctx.stroke(); } else { ctx.fillStyle = tone(c); ctx.fill(); } },
      oval(x, y, rx, ry, c, line = 0, a = 0, b = 7) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, a, b); if (line) { ctx.lineWidth = line; ctx.strokeStyle = tone(c); ctx.stroke(); } else { ctx.fillStyle = tone(c); ctx.fill(); } },
      pic(name, x, y, o = {}) { // x, y: the middle of its feet
        const s = sprite(name, o.coat), k = o.scale || 1, w = s.width * k, h = s.height * k;
        ctx.save(); ctx.translate(Math.round(x * K) / K, Math.round(y * K) / K);
        if (o.turn) { ctx.translate(0, -h / 2); ctx.rotate(o.turn); ctx.translate(0, h / 2); }
        if (o.flip) ctx.scale(-1, 1);
        ctx.drawImage(s, -w / 2, -h, w, h); ctx.restore();
      },
      text(str, x, y, c = "#fffaf0", size = 9, align = "left") { ctx.font = `700 ${size}px ui-monospace, Menlo, Consolas, monospace`; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillStyle = tone(c); ctx.fillText(str, x, y); },
      fade(a, c = "#0d0a12") { ctx.globalAlpha = a; p.rect(0, 0, W, H, c); ctx.globalAlpha = 1; },
    };
    return p;
  }

  const hash = (str) => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // One go at one game. It knows nothing about the page, so it can also be played by a test.
  class Run {
    constructor(game, o = {}) {
      const rnd = dice(o.seed ?? (Math.random() * 1e9) | 0);
      this.game = game; this.keys = {}; this.last = {}; this.over = false; this.t = 0; this.marks = [];
      const g = this.g = {
        score: 0, lives: o.duel ? game.duelLives || 3 : game.lives || 3, duel: Boolean(o.duel), from: o.from || 0, fromScore: o.fromScore || 0, level: 1, note: "", noteT: 0, attack: 0, incoming: 0,
        rnd, int: (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick: (l) => l[Math.floor(rnd() * l.length)],
        sfx: o.sfx || (() => {}), keep: o.keep || (() => {}),
        add: (n, x, y) => { g.score += n; if (x !== undefined) this.marks.push({ x, y, n, t: 0.7 }); },
        say: (text, secs = 1.6) => { g.note = text; g.noteT = secs; },
        // true: there is another life
        lose: () => { g.lives -= 1; g.sfx("lose"); if (g.lives <= 0) { this.over = true; return false; } return true; },
        end: () => { this.over = true; },
      };
      this.play = game.make(g);
    }
    step(keys) {
      if (this.over) return;
      const hit = {};
      for (const k in keys) hit[k] = Boolean(keys[k]) && !this.last[k];
      this.last = { ...keys };
      this.t += STEP;
      const g = this.g;
      if (g.noteT > 0) g.noteT -= STEP;
      this.marks = this.marks.filter((m) => (m.t -= STEP) > 0);
      this.play.step({ ...keys, hit });
    }
    draw(ctx) {
      const p = pen(ctx), g = this.g;
      ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      this.play.draw(p, ctx);
      this.marks.forEach((m) => p.text(`+${m.n}`, m.x, m.y - (0.7 - m.t) * 18, "#fffaf0", 8, "center"));
      ctx.restore();
      p.rect(0, 0, W, TOP, "#1b1622");
      p.text(String(g.score).padStart(5, "0"), 4, 9, "#f2c14e");
      if (this.play.info) p.text(this.play.info(), W / 2, 9, "#a9e0c2", 8, "center");
      if (this.game.lives !== 0) for (let i = 0; i < Math.min(5, g.lives); i++) p.rect(W - 9 - i * 8, 4, 5, 5, "#d9483b");
      if (g.noteT > 0) { const w = g.note.length * 6 + 14; p.rect(W / 2 - w / 2, 74, w, 17, "#1b1622"); p.text(g.note, W / 2, 86, "#fffaf0", 10, "center"); }
    }
  }

  // ------------------------------------------------------------------ the games
  const sky = (p, top, low, y = 110) => { p.rect(0, TOP, W, H, top); p.rect(0, y, W, H - y, low); };
  const town = (p, x, base, c, lamp) => { for (let i = -1; i < 9; i++) { const n = ((i + Math.floor(x / 36)) * 7919) % 5, bx = i * 36 - (x % 36), h = 26 + Math.abs(n) * 9; p.rect(bx, base - h, 30, h, c); for (let j = 0; j < 4; j++) p.rect(bx + 5 + (j % 2) * 12, base - h + 6 + (j >> 1) * 11, 5, 5, lamp); } };

  const GAMES = [
    { id: "cookies", name: "Cup vs Cookies", about: "The biscuits are coming down. Splash them.", help: "◀ ▶ move · A splash", like: "Space shooter", make(g) {
      let me = W / 2, shots = [], drops = [], foes, dir, pace, wait = 0, safe = 1.5, blocks, treat = null, treatT = 9, frame = 0;
      const wave = () => {
        foes = []; dir = 1; pace = 0;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) foes.push({ x: 28 + c * 20, y: 30 + r * 14 + Math.min(4, g.level - 1) * 6, kind: r === 0 ? "cake" : r < 2 ? "donut" : "cookie", pay: r === 0 ? 30 : r < 2 ? 20 : 10 });
        blocks = []; for (let b = 0; b < 4; b++) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if (!(j === 2 && (i === 2 || i === 3))) blocks.push({ x: 30 + b * 52 + i * 4, y: 136 + j * 4 });
      };
      wave();
      return {
        info: () => `Wave ${g.level}`,
        step(i) {
          frame += 1; safe = Math.max(0, safe - STEP); wait = Math.max(0, wait - STEP);
          me = clamp(me + ((i.right ? 1 : 0) - (i.left ? 1 : 0)) * 92 * STEP, 9, W - 9);
          if (i.a && !wait && shots.length < 3) { shots.push({ x: me - 1.5, y: 158 }); wait = 0.28; g.sfx("shoot"); }
          const left = foes.length, speed = (6 + (32 - left) * 1.05 + g.level * 4.5) * STEP;
          let edge = false;
          foes.forEach((f) => { f.x += dir * speed; if (f.x < 9 || f.x > W - 9) edge = true; });
          if (edge) { dir = -dir; foes.forEach((f) => { f.x += dir * speed * 2; f.y += 5; }); }
          pace += STEP;
          if (left && pace > Math.max(0.34, 1.35 - g.level * 0.14 - (32 - left) * 0.008)) { pace = 0; for (let n = g.level > 3 && g.rnd() < 0.4 ? 2 : 1; n; n--) { const f = g.pick(foes); drops.push({ x: f.x, y: f.y, v: Math.min(120, 54 + g.level * 8) }); } }
          treatT -= STEP;
          if (!treat && treatT < 0) { treat = { x: -14 }; treatT = 16; }
          if (treat && (treat.x += 48 * STEP) > W + 14) treat = null;
          const gone = new Set(), hitBlock = (s, r) => { const k = blocks.findIndex((b) => s.x > b.x - r && s.x < b.x + 4 + r && s.y > b.y - 2 && s.y < b.y + 5); if (k < 0) return false; blocks.splice(k, 1); return true; };
          shots = shots.filter((s) => {
            s.y -= 170 * STEP;
            if (treat && Math.abs(s.x - treat.x) < 9 && s.y < 28 && s.y > 14) { g.add(100, treat.x, 30); g.sfx("bonus"); treat = null; return false; }
            const f = foes.find((e) => !gone.has(e) && Math.abs(e.x - s.x) < 7 && s.y < e.y + 1 && s.y > e.y - 9);
            if (f) { gone.add(f); g.add(f.pay, f.x, f.y); g.sfx("hit"); return false; }
            return s.y > TOP && !hitBlock(s, 0.5);
          });
          foes = foes.filter((f) => !gone.has(f));
          let hurt = false;
          drops = drops.filter((d) => { d.y += d.v * STEP; if (!safe && Math.abs(d.x - me) < 7 && d.y > 157 && d.y < 169) { hurt = true; return false; } return d.y < H && !hitBlock(d, 0.5); });
          if (foes.some((f) => f.y > 154)) { hurt = true; foes.forEach((f) => { f.y -= 60; }); }
          if (hurt) { safe = 1.8; drops = []; g.lose(); }
          if (!foes.length) { g.level += 1; g.add(100); g.say(`Wave ${g.level}`); g.sfx("win"); drops = []; wave(); }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#10162c"); for (let i = 0; i < 26; i++) p.rect((i * i * 37 + i * 61) % W, 16 + ((i * i * 23 + i * 29) % 138), 1, 1, i % 3 ? "#4a5a8f" : "#fffaf0");
          p.rect(0, 170, W, 10, "#4a2c1a"); p.rect(0, 170, W, 2, "#8a5834");
          foes.forEach((f) => { p.pic(f.kind, f.x, f.y + (Math.floor(frame / 26) % 2)); p.pic("eyes", f.x, f.y - 2 + (Math.floor(frame / 26) % 2)); });
          blocks.forEach((b) => p.rect(b.x, b.y, 4, 4, "#f1e4cb"));
          shots.forEach((s) => p.rect(s.x - 1, s.y, 2, 6, "#a9e0c2")); drops.forEach((d) => p.rect(d.x - 1.5, d.y, 3, 3, "#f0a0a8"));
          if (treat) p.pic(frame % 16 < 8 ? "bird1" : "bird2", treat.x, 26);
          if (!safe || frame % 10 < 5) p.pic("cup", me, 170);
        },
        bot: () => { const f = foes[0], d = drops.find((x) => Math.abs(x.x - me) < 11 && x.y > 110), aim = foes.reduce((a, b) => (Math.abs(b.x - me) < Math.abs(a.x - me) ? b : a), f); return d ? { left: d.x > me, right: d.x <= me, a: true } : { left: aim && aim.x < me - 3, right: aim && aim.x > me + 3, a: true }; },
      };
    } },

    { id: "breaker", name: "Sweet Breaker", about: "Keep the bean in the air and break every sweet.", help: "◀ ▶ move the tray · A serve", like: "Brick breaker", make(g) {
      let x = W / 2, wide = 0, balls, bricks, gifts = [], stuck = true;
      // The tray gets a little shorter with every wall
      const COLORS = ["#d9483b", "#e88f42", "#f2c14e", "#5fb98c", "#4a7eb0", "#8f6bb5"];
      const half = () => Math.max(10, 18 - g.level) + (wide > 0 ? 8 : 0), serve = () => { balls = [{ x, y: 157, vx: 0, vy: 0 }]; stuck = true; };
      const wall = () => {
        bricks = []; const cut = g.int(0, 3);
        for (let r = 0; r < Math.min(7, 4 + g.level); r++) for (let c = 0; c < 10; c++) {
          if ((cut === 1 && (r + c) % 3 === 2) || (cut === 2 && (c === 4 || c === 5) && r > 1) || (cut === 3 && Math.abs(c - 4.5) + r > 7.5)) continue;
          bricks.push({ x: 10 + c * 22, y: 24 + r * 9, c: COLORS[r % 6], two: r < g.level - 1, gift: g.rnd() < 0.09 ? g.pick(["wide", "more"]) : "" });
        }
      };
      wall(); serve();
      return {
        info: () => `Tray ${g.level}`,
        step(i) {
          x = clamp(x + ((i.right ? 1 : 0) - (i.left ? 1 : 0)) * 175 * STEP, half() + 3, W - half() - 3); wide -= STEP;
          if (stuck) { balls[0].x = x; if (i.hit.a) { const s = Math.min(170, 98 + g.level * 12); balls[0].vx = s * (g.rnd() < 0.5 ? -0.42 : 0.42); balls[0].vy = -s * 0.9; stuck = false; g.sfx("jump"); } return; }
          balls = balls.filter((b) => {
            for (let k = 0; k < 2; k++) {
              b.x += b.vx * STEP / 2; b.y += b.vy * STEP / 2;
              if (b.x < 5) { b.x = 5; b.vx = Math.abs(b.vx); } if (b.x > W - 5) { b.x = W - 5; b.vx = -Math.abs(b.vx); } if (b.y < TOP + 4) { b.y = TOP + 4; b.vy = Math.abs(b.vy); }
              if (b.vy > 0 && b.y > 158 && b.y < 165 && Math.abs(b.x - x) < half() + 3) { const s = Math.min(200 + g.level * 8, Math.hypot(b.vx, b.vy) * 1.015), a = clamp((b.x - x) / half(), -1, 1) * 1.05; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = 158; g.sfx("tick"); }
              const n = bricks.findIndex((q) => b.x > q.x - 2 && b.x < q.x + 22 && b.y > q.y - 2 && b.y < q.y + 10);
              if (n >= 0) {
                const q = bricks[n], ox = Math.min(b.x - q.x + 2, q.x + 22 - b.x), oy = Math.min(b.y - q.y + 2, q.y + 10 - b.y);
                if (ox < oy) b.vx = b.x < q.x + 10 ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < q.y + 4 ? -Math.abs(b.vy) : Math.abs(b.vy);
                if (q.two) q.two = false; else { bricks.splice(n, 1); g.add(10 * g.level); if (q.gift) gifts.push({ x: q.x + 10, y: q.y, kind: q.gift }); }
                g.sfx("hit");
              }
            }
            return b.y < H + 6;
          });
          gifts = gifts.filter((q) => {
            q.y += 48 * STEP;
            if (q.y > 156 && q.y < 168 && Math.abs(q.x - x) < half() + 5) { g.sfx("bonus"); g.add(25, q.x, 150); if (q.kind === "wide") wide = 14; else { const b = balls[0]; if (b) balls.push({ x: b.x, y: b.y, vx: -b.vx || 40, vy: -Math.abs(b.vy) }, { x: b.x, y: b.y, vx: b.vx * 0.5, vy: -Math.abs(b.vy) }); } return false; }
            return q.y < H;
          });
          if (!balls.length && g.lose()) { gifts = []; serve(); }
          if (!bricks.length) { g.level += 1; g.add(200); g.say(`Tray ${g.level}`); g.sfx("win"); gifts = []; wall(); serve(); }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#241a33"); p.rect(0, TOP, 3, H, "#8a5834"); p.rect(W - 3, TOP, 3, H, "#8a5834");
          bricks.forEach((q) => { p.rect(q.x, q.y, 20, 7, q.c); p.rect(q.x, q.y, 20, 2, "#fffaf0"); if (q.two) p.rect(q.x + 2, q.y + 3, 16, 2, "#4a2c1a"); });
          gifts.forEach((q) => { p.pic("sugar", q.x, q.y + 6); p.text(q.kind === "wide" ? "↔" : "+", q.x, q.y + 5, "#1b1622", 7, "center"); });
          p.rect(x - half(), 162, half() * 2, 5, "#ad764f"); p.rect(x - half(), 162, half() * 2, 2, "#f0c391");
          balls.forEach((b) => { p.circle(b.x, b.y, 3.2, "#c98e2b"); p.circle(b.x - 0.8, b.y - 0.8, 1.2, "#fffaf0"); });
          if (stuck) p.text("A to serve", W / 2, 130, "#fffaf0", 10, "center");
        },
        bot: () => { const b = balls.filter((q) => q.vy > 0).sort((m, n) => n.y - m.y)[0] || balls[0], aim = b.x + Math.sin(b.y + g.score) * 9; return { a: stuck && Math.random() < 0.5, left: aim < x - 3, right: aim > x + 3 }; },
      };
    } },

    { id: "maze", name: "Crumb Run", about: "Eat every crumb. Cheese makes the cats run away.", help: "D-pad to turn", like: "Maze chase", make(g) {
      const T = 12, OX = 6, MAP = ["###################", "#o.......#.......o#", "#.##.###.#.###.##.#", "#.................#", "#.##.#.##_##.#.##.#", "#....#.#ccc#.#....#", "####.#.#####.#.####", "#....#.......#....#", "#.##.#.#####.#.##.#", "#..#.....P.....#..#", "##.#.#.#####.#.#.##", "#o...#.......#...o#", "###################"];
      const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, open = (c, r, cat) => { const t = MAP[r]?.[c]; return t !== undefined && t !== "#" && (cat || (t !== "_" && t !== "c")); };
      let food, me, cats, full = 1, clock = 0, fear = 0, chain = 0, want = null, still = 1.4, face = 1, frame = 0;
      const place = () => {
        me = { c: 9, r: 9, dir: null, p: 0 };
        cats = [["tabby", 9, 3], ["grey", 8, 5], ["black", 10, 5], ["mohsen", 9, 5]].slice(0, g.level > 2 ? 4 : 3).map(([coat, c, r], n) => ({ coat, c, r, dir: null, p: 0, n, wait: n * 3.2, home: [9, 5] })); fear = 0; still = 1.2;
      };
      const fill = () => { food = new Map(); MAP.forEach((row, r) => [...row].forEach((t, c) => { if (t === "." || t === "o") food.set(r * 19 + c, t); })); full = food.size; };
      const spot = (e) => ({ x: OX + (e.c + (e.dir ? e.dir[0] * e.p : 0)) * T + T / 2, y: TOP + 6 + (e.r + (e.dir ? e.dir[1] * e.p : 0)) * T + T / 2 });
      fill(); place();
      return {
        info: () => `Night ${g.level}`,
        step(i) {
          frame += 1;
          for (const k in DIRS) if (i.hit[k]) want = DIRS[k];
          if (still > 0) { still -= STEP; return; }
          fear = Math.max(0, fear - STEP); clock += STEP;
          if (me.dir && want && want[0] === -me.dir[0] && want[1] === -me.dir[1]) { me.c += me.dir[0]; me.r += me.dir[1]; me.dir = want; me.p = 1 - me.p; }
          const turn = () => { if (want && open(me.c + want[0], me.r + want[1])) me.dir = want; else if (me.dir && !open(me.c + me.dir[0], me.r + me.dir[1])) me.dir = null; };
          if (!me.dir) turn();
          if (me.dir) {
            if (me.dir[0]) face = me.dir[0];
            me.p += 5.6 * STEP;
            if (me.p >= 1) {
              me.c += me.dir[0]; me.r += me.dir[1]; me.p -= 1;
              const at = me.r * 19 + me.c, f = food.get(at);
              if (f) { food.delete(at); g.add(f === "o" ? 50 : 10); g.sfx(f === "o" ? "bonus" : "tick"); if (f === "o") { fear = Math.max(3, 7 - g.level * 0.6); chain = 0; } }
              turn(); if (!me.dir) me.p = 0;
            }
          }
          const m = spot(me);
          for (const k of cats) {
            if (k.wait > 0) { k.wait -= STEP; continue; }
            const pick = () => {
              const all = Object.values(DIRS).filter((d) => open(k.c + d[0], k.r + d[1], MAP[k.r][k.c] === "c" || MAP[k.r][k.c] === "_")), on = all.filter((d) => !k.dir || d[0] !== -k.dir[0] || d[1] !== -k.dir[1]), list = on.length ? on : all;
              if (MAP[k.r][k.c] === "c") return list.sort((a, b) => Math.hypot(k.c + a[0] - 9, k.r + a[1] - 3) - Math.hypot(k.c + b[0] - 9, k.r + b[1] - 3))[0];
              if (k.n === 2 && g.rnd() < 0.6) return g.pick(list);
              if (!fear && clock % 18 < 7 - g.level) { const [hx, hy] = [[17, 1], [1, 1], [17, 11], [1, 11]][k.n]; return list.sort((a, b) => Math.hypot(k.c + a[0] - hx, k.r + a[1] - hy) - Math.hypot(k.c + b[0] - hx, k.r + b[1] - hy))[0]; } // now and then they go home for a rest
              const ahead = k.n === 1 && me.dir ? 3 : 0, tx = me.c + (me.dir ? me.dir[0] : 0) * ahead, ty = me.r + (me.dir ? me.dir[1] : 0) * ahead, s = fear ? -1 : 1;
              return list.sort((a, b) => s * (Math.hypot(k.c + a[0] - tx, k.r + a[1] - ty) - Math.hypot(k.c + b[0] - tx, k.r + b[1] - ty)))[0];
            };
            if (!k.dir) k.dir = pick();
            k.p += (fear ? 2.9 : Math.min(5.45, 3.5 + g.level * 0.25 + (1 - food.size / full) * 0.7)) * STEP;
            if (k.p >= 1) { k.c += k.dir[0]; k.r += k.dir[1]; k.p -= 1; k.dir = pick(); }
            const q = spot(k);
            if (Math.hypot(q.x - m.x, q.y - m.y) < 7) {
              if (fear) { chain += 1; g.add(100 * 2 ** chain, q.x, q.y); g.sfx("win"); [k.c, k.r] = k.home; k.dir = null; k.p = 0; k.wait = 3; }
              else { if (g.lose()) { want = null; place(); } return; }
            }
          }
          if (!food.size) { g.level += 1; g.add(300); g.say(`Night ${g.level}`); g.sfx("win"); fill(); want = null; place(); }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#1a1410");
          MAP.forEach((row, r) => [...row].forEach((t, c) => { const x = OX + c * T, y = TOP + 6 + r * T; if (t === "#") { p.rect(x, y, T, T, "#8a5834"); p.rect(x, y, T, 2, "#c98e2b"); p.rect(x + 1, y + 6, T - 2, 1, "#4a2c1a"); } else if (t === "_") p.rect(x, y + 4, T, 2, "#f0a0a8"); }));
          food.forEach((f, at) => { const x = OX + (at % 19) * T + 6, y = TOP + 6 + Math.floor(at / 19) * T + 6; if (f === "o") { if (frame % 40 < 30) p.pic("cheese", x, y + 4); } else p.rect(x - 1, y - 1, 2, 2, "#e2b26b"); });
          const m = spot(me); p.pic(me.dir && frame % 12 < 6 ? "mouse2" : "mouse1", m.x, m.y + 4, { flip: face < 0, scale: 1.15 });
          cats.forEach((k) => { const q = spot(k); p.pic(fear && !(fear < 2 && frame % 16 < 8) ? "scared" : "head", q.x, q.y + 5, { coat: k.coat, scale: 1.15 }); });
          if (still > 0) p.text("Ready", W / 2, TOP + 6 + 7.8 * T, "#fffaf0", 9, "center");
        },
        map: MAP,
        bot: () => { // the nearest crumb it can reach before any cat does
          const flood = (from) => { const d = new Map(from), q = [...d.keys()]; for (let n = 0; n < q.length; n++) for (const k in DIRS) { const c = (q[n] % 19) + DIRS[k][0], r = Math.floor(q[n] / 19) + DIRS[k][1], at = r * 19 + c; if (open(c, r, true) && !d.has(at)) { d.set(at, d.get(q[n]) + 1); q.push(at); } } return d; };
          const danger = fear > 0.6 ? new Map() : flood(cats.filter((k) => k.wait <= 0.5).map((k) => [k.r * 19 + k.c, 0])), mine = new Map([[me.r * 19 + me.c, [0, null]]]), q = [me.r * 19 + me.c]; let run = null, room = -1;
          for (let n = 0; n < q.length; n++) {
            const [far, first] = mine.get(q[n]), gap = (danger.get(q[n]) ?? 99) - far;
            if (first && food.has(q[n]) && gap > 3) return { [first]: true };
            if (first && gap > room) { room = gap; run = first; }
            for (const k in DIRS) { const c = (q[n] % 19) + DIRS[k][0], r = Math.floor(q[n] / 19) + DIRS[k][1], at = r * 19 + c; if (open(c, r) && !mine.has(at) && (danger.get(at) ?? 99) > far + 2) { mine.set(at, [far + 1, first || k]); q.push(at); } }
          }
          return run ? { [run]: true } : {};
        },
      };
    } },

    { id: "stack", name: "Book Stack", about: "Fill a whole shelf and it is tidied away.", help: "◀ ▶ move · ▲ or A turn · ▼ faster · B drop", like: "Falling blocks", lives: 0, duelLives: 1, attacks: true, make(g) {
      const C = 8, R = 15, S = 11, X = 76, Y = 14, BOOKS = [
        { c: "#4a7eb0", m: ["##"] }, { c: "#e88f42", m: ["###"] }, { c: "#5fb98c", m: ["#.", "##"] }, { c: "#f2c14e", m: ["##", "##"] },
        { c: "#d9483b", m: ["##", "##", "#."] }, { c: "#8f6bb5", m: ["###", ".#."] }, { c: "#f0a0a8", m: ["#..", "###"] }, { c: "#9fd0f0", m: ["#.#", "###"] }, { c: "#a9e0c2", m: ["#"] }];
      const WEIGHT = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 5, 6, 6, 7, 8];
      const grid = Array.from({ length: R }, () => Array(C).fill(""));
      let now, next = g.pick(WEIGHT), fall = 0, side = 0, rows = 0, flash = 0;
      g.lives = 1;
      const cells = (q, x = q.x, y = q.y) => q.m.flatMap((row, j) => [...row].flatMap((t, i) => (t === "#" ? [[x + i, y + j]] : [])));
      const free = (q, x = q.x, y = q.y) => cells(q, x, y).every(([a, b]) => a >= 0 && a < C && b < R && (b < 0 || !grid[b][a]));
      const turned = (m) => Array.from({ length: m[0].length }, (_, i) => m.map((row) => row[i]).reverse().join(""));
      const deal = () => { const b = BOOKS[next]; next = g.pick(WEIGHT); now = { m: b.m, c: b.c, x: Math.floor((C - b.m[0].length) / 2), y: 0 }; if (!free(now)) { g.lives = 0; g.sfx("lose"); g.end(); } };
      const land = () => {
        cells(now).forEach(([a, b]) => { if (b >= 0) grid[b][a] = now.c; });
        const full = grid.filter((row) => row.every(Boolean)).length;
        if (full) {
          for (let r = R - 1; r >= 0; r--) if (grid[r].every(Boolean)) { grid.splice(r, 1); grid.unshift(Array(C).fill("")); r += 1; }
          rows += full; g.add([0, 40, 100, 250, 500][full] * Math.min(20, g.level), X + 44, 90); const was = g.level; g.level = 1 + Math.floor(rows / 6); if (g.level > was) g.say(`Level ${g.level}`); g.sfx(full > 1 ? "win" : "bonus"); flash = 0.15;
          if (full > 1) g.attack += full - 1;
        } else g.sfx("tick");
        while (g.incoming > 0 && !full) { g.incoming -= 1; const gap = g.int(0, C - 1); if (grid.shift().some(Boolean)) { g.lives = 0; g.end(); } grid.push(Array.from({ length: C }, (_, i) => (i === gap ? "" : "#4b464b"))); }
        deal();
      };
      deal();
      const book = (p, x, y, c) => { p.rect(x, y, S - 0.7, S - 0.7, c); p.rect(x, y, 2, S - 0.7, "#fffaf0"); p.rect(x + 4, y + 2.500, 5, 1, "#1b1622"); p.rect(x + 4, y + 7, 5, 1, "#1b1622"); };
      return {
        info: () => `Shelves ${rows}`,
        step(i) {
          flash = Math.max(0, flash - STEP);
          const d = (i.right ? 1 : 0) - (i.left ? 1 : 0);
          if (i.hit.left || i.hit.right) { side = -0.17; if (d && free(now, now.x + d)) now.x += d; } else if (d) { side += STEP; if (side > 0.055) { side = 0; if (free(now, now.x + d)) now.x += d; } }
          if (i.hit.up || i.hit.a) { const q = { ...now, m: turned(now.m) }; for (const k of [0, -1, 1, -2]) if (free(q, now.x + k)) { now = { ...q, x: now.x + k }; g.sfx("jump"); break; } }
          if (i.hit.b) { while (free(now, now.x, now.y + 1)) { now.y += 1; g.score += 1; } land(); return; }
          fall += STEP * (i.down ? 18 : 1) / (i.down ? 1 : Math.max(0.06, 0.72 * 0.86 ** (g.level - 1)));
          if (fall >= 1) { fall = 0; if (free(now, now.x, now.y + 1)) { now.y += 1; if (i.down) g.score += 1; } else land(); }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#3a2417"); for (let i = 0; i < 8; i++) p.rect(i * 32, TOP, 1, H, "#2c1a10");
          p.rect(X - 4, Y - 2, C * S + 8, R * S + 4, "#8a5834"); p.rect(X, Y, C * S, R * S, flash ? "#8a5834" : "#1f120b");
          for (let r = 1; r < R; r++) p.rect(X, Y + r * S - 0.6, C * S, 0.6, "#3a2417");
          grid.forEach((row, r) => row.forEach((c, a) => { if (c) book(p, X + a * S, Y + r * S, c); }));
          let y = now.y; while (free(now, now.x, y + 1)) y += 1;
          cells(now, now.x, y).forEach(([a, b]) => { p.rect(X + a * S + 1, Y + b * S + S - 2.500, S - 3, 1.500, now.c); });
          cells(now).forEach(([a, b]) => book(p, X + a * S, Y + b * S, now.c));
          p.text("Next", 190, 32, "#f1e4cb", 9); BOOKS[next].m.forEach((row, j) => [...row].forEach((t, i) => { if (t === "#") book(p, 190 + i * S, 38 + j * S, BOOKS[next].c); }));
          p.text(`Level ${g.level}`, 190, 100, "#f1e4cb", 9);
          if (g.incoming) p.text(`Dust +${g.incoming}`, 8, 100, "#f0a0a8", 9);
        },
        bot: () => { // tries every place and takes the flattest
          if (!now.goal) { let best = 1e9, m = now.m; for (let t = 0; t < 4; t++) { for (let x = 0; x <= C - m[0].length; x++) { const q = { m, x, y: now.y }; if (!free(q)) continue; let y = now.y; while (free(q, x, y + 1)) y += 1; const s = new Set(cells(q, x, y).map(([a, b]) => b * C + a)), on = (a, b) => grid[b][a] || s.has(b * C + a); let holes = 0, tall = 0, full = 0, bump = 0, was = null; for (let a = 0; a < C; a++) { let top = R; for (let b = 0; b < R; b++) { if (on(a, b)) top = Math.min(top, b); else if (b > top) holes += 1; } const h = R - top; tall += h; if (was !== null) bump += Math.abs(h - was); was = h; } for (let b = 0; b < R; b++) { let n = 0; for (let a = 0; a < C; a++) if (on(a, b)) n += 1; if (n === C) full += 1; } const cost = holes * 7 + tall * 0.5 + bump * 0.6 - full * 9; if (cost < best) { best = cost; now.goal = { t, x }; } } m = turned(m); } now.done = 0; }
          now.beat = !now.beat; if (!now.beat || !now.goal) return {};
          if (now.done < now.goal.t) { now.done += 1; return { a: true }; }
          return now.x < now.goal.x ? { right: true } : now.x > now.goal.x ? { left: true } : { b: true };
        },
      };
    } },

    { id: "boxes", name: "R3d's Boxes", about: "Push every box of beans onto its mark.", help: "D-pad to push · A undo · B start again", like: "Box puzzle", lives: 0, duelLives: 1, duelSecs: 180, make(g) {
      const LEVELS = [[5,"#######/#@.  ##/#  $$ #/# .   #/##    #/####  #/#######"],
        [7,"#######/#   .##/#  $ ##/#     #/##$  @#/##  . #/#######"],
        [9,"########/##  ####/##     #/# $    #/#@  ####/# .$####/##  ####/##. ####/########"],
        [11,"########/#. #####/#.   $ #/#    @ #/##   $ #/##    ##/##    ##/########"],
        [12,"#########/#####   #/#####$ .#/#   .   #/#.$ $@  #/#  ######/#########"],
        [14,"##########/#  #######/# .$  $  #/#      $ #/###@   ..#/##########"],
        [16,"##########/### @ ####/###   ####/# $$ # . #/#. $     #/#       .#/##########"],
        [16,"#########/#  ######/# .######/#.     ##/#  $ @$##/# $     #/##### . #/#########"],
        [16,"#########/#    ####/# $ $   #/#   @$  #/# .  ####/#. ######/# .######/#########"],
        [16,"########/#. . ###/# $@ ###/### $  #/###. $ #/### .$ #/########"],
        [17,"#########/######. #/######. #/#. $    #/#  $    #/##$     #/##    @##/#########"],
        [17,"##########/#     ####/# $$ .####/# $ $  . #/##   .@ .#/##########"],
        [18,"###########/# $    .  #/#  $ $  $ #/# .@.   ###/#.  #######/###########"],
        [19,"###########/#. @$.#####/# $   $   #/#  ##.    #/#####    ##/#####    ##/###########"],
        [20,"#########/######  #/# $ $@  #/#    $  #/#..  .###/#########"]];
      let n = clamp(g.duel ? 0 : g.from, 0, LEVELS.length - 1), wall, goals, boxes, me, w, h, past, moves, face = 1, rest = 0, done = 0, frame = 0;
      const load = () => {
        const rows = LEVELS[n][1].split("/"); w = rows[0].length; h = rows.length; wall = new Set(); goals = new Set(); boxes = new Set(); past = []; moves = 0; done = 0;
        rows.forEach((row, y) => [...row].forEach((t, x) => { const at = y * 20 + x; if (t === "#") wall.add(at); if (t === ".") goals.add(at); if (t === "$") boxes.add(at); if (t === "@") me = at; }));
        g.level = n + 1;
      };
      load(); g.lives = 1; if (!g.duel && n) g.score = g.fromScore;
      return {
        info: () => `Room ${n + 1}/${LEVELS.length}`,
        step(i) {
          frame += 1;
          if (done > 0) { done -= STEP; if (done <= 0) { if (n === LEVELS.length - 1) { g.say("All tidy!"); g.keep("boxesAt", 0); g.keep("boxesScore", 0); g.end(); return; } n += 1; if (!g.duel) { g.keep("boxesAt", n); g.keep("boxesScore", g.score); } load(); } return; }
          if (i.hit.b) { load(); g.sfx("tick"); return; }
          if (i.hit.a && past.length) { ({ me, boxes } = past.pop()); moves -= 1; return; }
          rest = Math.max(0, rest - STEP);
          const k = ["left", "right", "up", "down"].find((d) => i.hit[d]) || (rest ? null : ["left", "right", "up", "down"].find((d) => i[d]));
          if (!k) return;
          rest = i.hit[k] ? 0.24 : 0.13;
          const d = { left: -1, right: 1, up: -20, down: 20 }[k], to = me + d;
          if (k === "left") face = -1; if (k === "right") face = 1;
          if (wall.has(to) || (boxes.has(to) && (wall.has(to + d) || boxes.has(to + d)))) return;
          past.push({ me, boxes: new Set(boxes) }); if (past.length > 300) past.shift();
          if (boxes.has(to)) { boxes.delete(to); boxes.add(to + d); g.sfx(goals.has(to + d) ? "bonus" : "tick"); }
          me = to; moves += 1;
          if ([...goals].every((x) => boxes.has(x))) { const pay = 500 + 50 * n + Math.max(0, 300 - Math.max(0, moves - LEVELS[n][0] * 2) * 5); g.add(pay, W / 2, 70); g.sfx("win"); done = 1; }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#241a14"); const T = 16, ox = (W - w * T) / 2, oy = TOP + (H - TOP - 8 - h * T) / 2, at = (c) => [ox + (c % 20) * T, oy + Math.floor(c / 20) * T];
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = y * 20 + x; if (!wall.has(c)) { p.rect(ox + x * T, oy + y * T, T, T, (x + y) % 2 ? "#a97c50" : "#b58858"); } else if ([-1, 1, -20, 20, -21, 21, -19, 19].some((d) => { const m = c + d, mx = m % 20, my = Math.floor(m / 20); return mx >= 0 && mx < w && my >= 0 && my < h && !wall.has(m); })) { p.rect(ox + x * T, oy + y * T, T, T, "#5d3822"); p.rect(ox + x * T, oy + y * T, T, 3, "#8a5834"); } }
          goals.forEach((c) => { const [x, y] = at(c); p.circle(x + 8, y + 8, 5, "#d9483b", 2); p.circle(x + 8, y + 8, 1.8, "#d9483b"); });
          boxes.forEach((c) => { const [x, y] = at(c); p.pic("crate", x + 8, y + 15); if (goals.has(c)) p.rect(x + 5, y + 5, 6, 6, "#5fb98c"); });
          const [x, y] = at(me); p.pic(frame % 40 < 20 ? "cat1" : "cat2", x + 8, y + 14, { coat: "r3d", flip: face < 0 });
          p.text(`Moves ${moves}`, W / 2, H - 3, "#f1e4cb", 8, "center");
        },
        levels: LEVELS,
        bot: () => ({}),
      };
    } },

    { id: "flight", name: "Pigeon Flight", about: "One tap, one flap. Mind the coffee cups.", help: "A, ▲ or tap the screen to flap", like: "Tap to fly", lives: 1, duelLives: 3, make(g) {
      let speed = 62, y = 80, v = 0, pipes = [], x = 0, last = 88, started = false, safe = 0, spin = 0, frame = 0;
      const more = () => { while (!pipes.length || pipes.at(-1).x < x + W + 30) { const n = pipes.length ? pipes.at(-1).n + 1 : 0; last = clamp(last + g.int(-42, 42), 54, 126); pipes.push({ n, x: pipes.length ? pipes.at(-1).x + Math.max(92, 102 - n * 0.2) : x + 210, base: last, y: last, sway: n >= 20 && n % 2 ? Math.min(14, (n - 14) * 0.6) : 0, gap: Math.max(43, 66 - n * 0.45), done: false }); } };
      more();
      return {
        info: () => `Level ${g.level}`,
        step(i) {
          frame += 1; const flap = i.hit.a || i.hit.up || i.hit.b;
          if (!started) { if (flap) started = true; else { y = 80 + Math.sin(frame / 14) * 4; return; } }
          safe = Math.max(0, safe - STEP);
          if (flap) { v = -126; g.sfx("flap"); }
          v = Math.min(210, v + 400 * STEP); y += v * STEP; x += speed * STEP; if (y < TOP + 8) { y = TOP + 8; v = 0; }
          pipes.forEach((q) => { if (q.sway) q.y = q.base + Math.sin(frame / 38 + q.n) * q.sway; }); // later on the cups move
          const px = x + 60; let hit = y > 164;
          pipes.forEach((q) => { if (!q.done && px > q.x + 11) { q.done = true; g.add(1); g.sfx("tick"); speed = Math.min(98, 62 + g.score * 0.7); if (g.score % 10 === 0) { g.level = 1 + g.score / 10; g.say(`Level ${g.level}`); g.sfx("bonus"); } } if (Math.abs(px - q.x) < 16 && (y - 5 < q.y - q.gap / 2 || y + 4 > q.y + q.gap / 2)) hit = true; });
          pipes = pipes.filter((q) => q.x > x - 30); more();
          if (hit && !safe && g.lose()) { safe = 2.2; const q = pipes.find((k) => k.x > px - 16); y = q.y; v = -60; }
          else if (hit && y > 164) { y = 164; v = -120; }
          spin = clamp(v / 260, -0.45, 0.8);
        },
        draw(p) {
          sky(p, "#9fd0f0", "#d9edf7", 120); p.circle(196, 40, 13, "#fffaf0"); for (let i = 0; i < 4; i++) p.pic("cloud", ((i * 83 - x * 0.15) % 300 + 300) % 300 - 30, 40 + (i % 3) * 14, { scale: 1.6 });
          town(p, x * 0.35, 166, "#8fb0c9", "#d9edf7");
          pipes.forEach((q) => { const sx = q.x - x, up = q.y - q.gap / 2, down = q.y + q.gap / 2;
            const cup = (cy, flip) => { const c = "#fffaf0"; p.rect(sx - 11, cy, 22, 17, c); p.rect(sx + 6, cy, 5, 17, "#b9b2aa"); p.rect(sx - 11, cy + 5, 22, 6, "#d9483b"); p.rect(sx - 13, flip ? cy + 14 : cy, 26, 3, "#8a5834"); };
            for (let cy = up - 17; cy > TOP - 18; cy -= 17) cup(cy, true); for (let cy = down; cy < 168; cy += 17) cup(cy, false); });
          p.rect(0, 168, W, 12, "#8a5834"); p.rect(0, 168, W, 3, "#c98e2b"); for (let i = 0; i < 9; i++) p.rect(i * 32 - (x % 32), 171, 1, 9, "#4a2c1a");
          if (!safe || frame % 10 < 6) p.pic(v < 0 || (!started && frame % 20 < 10) ? "bird2" : "bird1", 60, y + 6, { turn: spin });
          if (!started) p.text("Tap to fly", W / 2, 120, "#1b1622", 11, "center");
        },
        bot: () => { const q = pipes.find((k) => k.x > x + 60 - 17); return { a: !started ? frame % 2 : y > q.y + 9 && v > 0 }; },
      };
    } },

    { id: "island", name: "R3d's Island", about: "Run, jump and eat fruit before you run out of energy. Eggs hide surprises.", help: "◀ ▶ run · A jump · B throw yarn", like: "Island adventure", make(g) {
      const G = 150; let me, cam, end, grounds, plats, fruit, eggs, foes, yarns, items, back, frame = 0, energy, armed = false, board = false, safe = 0, home = 40;
      const build = () => {
        grounds = [{ a: -60, b: 230 }]; plats = []; fruit = []; eggs = [{ x: 180, y: G }]; foes = []; items = []; back = [];
        end = 1700 + Math.min(4, g.level - 1) * 350; let x = 230, egg = 0; let hard = 1;
        const snack = (fx, fy) => fruit.push({ x: fx, y: fy, kind: g.pick(["apple", "banana", "orange"]) });
        const land = (len) => { grounds.push({ a: x, b: x + len }); x += len; };
        while (x < end) {
          const k = g.int(0, 6), s = x; hard = Math.min(9, g.level + (x / end) * 1.6); // harder towards the end of the beach, and on every new one
          if (k === 0) { const gap = g.int(28, Math.round(36 + Math.min(6, hard) * 3)); for (let i = 0; i < 3; i++) snack(x + gap * (i + 0.5) / 3, G - 44 - (i === 1 ? 8 : 0)); x += gap; land(110); }
          else if (k === 1) { land(170); foes.push({ kind: "snail", x: s + 120, y: G, vx: -10 - hard * 2 }); if (hard > 1) foes.push({ kind: "toad", x: s + 155, y: G, t: g.rnd() * 2 }); snack(s + 50, G - 6); snack(s + 80, G - 40); }
          else if (k === 2) { land(180); foes.push({ kind: "toad", x: s + 125, y: G, base: s + 125, t: g.rnd() * 2 }); snack(s + 60, G - 40); snack(s + 76, G - 44); }
          else if (k === 3) { land(180); foes.push({ kind: "crow", x: s + 190, y: G - 34, vx: -46 - hard * 4, base: G - 38, t: 0 }); if (hard > 1) foes.push({ kind: "snail", x: s + 150, y: G, vx: -9 }); snack(s + 90, G - 6); }
          else if (k === 4) { land(170); foes.push({ kind: "fire", x: s + 100, y: G }); if (hard > 1) foes.push({ kind: "crow", x: s + 230, y: G - 34, vx: -52, base: G - 36, t: 1 }); snack(s + 100, G - 46); if (hard > 2) snack(s + 130, G - 6); }
          else if (k === 5) { land(200); const px = s + 60; plats.push({ a: px, b: px + 52, y: G - 32 }); snack(px + 14, G - 38); snack(px + 38, G - 38); foes.push({ kind: "snail", x: s + 160, y: G, vx: -8 }); }
          else { land(210); if (hard > 1) foes.push({ kind: "stone", x: s + 260, y: G, vx: -72 - hard * 4 }); else snack(s + 110, G - 6); snack(s + 70, G - 42); }
          egg += 1; if (egg % 4 === 0) { eggs.push({ x: x + 30, y: G }); land(90); } else if (egg % 3 === 0) land(60);
        }
        end = x + 60; land(300); for (let i = 0; i < end / 90; i++) back.push({ x: i * 90 + g.int(0, 40), h: g.int(34, 62) });
      };
      const start = (x) => { me = { x, y: G, vx: 0, vy: 0, on: true, face: 1 }; cam = Math.max(0, x - 70); energy = 100; yarns = []; armed = false; board = false; safe = 1.6; };
      const fresh = () => { build(); home = 40; start(40); };
      fresh();
      const hurt = (all) => { if (safe && !all) return; if (board && !all) { board = false; safe = 1.4; g.sfx("lose"); me.vy = -120; return; } if (g.lose()) { foes = foes.filter((f) => f.x < home - 30 || f.x > home + 110); start(home); } };
      const floor = (x) => grounds.some((q) => x > q.a - 3 && x < q.b + 3);
      return {
        info: () => `Beach ${g.level}`,
        step(i) {
          frame += 1; safe = Math.max(0, safe - STEP); energy -= Math.min(9, 4.6 + g.level * 0.6) * STEP;
          if (energy <= 0) { hurt(true); return; }
          const d = (i.right ? 1 : 0) - (i.left ? 1 : 0), top = board ? 128 : 88, want = board ? 78 + d * 46 : d * top;
          me.vx += clamp(want - me.vx, -420 * STEP, 420 * STEP); if (d) me.face = d; if (board) me.face = 1;
          if (i.hit.a && (me.on || me.late > 0)) { me.vy = -238; me.on = false; me.late = 0; g.sfx("jump"); }
          if (!i.a && me.vy < -90) me.vy = -90;
          me.vy = Math.min(300, me.vy + 690 * STEP); const was = me.y; me.x = clamp(me.x + me.vx * STEP, cam + 6, end + 200); me.y += me.vy * STEP;
          const stood = me.on; me.on = false;
          if (me.vy >= 0) { if (was <= G + 1 && me.y >= G && floor(me.x)) { me.y = G; me.vy = 0; me.on = true; } for (const q of plats) if (me.x > q.a - 4 && me.x < q.b + 4 && was <= q.y + 1 && me.y >= q.y) { me.y = q.y; me.vy = 0; me.on = true; } }
          me.late = me.on ? 0.08 : stood && me.vy >= 0 ? 0.08 : Math.max(0, (me.late || 0) - STEP);
          if (me.y > H + 20) { hurt(true); return; }
          cam = Math.max(cam, me.x - 86);
          for (const c of [end * 0.33, end * 0.66]) if (me.x > c && home < c && me.on && me.y === G && floor(me.x - 14) && floor(me.x + 14)) { home = me.x; g.say("Saved"); }
          fruit = fruit.filter((f) => { if (Math.abs(f.x - me.x) < 11 && f.y > me.y - 20 && f.y - 8 < me.y + 2) { energy = Math.min(100, energy + 9); g.add(50, f.x - cam, f.y - 6); g.sfx("tick"); return false; } return true; });
          eggs = eggs.filter((e) => { if (Math.abs(e.x - me.x) < 13 && me.y > G - 14) { const kind = !armed ? "yarn" : !board && g.rnd() < 0.55 ? "board" : g.pick(["apple", "yarn", "board"]); items.push({ x: e.x + 16, y: G - 12, vy: -110, kind }); g.sfx("hit"); return false; } return true; });
          items = items.filter((q) => { q.vy += 400 * STEP; q.y = Math.min(G, q.y + q.vy * STEP); q.t = (q.t || 0) + STEP; if (q.t > 0.3 && Math.abs(q.x - me.x) < 12 && Math.abs(q.y - me.y) < 24) { g.sfx("bonus"); if (q.kind === "yarn") { armed = true; g.say("Yarn! Press B"); } else if (q.kind === "board") { board = true; g.say("Skateboard!"); } else energy = 100; g.add(100); return false; } return true; });
          if (i.hit.b && armed && yarns.length < 2) { yarns.push({ x: me.x + me.face * 8, y: me.y - 10, vx: me.face * 150 + me.vx * 0.5, vy: -70 }); g.sfx("shoot"); }
          foes.forEach((f) => {
            if (f.x > cam + W + 30 && f.kind !== "fire") return;
            if (f.kind === "snail") { f.x += f.vx * STEP; if (!floor(f.x + Math.sign(f.vx) * 8)) f.vx = -f.vx; }
            if (f.kind === "toad") { f.t += STEP; const t = f.t % 1.7; f.y = G - (t < 0.7 ? Math.sin((t / 0.7) * Math.PI) * 26 : 0); }
            if (f.kind === "crow") { f.t += STEP; f.x += f.vx * STEP; f.y = f.base + Math.sin(f.t * 3) * 15; }
            if (f.kind === "stone") { f.x += f.vx * STEP; if (!floor(f.x)) f.y += 140 * STEP; }
          });
          yarns = yarns.filter((q) => { q.vy += 330 * STEP; q.x += q.vx * STEP; q.y += q.vy * STEP; const f = foes.find((e) => e.kind !== "fire" && e.kind !== "stone" && Math.abs(e.x - q.x) < 10 && q.y > e.y - 14 && q.y < e.y + 4); if (f) { foes.splice(foes.indexOf(f), 1); g.add(100, f.x - cam, f.y - 10); g.sfx("hit"); return false; } return q.y < G && q.x > cam && q.x < cam + W; });
          foes = foes.filter((f) => f.x > cam - 40 && f.y < H + 20);
          if (foes.some((f) => Math.abs(f.x - me.x) < 10 && me.y > f.y - (f.kind === "fire" ? 8 : 7) && me.y - 11 < f.y)) { const l = g.level; hurt(false); if (g.lives <= 0 || l !== g.level) return; }
          if (me.x > end) { g.add(500 + Math.round(energy) * 5); g.level += 1; g.say(`Beach ${g.level}`); g.sfx("win"); fresh(); }
        },
        draw(p) {
          sky(p, "#8fd0ea", "#bfe6ee", 90); p.circle(200, 34, 11, "#f2c14e"); for (let i = 0; i < 4; i++) p.pic("cloud", ((i * 90 - cam * 0.12) % 330 + 330) % 330 - 30, 36 + (i % 2) * 14, { scale: 1.5 });
          p.rect(0, 118, W, H - 118, "#4a9fc4"); for (let i = 0; i < 12; i++) p.rect(((i * 29 - cam * 0.3) % 260 + 260) % 260 - 10, 122 + (i % 4) * 7, 9, 1, "#d9f0f7");
          back.forEach((b) => { const x = b.x - cam * 0.6; if (x < -30 || x > W + 30) return; p.rect(x - 2, G - b.h, 4, b.h, "#8a5834"); for (const [dx, dy, w] of [[-15, 2, 15], [0, 2, 15], [-11, -3, 11], [0, -3, 11], [-5, -7, 10]]) p.rect(x + dx, G - b.h + dy, w, 3, "#2f8f5f"); });
          grounds.forEach((q) => { const x = q.a - cam; if (x > W || q.b < cam) return; p.rect(x, G, q.b - q.a, 40, "#a86832"); p.rect(x, G, q.b - q.a, 4, "#5fb95f"); p.rect(x, G + 4, q.b - q.a, 1, "#2f6f3f"); });
          plats.forEach((q) => { p.rect(q.a - cam, q.y, q.b - q.a, 6, "#8a5834"); p.rect(q.a - cam, q.y, q.b - q.a, 2, "#e2b26b"); });
          const fx = end - cam; if (fx < W + 40) { p.rect(fx, G - 52, 3, 52, "#f1e4cb"); p.rect(fx + 3, G - 52, 22, 14, "#d9483b"); p.pic("head", fx + 14, G - 41, { coat: "mohsen" }); }
          fruit.forEach((f) => p.pic(f.kind, f.x - cam, f.y + Math.sin(frame / 12 + f.x) * 1.5)); eggs.forEach((e) => p.pic("egg", e.x - cam, e.y, { scale: 1.4 })); items.forEach((q) => p.pic(q.kind, q.x - cam, q.y));
          foes.forEach((f) => { const x = f.x - cam; if (f.kind === "fire") p.pic(frame % 14 < 7 ? "fire1" : "fire2", x, f.y, { scale: 1.3 }); else if (f.kind === "stone") p.pic("stone", x, f.y, { scale: 1.3, turn: f.x / 7 }); else if (f.kind === "crow") p.pic(frame % 16 < 8 ? "crow1" : "crow2", x, f.y, { flip: true, scale: 1.2 }); else p.pic(f.kind, x, f.y, { flip: f.kind === "snail" && f.vx > 0, scale: 1.1 }); });
          yarns.forEach((q) => p.pic("yarn", q.x - cam, q.y + 3, { turn: frame / 5 }));
          if (!safe || frame % 10 < 6) { if (board) p.pic("board", me.x - cam, me.y + 1); p.pic(!me.on || (Math.abs(me.vx) > 12 && !board && frame % 10 < 5) ? "cat2" : "cat1", me.x - cam, me.y - (board ? 2 : 0), { coat: "r3d", flip: me.face < 0, scale: 1.15 }); }
          p.rect(62, 16, 116, 7, "#1b1622"); p.rect(63, 17, clamp(energy, 0, 100) * 1.14, 5, energy > 30 ? "#5fb98c" : frame % 20 < 10 ? "#f2c14e" : "#d9483b");
          if (armed) p.pic("yarn", 188, 23);
        },
        at: () => ({ x: me.x, end, level: g.level }),
        bot: () => {
          const ahead = 26, pit = me.on && !floor(me.x + 14) , bad = foes.find((f) => f.x - me.x > 0 && f.x - me.x < ahead + (f.kind === "stone" || f.kind === "crow" ? 18 : 6) && f.y > me.y - 34 && f.kind !== "crow"), crow = foes.find((f) => f.kind === "crow" && Math.abs(f.x - me.x) < 60);
          return { right: !(crow && crow.y < me.y - 4 && crow.x - me.x < 34 && crow.x > me.x), a: Boolean((pit || bad) && me.on) || me.vy < 0, b: frame % 12 === 0 };
        },
      };
    } },

    { id: "circus", name: "Mohsen's Circus", about: "Three acts: rings of fire, the tightrope and the rolling balls.", help: "◀ ▶ move · A jump", like: "Circus acts", make(g) {
      const G = 156, ROPE = 104, ACTS = ["Rings of fire", "The tightrope", "Rolling balls"];
      let act = 0, lap = 0, me, cam, things, pots, len, bonus, frame = 0, wait, ball, party = 0;
      const base = () => (act === 1 ? ROPE : act === 2 ? G - 20 : G), speed = () => 1 + Math.min(1.2, lap * 0.2) + clamp((me.x - 40) / len, 0, 1) * 0.3; // faster towards the end of the act, and on every new show
      const begin = (from = 0) => { // after a fall he goes on from the last sign he passed
        me = { x: from + 40, y: base(), vy: 0, on: true, face: 1 }; cam = from; len = 980 + lap * 120; bonus = Math.max(1000, bonus || 0); things = []; pots = []; wait = 1; ball = null;
        if (act === 0) { for (let x = from + 210; x < len + 700; x += g.int(130, 164) - Math.min(30, lap * 8)) things.push({ x, small: g.rnd() < 0.25, bag: g.rnd() < 0.3 }); for (let x = from + 330; x < len - 60; x += g.int(230, 300)) pots.push(x); }
        if (act === 1) for (let x = from + 200; x < len * 2.6; x += g.int(100, 150) - Math.min(16, lap * 4)) things.push({ x, fast: g.rnd() < 0.12 + lap * 0.08 });
        if (act === 2) { ball = { x: from + 40 }; things.push(ball); for (let x = from + 116; x < len * 1.5; x += g.int(70, 92)) things.push({ x }); }
        g.say(ACTS[act]);
      };
      const open = () => { bonus = 5000; begin(); };
      open();
      const fall = () => { if (g.lose()) { const b = bonus; begin(Math.floor(Math.min(me.x, len - 1) / 200) * 200); bonus = Math.max(1000, b); } };
      return {
        info: () => `Act ${act + 1} · ${Math.max(0, Math.ceil((len - me.x) / 10))} m`,
        step(i) {
          frame += 1;
          if (party > 0) { party -= STEP; if (party <= 0) { act += 1; if (act > 2) { act = 0; lap += 1; g.level += 1; } open(); } return; }
          if (wait > 0) { wait -= STEP; return; }
          bonus = Math.max(0, bonus - 60 * STEP);
          const d = (i.right ? 1 : 0) - (i.left ? 1 : 0), roll = 22 * speed();
          if (d) me.face = d;
          if (i.hit.a && me.on) { me.vy = -224; me.on = false; me.push = d; g.sfx("jump"); ball = act === 2 ? null : ball; }
          const go = me.on ? d : me.push; me.x = Math.max(cam + 8, me.x + (go > 0 ? 66 : go < 0 ? -48 : 0) * STEP * (act === 2 && me.on ? 0.55 : 1));
          if (act === 0) things.forEach((t) => { t.x -= 26 * speed() * STEP; }); if (act === 1) things.forEach((t) => { t.x -= (t.fast ? 74 : 34) * speed() * STEP; }); if (act === 2) things.forEach((t) => { if (t !== ball) t.x -= roll * STEP; });
          if (!me.on) {
            me.vy += 660 * STEP; me.y += me.vy * STEP;
            if (me.vy > 0 && me.y >= base()) {
              if (act !== 2) { me.y = base(); me.vy = 0; me.on = true; }
              else { const t = things.find((q) => Math.abs(q.x - me.x) < 15); if (t) { if (t !== me.from) g.add(100, me.x - cam, me.y - 24); ball = me.from = t; me.x = t.x; me.y = base(); me.vy = 0; me.on = true; g.sfx("tick"); } else if (me.x > len) { me.y = base(); me.on = true; } else if (me.y > G) { fall(); return; } }
            }
          }
          if (act === 2 && ball && me.on) { me.x = Math.min(me.x, ...things.filter((q) => q !== ball && q.x > ball.x).map((q) => q.x - 23)); ball.x = me.x; if (ball.x < cam + 4) { fall(); return; } for (const q of things) if (q !== ball && q.x < ball.x && q.x > ball.x - 22) q.x = ball.x - 22; }
          if (act === 0) {
            for (const t of things) {
              const gone = t.x < me.x - 4;
              if (Math.abs(t.x - me.x) < 4) { const up = G - me.y; if (up < 15 || up > (t.small ? 44 : 60)) { fall(); return; } }
              if (gone && !t.paid) { t.paid = true; g.add(t.small ? 200 : 100, me.x - cam, me.y - 26); if (t.bag) { g.add(300); g.sfx("bonus"); } else g.sfx("tick"); }
            }
            if (pots.some((x) => Math.abs(x - me.x) < 9 && me.y > G - 11)) { fall(); return; }
          }
          if (act === 1) for (const t of things) { if (Math.abs(t.x - me.x) < 9 && me.y > ROPE - 8) { fall(); return; } if (t.x < me.x - 10 && !t.paid) { t.paid = true; g.add(t.fast ? 300 : 100, me.x - cam, me.y - 26); g.sfx("tick"); } }
          cam = Math.max(cam, me.x - 70); things = things.filter((t) => t.x > cam - 40 || t === ball);
          if (me.x > len && me.on) { me.y = base(); party = 1.6; g.add(Math.round(bonus / 10) * 10); g.say("Bravo!"); g.sfx("win"); }
        },
        draw(p) {
          p.rect(0, 0, W, H, "#3a1c3f"); for (let i = -1; i < 9; i++) { const x = i * 32 - ((cam * 0.4) % 32); p.rect(x, TOP, 16, 34, "#d9483b"); p.rect(x + 16, TOP, 16, 34, "#f1e4cb"); p.oval(x + 8, 46, 8, 5, "#d9483b"); p.oval(x + 24, 46, 8, 5, "#f1e4cb"); }
          for (let r = 0; r < 3; r++) for (let i = -1; i < 22; i++) { const x = i * 12 + (r % 2) * 6 - ((cam * 0.6) % 12); p.circle(x, 72 + r * 11, 4, ["#6d3f74", "#5c3463", "#7d4c83"][(i + r + 30) % 3]); }
          p.rect(0, G, W, 30, "#c98e4a"); p.rect(0, G, W, 3, "#e2b26b"); p.rect(0, 108, W, 5, "#26406b"); for (let i = -1; i < 9; i++) p.circle(i * 32 + 8 - (cam % 32), 110, 1.6, "#f2c14e");
          for (let m = 0; m <= len; m += 200) { const x = m - cam; if (x > -30 && x < W + 30) { p.rect(x - 11, G + 9, 24, 11, "#1b1622"); p.text(`${Math.round((len - m) / 10)}m`, x + 1, G + 17, "#f2c14e", 7, "center"); } }
          if (act === 1) { p.rect(0, ROPE, W, 2, "#f1e4cb"); for (let i = 0; i <= len; i += 330) p.rect(i - cam, ROPE, 4, G - ROPE, "#8a5834"); }
          const ex = len - cam; if (ex < W + 40) { p.rect(ex - 6, base(), 60, H, "#4a7eb0"); p.rect(ex - 6, base(), 60, 4, "#f2c14e"); p.pic("cake", ex + 36, base(), { scale: 1.6 }); }
          if (act === 0) { things.forEach((t) => { const x = t.x - cam; if (x < -20 || x > W + 20) return; const cy = G - (t.small ? 33 : 40), ry = t.small ? 19 : 26; p.oval(x, cy, 8, ry, "#d9483b", 4); p.oval(x, cy, 8, ry, frame % 12 < 6 ? "#f2c14e" : "#e88f42", 1.8); if (t.bag && !t.paid) p.pic("cheese", x, cy + 3); }); pots.forEach((x) => p.pic(frame % 14 < 7 ? "fire1" : "fire2", x - cam, G + 2, { scale: 1.3 })); }
          if (act === 1) things.forEach((t) => p.pic(frame % (t.fast ? 6 : 12) < (t.fast ? 3 : 6) ? "mouse1" : "mouse2", t.x - cam, ROPE, { flip: true, scale: 1.4 }));
          if (act === 2) things.forEach((t) => { const x = t.x - cam, a = t.x / 10; if (x < -20 || x > W + 20) return; p.circle(x, G - 10, 10, "#e88f42"); p.circle(x + Math.cos(a) * 5, G - 10 + Math.sin(a) * 5, 3, "#fffaf0"); p.circle(x - Math.cos(a) * 5, G - 10 - Math.sin(a) * 5, 3, "#4a7eb0"); });
          // the top half of the ring passes behind him, the front half before him
          p.pic(!me.on || frame % 12 < 6 ? "cat2" : "cat1", me.x - cam, me.y, { coat: "mohsen", flip: me.face < 0, scale: 1.25 });
          if (act === 0) things.forEach((t) => { const x = t.x - cam, cy = G - (t.small ? 33 : 40), ry = t.small ? 19 : 26; if (x > -20 && x < W + 20) p.oval(x, cy, 8, ry, "#d9483b", 3, -1.57, 1.57); });
          p.rect(0, 14, 74, 11, "#1b1622"); p.text(`Bonus ${Math.round(bonus / 10) * 10}`, 4, 22, "#fffaf0", 8);
        },
        at: () => ({ act, lap, x: me.x, len }),
        bot: () => {
          if (!me.on) return { right: true };
          if (act === 0) { const t = things.find((q) => q.x > me.x + 2), near = t && t.x - me.x < 30 && t.x - me.x > 14, pot = pots.find((x) => x > me.x && x - me.x < 20), stay = pots.some((x) => x - me.x > 18 && x - me.x < 34) && t && t.x - me.x < 105 && t.x - me.x > 24; return { right: Boolean(!stay || near), a: Boolean(near || pot) && frame % 2 === 0 }; }
          if (act === 1) { const t = things.filter((q) => q.x > me.x - 4).sort((a, b) => a.x - b.x)[0]; return { right: true, a: Boolean(t && t.x - me.x < (t.fast ? 46 : 34)) && frame % 2 === 0 }; }
          const t = things.filter((q) => q !== ball && q.x > me.x).sort((a, b) => a.x - b.x)[0], gap = t ? t.x - me.x : 99; return { right: gap > 40, a: gap < 62 && gap > 46 && frame % 2 === 0 || (gap <= 46 && frame % 2 === 0) };
        },
      };
    } },
  ];

  // ------------------------------------------------------------------ the machine: menu, screen, buttons and matches
  const CSS = `
  #arcade { position: fixed; inset: 0; z-index: 120; display: flex; padding: 10px; background: rgba(10, 6, 4, 0.82); font-family: Inter, system-ui, sans-serif; color: #f1e4cb; }
  #arcade * { box-sizing: border-box; } #arcade [hidden] { display: none !important; }
  .arc { margin: auto; width: min(980px, 100%); max-height: 100%; display: flex; flex-direction: column; min-height: 0; background: #2b3660; border: 3px solid #f2b45c; border-radius: 20px; box-shadow: 0 6px 0 #10162c; overflow: hidden; outline: none; }
  .arc.is-play { width: min(1240px, 100%); height: 100%; }
  .arc-top { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: #1b2240; flex: none; }
  .arc-top b { flex: 1; min-width: 0; font-size: 16px; letter-spacing: 0.02em; color: #ffd57e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .arc button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
  .arc .arc-b { min-height: 44px; min-width: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid #5c6ca8; background: #3b4880; font-size: 14px; font-weight: 700; white-space: nowrap; }
  .arc .arc-b:hover { background: #4a5996; } .arc .arc-b.hot { background: #f2b45c; border-color: #f2b45c; color: #231710; } .arc .arc-b.hot:hover { background: #ffc877; }
  .arc button:focus-visible { outline: 3px solid #fffaf0; outline-offset: 2px; }
  .arc-menu { overflow-y: auto; padding: 14px; display: grid; gap: 12px; grid-auto-rows: max-content; grid-template-columns: repeat(auto-fill, minmax(205px, 1fr)); -webkit-overflow-scrolling: touch; }
  .arc-card { display: flex; flex-direction: column; background: #1b2240; border: 1px solid #46558f; border-radius: 14px; overflow: hidden; }
  .arc-card canvas { width: 100%; aspect-ratio: 4 / 3; display: block; image-rendering: pixelated; background: #10162c; }
  .arc-card div { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .arc-card h3 { margin: 0; font-size: 15px; font-weight: 800; color: #fffaf0; } .arc-card p { margin: 0; font-size: 12.5px; line-height: 1.4; color: #c9d1ee; flex: 1; }
  .arc-card small { font-size: 12px; color: #ffd57e; font-weight: 700; } .arc-card span { display: flex; gap: 8px; margin-top: 6px; } .arc .arc-card .arc-b { flex: 1; padding: 0 8px; }
  .arc .arc-lead { display: block; width: 100%; min-height: 36px; padding: 5px 8px; border: 1px dashed #5c6ca8; border-radius: 10px; background: none; font-size: 12px; line-height: 1.35; font-weight: 600; color: #a9e0c2; text-align: start; overflow: hidden; text-overflow: ellipsis; }
  .arc .arc-lead:hover { background: #26305a; } .arc .arc-snd[aria-pressed=false] { text-decoration: line-through; opacity: 0.75; }
  .arc-rank { overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
  .arc-tabs { display: flex; flex-wrap: wrap; gap: 6px; } .arc .arc-tabs .arc-b { padding: 0 11px; font-size: 13px; }
  .arc-rank ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; } .arc-rank li { display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; gap: 8px; align-items: center; min-height: 42px; padding: 4px 14px; border-radius: 11px; background: #1b2240; font-size: 14px; }
  .arc-rank li b { color: #ffd57e; } .arc-rank li span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; } .arc-rank li small { color: #a9b5de; font-weight: 500; margin-inline-start: 6px; } .arc-rank li strong { font-variant-numeric: tabular-nums; } .arc-rank li.is-me { background: #46558f; outline: 2px solid #f2b45c; outline-offset: -2px; }
  .arc-rank > p { margin: 0; font-size: 13.5px; color: #e3e7f7; } .arc-rank .arc-go { display: flex; gap: 8px; }
  .arc-stage { flex: 1; min-height: 0; display: grid; gap: 8px; padding: 10px; grid-template: "vs vs" auto "screen screen" minmax(0, 1fr) "pad ab" auto / 1fr 1fr; }
  .arc-screen { grid-area: screen; position: relative; display: flex; align-items: center; justify-content: center; min-height: 0; min-width: 0; container-type: size; }
  .arc-screen canvas { width: min(100cqw, 133.333cqh); aspect-ratio: 4 / 3; image-rendering: pixelated; border-radius: 8px; background: #10162c; box-shadow: 0 0 0 6px #14131c; touch-action: none; }
  .arc-over { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
  .arc-over > div { max-width: min(340px, 92%); max-height: 100%; overflow: auto; background: #1b2240; border: 2px solid #f2b45c; border-radius: 16px; padding: 16px; text-align: center; display: flex; flex-direction: column; gap: 10px; }
  .arc-over h3 { margin: 0; font-size: 19px; font-weight: 800; color: #ffd57e; } .arc-over p { margin: 0; font-size: 13.5px; line-height: 1.45; color: #e3e7f7; }
  .arc-over .arc-go { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .arc-over .arc-count { font-size: 54px; font-weight: 800; color: #ffd57e; line-height: 1; }
  .arc-vs { grid-area: vs; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; background: #1b2240; border-radius: 12px; padding: 7px 12px; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .arc-vs span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .arc-vs span:last-child { text-align: right; } .arc-vs em { font-style: normal; color: #ffd57e; font-size: 16px; margin: 0 6px; } .arc-vs .is-out { opacity: 0.55; }
  .arc-pad, .arc-ab { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; display: none; }
  .is-touch .arc-pad, .is-touch .arc-ab { display: block; }
  .arc-pad { grid-area: pad; position: relative; width: 148px; height: 148px; align-self: center; justify-self: start; }
  .arc-pad i { position: absolute; background: #14131c; border-radius: 10px; color: #8b9bd6; font-style: normal; display: flex; align-items: center; justify-content: center; font-size: 17px; }
  .arc-pad i[data-k=up] { left: 50px; top: 0; width: 48px; height: 54px; } .arc-pad i[data-k=down] { left: 50px; bottom: 0; width: 48px; height: 54px; } .arc-pad i[data-k=left] { top: 50px; left: 0; width: 54px; height: 48px; } .arc-pad i[data-k=right] { top: 50px; right: 0; width: 54px; height: 48px; }
  .arc-pad::after { content: ""; position: absolute; left: 50px; top: 50px; width: 48px; height: 48px; background: #14131c; pointer-events: none; }
  .arc-ab { grid-area: ab; position: relative; width: 160px; height: 148px; align-self: center; justify-self: end; }
  .arc-ab i { position: absolute; width: 74px; height: 74px; border-radius: 50%; font-style: normal; font-weight: 800; font-size: 22px; color: #fffaf0; display: flex; align-items: center; justify-content: center; }
  .arc-ab i[data-k=a] { right: 0; top: 14px; background: #d9483b; box-shadow: 0 4px 0 #8c2a22; } .arc-ab i[data-k=b] { left: 0; bottom: 8px; background: #e88f42; box-shadow: 0 4px 0 #a55a1c; }
  .arc-pad i.on { background: #46558f; color: #fff; } .arc-ab i.on { transform: translateY(3px); box-shadow: none; }
  .arc-help { flex: none; text-align: center; font-size: 12px; color: #c9d1ee; padding: 0 12px 8px; }
  @media (min-aspect-ratio: 135/100) and (min-width: 600px) {
    .is-touch .arc-stage { grid-template: "vs vs vs" auto "pad screen ab" minmax(0, 1fr) / auto minmax(0, 1fr) auto; } .is-touch .arc-pad, .is-touch .arc-ab { align-self: end; margin-bottom: 4%; }
  }
  @media (max-width: 520px) { #arcade { padding: 4px; } .arc-menu { grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px; } .arc-card div { padding: 8px; } .arc-card span { flex-direction: column; } .arc-card p { display: none; } .arc-top { padding: 6px 8px; gap: 5px; } .arc-top b { font-size: 14px; } .arc-word { display: none; } .arc-rank { padding: 8px; } .arc .arc-top .arc-b { padding: 0 9px; font-size: 13px; } }
  @media (max-height: 460px) { #arcade { padding: 0; } .arc { border-width: 0; border-radius: 0; } .arc-help { display: none; } .arc-top { padding: 3px 10px; } .arc-stage { padding: 6px; } }`;

  // How they stand in the menu
  const ORDER = ["flight", "circus", "island", "cookies", "breaker", "maze", "stack", "boxes"];
  GAMES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  // The tune of the machine: ours, for two square voices and a little noise, 8 bars of eighths (note numbers, 0 = rest)
  const TUNE = [76, 0, 81, 79, 76, 0, 72, 74, 72, 0, 77, 76, 72, 0, 69, 0, 67, 72, 76, 0, 79, 76, 74, 72, 74, 0, 71, 74, 79, 0, 0, 0, 81, 0, 76, 0, 72, 74, 76, 0, 77, 76, 74, 72, 69, 0, 72, 0, 71, 74, 79, 74, 71, 74, 79, 81, 81, 0, 0, 76, 69, 0, 0, 0];
  const BASS = [45, 41, 48, 43, 45, 41, 43, 45];
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  const SOUNDS = { shoot: [[720, 0.07, -420]], hit: [[240, 0.09, -120]], tick: [[520, 0.035, 0]], jump: [[300, 0.12, 260]], flap: [[420, 0.07, 160]], bonus: [[660, 0.07, 0], [880, 0.09, 0]], win: [[523, 0.09, 0], [659, 0.09, 0], [784, 0.16, 0]], lose: [[330, 0.13, -90], [220, 0.22, -110]] };
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down", Space: "a", KeyZ: "a", KeyJ: "a", Enter: "a", KeyX: "b", KeyK: "b", ShiftLeft: "b" };
  const WAIT_GONE = 14000;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  class Machine {
    constructor(api) {
      this.api = api; this.keys = {}; this.held = new Map(); this.run = null; this.duel = null; this.paused = false;
      if (!document.getElementById("arcade-css")) { const s = document.createElement("style"); s.id = "arcade-css"; s.textContent = CSS; document.head.appendChild(s); }
      green = Boolean(api.load("green", 0));
      this.quiet = api.load("sound", api.muted?.() ? 1 : 2) === 1;
      const el = this.el = document.createElement("div");
      el.id = "arcade";
      el.innerHTML = `<div class="arc" role="dialog" aria-modal="true" aria-label="Honest Arcade" tabindex="-1">
        <div class="arc-top"><button type="button" class="arc-b" data-arc="menu" aria-label="Games" hidden>‹<span class="arc-word"> Games</span></button><b></b><button type="button" class="arc-b" data-arc="pause" hidden>Pause</button><button type="button" class="arc-b" data-arc="ranks">Ranking</button><button type="button" class="arc-b arc-snd" data-arc="sound" aria-label="Sound" aria-pressed="${!this.quiet}">♪<span class="arc-word"> Sound</span></button><button type="button" class="arc-b" data-arc="green" aria-label="Green screen" aria-pressed="${green}">Green</button><button type="button" class="arc-b" data-arc="close" aria-label="Leave the arcade">✕</button></div>
        <div class="arc-body" style="display:contents"></div></div>`;
      this.box = el.firstElementChild; this.body = el.querySelector(".arc-body");
      if (matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0) this.box.classList.add("is-touch");
      el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-arc]"); if (b) this.press(b.dataset.arc, b); });
      el.addEventListener("contextmenu", (e) => { if (e.target.closest(".arc-stage")) e.preventDefault(); });
      this.onKey = (e) => this.key(e);
      this.onHide = () => { if (document.hidden) this.pause(true); };
      window.addEventListener("keydown", this.onKey, true); window.addEventListener("keyup", this.onKey, true);
      document.addEventListener("visibilitychange", this.onHide);
      document.body.appendChild(el);
      this.beat = setInterval(() => this.pulse(), 1000);
      this.menu();
      this.fetchRanks();
      this.box.focus({ preventScroll: true });
    }

    close() {
      this.leaveDuel(); this.stop(); clearInterval(this.beat); this.music(false); this.closed = true;
      window.removeEventListener("keydown", this.onKey, true); window.removeEventListener("keyup", this.onKey, true); document.removeEventListener("visibilitychange", this.onHide);
      this.el.remove();
    }

    // ---- menu
    menu() {
      this.leaveDuel(); this.stop(); this.game = null; this.view = "menu"; this.title("Honest Arcade"); this.box.classList.remove("is-play");
      this.show("menu", false); this.show("ranks", true); this.show("pause", false);
      this.body.innerHTML = `<div class="arc-menu">${GAMES.map((g) => `<section class="arc-card"><canvas width="${W * 2}" height="${H * 2}" data-art="${g.id}" aria-hidden="true"></canvas><div><h3>${g.name}</h3><small>${this.api.best(g.id) ? `Best ${this.api.best(g.id)}` : g.like}</small><p>${g.about}</p><button type="button" class="arc-lead" data-arc="ranks" data-game="${g.id}">${this.leader(g.id)}</button><span><button type="button" class="arc-b hot" data-arc="play" data-game="${g.id}" aria-label="Play ${g.name}">Play</button><button type="button" class="arc-b" data-arc="ask" data-game="${g.id}" aria-label="Challenge a friend in ${g.name}">1v1</button></span></div></section>`).join("")}</div>`;
      this.art();
    }
    // The little pictures are the games themselves, a few seconds in
    async art() {
      const big = Object.assign(document.createElement("canvas"), { width: W * K, height: H * K }), ctx = big.getContext("2d");
      for (const g of GAMES) {
        await new Promise((r) => setTimeout(r, 0));
        const c = this.body.querySelector(`[data-art="${g.id}"]`);
        if (!c) return;
        const run = new Run(g, { seed: 97 });
        for (let i = 0; i < 260 && !run.over; i++) run.step(run.play.bot());
        run.g.noteT = 0; run.draw(ctx);
        c.getContext("2d").drawImage(big, 0, 0, c.width, c.height);
      }
    }
    title(t) { this.el.querySelector(".arc-top b").textContent = t; }
    show(what, on) { this.el.querySelector(`.arc-top [data-arc=${what}]`).hidden = !on; }

    press(what, b) {
      const id = b.dataset.game;
      if (what === "close") this.api.close();
      else if (what === "ranks") this.ranking(id || this.game?.id || GAMES[0].id);
      else if (what === "signin") { this.api.close(); this.api.ranks.signIn(); }
      else if (what === "sound") this.setSound(this.quiet);
      else if (what === "menu") this.menu();
      else if (what === "play") this.solo(id);
      else if (what === "again") this.solo(this.game.id);
      else if (what === "pause") this.pause(!this.paused);
      else if (what === "green") { green = !green; this.api.keep("green", green ? 1 : 0); b.setAttribute("aria-pressed", String(green)); if (this.run) this.paint(); else this.art(); }
      else if (what === "ask") this.ask(id);
      else if (what === "send") this.invite(id, { id: b.dataset.friend, name: b.dataset.name });
      else if (what === "friends") { this.api.close(); this.api.friendsPage(); }
      else if (what === "rematch") this.rematch();
    }

    // ---- the screen
    stage(game) {
      this.stop(); this.game = game; this.view = "game"; this.title(game.name); this.box.classList.add("is-play"); this.show("ranks", false); this.show("menu", true); this.show("pause", !this.duel);
      this.body.innerHTML = `<div class="arc-stage"><div class="arc-vs" hidden></div><div class="arc-screen"><canvas width="${W * K}" height="${H * K}" role="img" aria-label="${game.name}. ${game.help}"></canvas><div class="arc-over" role="status" hidden></div></div>
        <div class="arc-pad" aria-hidden="true"><i data-k="up">▲</i><i data-k="left">◀</i><i data-k="right">▶</i><i data-k="down">▼</i></div><div class="arc-ab" aria-hidden="true"><i data-k="b">B</i><i data-k="a">A</i></div></div><p class="arc-help">${game.help}${this.box.classList.contains("is-touch") ? "" : " · Keyboard: arrows, Z or Space = A, X = B, P = pause"}</p>`;
      this.canvas = this.body.querySelector("canvas"); this.ctx = this.canvas.getContext("2d", { alpha: false });
      const st = this.body.querySelector(".arc-stage");
      const which = (e) => {
        const at = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".arc-pad, .arc-ab, canvas");
        const from = this.held.get(e.pointerId)?.zone || (at === this.canvas ? "tap" : at?.className);
        if (from === "arc-pad") { // slide the thumb anywhere on the cross
          const r = st.querySelector(".arc-pad").getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
          return { zone: from, k: Math.hypot(x, y) < 12 ? null : Math.abs(x) > Math.abs(y) ? (x < 0 ? "left" : "right") : y < 0 ? "up" : "down" };
        }
        if (from === "arc-ab") return { zone: from, k: document.elementFromPoint(e.clientX, e.clientY)?.dataset?.k || (this.held.get(e.pointerId)?.k ?? null) };
        return from === "tap" ? { zone: from, k: "a" } : null;
      };
      const down = (e) => { if (e.target.closest("button")) return; const w = which(e); if (!w) return; e.preventDefault(); if (e.pointerType === "touch") this.box.classList.add("is-touch"); this.held.set(e.pointerId, w); this.sync(); };
      const move = (e) => { if (!this.held.has(e.pointerId)) return; this.held.set(e.pointerId, which(e) || { zone: this.held.get(e.pointerId).zone, k: null }); this.sync(); };
      const up = (e) => { if (this.held.delete(e.pointerId)) this.sync(); };
      st.addEventListener("pointerdown", down); st.addEventListener("pointermove", move); for (const t of ["pointerup", "pointercancel"]) { st.addEventListener(t, up); }
      st.addEventListener("pointerdown", (e) => { try { st.setPointerCapture(e.pointerId); } catch {} if (e.target.closest("button")) try { st.releasePointerCapture(e.pointerId); } catch {} });
    }
    sync() {
      const on = new Set([...this.held.values()].map((h) => h.k));
      this.touch = on;
      this.body.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", on.has(b.dataset.k)));
      on.forEach((k) => { if (k) (this.tapped ||= new Set()).add(k); }); // a tap shorter than one picture still counts
    }
    input() { const out = {}; for (const k of ["left", "right", "up", "down", "a", "b"]) out[k] = Boolean(this.keys[k] || this.touch?.has(k) || this.tapped?.has(k)); this.tapped = null; return out; }
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const down = e.type === "keydown";
      if (e.code === "Escape") { if (down) { e.preventDefault(); e.stopPropagation(); if (this.view !== "menu") this.menu(); else this.api.close(); } return; }
      if (e.code === "Tab" && down) { const all = [...this.el.querySelectorAll("button")].filter((b) => b.offsetParent), edge = e.shiftKey ? all[0] : all.at(-1); if (document.activeElement === edge || !this.el.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0])?.focus(); } return; }
      if (!this.run) return;
      if (e.code === "KeyP" && down && !e.repeat) { e.preventDefault(); e.stopPropagation(); this.pause(!this.paused); return; }
      const k = KEYS[e.code];
      const over = !this.body.querySelector(".arc-over")?.hidden;
      if (!k || (over && down)) return; // the buttons on the card work as usual
      e.preventDefault(); e.stopPropagation(); this.keys[k] = down;
      if (down) (this.tapped ||= new Set()).add(k);
    }

    start(o) {
      const game = this.game;
      this.keys = {}; this.held.clear(); this.touch = this.tapped = null; this.paused = false; this.el.querySelector(".arc-top [data-arc=pause]").textContent = "Pause"; this.card(null);
      this.run = new Run(game, { ...o, sfx: (n) => this.sound(n), from: this.api.load("boxesAt", 0), fromScore: this.api.load("boxesScore", 0), keep: (k, v) => this.api.keep(k, v) });
      cancelAnimationFrame(this.raf);
      this.music(true);
      let was = 0, due = 0;
      const loop = (t) => {
        this.raf = requestAnimationFrame(loop);
        if (this.paused || !this.run) { was = 0; return; }
        due = Math.min(0.1, due + (was ? (t - was) / 1000 : 0)); was = t;
        let n = 0;
        while (due >= STEP) { this.run.step(this.input()); due -= STEP; n += 1; if (this.run.over) break; }
        if (n) this.paint();
        if (this.run.over) this.finish();
      };
      this.raf = requestAnimationFrame(loop);
      this.canvas.focus?.(); document.activeElement?.blur?.();
    }
    paint() { this.run.draw(this.ctx); }
    stop() { cancelAnimationFrame(this.raf); this.music(false); this.run = null; this.keys = {}; this.held.clear(); this.touch = this.tapped = null; }
    card(html) { const o = this.body.querySelector(".arc-over"); if (!o) return; o.hidden = !html; o.innerHTML = html ? `<div>${html}</div>` : ""; if (html) { this.keys = {}; this.held.clear(); this.sync(); o.querySelector(".hot")?.focus({ preventScroll: true }); } }

    solo(id) { this.leaveDuel(); this.stage(GAMES.find((g) => g.id === id)); this.start({}); }
    pause(on) {
      if (!this.run || this.duel || this.run.over || this.paused === on) return; // a match does not wait
      this.paused = on; this.music(!on); this.el.querySelector(".arc-top [data-arc=pause]").textContent = on ? "Go on" : "Pause";
      this.card(on ? `<h3>Paused</h3><p>${this.game.help}</p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="pause">Go on</button><button type="button" class="arc-b" data-arc="again">Start again</button></div>` : null);
    }
    finish() {
      cancelAnimationFrame(this.raf); this.music(false);
      const score = this.run.g.score, best = this.api.best(this.game.id), record = this.api.saveBest(this.game.id, score);
      if (record && this.duel) this.fetchRanks(true);
      if (this.duel) { this.duel.me.out = true; this.duel.me.sc = score; this.tell(); this.judge(); return; }
      if (record) this.sound("win");
      this.card(`<h3>${record ? "New best!" : "Game over"}</h3><p>Score <strong>${score}</strong>${best && !record ? ` · Best ${best}` : ""}</p><p class="arc-place" hidden></p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="again">Play again</button><button type="button" class="arc-b" data-arc="ask" data-game="${this.game.id}">1v1</button><button type="button" class="arc-b" data-arc="ranks">Ranking</button><button type="button" class="arc-b" data-arc="menu">Games</button></div>`);
      const run = this.run;
      this.fetchRanks(record).then(() => {
        const r = this.ranks?.[this.game?.id], p = this.body.querySelector(".arc-place");
        if (this.run === run && p && r?.mine) { p.hidden = false; p.textContent = `You are number ${r.mine.place} of ${r.players} ${r.players === 1 ? "player" : "players"}`; }
      });
    }

    // ---- ranking: everybody with an account, best score in each game. Only signed-in people see it.
    async fetchRanks(now) {
      const board = this.api.ranks;
      if (!board?.signedIn()) { this.ranks = null; this.rankErr = "out"; return; }
      if (!now && this.ranks && Date.now() - this.ranksAt < 45000) return;
      const mine = {}; GAMES.forEach((g) => { if (this.api.best(g.id) > 0) mine[g.id] = this.api.best(g.id); });
      const { data, error } = await board.load(mine);
      if (this.closed) return;
      this.rankErr = error || ""; if (data) { this.ranks = data; this.ranksAt = Date.now(); }
      if (this.view === "menu") this.body.querySelectorAll(".arc-lead").forEach((b) => { b.innerHTML = this.leader(b.dataset.game); });
      if (this.view === "ranks") this.ranking(this.rankOf, true);
    }
    people(n) { return `${n} ${n === 1 ? "player" : "players"}`; }
    leader(id) {
      const r = this.ranks?.[id], first = r?.top?.[0];
      return first ? `<b>1st</b> ${esc(first.me ? "You" : first.name || "A player")} · ${Number(first.score) || 0}<br>${this.people(Number(r.players) || 0)}` : r ? "Nobody here yet. Be the first!" : this.api.ranks?.signedIn() ? "Ranking" : "Sign in to see the ranking";
    }
    ranking(id, drawn) {
      if (!drawn) { this.leaveDuel(); this.stop(); this.game = null; this.view = "ranks"; this.title("Ranking"); this.box.classList.remove("is-play"); this.show("menu", true); this.show("pause", false); this.show("ranks", false); }
      const old = drawn && this.body.querySelector(".arc-rank")?.scrollTop, r = this.ranks?.[id], row = (p) => `<li class="${p.me ? "is-me" : ""}"><b>${Number(p.place)}</b><span>${esc(p.name || "A player")}${p.me ? (p.name === "You" ? "" : "<small>you</small>") : p.username ? `<small>@${esc(p.username)}</small>` : ""}</span><strong>${Number(p.score) || 0}</strong></li>`;
      this.rankOf = id;
      const body = !this.api.ranks?.signedIn() ? `<p>The ranking shows the best scores of everybody with an account. Sign in, or create one, to see it and be on it.</p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="signin">Sign in / Create account</button></div>`
        : r ? `<p>${this.people(Number(r.players) || 0)}${r.mine ? ` · you are number ${Number(r.mine.place)}` : " · play a game to be on the list"}</p><ol>${(r.top || []).map(row).join("")}${r.mine && r.mine.place > 10 ? row({ ...r.mine, me: true, name: "You" }) : ""}</ol>`
          : this.rankErr ? `<p>${this.rankErr === "missing" ? "The ranking is not switched on yet. Your best scores are saved and will join it." : "Could not reach the ranking. Check your internet and open it again."}</p>` : "<p>Loading…</p>";
      this.body.innerHTML = `<div class="arc-rank"><div class="arc-tabs">${GAMES.map((g) => `<button type="button" class="arc-b ${g.id === id ? "hot" : ""}" data-arc="ranks" data-game="${g.id}" aria-pressed="${g.id === id}">${g.name}</button>`).join("")}</div>${body}</div>`;
      if (old) this.body.querySelector(".arc-rank").scrollTop = old;
      if (!drawn) this.fetchRanks();
    }

    // ---- sound
    setSound(on) {
      this.quiet = !on; this.api.keep("sound", on ? 2 : 1); this.el.querySelector("[data-arc=sound]").setAttribute("aria-pressed", String(on));
      if (on) this.sound("bonus");
      this.music(on && this.run && !this.run.over && !this.paused && this.view === "game");
    }
    music(on) { // the notes are booked a little ahead, so a busy moment cannot trip the tune
      clearInterval(this.tuneT);
      if (this.tuneOut) { try { this.tuneOut.disconnect(); } catch {} this.tuneOut = null; }
      const ctx = on && !this.quiet && this.api.audio(); if (!ctx) return;
      const out = this.tuneOut = ctx.createGain(); out.gain.value = 1.3; out.connect(ctx.destination);
      if (!this.hiss) { this.hiss = ctx.createBuffer(1, 2000, ctx.sampleRate); const d = this.hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
      let at = ctx.currentTime + 0.08, n = 0;
      const note = (type, f, len, vol) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, at); v.gain.setValueAtTime(vol, at + len * 0.6); v.gain.linearRampToValueAtTime(0.0001, at + len); o.connect(v).connect(out); o.start(at); o.stop(at + len + 0.01); };
      const book = () => {
        if (at < ctx.currentTime) at = ctx.currentTime + 0.05;
        while (at < ctx.currentTime + 0.45) {
          const beat = 0.215 / (1 + Math.min(0.45, ((this.run?.g.level || 1) - 1) * 0.05)), t = TUNE[n % 64], root = BASS[(n >> 3) % 8]; // quicker as the game gets harder
          if (t) note("square", hz(t), beat * 0.85, 0.034);
          note("square", hz(root + (n % 2 ? 12 : 0)), beat * 0.5, 0.026);
          if (n % 2) { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = this.hiss; v.gain.value = 0.03; s.connect(v).connect(out); s.start(at); }
          at += beat; n += 1;
        }
      };
      book(); this.tuneT = setInterval(book, 150);
    }
    sound(name) {
      const ctx = !this.quiet && this.api.audio(); if (!ctx) return;
      let at = ctx.currentTime;
      if (name === "tick" && at - (this.lastTick || 0) < 0.05) return;
      if (name === "tick") this.lastTick = at;
      for (const [f, len, bend] of SOUNDS[name] || []) {
        const o = ctx.createOscillator(), v = ctx.createGain(); o.type = "square"; o.frequency.setValueAtTime(f, at); if (bend) o.frequency.linearRampToValueAtTime(Math.max(40, f + bend), at + len);
        v.gain.setValueAtTime(0.09, at); v.gain.linearRampToValueAtTime(0.0001, at + len); o.connect(v).connect(ctx.destination); o.start(at); o.stop(at + len + 0.02); at += len;
      }
    }

    // ---- one against one. Both play the same game with the same surprises, each on their own screen; points decide.
    ask(id) {
      const game = GAMES.find((g) => g.id === id), friends = this.api.friends();
      if (this.duel) this.leaveDuel();
      this.stage(game); this.run = null; this.show("pause", false);
      new Run(game, { seed: 97 }).draw(this.ctx);
      this.card(friends.length
        ? `<h3>Who do you want to play?</h3><p>Same game, same surprises, ${this.secs(game) / 60} minutes. Most points wins.</p><div class="arc-go">${friends.slice(0, 8).map((f) => `<button type="button" class="arc-b hot" data-arc="send" data-game="${id}" data-friend="${esc(f.id)}" data-name="${esc(f.name)}">${esc(f.name)}</button>`).join("")}</div>`
        : `<h3>Nobody else is here yet</h3><p>Invite a friend to your room, then challenge them from here.</p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="friends">Invite a friend</button><button type="button" class="arc-b" data-arc="play" data-game="${id}">Play alone</button></div>`);
    }
    secs(game) { return game.duelSecs || 120; }
    invite(id, friend) {
      this.api.challenge(id, friend);
      this.card(`<h3>Waiting for ${esc(friend.name)}…</h3><p>They have to tap Join.</p><div class="arc-go"><button type="button" class="arc-b" data-arc="menu">Games</button></div>`);
    }
    declined(name) { if (!this.run && !this.duel && this.game) this.card(`<h3>${esc(name)} can't play now</h3><div class="arc-go"><button type="button" class="arc-b hot" data-arc="play" data-game="${this.game.id}">Play alone</button><button type="button" class="arc-b" data-arc="menu">Games</button></div>`); }

    match(id, m) {
      const game = GAMES.find((g) => g.id === id), foeId = m.playerIds.find((p) => p !== this.api.me()); if (!game || !foeId) return;
      this.leaveDuel(); this.duel = { id: m.matchId, foeId, foeName: [this.api.friends().find((f) => f.id === foeId)?.name, m.names?.[foeId]].find((n) => n && n !== "You") || "Friend", round: 0, wins: [0, 0], me: {}, foe: {}, heard: Date.now() };
      this.stage(game); this.round(1);
    }
    round(n) {
      const d = this.duel; Object.assign(d, { round: n, me: { ready: true, sc: 0, out: false, atk: 0 }, startAt: 0, done: false, took: 0 });
      if (d.foe.r !== n) d.foe = { r: 0, sc: 0, out: false, atk: 0 };
      this.stop(); this.card(`<h3>You vs ${esc(d.foeName)}</h3><p>Getting ready…</p>`); this.score(); this.tell(); this.tryStart();
    }
    tell(bye) { const d = this.duel; if (d) this.api.send(this.game.id, { m: d.id, by: this.api.me(), r: d.round, ...d.me, ...(bye ? { bye: true } : {}) }); }
    hear(id, s) {
      const d = this.duel; if (!d || !s || s.m !== d.id || s.by !== d.foeId || id !== this.game?.id) return;
      d.heard = Date.now();
      if (s.bye) { d.gone = true; if (!d.done) this.judge(); else this.result(); return; }
      const r = Number(s.r) || 0; if (r < d.foe.r) return;
      const num = (v) => clamp(Math.floor(Number(v) || 0), 0, 9999999);
      d.foe = { r, sc: num(s.sc), out: Boolean(s.out), atk: clamp(num(s.atk), 0, 400) };
      if (d.done) { if (r > d.round) this.result(); return; }
      if (r === d.round) { if (this.run && d.foe.atk > d.took) { this.run.g.incoming += d.foe.atk - d.took; d.took = d.foe.atk; } this.score(); this.tryStart(); this.judge(); }
    }
    tryStart() {
      const d = this.duel; if (!d || d.startAt || d.foe.r !== d.round) return;
      d.startAt = Date.now() + 3000; d.endAt = d.startAt + this.secs(this.game) * 1000; this.tell();
      const n = d.round, tick = () => {
        if (this.duel !== d || d.round !== n || d.done) return;
        const left = Math.ceil((d.startAt - Date.now()) / 1000);
        if (left > 0) { this.card(`<h3>You vs ${esc(d.foeName)}</h3><div class="arc-count">${left}</div>`); setTimeout(tick, 200); } else this.start({ duel: true, seed: hash(`${d.id}:${n}`) });
      };
      tick();
    }
    pulse() { // once a second, also when the screen is asleep
      const d = this.duel;
      this.api.beat?.();
      if (!d) return;
      if (!d.gone && Date.now() - d.heard > WAIT_GONE) { d.gone = true; if (d.done) this.result(); }
      if (d.gone && !d.done && !this.run) { this.judge(); return; }
      if (d.done) { if (!d.gone) this.tell(); return; }
      if (this.run) { d.me.sc = this.run.g.score; d.me.atk = this.run.g.attack; }
      if (d.startAt && Date.now() >= d.endAt && this.run && !this.run.over) { this.run.over = true; this.finish(); return; }
      this.tell(); this.score(); this.judge();
    }
    score() {
      const d = this.duel, v = this.body.querySelector(".arc-vs"); if (!d || !v) return;
      const left = d.startAt ? clamp(Math.ceil((d.endAt - Math.max(Date.now(), d.startAt)) / 1000), 0, 999) : this.secs(this.game);
      v.hidden = false; v.innerHTML = `<span class="${d.me.out ? "is-out" : ""}">You<em>${this.run ? this.run.g.score : d.me.sc}</em></span><b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}</b><span class="${d.foe.out || d.gone ? "is-out" : ""}"><em>${d.foe.sc}</em>${esc(d.foeName)}${d.gone ? " (left)" : ""}</span>`;
    }
    judge() {
      const d = this.duel; if (!d || d.done) return;
      this.score();
      const foeDone = d.gone || d.foe.out || (d.startAt && Date.now() > d.endAt + 6000);
      if (d.gone && this.run && !this.run.over) return; // finish your own go, or stop when you like
      if (!d.me.out && !(d.gone && !this.run)) return;
      if (!foeDone) { this.card(`<h3>${d.me.sc} points</h3><p>${esc(d.foeName)} is still playing…</p>`); return; }
      d.done = true; const a = d.me.sc, b = d.foe.sc; d.end = d.gone ? "gone" : a > b ? "won" : a < b ? "lost" : "draw"; d.last = [a, b];
      if (d.end === "won") d.wins[0] += 1; if (d.end === "lost") d.wins[1] += 1;
      this.sound(d.end === "lost" ? "lose" : "win"); this.result();
    }
    result() {
      const d = this.duel, name = esc(d.foeName), again = d.foe.r > d.round;
      this.card(`<h3>${{ won: "You won!", lost: `${name} won`, draw: "A draw!", gone: `${name} left` }[d.end]}</h3><p>You <strong>${d.last[0]}</strong> · ${name} <strong>${d.last[1]}</strong><br>Rounds ${d.wins[0]} – ${d.wins[1]}</p>${again && !d.gone ? `<p>${name} wants another round.</p>` : ""}<div class="arc-go">${d.gone ? `<button type="button" class="arc-b hot" data-arc="again">Play alone</button>` : `<button type="button" class="arc-b hot" data-arc="rematch">Another round</button>`}<button type="button" class="arc-b" data-arc="menu">Games</button></div>`);
    }
    rematch() { if (this.duel?.done && !this.duel.gone) this.round(this.duel.round + 1); }
    leaveDuel() { const d = this.duel; if (!d) return; if (!d.gone) this.tell(true); this.duel = null; this.api.ended(this.game.id); const v = this.body.querySelector(".arc-vs"); if (v) v.hidden = true; }
  }

  window.HonestArcade = { GAMES, Run, open: (api) => new Machine(api) };
})();
