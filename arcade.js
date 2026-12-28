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
        score: 0, lives: o.duel ? game.duelLives || 3 : game.lives || 3, duel: Boolean(o.duel), from: o.from || 0, fromScore: o.fromScore || 0, mode: o.mode || "", side: o.side || 0, names: o.names || [], fx: Math.random, level: 1, note: "", noteT: 0, attack: 0, incoming: 0,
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
    step(keys, other) { // other: the buttons of a second player on this device
      if (this.over) return;
      const hit = {};
      for (const k in keys) hit[k] = Boolean(keys[k]) && !this.last[k];
      this.last = { ...keys };
      this.t += STEP;
      const g = this.g;
      if (g.noteT > 0) g.noteT -= STEP;
      this.marks = this.marks.filter((m) => (m.t -= STEP) > 0);
      this.play.step({ ...keys, hit }, other);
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
    { id: "cookies", name: "Cup vs Cookies", about: "The biscuits are coming down. Splash them.", like: "Space shooter", make(g) {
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

    { id: "breaker", name: "Sweet Breaker", about: "Keep the bean in the air and break every sweet.", like: "Brick breaker", make(g) {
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
          if (stuck) p.text("Serve!", W / 2, 130, "#fffaf0", 10, "center");
        },
        bot: () => { const b = balls.filter((q) => q.vy > 0).sort((m, n) => n.y - m.y)[0] || balls[0], aim = b.x + Math.sin(b.y + g.score) * 9; return { a: stuck && Math.random() < 0.5, left: aim < x - 3, right: aim > x + 3 }; },
      };
    } },

    { id: "maze", name: "Crumb Run", about: "Eat every crumb. Cheese makes the cats run away.", like: "Maze chase", make(g) {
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

    { id: "stack", name: "Book Stack", about: "Fill a whole shelf and it is tidied away.", like: "Falling blocks", lives: 0, duelLives: 1, attacks: true, make(g) {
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

    { id: "boxes", name: "R3d's Boxes", about: "Push every box of beans onto its mark.", like: "Box puzzle", lives: 0, duelLives: 1, duelSecs: 180, make(g) {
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

    { id: "flight", name: "Pigeon Flight", about: "One tap, one flap. Mind the coffee cups.", like: "Tap to fly", lives: 1, duelLives: 3, make(g) {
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

    { id: "island", name: "R3d's Island", about: "Run, jump and eat fruit before you run out of energy. Eggs hide surprises.", like: "Island adventure", make(g) {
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
          items = items.filter((q) => { q.vy += 400 * STEP; q.y = Math.min(G, q.y + q.vy * STEP); q.t = (q.t || 0) + STEP; if (q.t > 0.3 && Math.abs(q.x - me.x) < 12 && Math.abs(q.y - me.y) < 24) { g.sfx("bonus"); if (q.kind === "yarn") { armed = true; g.say("Yarn! Throw it"); } else if (q.kind === "board") { board = true; g.say("Skateboard!"); } else energy = 100; g.add(100); return false; } return true; });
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

    { id: "circus", name: "Mohsen's Circus", about: "Three acts: rings of fire, the tightrope and the rolling balls.", like: "Circus acts", make(g) {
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

  // ------------------------------------------------------------------ Matches where both sides share one field.
  // The whole match is one row of numbers with a pure step, so two devices can keep the same match:
  // the host's is the real one; the guest plays ahead at once and is put right by the host.
  const KEYS64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-"; // one letter for every mix of buttons
  const letter = (b) => KEYS64[b] || String.fromCharCode(256 + b), unletter = (c) => { const i = KEYS64.indexOf(c); return i >= 0 ? i : (c.charCodeAt(0) - 256) & 255; }; // the third and fourth button need more letters
  const wire = (scale) => ({ // whole numbers in a short text
    pack: (S) => Array.from(S, (v, i) => Math.round(v * scale[i]).toString(36)).join(" "),
    unpack: (text) => { const l = String(text).split(" "); if (l.length !== scale.length) return null; const S = new Float64Array(l.length); for (let i = 0; i < l.length; i++) { const v = parseInt(l[i], 36) / scale[i]; if (!Number.isFinite(v) || Math.abs(v) > 3e9) return null; S[i] = v; } return S; },
  });
  function sharedMatch(g, Q, o) {
    const seed = () => Math.floor(g.rnd() * 2e9) + 1, S = Q.fresh(seed()), mode = g.mode || "bot", me = mode === "net" ? g.side : 0, bits = (i) => (i.left ? 1 : 0) | (i.right ? 2 : 0) | (i.up ? 4 : 0) | (i.down ? 8 : 0) | (i.a ? 16 : 0) | (i.b ? 32 : 0) | (i.c ? 64 : 0) | (i.d ? 128 : 0);
    const names = mode === "bot" ? ["You", o.them] : mode === "local" ? ["Blue", "Orange"] : g.names, off = new Array(Math.max(2, Q.SPOTS.length * 2)).fill(0);
    const net = { tick: 0, sent: [], queue: [], done: 0, foe: 0, last: 0, quiet: 0, seen: -1, mine: 0, own: [], next: [], at: [], trip: 0 };
    let bot = new Q.Bot(1, g.rnd, g.level), pilot = null, ended = false, wait = 0;
    const m = { mode, me, names, off, frame: 0,
      goal(t) { if (mode === "bot" && !t) g.add(o.unit * g.level); g.say(`${names[t]} ${names[t] === "You" ? "score" : "scores"}!`, 1.8); },
      labels(p, y, a, b) { p.text(String(names[0]).slice(0, 12), 6, y - 3, a, 8); p.text(String(names[1]).slice(0, 12), W - 6, y - 3, b, 8, "right"); } };
    const finish = () => {
      const a = S[Q.S0 + me], b = S[Q.S1 - me];
      if (mode !== "bot") { g.score = mode === "net" ? a : Math.max(a, b); g.end(); return; }
      if (a > b) { g.add(500 * g.level + Math.min(5, a - b) * 50); g.say(`Won ${a}–${b}!`, 2.4); g.sfx("win"); g.level += 1; } else if (a < b) { g.say(`Lost ${a}–${b}`, 2.4); if (!g.lose()) return; } else g.say(`Draw ${a}–${b}`, 2.4);
      wait = 2.4;
    };
    const spots = () => Q.SPOTS.flatMap((i) => [S[i], S[i + 1]]);
    return {
      info: () => { if (o.info) return o.info(S); const t = Math.max(0, S[Q.CLOCK]); return `${S[Q.S0]} – ${S[Q.S1]}  ${S[Q.OT] ? "+" : ""}${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`; },
      goals: () => [S[Q.S0 + me], S[Q.S1 - me]],
      clock: () => S[Q.CLOCK],
      hand: () => (o.hand ? o.hand(S, m) : 0), // which of two meanings the buttons have now
      step(i, other) {
        m.frame += 1; o.tick(S);
        if (wait > 0) { if ((wait -= STEP) <= 0) { S.set(Q.fresh(seed())); bot = new Q.Bot(1, g.rnd, g.level); ended = false; g.say(`Match ${g.level}`); } return; }
        let mine = bits(i), foe = 0;
        if (mode === "bot") foe = bot.input(S);
        else if (mode === "local") foe = bits(other || {});
        else if (me === 0) { // host: use the friend's buttons one by one, in their order
          let late = 0; // after a hiccup of the line: catch up, but never lose a press
          while (net.queue.length > 14) { late |= net.queue.shift() & 240; net.done += 1; }
          if (net.queue.length) { net.foe = net.queue.shift() | late; net.done += 1; }
          foe = net.foe;
          // Fair play on a slow line: my own buttons wait a moment (up to a twentieth of a second), and the guest hears of them early
          net.own.push(mine); const hold = Math.min(3, Math.round(net.trip / 6)); let skip = 0; if (net.own.length > hold + 1) skip = net.own.shift() & 240; if (net.own.length > hold) net.mine = net.own.shift() | skip; mine = net.mine;
        } else { net.tick += 1; net.sent.push(mine); if (net.sent.length > 90) net.sent.shift(); if (net.next.length) net.foe = net.next.shift(); foe = net.foe; net.quiet += STEP; }
        if (mode === "net" && me) { S[Q.EV] = 0; if (net.quiet < 1.5 && S[Q.PHASE] !== 3) { const was = Float64Array.from(S); Q.step(S, foe, mine, STEP); if (S[Q.PHASE] === 3) S.set(was); } if (S[Q.PHASE] === 3) S[Q.EV] = 0; for (let k = 0; k < off.length; k++) off[k] *= 0.86; } else Q.step(S, mine, foe, STEP);
        if (S[Q.EV]) o.listen(S[Q.EV], S, m);
        if (mode !== "bot") g.score = S[Q.S0 + me];
        if (S[Q.PHASE] === 3 && !ended) { ended = true; finish(); }
      },
      // What this side tells the other, about twenty times a second
      out() { if (!me) { net.at[++net.last % 64] = m.frame; return { t: net.last, ok: net.done, s: Q.pack(S), b: net.mine, q: net.own.map(letter).join("") }; } return { t: net.tick, a: net.seen, k: net.sent.slice(-60).map(letter).join("") }; },
      hear(h) {
        if (!h || typeof h !== "object") return;
        const t = Math.floor(Number(h.t)); if (!Number.isFinite(t)) return;
        if (me === 0) { // buttons up to tick t; take the ones not seen yet
          const k = String(h.k || "").slice(0, 60), have = net.done + net.queue.length, from = t - k.length;
          if (t <= have) return;
          const a = Math.floor(Number(h.a)); if (a > 0 && a <= net.last && net.last - a < 60) net.trip += (m.frame - net.at[a % 64] - net.trip) * 0.1;
          if (from > have) net.done = from - net.queue.length; // some were lost for good
          for (let n = Math.max(have, from); n < t; n++) net.queue.push(unletter(k[n - from]));
          return;
        }
        if (t <= net.seen) return; const N = Q.unpack(h.s); if (!N) return;
        net.seen = t; net.quiet = 0; net.foe = Math.floor(Number(h.b)) & 255; net.next = Array.from(String(h.q || "").slice(0, 8), unletter);
        const before = spots(), phase = S[Q.PHASE], score = S[Q.S0] + S[Q.S1];
        S.set(N); const late = clamp(net.tick - Math.floor(Number(h.ok) || 0), 0, 45), again = late ? net.sent.slice(-late) : [];
        if (S[Q.PHASE] !== 3) for (const b of again) { const was = Float64Array.from(S); if (net.next.length) net.foe = net.next.shift(); Q.step(S, net.foe, b, STEP); if (S[Q.PHASE] === 3) { S.set(was); break; } } // only the host ends a match
        // glide to the right place instead of jumping there
        spots().forEach((v, k) => { const d = off[k] + before[k] - v; off[k] = Math.abs(d) > 70 || phase !== S[Q.PHASE] ? 0 : d; });
        if (S[Q.S0] + S[Q.S1] > score && S[Q.PHASE] === 2 && phase !== 2) o.listen(Q.SFX.goal, S, m);
        S[Q.EV] = 0;
      },
      draw(p, ctx) { o.draw(p, ctx, S, m); if (mode === "net" && me && net.quiet > 1.5) p.text("Waiting for the other side…", W / 2, 100, "#fffaf0", 9, "center"); },
      state: S,
      bot: () => { pilot ||= new Q.Bot(0, g.rnd, 2); const b = pilot.input(S); return { left: b & 1, right: b & 2, up: b & 4, down: b & 8, a: b & 16, b: b & 32, c: b & 64, d: b & 128 }; },
    };
  }

  // ------------------------------------------------------------------ Rocket Paws: football with flying cars.
  // The whole match lives in one row of numbers, so the bot can try things out in a copy of it
  // and two devices can send it to each other.
  const Rocket = (() => {
    const AW = 400, AH = 280, FLOOR = 262, WALL = 30, MOUTH = 176, SILL = 232, R = 13, SIZE = 56, MATCH = 90;
    const [PHASE, PT, CLOCK, S0, S1, OT, KICKS, EV, BX, BY, BVX, BVY, BA, BW] = Array.from({ length: 14 }, (_, i) => i);
    const [X, Y, VX, VY, A, W_, FACE, ON, JUMPS, JT, FLIP, BOOST, DEAD, PREV, FDIR] = Array.from({ length: 15 }, (_, i) => i);
    const CAR = [16, 32], PADS = 48, PAD_X = [56, 110, 165, 235, 290, 344];
    const LEFT = 1, RIGHT = 2, UP = 4, DOWN = 8, JUMP = 16, GO = 32, SPIN = 64, TURN = 128;
    const SFX = { kick: 1, jump: 2, hit: 4, goal: 8, big: 16, boom: 32, flip: 64, pad: 128, mine: 256 };
    const lim = (v, a, b) => (v < a ? a : v > b ? b : v);

    function kickoff(S, wait) {
      S[PHASE] = 0; S[PT] = wait; S[KICKS] += 1;
      S[BX] = AW / 2; S[BY] = 190; S[BVX] = S[BVY] = S[BA] = S[BW] = 0;
      CAR.forEach((o, i) => { S.fill(0, o, o + 15); S[o + X] = i ? 300 : 100; S[o + Y] = FLOOR - 6; S[o + FACE] = i ? -1 : 1; S[o + ON] = 1; S[o + BOOST] = 40; });
      S.fill(0, PADS, PADS + 6);
    }
    function fresh() { const S = new Float64Array(SIZE); S[CLOCK] = MATCH; kickoff(S, 3); return S; }

    function drive(S, o, bits, dt) {
      if (S[o + DEAD] > 0) {
        S[o + DEAD] -= dt; S[o + PREV] = bits;
        if (S[o + DEAD] <= 0) { const i = o === CAR[0] ? 0 : 1; S.fill(0, o, o + 15); S[o + X] = i ? 340 : 60; S[o + Y] = FLOOR - 6; S[o + FACE] = i ? -1 : 1; S[o + ON] = 1; S[o + BOOST] = 33; S[o + PREV] = bits; }
        return;
      }
      const dir = (bits & RIGHT ? 1 : 0) - (bits & LEFT ? 1 : 0), jump = (bits & JUMP) && !(S[o + PREV] & JUMP);
      const go = (bits & GO) && S[o + BOOST] > 0;
      if ((bits & TURN) && !(S[o + PREV] & TURN)) { S[o + FACE] *= -1; S[o + A] *= -1; S[o + W_] = 0; } // look the other way, keep the speed
      if ((bits & SPIN) && !(S[o + PREV] & SPIN) && (S[o + ON] || (S[o + JUMPS] < 2 && S[o + JT] < 1.5))) { // jump and flip with one button
        const way = dir || S[o + FACE]; if (S[o + ON]) S[o + VY] = -95; else S[o + VY] = Math.min(S[o + VY], 0) * 0.4 - 25;
        S[o + ON] = 0; S[o + JUMPS] = 2; S[o + JT] = 0.2; S[o + FLIP] = 0.5; S[o + FDIR] = way; S[o + VX] = lim(S[o + VX] + way * 125, -240, 240); S[EV] |= SFX.flip;
      }
      if (go) S[o + BOOST] = Math.max(0, S[o + BOOST] - 33 * dt);
      if (S[o + ON]) {
        let v = S[o + VX];
        if (dir) { if (v * dir < 30) S[o + FACE] = dir; if (v * dir < 140) v += dir * (v * dir < 0 ? 700 : 300) * dt; } else v -= Math.sign(v) * Math.min(Math.abs(v), 170 * dt);
        if (go) v += S[o + FACE] * 340 * dt;
        if (!go && Math.abs(v) > 140) v -= Math.sign(v) * 60 * dt;
        S[o + VX] = lim(v, -235, 235); S[o + A] = 0; S[o + W_] = 0; S[o + VY] = 0;
        if (jump) { S[o + VY] = -165; S[o + ON] = 0; S[o + JUMPS] = 1; S[o + JT] = 0; S[EV] |= SFX.jump; }
      } else {
        S[o + JT] += dt;
        if (S[o + JUMPS] === 1 && (bits & JUMP) && S[o + JT] < 0.18) S[o + VY] -= 420 * dt; // a longer press jumps higher
        S[o + VY] += 330 * dt;
        if (S[o + FLIP] > 0) { S[o + FLIP] -= dt; S[o + A] += (S[o + FDIR] * 6.2832 / 0.5) * dt; if (S[o + FLIP] > 0.28) S[o + VY] -= 270 * dt; } else {
          const f = S[o + FACE], turn = lim(dir + (bits & UP ? -f : 0) + (bits & DOWN ? f : 0), -1, 1);
          S[o + W_] += (turn * 6.8 - S[o + W_]) * Math.min(1, 11 * dt); S[o + A] += S[o + W_] * dt;
        }
        if (jump && S[o + JUMPS] < 2 && S[o + JT] < 1.5) {
          S[o + JUMPS] = 2;
          if (dir) { S[o + FLIP] = 0.5; S[o + FDIR] = dir; S[o + VX] = lim(S[o + VX] + dir * 125, -240, 240); S[o + VY] = Math.min(S[o + VY], 0) * 0.4 - 25; S[EV] |= SFX.flip; } else { S[o + VY] = Math.min(S[o + VY], 0) - 150; S[EV] |= SFX.jump; }
        }
        if (go) { S[o + VX] += S[o + FACE] * Math.cos(S[o + A]) * 440 * dt; S[o + VY] += S[o + FACE] * Math.sin(S[o + A]) * 440 * dt; }
        const s = Math.hypot(S[o + VX], S[o + VY]); if (s > 250) { S[o + VX] *= 250 / s; S[o + VY] *= 250 / s; }
      }
      S[o + X] += S[o + VX] * dt; S[o + Y] += S[o + VY] * dt; S[o + PREV] = bits;
      // floor, ceiling, walls. A touched wall gives the second jump back.
      if (S[o + Y] >= FLOOR - 6 && !S[o + ON] && S[o + VY] >= 0) { const nx = S[o + FACE] * Math.cos(S[o + A]); if (Math.abs(nx) > 0.2) S[o + FACE] = Math.sign(nx); S[o + A] = S[o + W_] = S[o + VY] = S[o + FLIP] = S[o + JUMPS] = 0; S[o + ON] = 1; }
      if (S[o + ON] || S[o + Y] > FLOOR - 6) S[o + Y] = FLOOR - 6;
      if (S[o + Y] < 9) { S[o + Y] = 9; S[o + VY] = Math.max(0, S[o + VY]); }
      if (S[o + X] < WALL + 12 || S[o + X] > AW - WALL - 12) { S[o + X] = lim(S[o + X], WALL + 12, AW - WALL - 12); S[o + VX] *= -0.15; if (!S[o + ON] && S[o + JUMPS] === 2) { S[o + JUMPS] = 1; S[o + JT] = 0.2; } }
      for (let i = 0; i < 6; i++) if (!S[PADS + i] && Math.abs(S[o + X] - PAD_X[i]) < 14 && S[o + Y] > FLOOR - 22 && S[o + BOOST] < 100) { const big = i === 0 || i === 5; S[o + BOOST] = Math.min(100, S[o + BOOST] + (big ? 100 : 25)); S[PADS + i] = big ? 9 : 4; S[EV] |= SFX.pad; }
    }

    function touch(S, o) { // the car is a box, the ball a circle
      if (S[o + DEAD] > 0) return;
      const c = Math.cos(S[o + A]), s = Math.sin(S[o + A]), dx = S[BX] - S[o + X], dy = S[BY] - S[o + Y];
      const lx = dx * c + dy * s, ly = -dx * s + dy * c, qx = lim(lx, -14, 14), qy = lim(ly, -6, 6);
      let nx = lx - qx, ny = ly - qy, d = Math.hypot(nx, ny);
      if (d >= R) return;
      if (d < 0.01) { nx = 0; ny = -1; d = 0; } else { nx /= d; ny /= d; }
      const wx = nx * c - ny * s, wy = nx * s + ny * c;
      S[BX] += wx * (R - d); S[BY] += wy * (R - d);
      const vn = (S[BVX] - S[o + VX]) * wx + (S[BVY] - S[o + VY]) * wy;
      if (vn >= 0) return;
      const push = -vn * 1.32; S[BVX] += wx * push; S[BVY] += wy * push; S[o + VX] -= wx * push * 0.16; if (!S[o + ON]) S[o + VY] -= wy * push * 0.16;
      // and a little extra away from the middle of the car: good hits feel good
      const m = Math.hypot(dx, dy * 0.6) || 1, extra = Math.min(130, -vn * (S[o + FLIP] > 0 ? 0.5 : 0.2)); S[BVX] += (dx / m) * extra; S[BVY] += (dy * 0.6 / m) * extra;
      S[BW] = S[BVX] / R; S[EV] |= (-vn > 150 ? SFX.big : SFX.hit) | (o === CAR[0] ? SFX.mine : 0);
    }

    function roll(S, dt) { // the ball on its own
      S[BVY] += 250 * dt; S[BVX] *= 1 - 0.32 * dt;
      const sp = Math.hypot(S[BVX], S[BVY]); if (sp > 330) { S[BVX] *= 330 / sp; S[BVY] *= 330 / sp; }
      S[BX] += S[BVX] * dt; S[BY] += S[BVY] * dt; S[BA] += S[BW] * dt;
      if (S[BY] > FLOOR - R) { S[BY] = FLOOR - R; if (S[BVY] > 0) S[BVY] = S[BVY] > 24 ? -S[BVY] * 0.64 : 0; S[BVX] *= 1 - 0.5 * dt; S[BW] = S[BVX] / R; }
      if (S[BY] < R) { S[BY] = R; S[BVY] = Math.abs(S[BVY]) * 0.64; }
      // the walls above and below each goal, corners included: a goal needs the ball off the ground
      for (const side of [0, 1]) for (const low of [0, 1]) {
        const ex = side ? AW - WALL : WALL, px = side ? Math.max(S[BX], ex) : Math.min(S[BX], ex), py = low ? Math.max(S[BY], SILL) : Math.min(S[BY], MOUTH), dx = S[BX] - px, dy = S[BY] - py, d = Math.hypot(dx, dy);
        if (d < R) {
          const nx = d > 0.01 ? dx / d : side ? -1 : 1, ny = d > 0.01 ? dy / d : 0, vn = S[BVX] * nx + S[BVY] * ny;
          if (d > 0.01) { S[BX] = px + nx * R; S[BY] = py + ny * R; } else S[BX] = ex + nx * R;
          if (vn < 0) { S[BVX] -= 1.66 * vn * nx; S[BVY] -= 1.66 * vn * ny; }
        }
        // round corners up at the ceiling
        const cx = side ? AW - WALL - 45 : WALL + 45, ox = S[BX] - cx, oy = S[BY] - 45, far = Math.hypot(ox, oy);
        if ((side ? ox > 0 : ox < 0) && oy < 0 && far > 45 - R) { const nx = -ox / far, ny = -oy / far, vn = S[BVX] * nx + S[BVY] * ny; S[BX] = cx - nx * (45 - R); S[BY] = 45 - ny * (45 - R); if (vn < 0) { S[BVX] -= 1.64 * vn * nx; S[BVY] -= 1.64 * vn * ny; } }
      }
      return S[BX] < WALL - R ? 1 : S[BX] > AW - WALL + R ? 0 : -1; // who scored
    }

    function meet(S) { // car against car
      const [a, b] = CAR; if (S[a + DEAD] > 0 || S[b + DEAD] > 0) return;
      const dx = S[b + X] - S[a + X], dy = S[b + Y] - S[a + Y], d = Math.hypot(dx * 0.75, dy * 1.35); if (d > 17) return;
      const n = Math.hypot(dx, dy) || 1, nx = dx / n || 1, ny = dy / n, va = S[a + VX] * nx + S[a + VY] * ny, vb = S[b + VX] * nx + S[b + VY] * ny;
      const boom = (o, v, w) => { if (Math.abs(v) > 205 && Math.abs(v) > Math.abs(w) + 40) { S[o + DEAD] = 2; S[EV] |= SFX.boom; return true; } return false; };
      if (va - vb > 0) { if (va > 0 && boom(b, va, vb)) return; if (vb < 0 && boom(a, vb, va)) return; const j = (va - vb) * 0.8; S[a + VX] -= nx * j; S[b + VX] += nx * j; if (!S[a + ON]) S[a + VY] -= ny * j; if (!S[b + ON]) S[b + VY] += ny * j; S[EV] |= SFX.hit; }
      const push = (17 - d) / 2; S[a + X] -= nx * push; S[b + X] += nx * push;
      for (const o of CAR) S[o + X] = lim(S[o + X], WALL + 12, AW - WALL - 12);
    }

    function step(S, i0, i1, dt) {
      S[EV] = 0;
      if (S[PHASE] === 3) return;
      if (S[PHASE] === 0) { S[CAR[0] + PREV] = i0; S[CAR[1] + PREV] = i1; if ((S[PT] -= dt) <= 0) { S[PHASE] = 1; S[EV] |= SFX.kick; } return; }
      for (let i = 0; i < 6; i++) if (S[PADS + i] > 0) S[PADS + i] = Math.max(0, S[PADS + i] - dt);
      drive(S, CAR[0], i0, dt); drive(S, CAR[1], i1, dt); meet(S);
      if (S[PHASE] === 2) { if ((S[PT] -= dt) <= 0) { if (S[OT] || S[CLOCK] <= 0) { if (S[S0] !== S[S1]) S[PHASE] = 3; else { S[OT] = 1; S[CLOCK] = 0; kickoff(S, 3); } } else kickoff(S, 2); } return; }
      const goal = roll(S, dt); touch(S, CAR[0]); touch(S, CAR[1]);
      S[BX] = lim(S[BX], 2, AW - 2); S[BY] = lim(S[BY], R, FLOOR - R);
      if (goal >= 0) {
        S[S0 + goal] += 1; S[PHASE] = 2; S[PT] = 2.2; S[EV] |= SFX.goal;
        for (const o of CAR) { const dx = S[o + X] - S[BX], f = Math.max(0, 1 - Math.abs(dx) / 160) * 260; if (f) { S[o + VX] += Math.sign(dx || 1) * f; S[o + VY] = -f * 0.8; S[o + ON] = 0; S[o + JUMPS] = 1; } }
        return;
      }
      if (S[OT]) { S[CLOCK] += dt; if (S[CLOCK] > 120) S[PHASE] = 3; } else {
        S[CLOCK] = Math.max(0, S[CLOCK] - dt); // the last ball counts until it lands
        if (!S[CLOCK] && S[BY] > FLOOR - R - 1) { if (S[S0] !== S[S1]) S[PHASE] = 3; else { S[OT] = 1; kickoff(S, 3); } }
      }
    }

    // ---- the bot. It never cheats: it presses the same buttons, but first tries many plans in a copy of the match.
    // A plan: drive one way, then maybe the other, with a jump, a second jump and rocket at chosen moments.
    const T = new Float64Array(SIZE), DT = 1 / 30;
    const plan = (rnd, d) => { const j = rnd() < 0.62 ? Math.floor(rnd() * rnd() * 26) : 99; return { d1: rnd() < 0.6 ? d : -d, sw: rnd() < 0.45 ? Math.floor(rnd() * 26) : 99, j, hold: rnd() < 0.6 ? 6 : 1, j2: j < 99 && rnd() < 0.6 ? j + 3 + Math.floor(rnd() * 16) : 99, jd: rnd() < 0.7 ? d : rnd() < 0.5 ? 0 : -d, up: rnd() < 0.6 ? 2 + Math.floor(rnd() * 8) : 0, b0: rnd() < 0.65 ? Math.floor(rnd() * 14) : 99, b1: Math.floor(rnd() * 34) }; };
    const press = (p, f) => { // f: thirtieths of a second since the plan began
      const air = p.j < 99 && f > p.j, second = f >= p.j2 && f < p.j2 + 2; let bits = 0, dir = f >= p.sw ? -p.d1 : p.d1;
      if (air) dir = second ? p.jd : 0;
      if (dir > 0) bits |= RIGHT; if (dir < 0) bits |= LEFT;
      if ((f >= p.j && f < p.j + p.hold && f < p.j2 - 1) || second) bits |= JUMP;
      if (air && !second && f - p.j <= p.up) bits |= UP;
      if (f >= p.b0 && f < p.b0 + p.b1) bits |= GO;
      return bits;
    };
    // A simple driver: what the bot expects of the other side
    const simple = (S, me) => {
      const o = CAR[me], d = me ? -1 : 1, dx = S[BX] - S[o + X]; if (S[o + DEAD] > 0) return 0;
      const behind = dx * d > 6, to = behind ? dx : S[BX] - d * 45 - S[o + X]; let bits = to > 3 ? RIGHT : to < -3 ? LEFT : 0;
      if (behind && Math.abs(dx) > 50 && S[o + FACE] === Math.sign(dx)) bits |= GO;
      if (behind && Math.abs(dx) < 40 && S[BY] < FLOOR - 32 && S[BY] > 180) bits |= JUMP;
      return bits;
    };
    function judge(S, me) {
      const d = me ? -1 : 1, o = CAR[me], e = CAR[1 - me], rel = (S[BX] - S[o + X]) * d, far = Math.hypot(S[BX] - S[o + X], (S[BY] - S[o + Y]) * 0.8);
      let v = (S[BX] - AW / 2) * d * 0.5 + S[BVX] * d * 0.42 + Math.min(S[o + BOOST], 60) * 0.12 - far * 0.3;
      if (S[BX] * d < (AW / 2) * d && rel > 8) v += 14; // between the ball and my own goal
      if (rel < 8) v -= 42 + Math.min(120, 8 - rel) * 0.8;
      if (S[o + DEAD] > 0) v -= 60; if (S[e + DEAD] > 0) v += 35;
      if (!S[o + ON] && Math.sin(S[o + A]) * S[o + FACE] > 0.5) v -= 8;
      // where does the ball go when nobody touches it?
      for (let i = 0; i < 36; i++) { const g = roll(S, 0.045); if (g >= 0) { v += g === me ? 330 - i * 5 : -(420 - i * 6); break; } }
      return v;
    }
    class Bot {
      constructor(me, rnd, level) { this.me = me; this.rnd = rnd; this.level = level; this.p = null; this.f = 0; this.wait = 0; }
      think(S) {
        const tries = Math.min(60, 4 + this.level * 8), me = this.me, d = S[BX] > S[CAR[me] + X] ? 1 : -1; let best = null, top = -1e9;
        const old = this.p, base = this.f;
        for (let n = 0; n < tries; n++) {
          const p = n === 0 && old ? old : n < 3 ? { d1: n === 1 ? d : -d, sw: 99, j: 99, hold: 1, j2: 99, jd: 0, up: 0, b0: n === 1 && S[CAR[me] + BOOST] > 20 ? 0 : 99, b1: 20 } : plan(this.rnd, d), from = p === old ? base : 0;
          T.set(S); let v = 0, i = 0;
          for (; i < 42; i++) {
            const b = press(p, from + i), other = simple(T, 1 - me);
            const was = T[S0 + me], lost = T[S1 - me];
            step(T, me ? other : b, me ? b : other, DT);
            if (T[S0 + me] > was) { v = 1200 - i * 6; break; } if (T[S1 - me] > lost) { v = -1200 + i * 6; break; }
          }
          if (i === 42) v = judge(T, me);
          if (p === old) v += 6;
          if (v > top) { top = v; best = p; }
        }
        if (best !== old) { this.p = best; this.f = 0; }
      }
      input(S) { // called sixty times a second
        if (S[PHASE] === 0 || S[PHASE] === 3) { this.p = null; this.wait = 0; return 0; }
        if (S[PHASE] === 2) return 0;
        if (this.wait-- <= 0) { this.think(S); this.wait = Math.max(5, 16 - this.level * 3); }
        const bits = press(this.p, Math.floor(this.f)); this.f += 0.5; return bits;
      }
    }

    const SCALE = new Float64Array(SIZE).fill(10); for (const o of CAR) { SCALE[o + A] = SCALE[o + W_] = SCALE[o + JT] = SCALE[o + FLIP] = SCALE[o + DEAD] = 100; } SCALE[PT] = SCALE[BA] = SCALE[BW] = 100;

    return { AW, AH, FLOOR, WALL, MOUTH, SILL, R, CAR, PADS, PAD_X, SFX, LEFT, RIGHT, UP, DOWN, JUMP, GO, MATCH, PHASE, PT, CLOCK, S0, S1, OT, EV, BX, BY, BVX, BVY, BA, X, Y, VX, VY, A, FACE, ON, FLIP, BOOST, DEAD, SPOTS: [BX, ...CAR], fresh, step, simple, Bot, ...wire(SCALE) };
  })();

  GAMES.push({ id: "rocket", name: "Rocket Paws", about: "Football with flying cars. Beat the bot, or play a friend.", like: "Rocket football", live: true, lives: 2,
    vs: "One pitch, you against them, 90 seconds. Most goals wins.",
    make(g) {
    const Q = Rocket; let bitsOf = [], shake = 0, frame = 0, shown = 0;
    const dust = (x, y, vx, vy, c, t, r = 2) => { if (bitsOf.length < 160) bitsOf.push({ x, y, vx, vy, c, t, r }); };
    return sharedMatch(g, Q, {
      them: "Mohsen", unit: 100,
      listen(e, S, m) {
        const F = Q.SFX;
      if (e & F.goal) { g.sfx("win"); shake = 0.5; const c = S[Q.BX] < 200 ? "#e88f42" : "#4a9be0"; for (let i = 0; i < 46; i++) { const a = g.fx() * 6.28, v = 40 + g.fx() * 190; dust(S[Q.BX], S[Q.BY], Math.cos(a) * v, Math.sin(a) * v, i % 3 ? c : "#fffaf0", 0.5 + g.fx() * 0.8, 3); } m.goal(S[Q.BX] < 200 ? 1 : 0); }
      if (e & F.boom) { g.sfx("lose"); shake = 0.3; for (const o of Q.CAR) if (S[o + Q.DEAD] > 1.9) for (let i = 0; i < 24; i++) dust(S[o + Q.X], S[o + Q.Y], (g.fx() - 0.5) * 260, (g.fx() - 0.7) * 220, i % 2 ? "#f2c14e" : "#d9483b", 0.6, 3); }
      if (e & F.big) { if (m.mode === "bot" && e & F.mine) g.add(5 * g.level); g.sfx("hit"); shake = Math.max(shake, 0.12); } else if (e & F.hit) g.sfx("tick");
      if (e & F.jump) g.sfx("flap"); if (e & F.flip) g.sfx("jump"); if (e & F.pad) g.sfx("tick"); if (e & F.kick) g.sfx("bonus");
      },
      tick(S) {
        frame += 1; shake = Math.max(0, shake - STEP);
        bitsOf = bitsOf.filter((p) => { p.x += p.vx * STEP; p.y += p.vy * STEP; p.vy += 120 * STEP; return (p.t -= STEP) > 0; });
          for (const o of Q.CAR) if (S[o + Q.DEAD] <= 0 && Math.hypot(S[o + Q.VX], S[o + Q.VY]) > 205 && frame % 2) dust(S[o + Q.X], S[o + Q.Y] + 2, 0, -8, o === Q.CAR[0] ? "#9fd0f0" : "#f6c79a", 0.35, 2);
          if (S[Q.PHASE] === 0 && Math.ceil(S[Q.PT]) !== shown) { shown = Math.ceil(S[Q.PT]); if (shown > 0 && shown < 4) g.sfx("tick"); }
      },
      draw(p, ctx, S, m) {
        ctx.save(); if (shake > 0) ctx.translate((g.fx() - 0.5) * 5 * shake, (g.fx() - 0.5) * 5 * shake); ctx.translate(0, TOP); ctx.scale(0.6, 0.6);
        const F = Q.FLOOR, o6 = m.off;
        p.rect(-4, -4, 408, 290, "#141a33"); for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) p.circle(i * 16 + (r % 2) * 8, 132 + r * 13 + (m.frame % 40 < 20 && (i + r) % 5 === 0 ? -2 : 0), 5, ["#26305a", "#2f3b6d", "#222a50"][(i * 7 + r) % 3]);
        for (const x of [70, 200, 330]) { p.rect(x - 24, 34, 48, 8, "#3a4680"); for (let i = 0; i < 4; i++) p.rect(x - 20 + i * 11, 36, 7, 4, "#fffaf0"); }
        p.rect(0, 184, 400, 80, "#1f5a44"); for (let i = 0; i < 5; i++) p.rect(i * 80, 184, 40, 80, "#24664d"); p.rect(199, 184, 2, 78, "#8fd3b4"); p.oval(200, 232, 34, 14, "#8fd3b4", 1.5);
        for (const [side, c, l] of [[0, "#2f78b8", "#9fd0f0"], [1, "#c26a24", "#f6c79a"]]) {
          const x = side ? 370 : 0; p.rect(x, 0, 30, Q.MOUTH, side ? "#5a3a24" : "#223f66"); p.rect(side ? 370 : 27, 0, 3, Q.MOUTH, c);
          p.rect(x, Q.MOUTH, 30, Q.SILL - Q.MOUTH, "#0f1428"); for (let i = 0; i < 5; i++) p.rect(x + i * 7, Q.MOUTH, 1, 56, c); for (let i = 0; i < 8; i++) p.rect(x, Q.MOUTH + i * 8, 30, 1, c);
          p.rect(x, Q.SILL, 30, F - Q.SILL, side ? "#5a3a24" : "#223f66"); p.rect(side ? 370 : 27, Q.SILL, 3, F - Q.SILL, c); p.rect(x, Q.MOUTH - 3, 30, 4, l); p.rect(x, Q.SILL - 1, 30, 4, l);
        }
        p.rect(-4, F, 408, 24, "#143d2f"); p.rect(-4, F, 408, 2, "#8fd3b4");
        Q.PAD_X.forEach((x, i) => { const big = i === 0 || i === 5, on = !S[Q.PADS + i]; p.rect(x - (big ? 11 : 7), F - 1, big ? 22 : 14, 3, on ? "#f2b45c" : "#4b464b"); if (on && big) p.circle(x, F - 9 + Math.sin(m.frame / 14) * 1.5, 5, "#f2b45c"); else if (on) p.rect(x - 2, F - 5, 4, 4, "#ffd57e"); });
        bitsOf.forEach((q) => p.rect(q.x - q.r / 2, q.y - q.r / 2, q.r, q.r, q.c));
        if (S[Q.PHASE] !== 2) {
          const x = S[Q.BX] + o6[0], y = S[Q.BY] + o6[1]; p.oval(x, F + 1, Math.max(4, 13 - (F - y) / 26), 2.500, "#0f2e24");
          p.circle(x, y, Q.R, "#fffaf0"); p.circle(x, y, Q.R - 0.6, "#8f6bb5", 1.4); ctx.save(); ctx.translate(x, y); ctx.rotate(S[Q.BA]); for (const a of [-6, 0, 6]) { p.oval(a, 0, 3, 11, "#8f6bb5", 1.2); } p.oval(0, 0, 11, 4, "#c9a9e0", 1.2); ctx.restore();
        }
        Q.CAR.forEach((o, i) => {
          if (S[o + Q.DEAD] > 0) return; const x = S[o + Q.X] + o6[2 + i * 2], y = S[o + Q.Y] + o6[3 + i * 2], c = i ? "#e88f42" : "#4a9be0", d = i ? "#a55a1c" : "#26629c", go = (S[o + 13] & Q.GO) && S[o + Q.BOOST] > 0 && S[Q.PHASE] !== 0;
          p.oval(x, F + 1, 13, 2, "#0f2e24"); ctx.save(); ctx.translate(x, y); ctx.rotate(S[o + Q.A]); if (S[o + Q.FACE] < 0) ctx.scale(-1, 1);
          if (go) { const n = 7 + (m.frame % 4) * 2; p.rect(-15 - n, -2, n, 5, "#f2c14e"); p.rect(-15 - n * 0.6, -1, n * 0.6, 3, "#fffaf0"); }
          p.pic("head", 0, -1, { coat: i ? "mohsen" : "r3d", scale: 1.1 });
          p.rect(-14, -2, 28, 5, c); p.rect(-14, 1, 28, 2, d); p.rect(6, -5, 6, 3, c); p.rect(-15, -7, 5, 3, d); p.rect(-13, -5, 2, 4, d); p.rect(12, -1, 2, 2, "#fffaf0");
          p.circle(-8, 3.500, 3, "#1b1622"); p.circle(8, 3.500, 3, "#1b1622"); p.rect(-9, 2.500, 2, 2, "#b9b2aa"); p.rect(7, 2.500, 2, 2, "#b9b2aa"); ctx.restore();
          if (m.mode !== "local" && i === m.me) { p.rect(x - 3, y - 27, 6, 3, "#fffaf0"); p.rect(x - 1.500, y - 24, 3, 3, "#fffaf0"); }
        });
        ctx.restore();
        Q.CAR.forEach((o, i) => { const x = i ? W - 66 : 6; p.rect(x, H - 9, 60, 6, "#0f1428"); const n = S[o + Q.BOOST] * 0.58; p.rect(i ? x + 59 - n : x + 1, H - 8, n, 4, i ? "#e88f42" : "#4a9be0"); p.text(String(m.names[i]).slice(0, 12), i ? W - 6 : 6, 21, i ? "#f6c79a" : "#9fd0f0", 8, i ? "right" : "left"); });
        if (S[Q.PHASE] === 0 && S[Q.PT] < 3) p.text(String(Math.max(1, Math.ceil(S[Q.PT]))), W / 2, 66, "#ffd57e", 26, "center");
        if (S[Q.OT] && S[Q.PHASE] === 0) p.text("Next goal wins", W / 2, 84, "#fffaf0", 10, "center");
      },
    });
  } });

  // ------------------------------------------------------------------ Pixel Cup: six against six, pass, shoot, tackle.
  // Little footballers, used here and in the penalty shootout. x, y: between the feet.
  const SKINS = ["#f0c39a", "#c98d5e", "#8a5a3a", "#e2ab7c"], HAIR = ["#2b1d18", "#4b2f1c", "#1b1622", "#a8763a"];
  const KITS = [["#3f8fd8", "#fffaf0"], ["#e07a2e", "#2b2340"]], GLOVES = ["#8fd36b", "#f2d04e"];
  function footballer(p, x, y, { team, n, keeper, run = 0, face = 1, down = 0, arms = 0, back = false }) {
    x = Math.round(x * K) / K; y = Math.round(y * K) / K; const [shirt, shorts] = keeper ? [GLOVES[team], "#2b2340"] : KITS[team], skin = SKINS[(n * 7 + team) % 4], hair = HAIR[(n * 5 + team * 3) % 4], leg = Math.sin(run) * 2;
    if (down) { const f = down; p.rect(x - 6 * f - (f < 0 ? 4 : 0), y - 5, 4, 4, skin); p.rect(x - 6 * f - (f < 0 ? 4 : 0), y - 6, 4, 2, hair); p.rect(x - 3, y - 5, 6, 4, shirt); p.rect(f > 0 ? x + 3 : x - 6, y - 4, 3, 3, shorts); p.rect(f > 0 ? x + 6 : x - 9, y - 3, 3, 2, skin); return; }
    p.rect(x - 2.5 + (leg > 0 ? leg * 0.5 : 0), y - 4 - Math.max(0, leg), 2, 4, skin); p.rect(x + 0.5 - (leg < 0 ? leg * 0.5 : 0), y - 4 - Math.max(0, -leg), 2, 4, skin);
    p.rect(x - 2.5, y - 6, 5, 3, shorts); p.rect(x - 3, y - 11, 6, 5, shirt);
    if (arms) { p.rect(x - 5, y - 15, 2, 5, shirt); p.rect(x + 3, y - 15, 2, 5, shirt); p.rect(x - 5, y - 17, 2, 2, skin); p.rect(x + 3, y - 17, 2, 2, skin); } else { p.rect(x - 4, y - 11 + (leg > 0 ? 1 : 0), 1, 4, skin); p.rect(x + 3, y - 11 + (leg < 0 ? 1 : 0), 1, 4, skin); }
    p.rect(x - 2, y - 15, 4, 4, skin); p.rect(x - 2, y - 16, 4, 2, hair); if (back) p.rect(x - 2, y - 15, 4, 3, hair); else p.rect(face < 0 ? x + 1 : x - 2, y - 15, 1, 3, hair);
  }

  const Pitch = (() => {
    const FW = 480, FH = 260, L = 20, R = 460, T = 24, B = 240, MID = 132, POST = 25, BAR = 20, MATCH = 120, P = 32, F = 8, ST0 = P + 12 * F, LK0 = ST0 + 2, SIZE = LK0 + 2; // ST: breath for sprinting, LK: a player chosen by hand
    const [PHASE, PT, CLOCK, S0, S1, OT, EV, SEED, BX, BY, BZ, BVX, BVY, BVZ, OWN, LAST, KT, KP, C0, C1, CH0, CH1, P0, P1, HOLD, RECV, RT, RX, RY, RK, TAKER, SIDE] = Array.from({ length: 32 }, (_, i) => i);
    const [X, Y, VX, VY, DX, DY, STUN, SLIDE] = Array.from({ length: 8 }, (_, i) => i);
    const SFX = { kick: 1, pass: 2, shot: 4, goal: 8, save: 16, tackle: 32, post: 64, whistle: 128, mine: 256 };
    const HOME = [[28, 0], [118, -46], [118, 46], [205, 0], [292, -54], [292, 54]];
    const lim = (v, a, b) => (v < a ? a : v > b ? b : v), at = (t, i) => P + (t * 6 + i) * F, who = (n) => P + (n - 1) * F, side = (n) => (n > 6 ? 1 : 0), dirOf = (t) => (t ? -1 : 1), mouth = (t) => (t ? L : R);
    const rnd = (S) => (S[SEED] = (S[SEED] * 16807) % 2147483647) / 2147483647;

    function kickoff(S, team, wait) {
      S[PHASE] = 0; S[PT] = wait; S[BX] = FW / 2; S[BY] = MID; S[BZ] = S[BVX] = S[BVY] = S[BVZ] = S[KT] = S[KP] = S[CH0] = S[CH1] = S[HOLD] = S[RECV] = 0; S[SIDE] = team;
      for (const t of [0, 1]) for (let i = 0; i < 6; i++) { const o = at(t, i), d = dirOf(t); let x = Math.min(HOME[i][0], 212); if (i === 3) x = t === team ? 234 : 196; S.fill(0, o, o + F); S[o + X] = t ? FW - x : x; S[o + Y] = MID + HOME[i][1]; S[o + DX] = d; }
      S[OWN] = team * 6 + 4; S[LAST] = team; S[ST0] = S[ST0 + 1] = 1; S[LK0] = S[LK0 + 1] = 0; S[C0] = team ? 3 : 4; S[C1] = team ? 10 : 9; if (!team) S[C1] = 10;
    }
    function fresh(seed = 1) { const S = new Float64Array(SIZE); S[SEED] = (Math.abs(Math.floor(seed)) % 2147483000) + 1; S[CLOCK] = MATCH; for (let i = 0; i < 4; i++) rnd(S); kickoff(S, 0, 2.6); return S; }

    const gap = (S, o, x, y) => Math.hypot(S[o + X] - x, S[o + Y] - y);
    function loose(S, n) { S[BX] = lim(S[BX], L + 2, R - 2); S[BY] = lim(S[BY], T + 2, B - 2); S[KP] = n; S[KT] = 0.28; S[OWN] = 0; S[HOLD] = 0; S[RECV] = 0; }
    function take(S, n) { S[OWN] = n; S[LAST] = side(n); S[HOLD] = 0; S[RECV] = 0; S[BZ] = S[BVZ] = 0; S[KP] = 0; S[KT] = 0; }

    // The best teammate in the direction the player looks
    function mate(S, n, long) {
      const o = who(n), t = side(n), d = dirOf(t); let best = 0, top = -9;
      for (let i = 0; i < 6; i++) {
        const m = t * 6 + i + 1, q = who(m); if (m === n) continue;
        const dx = S[q + X] - S[o + X], dy = S[q + Y] - S[o + Y], far = Math.hypot(dx, dy) || 1, cos = (dx * S[o + DX] + dy * S[o + DY]) / far;
        let v = cos * 1.7 + (long ? Math.min(far, 210) / 170 : -far / 240) + (dx * d > 0 ? 0.12 : 0) - (i ? 0 : 0.9) - (far < 26 ? 0.4 : 0);
        for (let j = 1; j < 6; j++) { const e = at(1 - t, j), k = lim(((S[e + X] - S[o + X]) * dx + (S[e + Y] - S[o + Y]) * dy) / (far * far), 0.12, 1); if (Math.hypot(S[o + X] + dx * k - S[e + X], S[o + Y] + dy * k - S[e + Y]) < 11) v -= 0.3; }
        if (v > top) { top = v; best = m; }
      }
      return best;
    }
    function pass(S, n, long) {
      const o = who(n), m = mate(S, n, long); if (!m) return; const q = who(m), t = side(n), near = (R - L) / 2 - Math.abs(S[o + X] - FW / 2) < 95 && (S[o + X] - FW / 2) * dirOf(t) > 0 && Math.abs(S[o + Y] - MID) > 58 && Math.abs(S[q + Y] - S[o + Y]) > 34;
      let far = Math.hypot(S[q + X] - S[o + X], S[q + Y] - S[o + Y]); const lead = lim(far / 190, 0.1, 0.8), tx = lim(S[q + X] + S[q + VX] * lead, L + 6, R - 6), ty = lim(S[q + Y] + S[q + VY] * lead, T + 6, B - 6), dx = tx - S[BX], dy = ty - S[BY]; far = Math.hypot(dx, dy) || 1;
      const high = near || long || far > 150, v = high ? lim(far * 1.05, 95, 215) : lim(70 + far * 0.95, 95, 235);
      loose(S, n); S[LAST] = t; S[RECV] = m; S[BVX] = (dx / far) * v; S[BVY] = (dy / far) * v; S[BVZ] = high ? (far / v) * 72 : 0; S[BZ] = high ? 2 : 0; S[EV] |= SFX.pass | (t ? 0 : SFX.mine);
    }
    function shoot(S, n, bits, power) {
      const o = who(n), t = side(n), aim = (bits & 8 ? 1 : 0) - (bits & 4 ? 1 : 0), dx = mouth(t) - S[BX], far = Math.max(12, Math.abs(dx)), slip = (rnd(S) + rnd(S) - 1) * (3 + far * 0.09) * (0.5 + power * 0.8);
      const ty = MID + lim(aim * (POST - 5) + slip, 5 - POST, POST - 5), dy = ty - S[BY], len = Math.hypot(dx, dy) || 1, v = 175 + power * 140, time = -Math.log(1 - (0.16 * len) / v) / 0.16, high = power * 15;
      loose(S, n); S[LAST] = t; S[BVX] = (dx / len) * v; S[BVY] = (dy / len) * v; S[BVZ] = high / time + 80 * time; S[BZ] = 1; S[o + DX] = Math.sign(dx); S[o + DY] = 0; S[EV] |= SFX.shot;
    }
    function dead(S, team, kind, x, y) {
      S[PHASE] = 4; S[PT] = 0.95; S[RT] = team; S[RK] = kind; S[RX] = x; S[RY] = y; S[BX] = x; S[BY] = y; S[BZ] = S[BVX] = S[BVY] = S[BVZ] = 0; loose(S, 0); S[KT] = 0; S[CH0] = S[CH1] = 0; S[EV] |= SFX.whistle;
      let best = 1, near = 1e9; for (let i = 1; i < 6; i++) { const d = gap(S, at(team, i), x, y); if (d < near) { near = d; best = i; } }
      S[TAKER] = team * 6 + (kind === 3 ? 0 : best) + 1;
    }

    // Where a player without orders runs
    function idea(S, t, i, ball, press, out) {
      const o = at(t, i), d = dirOf(t), has = S[OWN] ? side(S[OWN]) === t : S[LAST] === t, bx = S[BX], by = S[BY];
      if (S[PHASE] === 4 && S[TAKER] === t * 6 + i + 1) { out[0] = S[RX] - d * 2; out[1] = S[RY]; out[2] = 150; return; }
      if (i === 0) {
        const line = t ? R - 8 : L + 8, own = t ? R : L; let x = line, y = lim(MID + (by - MID) * 0.42, MID - POST + 3, MID + POST - 3), v = 62; const far = Math.abs(bx - own);
        if (!S[OWN]) {
          const vx = S[BVX] * -d, time = vx > 60 ? Math.abs(bx - line) / vx : 9;
          if (time < 1 && S[LAST] !== t) { const yy = by + S[BVY] * time; if (Math.abs(yy - MID) < POST + 9) { y = lim(yy, MID - POST - 2, MID + POST + 2); v = 84; if (time < 0.34 && Math.abs(y - S[o + Y]) > 6 && !S[o + SLIDE]) { S[o + SLIDE] = 0.36; S[o + VX] = 0; S[o + VY] = Math.sign(y - S[o + Y]) * 118; } } }
          else if (far < 62 && Math.abs(by - MID) < 58 && ball === t * 6 + 1) { x = bx; y = by; v = 80; }
        } else if (side(S[OWN]) !== t && far < 74 && Math.abs(by - MID) < 44) { x = own + d * Math.min(34, far * 0.55); y = MID + (by - MID) * 0.6; v = 78; }
        out[0] = x; out[1] = y; out[2] = v; return;
      }
      const home = t ? FW - HOME[i][0] : HOME[i][0]; let x = home + (bx - FW / 2) * 0.66 + d * (has ? 40 : -16), y = MID + HOME[i][1] + (by - MID) * (has ? 0.3 : 0.5), v = 70;
      if (has && i > 3) { x = Math.max(x * d, (bx + d * 45) * d) * d; if ((bx - FW / 2) * d > 70) y = MID + Math.sign(HOME[i][1]) * (Math.sign(by - MID) === Math.sign(HOME[i][1]) ? 34 : 14); }
      if (!has && i < 4) { x = Math.min(x * d, (bx - d * 14) * d) * d; if (i < 3 && (bx - FW / 2) * d < -60) y = MID + Math.sign(HOME[i][1]) * 16 + (by - MID) * 0.45; }
      if (press === i) { x = bx - d * 13; y = by + (MID - by) * 0.12; v = 74; }
      out[0] = lim(x, L + 14, R - 14); out[1] = lim(y, T + 8, B - 8); out[2] = v;
    }

    const go = [0, 0, 0], ERR = [0, 0];
    function people(S, bits, dt, dt2) {
      const px = S[BX] + S[BVX] * 0.3, py = S[BY] + S[BVY] * 0.3, live = S[PHASE] === 1; let ball = 0, nb = 1e9;
      if (!S[OWN]) for (let n = 1; n <= 12; n++) { const d = gap(S, who(n), S[BX] + S[BVX] * 0.2, S[BY] + S[BVY] * 0.2); if (d < nb && S[who(n) + STUN] <= 0) { nb = d; ball = n; } }
      for (const t of [0, 1]) {
        // whom the player steers
        const cc = C0 + t, mine = S[OWN] && side(S[OWN]) === t;
        if (mine) S[cc] = S[OWN]; else if (S[RECV] && side(S[RECV]) === t) S[cc] = S[RECV]; else if ((bits[t] & 64) && !(S[P0 + t] & 64)) { // another player, by hand
          let best = S[cc], near = 1e9; for (let i = 1; i < 6; i++) { const n = t * 6 + i + 1, d = gap(S, who(n), S[BX], S[BY]); if (n !== S[cc] && d < near) { near = d; best = n; } } S[cc] = best; S[LK0 + t] = 1.6;
        } else if (S[LK0 + t] > 0 && (S[cc] - 1) % 6) S[LK0 + t] -= dt; else {
          let best = 0, near = 1e9; for (let i = 1; i < 6; i++) { const n = t * 6 + i + 1, o = who(n); const d = gap(S, o, px - dirOf(t) * 6, py) + (S[o + STUN] > 0 ? 60 : 0) - (n === S[cc] ? 14 : 0); if (d < near) { near = d; best = n; } } S[cc] = best;
        }
        if (mine) S[LK0 + t] = 0;
        let press = 0, near = 1e9; for (let i = 1; i < 6; i++) if (t * 6 + i + 1 !== S[cc]) { const d = gap(S, at(t, i), S[BX], S[BY]); if (d < near) { near = d; press = i; } } if (mine || S[LAST] === t && !S[OWN]) press = 0;
        const b = bits[t], old = S[P0 + t]; let ix = (b & 2 ? 1 : 0) - (b & 1 ? 1 : 0), iy = (b & 8 ? 1 : 0) - (b & 4 ? 1 : 0); if (ix && iy) { ix *= 0.7071; iy *= 0.7071; }
        const run = live && (b & 128) && (ix || iy) && S[ST0 + t] > 0 ? 1.24 : 1; S[ST0 + t] = run > 1 ? S[ST0 + t] - dt / 3.6 : Math.min(1, S[ST0 + t] + dt / 6); if (run > 1 && S[ST0 + t] <= 0) S[ST0 + t] = -0.2;
        for (let i = 0; i < 6; i++) {
          const n = t * 6 + i + 1, o = who(n), me = n === S[cc]; let vx, vy, rate = 11;
          if (S[o + SLIDE] > 0) { S[o + SLIDE] -= dt; vx = S[o + VX]; vy = S[o + VY]; if (S[o + SLIDE] <= 0) { S[o + SLIDE] = 0; S[o + STUN] = i ? 0.45 : 0.3; } } else if (S[o + STUN] > 0) { S[o + STUN] = Math.max(0, S[o + STUN] - dt); vx = vy = 0; rate = 7; } else {
            idea(S, t, i, ball, press, go); let v = go[2], dx = go[0] - S[o + X], dy = go[1] - S[o + Y];
            if (me && live) {
              if ((ix || iy) && S[RECV] !== n) { dx = ix * 40; dy = iy * 40; v = (S[OWN] === n ? 69 : 77) * run; S[o + DX] = ix; S[o + DY] = iy; }
              else if (!S[OWN]) { const lead = S[BZ] > 14 ? 0.7 : lim(gap(S, o, S[BX], S[BY]) / 150, 0, 0.7); dx = S[BX] + S[BVX] * lead - S[o + X]; dy = S[BY] + S[BVY] * lead - S[o + Y]; v = 77; } else if (S[OWN] === n || mine || i) { dx = dy = 0; }
              if (S[OWN] !== n && (b & 32) && !(old & 32) && i && !(S[RECV] === n) && S[KP] !== n) { const f = Math.hypot(S[BX] - S[o + X], S[BY] - S[o + Y]) || 1, sx = ix || iy ? ix : (S[BX] - S[o + X]) / f, sy = ix || iy ? iy : (S[BY] - S[o + Y]) / f; S[o + SLIDE] = 0.36; S[o + VX] = sx * 140; S[o + VY] = sy * 140; S[o + DX] = sx; S[o + DY] = sy; }
            }
            const far = Math.hypot(dx, dy); if (S[o + SLIDE] > 0) { vx = S[o + VX]; vy = S[o + VY]; } else { const k = far > 1.5 ? v * Math.min(1, far / 9) / far : 0; vx = dx * k; vy = dy * k; }
            if (!(me && live && (ix || iy) && S[RECV] !== n) && far > 6 && S[OWN] !== n) { S[o + DX] = dx / far; S[o + DY] = dy / far; }
          }
          if (S[o + SLIDE] <= 0) { S[o + VX] += (vx - S[o + VX]) * Math.min(1, rate * dt); S[o + VY] += (vy - S[o + VY]) * Math.min(1, rate * dt); }
          S[o + X] = lim(S[o + X] + S[o + VX] * dt, L - 6, R + 6); S[o + Y] = lim(S[o + Y] + S[o + VY] * dt, T - 5, B + 5);
        }
      }
      // nobody stands inside another
      for (let a = 1; a < 12; a++) for (let b = a + 1; b <= 12; b++) { const o = who(a), q = who(b), dx = S[q + X] - S[o + X], dy = S[q + Y] - S[o + Y], d2 = dx * dx + dy * dy; if (d2 < 49 && d2 > 0.01) { const d = Math.sqrt(d2), k = (7 - d) * 0.25 / d; S[o + X] -= dx * k; S[o + Y] -= dy * k; S[q + X] += dx * k; S[q + Y] += dy * k; } }
    }

    function fight(S, bits, dt) { // who has the ball now
      const n = S[OWN];
      if (n) {
        const o = who(n), t = side(n), keeper = (n - 1) % 6 === 0; S[HOLD] += dt;
        const b0 = bits[t], k = Math.min(1, 16 * dt); S[BX] += (S[o + X] + S[o + DX] * (keeper ? 3 : (b0 & 128) && S[ST0 + t] > 0 ? 8 : 6) - S[BX]) * k; S[BY] += (S[o + Y] + S[o + DY] * (keeper ? 3 : 5) - S[BY]) * k; S[BVX] = S[o + VX]; S[BVY] = S[o + VY]; S[BZ] = keeper ? 6 : 0;
        if (S[o + STUN] > 0) { loose(S, n); return; }
        const b = bits[t], old = S[P0 + t], ch = CH0 + t;
        if (b & 32) S[ch] += dt; if (S[ch] > 0 && (!(b & 32) || S[ch] > 0.7)) { const p = lim(S[ch] / 0.6, 0, 1); S[ch] = 0; shoot(S, n, b, p); return; }
        if ((b & 16) && !(old & 16)) { S[ch] = 0; pass(S, n); return; }
        if ((b & 64) && !(old & 64)) { S[ch] = 0; pass(S, n, true); return; }
        if (keeper) { if (S[HOLD] > 2.5) { S[o + DX] = dirOf(t); S[o + DY] = 0; pass(S, n); } return; } // safe in his hands
        for (let i = 1; i < 6; i++) {
          const e = at(1 - t, i), m = (1 - t) * 6 + i + 1; if (S[e + STUN] > 0) continue; const d = gap(S, e, S[BX], S[BY]);
          if (S[e + SLIDE] > 0) { if (d < 9) { S[o + STUN] = 0.55; loose(S, n); S[LAST] = 1 - t; S[BVX] = S[e + VX] * 0.8; S[BVY] = S[e + VY] * 0.8; S[EV] |= SFX.tackle | (t ? SFX.mine : 0); return; } continue; }
          if (S[HOLD] < 0.35) continue; const press = m === S[C0 + 1 - t] && (bits[1 - t] & 16) && !(S[P0 + 1 - t] & 16);
          if (press && d < 15) { S[EV] |= SFX.tackle; if (rnd(S) < 0.66) { S[o + STUN] = 0.35; take(S, m); if (t) S[EV] |= SFX.mine; return; } S[e + STUN] = 0.4; } else if (d < 6.5 && rnd(S) < (S[e + X] * dirOf(t) > S[o + X] * dirOf(t) ? 4.5 : 1.2) * dt) { S[o + STUN] = 0.25; take(S, m); S[EV] |= SFX.tackle; return; }
        }
        return;
      }
      if (S[KT] > 0) S[KT] -= dt; else S[KP] = 0;
      if (S[RECV]) { // a pass always finds its man: the ball turns after him, and only another player on the way can have it
        const q = who(S[RECV]), dx = lim(S[q + X], L + 3, R - 3) - S[BX], dy = lim(S[q + Y], T + 3, B - 3) - S[BY], far = Math.hypot(dx, dy), v = Math.min(Math.max(Math.hypot(S[BVX], S[BVY]), 105), far / dt);
        if (far > 0.5) { S[BVX] = (dx / far) * v; S[BVY] = (dy / far) * v; } else S[BVX] = S[BVY] = 0;
      }
      S[BVZ] -= 160 * dt; S[BZ] += S[BVZ] * dt; if (S[BZ] <= 0) { S[BZ] = 0; S[BVZ] = S[BVZ] < -26 ? -S[BVZ] * 0.5 : 0; } const drag = 1 - (S[BZ] > 0.5 ? 0.16 : 0.72) * dt; S[BVX] *= drag; S[BVY] *= drag; S[BX] += S[BVX] * dt; S[BY] += S[BVY] * dt;
      for (const t of [0, 1]) { const b = bits[t], r = S[RECV] && side(S[RECV]) === t; if (r && (b & 32)) S[CH0 + t] = Math.min(0.5, S[CH0 + t] + dt); else if (!r) S[CH0 + t] = 0; }
      const speed = Math.hypot(S[BVX], S[BVY]); let best = 0, near = 1e9;
      for (let m = 1; m <= 12; m++) {
        const o = who(m), i = (m - 1) % 6, t = side(m); if (S[KP] === m || S[o + STUN] > 0) continue;
        if (!i && Math.abs(S[o + X] - (t ? R : L)) < 60) { // the keeper's hands
          const dx = Math.abs(S[BX] - S[o + X]), dy = Math.abs(S[BY] - S[o + Y]);
          if (dx < 8 && dy < 12 && S[BZ] < 21) {
            if (S[LAST] !== t && speed > 120) {
              if (rnd(S) > 0.98 - Math.max(0, speed - 200) / 480 - dy * 0.015) { S[KP] = m; S[KT] = 0.4; continue; } // too good for him
              S[EV] |= SFX.save | (t ? 0 : SFX.mine); if (speed > 225) { S[LAST] = t; S[KP] = m; S[KT] = 0.35; S[BVX] = dirOf(t) * (40 + rnd(S) * 50); S[BVY] = (S[BY] < MID ? -1 : 1) * (70 + rnd(S) * 60); S[BVZ] = 45; S[RECV] = 0; return; }
            }
            take(S, m); return;
          } continue;
        }
        const d = gap(S, o, S[BX], S[BY]); if (S[BZ] > 13 || d > (S[RECV] === m ? 10 : 8)) continue;
        if (speed > 195 && S[RECV] !== m) { if (S[LAST] !== t) { S[KP] = m; S[KT] = 0.25; if (rnd(S) < 0.5) { S[BVX] *= -0.22; S[BVY] = S[BVY] * 0.3 + (rnd(S) - 0.5) * 80; S[LAST] = t; S[RECV] = 0; S[EV] |= SFX.tackle; return; } } continue; }
        if (d < near) { near = d; best = m; }
      }
      if (best) { const t = side(best), c = S[CH0 + t], r = S[RECV] === best; take(S, best); S[CH0 + t] = r ? c : 0; S[CH1 - t] = 0; }
    }

    function lines(S) {
      const x = S[BX], y = S[BY];
      for (const t of [0, 1]) {
        const line = mouth(t), past = t ? x < line : x > line; if (!past) continue; const off = Math.abs(y - MID);
        if (off < POST && S[BZ] < BAR) { S[S0 + t] += 1; S[PHASE] = 2; S[PT] = 2.6; S[RT] = t; S[OWN] = 0; S[RECV] = 0; S[CH0] = S[CH1] = 0; S[EV] |= SFX.goal; return; }
        if (!S[OWN] && Math.abs(off - POST) < 2.2 && S[BZ] < BAR + 1) { S[BX] = line - dirOf(t) * 2; S[BVX] *= -0.6; S[EV] |= SFX.post; return; }
        if (S[LAST] === t) dead(S, 1 - t, 3, line - dirOf(t) * 26, MID + (y < MID ? -14 : 14)); else dead(S, t, 2, line - dirOf(t) * 3, y < MID ? T + 3 : B - 3); return;
      }
      if (y < T || y > B) dead(S, 1 - S[LAST], 1, lim(x, L + 8, R - 8), y < T ? T + 2 : B - 2);
    }

    const both = [0, 0];
    function step(S, i0, i1, dt) {
      S[EV] = 0; if (S[PHASE] === 3) return; both[0] = i0; both[1] = i1;
      if (S[PHASE] === 0) { if ((S[PT] -= dt) <= 0) { S[PHASE] = 1; S[EV] |= SFX.whistle | SFX.kick; } }
      else if (S[PHASE] === 2) {
        S[BVX] *= 1 - 5 * dt; S[BVY] *= 1 - 5 * dt; S[BX] = lim(S[BX] + S[BVX] * dt, L - 11, R + 11); S[BY] = lim(S[BY] + S[BVY] * dt, MID - POST + 2, MID + POST - 2); S[BZ] = Math.max(0, S[BZ] - 50 * dt);
        for (let n = 1; n <= 12; n++) { const o = who(n); S[o + VX] *= 1 - 5 * dt; S[o + VY] *= 1 - 5 * dt; S[o + X] += S[o + VX] * dt; S[o + Y] += S[o + VY] * dt; if (S[o + SLIDE] > 0) S[o + SLIDE] = Math.max(0, S[o + SLIDE] - dt); }
        if ((S[PT] -= dt) <= 0) { if (S[S0] !== S[S1] && (S[OT] || S[CLOCK] <= 0)) S[PHASE] = 3; else kickoff(S, 1 - S[RT], 1.4); }
      } else if (S[PHASE] === 4) {
        people(S, both, dt); if ((S[PT] -= dt) <= 0) {
          const n = S[TAKER], o = who(n), t = side(n); S[PHASE] = 1; S[o + X] = S[RX]; S[o + Y] = S[RY]; S[o + VX] = S[o + VY] = S[o + STUN] = S[o + SLIDE] = 0; const cx = FW / 2 - S[RX], cy = MID - S[RY], c = Math.hypot(cx, cy) || 1;
          S[o + DX] = S[RK] === 1 ? 0 : S[RK] === 3 ? dirOf(t) : 0; S[o + DY] = S[RK] === 3 ? 0 : Math.sign(cy); take(S, n); S[HOLD] = -0.6;
          for (let i = 1; i < 6; i++) { const e = at(1 - t, i), d = gap(S, e, S[RX], S[RY]); if (d < 32) { S[e + X] += (cx / c) * (32 - d); S[e + Y] += (cy / c) * (32 - d); } }
        }
      } else {
        people(S, both, dt); fight(S, both, dt); lines(S);
        if (S[PHASE] === 1) { if (S[OT]) { S[CLOCK] += dt; if (S[CLOCK] > 60) S[PHASE] = 3; } else { S[CLOCK] = Math.max(0, S[CLOCK] - dt); if (!S[CLOCK] && (S[OWN] || S[RECV])) { if (S[S0] !== S[S1]) S[PHASE] = 3; else { S[OT] = 1; kickoff(S, rnd(S) < 0.5 ? 0 : 1, 2.6); } } } } // a shot in the air still counts
      }
      S[P0] = i0; S[P1] = i1;
    }

    // The other manager: the same buttons as anybody
    const aimBits = (x, y) => (x > 0.38 ? 2 : x < -0.38 ? 1 : 0) | (y > 0.38 ? 8 : y < -0.38 ? 4 : 0);
    class Bot {
      constructor(me, rnd, level) { this.me = me; this.rnd = rnd; this.skill = Math.min(0.85, level * 0.12 - 0.04); this.wait = 0; this.bits = 0; this.power = 0; this.aim = 0; this.rest = 0; }
      room(S, x, y) { let near = 99; for (let i = 0; i < 6; i++) near = Math.min(near, gap(S, at(1 - this.me, i), x, y)); return near; }
      input(S) {
        const t = this.me, d = dirOf(t); if (S[PHASE] !== 1) { this.power = 0; this.bits = 0; this.wait = 0; return 0; }
        if (this.rest > 0) this.rest--; const n = S[OWN], mine = n && side(n) === t, r = S[RECV] && side(S[RECV]) === t;
        if (mine && this.power) { if (S[CH0 + t] >= this.power) { this.power = 0; this.wait = 6; return this.aim; } return 32 | this.aim; }
        this.power = 0; if (this.wait-- > 0) return this.bits & ~48; this.wait = Math.round(15 - this.skill * 11);
        // An easy opponent stops to think, with the ball and without it
        if (this.rnd() < (1 - this.skill) * (mine ? 0.24 : 0.16)) { this.wait = Math.round(14 + (1 - this.skill) * 26); return (this.bits = 0); }
        if (mine) {
          const o = who(n), x = S[o + X], y = S[o + Y], goal = Math.abs(mouth(t) - x), k = at(1 - t, 0), wide = Math.abs(y - MID);
          if ((n - 1) % 6 === 0) { if (S[HOLD] < 0.7) return (this.bits = 0); }
          else if (goal < 125 && wide < 26 + goal * 0.45) { let clear = true; for (let i = 1; i < 6; i++) { const e = at(1 - t, i), dx = (S[e + X] - x) * d; if (dx > 0 && dx < goal - 10 && Math.abs(S[e + Y] - (y + (MID - y) * (dx / goal))) < 7) clear = false; } if ((clear || goal < 45) && S[HOLD] > (1 - this.skill) * 1.3) { if (goal < 95 || this.rnd() < 0.25) { this.aim = this.rnd() > this.skill + 0.1 ? 0 : S[k + Y] > MID + (this.rnd() - 0.5) * 4 ? 4 : 8; this.power = 0.2 + this.rnd() * 0.2 + goal / 600; return 32 | this.aim; } } }
          const hot = this.room(S, x + d * 10, y); let best = null, top = hot < 22 ? 4 : 30 - S[HOLD] * 6; if (S[HOLD] > 0.25) for (let i = 1; i < 6; i++) { const q = at(t, i); if (q === o) continue; const dx = S[q + X] - x, dy = S[q + Y] - y, far = Math.hypot(dx, dy); if (far < 28 || far > 210) continue; let v = dx * d * 0.32 + Math.min(40, this.room(S, S[q + X], S[q + Y])) * 0.7 - far * 0.09; for (let j = 1; j < 6; j++) { const e = at(1 - t, j), s = lim(((S[e + X] - x) * dx + (S[e + Y] - y) * dy) / (far * far), 0.1, 0.95); if (Math.hypot(x + dx * s - S[e + X], y + dy * s - S[e + Y]) < 11) v -= 30 * this.skill; } if (v > top) { top = v; best = [dx / far, dy / far]; } }
          if (best || (n - 1) % 6 === 0) { this.bits = best ? aimBits(best[0], best[1]) : aimBits(d, 0); return this.bits | 16; }
          let turn = null, max = -1e9; for (let a = 0; a < 8; a++) { const ux = Math.cos(a * 0.7854), uy = Math.sin(a * 0.7854), nx = x + ux * 22, ny = y + uy * 22; let v = ux * d * 20 - Math.abs(ny - MID) * (goal < 130 ? 0.45 : 0.08); const e = this.room(S, nx, ny); v -= Math.max(0, 26 - e) * 2.2; if (nx < L + 10 || nx > R - 10 || ny < T + 8 || ny > B - 8) v -= 60; if (v > max) { max = v; turn = [ux, uy]; } }
          return (this.bits = aimBits(turn[0], turn[1]) | (hot > 30 && goal > 90 && this.skill > 0.45 && S[ST0 + t] > 0.3 ? 128 : 0));
        }
        if (r) { const o = who(S[RECV]); return (this.bits = Math.abs(mouth(t) - S[o + X]) < 70 && Math.abs(S[o + Y] - MID) < 45 ? 32 | (S[at(1 - t, 0) + Y] > MID ? 4 : 8) : 0); }
        const o = who(S[C0 + t]), lead = n ? 0.22 : 0.35, dx = S[BX] + S[BVX] * lead - (n ? d * 5 : 0) - S[o + X], dy = S[BY] + S[BVY] * lead - S[o + Y], far = Math.hypot(dx, dy) || 1, ball = gap(S, o, S[BX], S[BY]);
        this.bits = far > 3 ? aimBits(dx / far, dy / far) | (far > 90 - this.skill * 60 && S[ST0 + t] > 0.3 ? 128 : 0) : 0;
        if (n && !this.rest && (n - 1) % 6) { if (ball < 13) { this.rest = Math.round(90 - this.skill * 70); return this.bits | 16; } if (ball < 24 && this.rnd() < this.skill * 0.13) { this.rest = 60; return this.bits | 32; } }
        return this.bits;
      }
    }
    const SCALE = new Float64Array(SIZE).fill(10); for (const i of [PT, CLOCK, KT, CH0, CH1, HOLD, ST0, ST0 + 1, LK0, LK0 + 1]) SCALE[i] = 100; SCALE[SEED] = 1; for (let n = 1; n <= 12; n++) for (const k of [DX, DY, STUN, SLIDE]) SCALE[who(n) + k] = 100;
    const SPOTS = [BX]; for (let n = 1; n <= 12; n++) SPOTS.push(who(n));
    return { FW, FH, L, R, T, B, MID, POST, BAR, MATCH, SFX, PHASE, PT, CLOCK, S0, S1, OT, EV, BX, BY, BZ, OWN, C0, CH0, ST0, RT, RK, RECV, X, Y, VX, VY, DX, DY, STUN, SLIDE, SPOTS, who, side, fresh, step, Bot, ...wire(SCALE) };
  })();

  GAMES.push({ id: "soccer", name: "Pixel Cup", about: "Pixel football, six against six. Beat the bot, or play a friend.", like: "Football", live: true, lives: 2,
    vs: "Six against six, two minutes. Most goals wins.",
    make(g) {
      const Q = Pitch; let camX = 120, camY = 48, party = [];
      return sharedMatch(g, Q, {
        them: "Mohsen FC", unit: 100, hand: (S, m) => { const n = S[Q.OWN] || S[Q.RECV]; return n && Q.side(n) === m.me ? 0 : 1; },
        listen(e, S, m) {
          const F = Q.SFX, mine = e & F.mine && m.mode === "bot";
          if (e & F.goal) { g.sfx("win"); const t = S[Q.RT]; m.goal(t); for (let i = 0; i < 50; i++) party.push({ x: S[Q.BX], y: S[Q.BY] - 6, vx: (g.fx() - 0.5) * 190, vy: -g.fx() * 130, t: 0.7 + g.fx(), c: i % 3 ? KITS[t][0] : "#fffaf0" }); }
          if (e & F.save) { g.sfx("bonus"); g.say("Saved!", 0.9); } if (e & F.post) { g.sfx("hit"); g.say("Off the post!", 0.9); }
          if (e & F.shot) g.sfx("hit"); if (e & F.pass) g.sfx("tick"); if (e & F.tackle) g.sfx("brick"); if (e & F.whistle) g.sfx("bonus");
          if (mine) g.add(e & F.save ? 20 : 2);
          if (S[Q.PHASE] === 4 && e & F.whistle) g.say(["", "Throw-in", "Corner!", "Goal kick"][S[Q.RK]], 0.9);
        },
        tick() { party = party.filter((q) => { q.x += q.vx * STEP; q.y += q.vy * STEP; q.vy += 160 * STEP; return (q.t -= STEP) > 0; }); },
        draw(p, ctx, S, m) {
          const bx = S[Q.BX] + m.off[0], by = S[Q.BY] + m.off[1], tx = clamp(bx - W / 2, 0, Q.FW - W), ty = clamp(by - 92, 0, Q.FH - (H - TOP)); const k = m.frame > 1 ? 0.09 : 1; camX += (tx - camX) * k; camY += (ty - camY) * k;
          const cx = Math.round(camX * K) / K, cy = Math.round(camY * K) / K; ctx.save(); ctx.beginPath(); ctx.rect(0, TOP, W, H - TOP); ctx.clip(); ctx.translate(-cx, TOP - cy);
          for (let i = Math.floor(cx / 40); i <= (cx + W) / 40; i++) p.rect(i * 40, 0, 40, Q.FH, i % 2 ? "#2f7d46" : "#35874d");
          p.rect(cx, 0, W, 13, "#1b2240"); for (let i = Math.floor(cx / 8); i < (cx + W) / 8; i++) { p.rect(i * 8 + 1, 2 + ((i * 7 + (m.frame >> 4)) % 3 ? 0 : 1), 4, 4, ["#e0a458", "#d9483b", "#7fb7e0", "#f0c39a", "#a9e0c2"][(i * 11) % 5 >> 0]); }
          p.rect(cx, 9, W, 6, "#fffaf0"); for (let i = 0; i < 4; i++) p.text(["HONEST CAFÉ", "R3D COLA", "PIXEL CUP", "MOHSEN CATS"][i], i * 125 + 14, 14, ["#c0392b", "#26629c", "#2f7d46", "#a55a1c"][i], 6);
          const w = "#d8efdc", { L, R, T, B, MID, POST } = Q; p.rect(L, T, R - L, 1, w); p.rect(L, B, R - L, 1, w); p.rect(L, T, 1, B - T, w); p.rect(R, T, 1, B - T + 1, w); p.rect(240, T, 1, B - T, w); p.circle(240, MID, 30, w, 1); p.circle(240, MID, 1.5, w);
          for (const s of [0, 1]) { const x = s ? R : L, d = s ? -1 : 1, box = (a, h) => { p.rect(Math.min(x, x + d * a), MID - h, a, 1, w); p.rect(Math.min(x, x + d * a), MID + h, a, 1, w); p.rect(x + d * a, MID - h, 1, h * 2 + 1, w); }; box(62, 58); box(24, 36); const gx = s ? R + 1 : L - 13; p.rect(gx, MID - POST - 5, 13, POST * 2 + 5, "#1f5a35"); for (let i = 0; i < 4; i++) p.rect(gx + i * 4, MID - POST - 5, 0.7, POST * 2 + 5, "#cfe3d4"); for (let i = 0; i < 12; i++) p.rect(gx, MID - POST - 5 + i * 5, 13, 0.7, "#cfe3d4"); p.rect(x - 1, MID - POST - 6, 2, 7, "#fffaf0"); p.rect(x - 1, MID + POST - 6, 2, 7, "#fffaf0"); p.rect(x - 1, MID - POST - 6, 2, POST * 2, "#fffaf0"); }
          const list = []; for (let n = 1; n <= 12; n++) list.push(n); const py = (n) => S[Q.who(n) + 1] + m.off[n * 2 + 1]; list.sort((a, b) => py(a) - py(b)); let ball = false;
          const drawBall = () => { ball = true; const z = S[Q.BZ]; p.oval(bx, by + 0.5, 2.6, 1.2, "#1f5a35"); p.circle(bx, by - 2.5 - z, 2.7, "#1b1622"); p.circle(bx, by - 2.5 - z, 2.1, "#fffaf0"); p.rect(bx - 0.7 + Math.sin(bx) * 0.8, by - 3.2 - z, 1.2, 1.2, "#1b1622"); };
          for (const n of list) {
            const o = Q.who(n), x = S[o + Q.X] + m.off[n * 2], y = py(n), t = Q.side(n), i = (n - 1) % 6, v = Math.hypot(S[o + Q.VX], S[o + Q.VY]), down = S[o + Q.SLIDE] > 0 || S[o + Q.STUN] > 0.3; if (!ball && y > by) drawBall(); if (x < cx - 12 || x > cx + W + 12) continue;
            const mine = m.mode === "local" ? n === S[Q.C0 + t] : t === m.me && n === S[Q.C0 + t]; p.oval(x, y, 5, 1.8, "#1f5a35"); if (mine) p.oval(x, y, 6.5, 3, t ? "#ffd57e" : "#bfe3ff", 1);
            footballer(p, x, y, { team: t, n: i, keeper: !i, run: v > 8 ? m.frame * 0.36 + n : 0, face: S[o + Q.DX] < 0 ? -1 : 1, down: down ? (S[o + Q.VX] < 0 || (!S[o + Q.VX] && t) ? 1 : -1) : 0, arms: S[Q.PHASE] === 2 && S[Q.RT] === t ? 1 : 0 });
            if (mine) { p.rect(x - 2.5, y - 23, 5, 2, "#fffaf0"); p.rect(x - 1, y - 21, 2, 2, "#fffaf0"); const air = S[Q.ST0 + t]; if (air < 0.98) { p.rect(x - 6, y + 4, 12, 2, "#1b1622"); p.rect(x - 6, y + 4, 12 * Math.max(0, air), 2, air > 0.3 ? "#a9e0c2" : "#d9483b"); } const c = S[Q.CH0 + t]; if (c > 0) { const f = Math.min(1, c / 0.6); p.rect(x - 9, y - 28, 18, 3, "#1b1622"); p.rect(x - 8, y - 27.5, 16 * f, 2, f > 0.88 ? "#d9483b" : f > 0.4 ? "#f2c14e" : "#8fd36b"); } }
          }
          if (!ball) drawBall(); party.forEach((q) => p.rect(q.x, q.y, 2, 2, q.c)); ctx.restore();
          // the little map
          const rx = W / 2 - 29, ry = H - 31, s = 58 / Q.FW; p.rect(rx - 1, ry - 1, 60, 30, "#1b1622"); p.rect(rx, ry, 58, 28, "#24603a"); p.rect(W / 2, ry, 0.7, 28, "#5fa877"); for (let n = 1; n <= 12; n++) { const o = Q.who(n); p.rect(rx + S[o] * s - 1, ry + S[o + 1] * 0.107 - 1, 2, 2, KITS[Q.side(n)][0]); } p.rect(rx + bx * s - 1, ry + by * 0.107 - 1, 2, 2, "#fffaf0");
          p.rect(0, TOP, W, 14, "#1b2240"); m.labels(p, 25, "#9fd0f0", "#f6c79a");
          if (S[Q.OT] && S[Q.PHASE] === 0) p.text("Next goal wins", W / 2, 60, "#fffaf0", 10, "center"); else if (S[Q.PHASE] === 0 && S[Q.CLOCK] === Q.MATCH) p.text("Kick-off!", W / 2, 60, "#ffd57e", 14, "center");
        },
      });
    } });

  // ------------------------------------------------------------------ Penalties: pick a corner to shoot at, or to dive to.
  const Spot = (() => {
    const [PHASE, PT, CLOCK, S0, S1, OT, EV, SEED, N, ZS, ZK, READY, PW, P0, P1, RES, TX, TY, H0, H1, AGE, KS] = Array.from({ length: 22 }, (_, i) => i), SIZE = 24, THINK = 12;
    const SFX = { goal: 8, save: 16, miss: 32, shot: 4, whistle: 128, move: 1, mine: 256 }, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
    const rnd = (S) => (S[SEED] = (S[SEED] * 16807) % 2147483647) / 2147483647;
    const next = (S) => { S[PHASE] = 1; S[PT] = THINK; S[ZS] = S[ZK] = 4; S[READY] = S[PW] = S[RES] = S[AGE] = 0; S[EV] |= SFX.whistle; };
    function fresh(seed = 1) { const S = new Float64Array(SIZE); S[SEED] = (Math.abs(Math.floor(seed)) % 2147483000) + 1; for (let i = 0; i < 4; i++) rnd(S); S[PT] = 1.6; S[CLOCK] = THINK; return S; }
    // Six places: 0 1 2 high, 3 4 5 low
    const move = (z, b, old) => { const hit = (k) => (b & k) && !(old & k); let c = z % 3, r = z > 2 ? 1 : 0; if (hit(1)) c = Math.max(0, c - 1); if (hit(2)) c = Math.min(2, c + 1); if (hit(4)) r = 0; if (hit(8)) r = 1; return r * 3 + c; };
    function strike(S) {
      const z = S[ZS], k = S[ZK], p = S[PW], col = z % 3, luck = rnd(S), same = k % 3 === col; S[PHASE] = 5; S[PT] = 0.42; S[EV] |= SFX.shot; S[TX] = (col - 1) * 0.76 + (rnd(S) - 0.5) * 0.1; S[TY] = z < 3 ? 0.74 : 0.16; let res = 1;
      if (p > 0.9) { if (luck < 0.8) res = 3; } else if (z === k) { if (luck < (p > 0.6 ? 0.86 : 0.98)) res = 2; } else if (same) { if (luck < (p > 0.6 ? 0.16 : 0.45)) res = 2; } else if (p < 0.3 && Math.abs((k % 3) - col) === 1 && luck < 0.45) res = 2; else if (col !== 1 && z < 3 && p > 0.6 && luck > 0.95) res = 4;
      if (res === 3) S[TY] = 1.32; if (res === 4) { S[TX] = (col - 1) * 1.01; } S[RES] = res;
    }
    function step(S, i0, i1, dt) {
      S[EV] = 0; if (S[PHASE] === 3) return; const t = S[N] % 2, b = t ? i1 : i0, ob = S[P0 + t], k = t ? i0 : i1, ok = S[P1 - t]; S[P0] = i0; S[P1] = i1; S[CLOCK] = S[PHASE] === 1 ? S[PT] : THINK;
      if (S[PHASE] === 0) { if ((S[PT] -= dt) <= 0) next(S); return; }
      if (S[PHASE] === 1 || S[PHASE] === 4) { S[AGE] += dt; const z = move(S[ZK], k, ok); if (z !== S[ZK]) { S[ZK] = z; S[EV] |= SFX.move; } if ((k & 16) && !(ok & 16)) S[READY] = 1; }
      if (S[PHASE] === 1) {
        const z = move(S[ZS], b, ob); if (z !== S[ZS]) { S[ZS] = z; S[EV] |= SFX.move; } S[PT] -= dt; const hold = b & 48;
        if (hold && (S[PW] > 0 || !(ob & 48))) S[PW] = Math.min(1, S[PW] + dt / 1.05); if (S[PT] <= 0 && !S[PW]) S[PW] = 0.5;
        if (S[PW] > 0 && (!hold || S[PT] <= 0)) { S[PHASE] = 4; S[PT] = 0.85; } return;
      }
      if (S[PHASE] === 4) { if (S[PT] > 0.6 && !S[READY] && S[AGE] < 4) return; if ((S[PT] -= dt) <= 0) strike(S); return; } // the keeper gets a moment to choose
      if (S[PHASE] === 5) {
        if ((S[PT] -= dt) > 0) return; const goal = S[RES] === 1; if (goal) { S[S0 + t] += 1; S[H0 + t] += 2 ** Math.floor(S[N] / 2); } S[EV] |= (goal ? SFX.goal : S[RES] === 2 ? SFX.save : SFX.miss) | (goal ? (t ? 0 : SFX.mine) : S[RES] === 2 && t ? SFX.mine : 0); S[PHASE] = 2; S[PT] = 1.7; return;
      }
      if ((S[PT] -= dt) > 0) return; if (S[PHASE] !== 2) return; S[N] += 1; const a = Math.ceil(S[N] / 2), c = Math.floor(S[N] / 2), left = (n) => Math.max(0, 5 - n), lead = S[S0] - S[S1];
      if (S[N] < 10 ? lead > left(c) || -lead > left(a) : a === c && (lead || a >= 10)) S[PHASE] = 3; else { if (S[N] >= 10) S[OT] = 1; next(S); }
    }
    class Bot { // it remembers where you like to shoot and to dive, and sometimes reads your run-up
      constructor(me, rnd, level) { this.me = me; this.rnd = rnd; this.level = level; this.shots = [1, 0.6, 1, 1.3, 0.6, 1.3]; this.dives = [1, 1, 1, 1, 1, 1]; this.n = -1; this.seen = -1; this.old = 0; }
      pick(w) { let s = 0; for (const v of w) s += v; let r = this.rnd() * s; for (let i = 0; i < 6; i++) if ((r -= w[i]) <= 0) return i; return 5; }
      input(S) {
        const shooter = S[N] % 2 === this.me;
        if (S[PHASE] === 5 && this.seen !== S[N]) { this.seen = S[N]; const l = shooter ? this.dives : this.shots; for (let i = 0; i < 6; i++) l[i] *= 0.9; l[shooter ? S[ZK] : S[ZS]] += 1.6; }
        if (S[PHASE] !== 1 && S[PHASE] !== 4) { this.old = 0; return 0; }
        if (this.n !== S[N]) { this.n = S[N]; this.f = 0; this.wait = 50 + this.rnd() * 60; this.read = this.rnd() < Math.min(0.5, 0.12 + this.level * 0.05); this.to = shooter ? this.pick(this.dives.map((v, i) => (i % 3 === 1 ? 0.35 : 1) / (v * v))) : this.pick(this.shots.map((v) => v * v)); this.power = 0.66 + this.rnd() * 0.2 + (this.rnd() < 0.06 ? 0.1 : 0); }
        this.f += 1; if (!shooter && S[PHASE] === 4 && S[PT] < 0.5 && this.read && this.f) { this.to = this.rnd() < 0.72 ? S[ZS] : (S[ZS] + 3) % 6; this.read = false; }
        let bits = 0; const z = shooter ? S[ZS] : S[ZK], late = !shooter && S[PHASE] === 4;
        if (this.f > 20 && z !== this.to && (this.f % 8 === 0 || late) && !this.old) { const dc = (this.to % 3) - (z % 3); bits = dc ? (dc > 0 ? 2 : 1) : this.to < 3 ? 4 : 8; }
        if (shooter && this.f > this.wait && z === this.to && S[PHASE] === 1 && S[PW] < this.power) bits = 16; if (!shooter && this.f > this.wait && !this.old && !bits) bits = 16;
        this.old = shooter && bits === 16 ? 0 : bits; return bits;
      }
    }
    const SCALE = new Float64Array(SIZE).fill(1); for (const i of [PT, CLOCK, PW, TX, TY, AGE]) SCALE[i] = 1000;
    return { PHASE, PT, CLOCK, S0, S1, OT, EV, N, ZS, ZK, READY, PW, RES, TX, TY, H0, SFX, SPOTS: [], fresh, step, Bot, ...wire(SCALE) };
  })();

  GAMES.push({ id: "penalty", name: "Penalty Shootout", about: "Pick your corner and shoot, then stand in goal and guess theirs.", like: "Penalties", live: true, lives: 2,
    vs: "Five penalties each, then sudden death.",
    make(g) {
      const Q = Spot, GX = 45, GY = 98, GW = 150, GH = 56; let party = [];
      const place = (z) => [120 + ((z % 3) - 1) * 50, z < 3 ? GY - 40 : GY - 14];
      return sharedMatch(g, Q, {
        them: "Mohsen", unit: 100, hand: (S, m) => (S[Q.N] % 2 === m.me ? 0 : 1), info: (S) => `${S[Q.S0]} – ${S[Q.S1]}  ${S[Q.OT] ? "Sudden death" : `Kick ${Math.min(5, Math.floor(S[Q.N] / 2) + 1)} of 5`}`,
        listen(e, S, m) {
          const F = Q.SFX, t = S[Q.N] % 2; if (e & F.move && m.mode !== "local") g.sfx("tick"); if (e & F.shot) g.sfx("hit"); if (e & F.whistle) g.sfx("bonus");
          if (e & F.goal) { g.sfx("win"); m.goal(t); for (let i = 0; i < 40; i++) party.push({ x: 120 + (g.fx() - 0.5) * 150, y: 44, vx: (g.fx() - 0.5) * 60, vy: g.fx() * 30, t: 0.8 + g.fx(), c: i % 3 ? KITS[t][0] : "#fffaf0" }); }
          if (e & F.save) { g.sfx(t === m.me ? "lose" : "win"); g.say("SAVED!", 1.4); if (m.mode === "bot" && t) g.add(100 * g.level); } if (e & F.miss) { g.sfx("lose"); g.say(S[Q.RES] === 4 ? "Off the post!" : "Over the bar!", 1.4); }
        },
        tick() { party = party.filter((q) => { q.x += q.vx * STEP; q.y += q.vy * STEP; q.vy += 40 * STEP; return (q.t -= STEP) > 0; }); },
        draw(p, ctx, S, m) {
          const ph = S[Q.PHASE], t = S[Q.N] % 2, k = 1 - t, f = m.frame, cheer = ph === 2 && S[Q.RES] === 1;
          p.rect(0, TOP, W, 60, "#1b2240"); for (let r = 0; r < 4; r++) for (let i = 0; i < 25; i++) { const y = 24 + r * 11 - (cheer && (i + r + (f >> 3)) % 2 ? 2 : 0); p.rect(i * 10 + (r % 2) * 5, y, 5, 5, SKINS[(i * 3 + r) % 4]); p.rect(i * 10 - 1 + (r % 2) * 5, y + 5, 7, 5, ["#3a4680", "#5a3a24", "#26629c", "#a55a1c", "#4b464b"][(i * 7 + r * 3) % 5]); }
          p.rect(0, 66, W, 10, "#fffaf0"); ["HONEST CAFÉ", "R3D COLA", "MOHSEN CATS"].forEach((s, i) => p.text(s, 6 + i * 84, 74, ["#c0392b", "#26629c", "#a55a1c"][i], 8));
          for (let i = 0; i < 6; i++) p.rect(0, 76 + i * 18, W, 18, i % 2 ? "#2f7d46" : "#35874d"); p.rect(0, GY, W, 1, "#d8efdc"); p.rect(14, 128, W - 28, 1, "#d8efdc"); p.oval(120, 152, 4, 1.6, "#d8efdc");
          p.rect(GX, GY - GH, GW, GH, "#22304e"); for (let i = 0; i <= 25; i++) p.rect(GX + i * 6, GY - GH, 0.6, GH, "#7d8bb0"); for (let i = 0; i <= 9; i++) p.rect(GX, GY - GH + i * 6, GW, 0.6, "#7d8bb0"); p.rect(GX - 3, GY - GH - 3, 3, GH + 3, "#fffaf0"); p.rect(GX + GW, GY - GH - 3, 3, GH + 3, "#fffaf0"); p.rect(GX - 3, GY - GH - 3, GW + 6, 3, "#fffaf0");
          const role = m.me === t ? "shoot" : "keep", mine = role === "shoot" ? S[Q.ZS] : S[Q.ZK];
          if (m.mode !== "local" && (ph === 1 || ph === 4) && !(role === "shoot" && ph === 4)) { const [x, y] = place(mine), c = role === "shoot" ? "#ffd57e" : "#a9e0c2", a = 9 + Math.sin(f / 9); p.circle(x, y, a, c, 1.6); p.rect(x - 1, y - a - 2, 2, 5, c); p.rect(x - 1, y + a - 3, 2, 5, c); p.rect(x - a - 2, y - 1, 5, 2, c); p.rect(x + a - 3, y - 1, 5, 2, c); }
          // the keeper
          const fly = ph === 5 ? 1 - S[Q.PT] / 0.42 : ph === 2 ? 1 : 0, zk = S[Q.ZK], ck = (zk % 3) - 1, kx = 120 + (fly ? ck * 46 * Math.min(1, fly * 1.3) : Math.sin(f / 16) * 7), ky = GY + 1 - (fly && zk < 3 ? Math.sin(Math.min(1, fly) * 1.9) * 16 : 0);
          ctx.save(); ctx.translate(kx, ky); ctx.scale(2, 2); if (fly && ck) { ctx.translate(0, -7); ctx.rotate(ck * 1.25 * Math.min(1, fly * 1.6)); ctx.translate(0, 7); } footballer(p, 0, 0, { team: k, n: 0, keeper: true, arms: fly || S[Q.READY] ? 1 : 0, run: fly ? 0 : Math.sin(f / 16) }); ctx.restore();
          // the ball
          if (ph === 5 || ph === 2) {
            const q = Math.min(1, fly), save = S[Q.RES] === 2, tx = save ? kx + ck * 12 : 120 + S[Q.TX] * 72, ty = save ? ky - (zk < 3 ? 22 : 14) : GY - 3 - S[Q.TY] * 50; let x = 120 + (tx - 120) * q, y = 150 + (ty - 150) * q, r = 5 - q * 2; if (ph === 2) { const u = Math.min(1, (1.7 - S[Q.PT]) / 0.5); if (S[Q.RES] === 1) y += (GY - 3 - y) * u * u; if (save) { x += ck * 26 * u; y += (GY + 8 - y) * u; } if (S[Q.RES] === 4) { x += Math.sign(S[Q.TX]) * 26 * u; y += 20 * u; } if (S[Q.RES] === 3) { y -= 26 * u; r -= u; } }
            p.circle(x, y, r + 0.7, "#1b1622"); p.circle(x, y, r, "#fffaf0"); p.rect(x - r / 3, y - r / 3, r * 0.7, r * 0.7, "#1b1622");
          } else { p.circle(120, 149, 5.7, "#1b1622"); p.circle(120, 149, 5, "#fffaf0"); p.rect(118, 147, 3, 3, "#1b1622"); p.rect(122, 150, 2, 2, "#1b1622"); }
          // the shooter: in the last half of the run-up the body leans to the chosen side
          const run = ph === 4 ? 1 - Math.max(0, S[Q.PT]) / 0.85 : ph === 5 || ph === 2 ? 1 : 0, lean = ph === 4 && S[Q.PT] < 0.5 ? ((S[Q.ZS] % 3) - 1) * 0.3 : 0; ctx.save(); ctx.translate(92 + run * 18, 172 - run * 14); ctx.rotate(lean); ctx.scale(2.2, 2.2); footballer(p, 0, 0, { team: t, n: 3 + Math.floor(S[Q.N] / 2) % 3, back: true, run: ph === 4 && run > 0.02 ? f * 0.4 : 0, arms: cheer ? 1 : 0 }); ctx.restore();
          party.forEach((q) => p.rect(q.x, q.y, 2, 2, q.c));
          if (ph === 1 && S[Q.PW] > 0 && (m.mode === "local" || role === "shoot")) { p.rect(150, 158, 74, 9, "#1b1622"); p.rect(152, 160, 70 * 0.6, 5, "#5f7f4c"); p.rect(152 + 42, 160, 21, 5, "#8fd36b"); p.rect(152 + 63, 160, 7, 5, "#d9483b"); p.rect(151 + 70 * S[Q.PW], 157, 2, 11, "#fffaf0"); }
          p.rect(3, 29, 43, 10, "#1b2240"); p.rect(W - 46, 29, 43, 10, "#1b2240");
          for (const s of [0, 1]) { const done = Math.floor((S[Q.N] + (ph === 2 ? 1 : 0) + (s ? 0 : 1)) / 2), from = Math.max(0, Math.min(5, Math.ceil(S[Q.N] / 2) - 4)); for (let i = 0; i < 5; i++) { const n = i + from, x = s ? W - 8 - (4 - i) * 8 : 8 + i * 8, hit = Math.floor(S[Q.H0 + s] / 2 ** n) % 2; p.circle(x, 34, 3, "#1b1622"); p.circle(x, 34, 2.2, n < done ? (hit ? "#8fd36b" : "#d9483b") : "#5c6ca8"); } }
          m.labels(p, 26, "#9fd0f0", "#f6c79a");
          if (ph === 1 || ph === 0 || ph === 4) { const s = m.mode === "local" ? `${m.names[t]} shoots, ${m.names[k]} in goal` : role === "shoot" ? "Your kick: pick a corner, hold Shoot" : ph === 4 ? "Watch the body!" : S[Q.READY] ? "Ready…" : "In goal: pick a side, then Ready"; p.rect(0, 107, W, 13, "#1b1622"); p.text(s, W / 2, 116.5, "#fffaf0", 8, "center"); }
        },
      });
    } });
  // ---- Daily Trivia: five questions a day, the same five for everybody. A new day starts at midnight UTC.
  const BANK_FILE = "trivia.js?v=d2e4e8fc", HERE = document.currentScript?.src; // the end of this address follows the file's contents (a test checks it)
  const KINDS = ["Geography", "History", "Science", "Film, music & books", "Everything else"], DAY = 864e5, FIRST_DAY = Date.UTC(2026, 11, 28) / DAY, SECONDS = 20;
  let bank = null;
  const Quiz = {
    today: () => Math.floor(Date.now() / DAY),
    dayName: (d) => new Date(d * DAY).toISOString().slice(0, 10),
    quizLeft() { const m = Math.ceil((DAY - (Date.now() % DAY)) / 6e4); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; },
    // One question of each kind. Everybody gets the same questions with the answers in the same order.
    quizOf(day) {
      return bank.map((list, k) => {
        const n = day - FIRST_DAY, [text, right, ...wrong] = list[((n % list.length) + list.length) % list.length], rnd = dice(hash(`${day}:${k}`)), answers = [right, ...wrong];
        for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [answers[i], answers[j]] = [answers[j], answers[i]]; }
        return { text, answers, right: answers.indexOf(right) };
      });
    },
    async quizBank() {
      if (bank) return bank;
      await new Promise((ok, no) => { const s = document.createElement("script"); s.src = new URL(BANK_FILE, HERE).href; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("offline")); }; document.head.appendChild(s); });
      return (bank = window.HonestTriviaBank);
    },

    // What was played today is kept on this device, for each account by itself: { d: day, p: points of the answered ones, at: when the open question was shown }
    quizKey: (who) => `honest-arcade:trivia-${who || "guest"}`,
    quizRead(who) { try { const s = JSON.parse(localStorage.getItem(this.quizKey(who))); return s && s.d === this.today() && Array.isArray(s.p) ? s : null; } catch { return null; } },
    quizWrite(who, s) { try { localStorage.setItem(this.quizKey(who), JSON.stringify(s)); } catch {} this.quizMemory = { who, s }; },
    quizMine() {
      const who = this.api.ranks?.uid?.() || "", mine = this.quizRead(who) || (this.quizMemory?.who === who && this.quizMemory.s.d === this.today() ? this.quizMemory.s : null);
      if (mine || !who) return mine;
      const guest = this.quizRead(""); // played first and signed in afterwards: the points come along, once
      if (!guest || guest.of) return null;
      this.quizWrite("", { ...guest, of: 1 }); this.quizWrite(who, { d: guest.d, p: guest.p, at: guest.at }); return this.quizRead(who);
    },
    quizSave(s) { this.quizWrite(this.api.ranks?.uid?.() || "", s); },

    quizCard() {
      const s = this.quizMine(), done = s?.p.length === 5;
      return `<section class="arc-daily"><div aria-hidden="true">?</div><p><b>Daily Trivia</b><span>${done ? `You got ${s.p.reduce((a, b) => a + b, 0)} of 500 today. New questions in <i data-quiz-left>${this.quizLeft()}</i>.` : "Five new questions every day, the same for everybody. Who gets the most points?"}</span></p><button type="button" class="arc-b hot" data-arc="trivia">${done ? "See the ranking" : s ? "Go on" : "Play today's five"}</button></section>`;
    },

    async trivia() {
      this.leaveDuel(); this.stop(); this.game = null; this.view = "trivia"; this.quizTab = "today"; this.title("Daily Trivia"); this.box.classList.remove("is-play");
      this.show("menu", true); this.show("pause", false); this.show("ranks", false);
      this.body.innerHTML = '<div class="arc-quiz"><p>Loading…</p></div>';
      const at = this.quizTurn = {}, here = () => this.quizTurn === at && this.view === "trivia" && !this.closed;
      try { await this.quizBank(); } catch { if (here()) this.quizShow('<p>Could not load the questions. Check your internet.</p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="trivia">Try again</button></div>'); return; }
      if (!here()) return;
      if (this.api.ranks?.trivia && this.api.ranks.signedIn()) { await Promise.race([this.quizFetch(), new Promise((r) => setTimeout(r, 4000))]); if (!here()) return; } // perhaps played on another device
      this.quizNext();
    },
    quizShow(html, focus) { this.body.innerHTML = `<div class="arc-quiz">${html}</div>`; const f = focus ? this.body.querySelector(focus) : null; f?.focus({ preventScroll: true }); },
    quizNext() {
      clearInterval(this.quizT);
      const s = this.quizMine();
      if (!s) {
        this.quizShow(`<div class="arc-qbox"><h3>Five questions a day</h3><ul><li>One each: ${KINDS.join(" · ")}</li><li>${SECONDS} seconds for each. A right answer is 50 points, and up to 50 more for being quick.</li><li>One try a day. The clock keeps going if you leave a question.</li></ul>${this.api.ranks?.signedIn() ? "" : "<p>You can play now and sign in later today: your points will come along.</p>"}<div class="arc-go"><button type="button" class="arc-b hot" data-arc="quizgo">Start</button></div></div>`, "[data-arc=quizgo]");
        return;
      }
      if (s.p.length >= 5) { this.quizEnd(); return; }
      if (!s.at) { s.at = Date.now(); this.quizSave(s); }
      const n = s.p.length, q = this.quizOf(s.d)[n], left = () => Math.min(1, Math.max(0, 1 - (Date.now() - s.at) / 1000 / SECONDS));
      this.quizNow = { s, q, left };
      this.quizShow(`<div class="arc-qbox"><div class="arc-qtop"><b>${n + 1} of 5</b><span>${KINDS[n]}</span><time></time></div><div class="arc-qbar"><i></i></div><h3 tabindex="-1">${esc(q.text)}</h3><div class="arc-qs">${q.answers.map((a, i) => `<button type="button" class="arc-b" data-arc="answer" data-n="${i}"><kbd>${i + 1}</kbd><span>${esc(a)}</span></button>`).join("")}</div><p class="arc-qsay" role="status"></p></div>`, "h3");
      const tick = () => { const f = left(), t = this.body.querySelector(".arc-qtop time"); if (!t) { clearInterval(this.quizT); return; } t.textContent = `${Math.ceil(f * SECONDS)}s`; this.body.querySelector(".arc-qbar i").style.transform = `scaleX(${f})`; if (!f) this.quizAnswer(-1); };
      this.quizT = setInterval(tick, 100); tick();
    },
    quizAnswer(i) {
      const now = this.quizNow; if (!now) return; this.quizNow = null; clearInterval(this.quizT);
      const { s, q, left } = now, ok = i === q.right, points = ok ? 50 + Math.round(50 * left()) : 0;
      s.p.push(points); s.at = 0; this.quizSave(s); this.sound(ok ? "bonus" : "hit");
      this.body.querySelectorAll(".arc-qs button").forEach((b, k) => { b.disabled = true; if (k === q.right) b.classList.add("is-right"); else if (k === i) b.classList.add("is-wrong"); });
      this.body.querySelector(".arc-qsay").innerHTML = `<b>${ok ? `Right! +${points}` : i < 0 ? "Time is up." : "Not this time."}</b>${ok ? "" : ` It is: ${esc(q.answers[q.right])}`}`;
      this.body.querySelector(".arc-qbox").insertAdjacentHTML("beforeend", `<div class="arc-go"><button type="button" class="arc-b hot" data-arc="quiznext">${s.p.length < 5 ? "Next question" : "See my points"}</button></div>`);
      this.body.querySelector("[data-arc=quiznext]").focus({ preventScroll: true }); this.body.querySelector("[data-arc=quiznext]").scrollIntoView({ block: "nearest" });
      if (s.p.length === 5) this.quizFetch();
    },

    // My points go up once; the answer is the ranking
    async quizFetch() {
      const board = this.api.ranks; if (!board?.trivia || !board.signedIn()) return;
      const s = this.quizMine(), who = board.uid(), day = this.today(), { data, error } = await board.trivia(this.dayName(day), s?.p.length === 5 ? s.p : null);
      if (this.closed || who !== board.uid()) return;
      this.quizErr = error || ""; if (data) { this.quizBoard = data; const p = data.mine?.points; if (data.day === this.dayName(day) && Array.isArray(p) && p.length === 5) this.quizWrite(who, { d: day, p: p.map(Number) }); }
      if (this.view === "trivia" && this.body.querySelector(".arc-qend")) this.quizEnd(true);
    },
    quizEnd(drawn) {
      const s = this.quizMine(); if (!s) { this.quizNext(); return; }
      const total = s.p.reduce((a, b) => a + b, 0), board = this.api.ranks, all = this.quizTab === "all", d = this.quizBoard && this.quizBoard.day === this.dayName(s.d) ? this.quizBoard : null, r = all ? d?.all : d;
      const cells = (p) => (Array.isArray(p) ? p : []).slice(0, 5).map((x, i) => `<i class="${Number(x) ? "" : "is-no"}" title="${KINDS[i]}">${Number(x) || 0}</i>`).join("");
      const row = (p) => `<li class="${p.me ? "is-me" : ""}"><b>${Number(p.place)}</b><span>${esc(p.name || "A player")}${p.me ? (p.name === "You" ? "" : "<small>you</small>") : p.username ? `<small>@${esc(p.username)}</small>` : ""}</span>${all ? `<em>${Number(p.days) || 0} ${Number(p.days) === 1 ? "day" : "days"}</em>` : `<em class="arc-qcells">${cells(p.points)}</em>`}<strong>${Number(p.total) || 0}</strong></li>`;
      const list = !board?.signedIn() ? '<p>Sign in today and your points join the ranking.</p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="signin">Sign in / Create account</button></div>'
        : r ? `<p>${this.people(Number(r.players) || 0)}${r.mine ? ` · you are number ${Number(r.mine.place)}` : ""}</p><ol>${(r.top || []).map(row).join("")}${r.mine && r.mine.place > 20 ? row({ ...r.mine, me: true, name: "You" }) : ""}</ol>`
          : `<p>${this.quizErr === "missing" ? "The ranking is not switched on yet. Your points are kept on this device." : this.quizErr || !board.trivia ? "Could not reach the ranking. Open this again in a moment." : "Loading the ranking…"}</p>`;
      const old = drawn && this.body.querySelector(".arc-quiz")?.scrollTop, on = drawn && document.activeElement?.dataset?.tab;
      this.quizShow(`<div class="arc-qend"><h3>${total} of 500</h3><div class="arc-qmine">${s.p.map((x, i) => `<div class="${x ? "" : "is-no"}"><b>${x}</b><small>${KINDS[i]}</small></div>`).join("")}</div><p>New questions in <i data-quiz-left>${this.quizLeft()}</i></p></div><div class="arc-rank"><div class="arc-tabs">${[["today", "Today"], ["all", "All days"]].map(([v, n]) => `<button type="button" class="arc-b ${this.quizTab === v ? "hot" : ""}" data-arc="quiztab" data-tab="${v}" aria-pressed="${this.quizTab === v}">${n}</button>`).join("")}</div>${list}</div>`, on ? `[data-tab=${on}]` : "");
      if (old) this.body.querySelector(".arc-quiz").scrollTop = old;
    },
    quizPulse() {
      this.body.querySelectorAll("[data-quiz-left]").forEach((e) => { const t = this.quizLeft(); if (e.textContent !== t) e.textContent = t; });
      if (this.view === "trivia" && this.body.querySelector(".arc-qend") && !this.quizMine()) this.quizNext(); // midnight: a new day
    },
    quizKey1(e) { // 1 2 3 4 answer; the arrows move
      const all = [...this.body.querySelectorAll(".arc-qs button:not(:disabled)")]; if (!all.length) return;
      const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code];
      if (n && !e.repeat) { e.preventDefault(); this.quizAnswer(Number(n[1]) - 1); }
      else if (move) { e.preventDefault(); const at = all.indexOf(document.activeElement); all[at < 0 ? 0 : (at + move + all.length) % all.length].focus(); }
    },
  };
  const QUIZ_CSS = `
  .arc-daily { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: #26305a; border: 1px solid #f2b45c; border-radius: 14px; }
  .arc-daily > div { flex: none; width: 44px; height: 44px; border-radius: 12px; background: #f2b45c; color: #231710; font: 800 28px/44px ui-monospace, monospace; text-align: center; }
  .arc-daily p { flex: 1; min-width: 0; margin: 0; display: grid; gap: 2px; font-size: 13px; line-height: 1.4; color: #e3e7f7; } .arc-daily b { font-size: 16px; color: #fffaf0; } .arc-daily i, .arc-qend i { font-style: normal; font-variant-numeric: tabular-nums; }
  .arc-quiz { flex: 1; min-height: 0; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; align-items: center; -webkit-overflow-scrolling: touch; } .arc-quiz > * { width: 100%; max-width: 640px; box-sizing: border-box; } .arc-quiz p { margin: 0; font-size: 14px; color: #e3e7f7; } .arc-quiz .arc-go { display: flex; gap: 8px; }
  .arc-qbox { margin: auto; flex: none; display: grid; gap: 14px; background: #1b2240; border: 1px solid #46558f; border-radius: 16px; padding: 18px; } .arc-qbox h3 { margin: 0; font-size: clamp(18px, 3.2vw, 24px); line-height: 1.35; font-weight: 800; color: #fffaf0; outline: none; text-wrap: balance; } .arc-qbox ul { margin: 0; padding-inline-start: 18px; display: grid; gap: 6px; font-size: 14px; line-height: 1.45; color: #e3e7f7; list-style: disc; }
  .arc-qtop { display: flex; gap: 10px; align-items: baseline; font-size: 14px; color: #ffd57e; } .arc-qtop span { flex: 1; color: #a9e0c2; font-weight: 700; } .arc-qtop time { font-variant-numeric: tabular-nums; font-weight: 700; color: #fffaf0; }
  .arc-qbar { height: 8px; border-radius: 99px; background: #10162c; overflow: hidden; } .arc-qbar i { display: block; height: 100%; background: #f2b45c; transform-origin: left; }
  .arc-qs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .arc .arc-qs .arc-b { min-height: 58px; display: flex; align-items: center; gap: 10px; text-align: start; white-space: normal; font-size: 15px; line-height: 1.3; padding: 8px 12px; } .arc-qs kbd { flex: none; } .is-touch .arc-qs kbd { display: none; }
  .arc .arc-qs .is-right { background: #2f7d53; border-color: #a9e0c2; color: #fff; } .arc .arc-qs .is-wrong { background: #8f3535; border-color: #ffb3a8; color: #fff; } .arc-qs .is-right span::after { content: " ✓"; } .arc-qs .is-wrong span::after { content: " ✗"; } .arc .arc-qs :disabled { cursor: default; }
  .arc-qsay { min-height: 21px; } .arc-qsay b { color: #ffd57e; }
  .arc-qend { display: grid; gap: 10px; text-align: center; } .arc-qend h3 { margin: 0; font-size: 28px; font-weight: 800; color: #ffd57e; } .arc-qmine { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; } .arc-qmine div { background: #2f5d53; border-radius: 10px; padding: 8px 4px; display: grid; gap: 2px; align-content: start; } .arc-qmine b { font-size: 18px; } .arc-qmine small { font-size: 11px; line-height: 1.25; color: #e3e7f7; } .arc-qmine .is-no { background: #2a3052; }
  .arc-quiz .arc-rank { padding: 0; overflow: visible; } .arc-quiz .arc-rank li { grid-template-columns: 30px minmax(0, 1fr) auto 42px; } .arc-quiz li em { font-style: normal; font-size: 12.5px; color: #c9d1ee; } .arc-quiz li strong { text-align: end; } .arc-qcells { display: flex; gap: 4px; } .arc-qcells i { font-style: normal; font-variant-numeric: tabular-nums; font-size: 12px; min-width: 28px; padding: 2px 0; text-align: center; border-radius: 6px; background: #2f5d53; color: #fff; } .arc-qcells .is-no { background: #2a3052; color: #c9d1ee; }
  @media (max-width: 520px) { .arc-daily { flex-wrap: wrap; } .arc-daily > div { display: none; } .arc-daily p { flex: 1 0 100%; } .arc-daily .arc-b { flex: 1; } .arc-quiz { padding: 10px; } .arc-qs { grid-template-columns: 1fr; } .arc .arc-qs .arc-b { min-height: 48px; } .arc-quiz .arc-rank li { grid-template-columns: 22px minmax(0, 1fr) 38px; padding: 6px 10px; } .arc-quiz li em { grid-column: 2 / -1; grid-row: 2; } }
  `;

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
  @media (hover: hover) { .arc .arc-b:hover { background: #4a5996; } } .arc .arc-b.hot { background: #f2b45c; border-color: #f2b45c; color: #231710; } .arc .arc-b.hot:hover { background: #ffc877; }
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
  .arc-over > div { max-width: min(380px, 96%); max-height: 100%; overflow: auto; background: #1b2240; border: 2px solid #f2b45c; border-radius: 16px; padding: 16px; text-align: center; display: flex; flex-direction: column; gap: 10px; }
  .arc-over h3 { margin: 0; font-size: 19px; font-weight: 800; color: #ffd57e; } .arc-over p { margin: 0; font-size: 13.5px; line-height: 1.45; color: #e3e7f7; }
  .arc-over .arc-go { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .arc-over .arc-count { font-size: 54px; font-weight: 800; color: #ffd57e; line-height: 1; }
  .arc-vs { grid-area: vs; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; background: #1b2240; border-radius: 12px; padding: 7px 12px; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .arc-vs span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .arc-vs span:last-child { text-align: right; } .arc-vs em { font-style: normal; color: #ffd57e; font-size: 16px; margin: 0 6px; } .arc-vs .is-out { opacity: 0.55; }
  .arc-pad, .arc-ab { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; display: none; }
  .is-touch .arc-pad, .is-touch .arc-ab { display: block; } .is-touch .arc-keys { display: none; }
  .arc-pad { grid-area: pad; position: relative; width: 148px; height: 148px; align-self: center; justify-self: start; }
  .arc-pad i { position: absolute; background: #14131c; border-radius: 10px; color: #8b9bd6; font-style: normal; display: flex; align-items: center; justify-content: center; font-size: 17px; }
  .arc-pad i[data-k=up] { left: 50px; top: 0; width: 48px; height: 54px; } .arc-pad i[data-k=down] { left: 50px; bottom: 0; width: 48px; height: 54px; } .arc-pad i[data-k=left] { top: 50px; left: 0; width: 54px; height: 48px; } .arc-pad i[data-k=right] { top: 50px; right: 0; width: 54px; height: 48px; }
  .arc-pad::after { content: ""; position: absolute; left: 50px; top: 50px; width: 48px; height: 48px; background: #14131c; pointer-events: none; }
  .arc-pad.is-lr { height: 84px; } .arc-pad.is-lr::after { display: none; } .arc-pad.is-lr i[data-k=left], .arc-pad.is-lr i[data-k=right] { top: 0; width: 71px; height: 84px; font-size: 24px; }
  .arc-ab { grid-area: ab; position: relative; width: 176px; height: 180px; align-self: center; justify-self: end; }
  .arc-ab i { position: absolute; width: 80px; height: 80px; border-radius: 50%; font-style: normal; font-weight: 800; font-size: 14px; line-height: 1.1; text-align: center; padding: 6px; color: #fffaf0; display: flex; align-items: center; justify-content: center; }
  .arc-ab i[data-k=a] { right: 0; bottom: 8px; background: #c23a2e; box-shadow: 0 4px 0 #7d251d; } .arc-ab i[data-k=b] { right: 0; top: 0; background: #b45f16; box-shadow: 0 4px 0 #74390a; } .arc-ab i[data-k=c] { left: 0; top: 0; background: #2f6fb0; box-shadow: 0 4px 0 #1b4570; } .arc-ab i[data-k=d] { left: 0; bottom: 8px; background: #35805a; box-shadow: 0 4px 0 #1d4d35; }
  .arc-ab.is-2 { height: 160px; } .arc-ab.is-2 i[data-k=b] { right: auto; left: 0; top: auto; bottom: 0; } .arc-ab.is-2 i[data-k=a] { bottom: auto; top: 14px; } .arc-ab.is-1 { width: 116px; height: 120px; } .arc-ab.is-1 i { width: 112px; height: 112px; font-size: 18px; }
  .arc-pad i.on { background: #46558f; color: #fff; } .arc-ab i.on { transform: translateY(3px); box-shadow: 0 0 0 3px #fffaf0; }
  .arc-keys { flex: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 5px 16px; font-size: 13px; color: #e3e7f7; padding: 0 12px 9px; } .arc-keys > span { display: inline-flex; align-items: center; gap: 6px; } .arc-keys > div { flex-basis: 100%; display: flex; flex-wrap: wrap; justify-content: center; gap: 5px 16px; } .arc-keys div span { display: inline-flex; align-items: center; gap: 6px; } .arc-keys b { color: #ffd57e; }
  .arc kbd { display: inline-block; font: 700 12px/1 Inter, system-ui, sans-serif; color: #231710; background: #f1e4cb; border-radius: 6px; padding: 5px 7px; box-shadow: 0 2px 0 #a8997c; white-space: nowrap; } .arc kbd.k-a { background: #c23a2e; color: #fffaf0; box-shadow: none; border-radius: 99px; } .arc kbd.k-b { background: #b45f16; color: #fffaf0; box-shadow: none; border-radius: 99px; } .arc kbd.k-c { background: #2f6fb0; color: #fffaf0; box-shadow: none; border-radius: 99px; } .arc kbd.k-d { background: #35805a; color: #fffaf0; box-shadow: none; border-radius: 99px; }
  .arc kbd.k-blue { background: #bfe0fb; box-shadow: 0 2px 0 #6c9cc4; } .arc kbd.k-orange { background: #fbd0a6; box-shadow: 0 2px 0 #c58d58; }
  .arc-over .arc-how { background: #26305a; border-radius: 12px; padding: 10px; display: grid; gap: 8px; } .arc-how div { display: flex; justify-content: center; gap: 5px; } .arc .arc-how .arc-b { min-height: 40px; min-width: 0; padding: 0 10px; font-size: 12.5px; } .arc .arc-how .arc-b[aria-pressed=true] { background: #f1e4cb; color: #231710; }
  .arc-how > b { font-size: 14px; color: #ffd57e; } .arc-over > div > .arc-go { position: sticky; bottom: -16px; background: #1b2240; padding: 8px 0 16px; margin-bottom: -16px; }
  .arc-how ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; } .arc-how li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; text-align: start; font-size: 13.5px; color: #fffaf0; } .arc-how li.is-who { color: #ffd57e; font-weight: 700; } .arc-how li span { display: flex; gap: 4px; }
  @media (min-aspect-ratio: 135/100) and (min-width: 600px) {
    .is-touch .arc-stage { grid-template: "vs vs vs" auto "pad screen ab" minmax(0, 1fr) / auto minmax(0, 1fr) auto; } .is-touch .arc-pad, .is-touch .arc-ab { align-self: end; margin-bottom: 4%; }
  }
  @media (max-width: 520px) { #arcade { padding: 4px; } .arc-menu { grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px; } .arc-card div { padding: 8px; } .arc-card span { flex-direction: column; } .arc-card p { display: none; } .arc-top { padding: 6px 8px; gap: 5px; } .arc-top b { font-size: 14px; } .arc-word { display: none; } .arc-rank { padding: 8px; } .arc .arc-top .arc-b { padding: 0 9px; font-size: 13px; } }
  @media (max-height: 460px) { #arcade { padding: 0; } .arc { border-width: 0; border-radius: 0; } .arc-keys { display: none; } .has-card .arc-pad, .has-card .arc-ab { display: none !important; } .has-card .arc-screen { grid-column: 1 / -1; } .arc-over > div { max-width: min(560px, 96%); } .arc-top { padding: 3px 10px; } .arc-stage { padding: 6px; } }`;

  // How they stand in the menu
  const ORDER = ["rocket", "soccer", "penalty", "flight", "circus", "island", "cookies", "breaker", "maze", "stack", "boxes"];
  GAMES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  // The tune of the machine: ours, for two square voices and a little noise, 8 bars of eighths (note numbers, 0 = rest)
  const TUNE = [76, 0, 81, 79, 76, 0, 72, 74, 72, 0, 77, 76, 72, 0, 69, 0, 67, 72, 76, 0, 79, 76, 74, 72, 74, 0, 71, 74, 79, 0, 0, 0, 81, 0, 76, 0, 72, 74, 76, 0, 77, 76, 74, 72, 69, 0, 72, 0, 71, 74, 79, 74, 71, 74, 79, 81, 81, 0, 0, 76, 69, 0, 0, 0];
  const BASS = [45, 41, 48, 43, 45, 41, 43, 45];
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  const SOUNDS = { shoot: [[720, 0.07, -420]], hit: [[240, 0.09, -120]], tick: [[520, 0.035, 0]], jump: [[300, 0.12, 260]], flap: [[420, 0.07, 160]], bonus: [[660, 0.07, 0], [880, 0.09, 0]], win: [[523, 0.09, 0], [659, 0.09, 0], [784, 0.16, 0]], lose: [[330, 0.13, -90], [220, 0.22, -110]] };
  // Everybody plays with W A S D and H J K L, in every game. That is what the screen says; the old keys (arrows, Space, Z X C V) still work for one person.
  const WASD = { KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down", KeyJ: "a", KeyK: "b", KeyH: "c", KeyL: "d" };
  const KEYS = { ...WASD, ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Space: "a", Enter: "a", KeyZ: "a", KeyX: "b", KeyB: "b", KeyC: "c", KeyV: "d", ShiftLeft: "d", ShiftRight: "d" };
  // The second person at the same keyboard: the arrows and the keys beside them
  const ARROWS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Comma: "a", Period: "b", Slash: "c", Enter: "d" };
  const ALL = ["left", "right", "up", "down", "a", "b", "c", "d"];
  // What every game is played with. move: lr or all; two words for a button: with and without the ball (shooting, in goal).
  // pad: the numbers of the controller's buttons; without it A = 0, B = 1, 2 or 7.
  const HOW = {
    rocket: { move: "all", go: "Drive, tilt in the air", a: "Jump", b: "Rocket", c: "Flip", d: "Turn", pad: { b: [1, 7], c: [2], d: [3, 5] }, tip: "Get the ball into the high goal. Jump, tilt up and hold Rocket to fly." },
    soccer: { move: "all", eight: true, go: "Run", a: ["Pass", "Tackle"], b: ["Shoot", "Slide"], c: ["Long ball", "Switch"], d: "Sprint", latch: true, pad: { b: [2], c: [1, 3], d: [5, 7] }, tip: "Hold Shoot and let go: longer is harder. Up or down picks the corner." },
    penalty: { move: "all", go: "Pick a corner", a: ["Shoot", "Ready"], tip: "Hold Shoot for power and let go; red is too much. In goal, watch the run-up: the body gives the side away." },
    flight: { a: "Flap", tap: true, tip: "One tap, one flap." },
    circus: { move: "lr", go: "Move", a: "Jump" },
    island: { move: "lr", go: "Run", a: "Jump", b: "Throw", tip: "Throw works once you have found the yarn." },
    cookies: { move: "lr", go: "Move", a: "Splash" },
    breaker: { move: "lr", go: "Move the tray", a: "Serve" },
    maze: { move: "all", go: "Turn" },
    stack: { move: "all", go: "Move, ▼ faster, ▲ turns too", a: "Turn", b: "Drop" },
    boxes: { move: "all", go: "Push", a: "Undo", b: "Restart" },
  };
  const word = (v, i) => (Array.isArray(v) ? v[i] : v), words = (v) => (Array.isArray(v) ? v.join(" / ") : v);
  GAMES.forEach((g) => { const h = HOW[g.id]; g.help = [h.go, ...["a", "b", "c", "d"].map((k) => h[k] && words(h[k]))].filter(Boolean).join(", "); });
  const WAIT_GONE = 14000;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  let with_ = ""; // what was chosen, until the page is opened again
  class Machine {
    constructor(api) {
      this.api = api; this.keys = {}; this.held = new Map(); this.run = null; this.duel = null; this.paused = false;
      if (!document.getElementById("arcade-css")) { const s = document.createElement("style"); s.id = "arcade-css"; s.textContent = CSS + QUIZ_CSS; document.head.appendChild(s); }
      green = Boolean(api.load("green", 0));
      this.quiet = api.load("sound", api.muted?.() ? 1 : 2) === 1;
      const el = this.el = document.createElement("div");
      el.id = "arcade";
      el.innerHTML = `<div class="arc" role="dialog" aria-modal="true" aria-label="Honest Arcade" tabindex="-1">
        <div class="arc-top"><button type="button" class="arc-b" data-arc="menu" aria-label="Games" hidden>‹<span class="arc-word"> Games</span></button><b></b><button type="button" class="arc-b" data-arc="pause" hidden>Pause</button><button type="button" class="arc-b" data-arc="ranks">Ranking</button><button type="button" class="arc-b arc-snd" data-arc="sound" aria-label="Sound" aria-pressed="${!this.quiet}">♪<span class="arc-word"> Sound</span></button><button type="button" class="arc-b" data-arc="green" aria-label="Green screen" aria-pressed="${green}">Green</button><button type="button" class="arc-b" data-arc="close" aria-label="Leave the arcade">✕</button></div>
        <div class="arc-body" style="display:contents"></div></div>`;
      this.box = el.firstElementChild; this.body = el.querySelector(".arc-body");
      this.device(with_ || (matchMedia("(pointer: coarse)").matches ? "touch" : "keys")); this.chosen = Boolean(with_); this.seats = ["wasd", "arrows"];
      el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-arc]"); if (b) this.press(b.dataset.arc, b); });
      el.addEventListener("contextmenu", (e) => { if (e.target.closest(".arc-stage")) e.preventDefault(); });
      this.onKey = (e) => this.key(e);
      this.onHide = () => { if (document.hidden) this.pause(true); };
      window.addEventListener("keydown", this.onKey, true); window.addEventListener("keyup", this.onKey, true);
      document.addEventListener("visibilitychange", this.onHide);
      document.body.appendChild(el);
      this.beat = setInterval(() => this.pulse(), 1000);
      this.padT = setInterval(() => this.padMenu(), 50);
      this.menu();
      this.fetchRanks();
      this.box.focus({ preventScroll: true });
    }

    close() {
      this.leaveDuel(); this.stop(); clearInterval(this.beat); clearInterval(this.padT); this.music(false); this.closed = true;
      window.removeEventListener("keydown", this.onKey, true); window.removeEventListener("keyup", this.onKey, true); document.removeEventListener("visibilitychange", this.onHide);
      this.el.remove();
    }

    // ---- menu
    menu() {
      this.leaveDuel(); this.stop(); this.game = null; this.view = "menu"; this.title("Honest Arcade"); this.box.classList.remove("is-play");
      this.show("menu", false); this.show("ranks", true); this.show("pause", false);
      this.body.innerHTML = `<div class="arc-menu">${this.quizCard()}${GAMES.map((g) => `<section class="arc-card"><canvas width="${W * 2}" height="${H * 2}" data-art="${g.id}" aria-hidden="true"></canvas><div><h3>${g.name}</h3><small>${this.api.best(g.id) ? `Best ${this.api.best(g.id)}` : g.like}</small><p>${g.about}</p><button type="button" class="arc-lead" data-arc="ranks" data-game="${g.id}">${this.leader(g.id)}</button><span><button type="button" class="arc-b hot" data-arc="play" data-game="${g.id}" aria-label="Play ${g.name}">Play</button><button type="button" class="arc-b" data-arc="ask" data-game="${g.id}" aria-label="Challenge a friend in ${g.name}">1v1</button></span></div></section>`).join("")}</div>`;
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
      else if (what === "trivia") this.trivia();
      else if (what === "quizgo") { this.quizSave({ d: this.today(), p: [], at: 0 }); this.quizNext(); }
      else if (what === "answer") this.quizAnswer(Number(b.dataset.n));
      else if (what === "quiznext") this.quizNext();
      else if (what === "quiztab") { this.quizTab = b.dataset.tab; this.quizEnd(true); this.quizFetch(); }
      else if (what === "sound") this.setSound(this.quiet);
      else if (what === "menu") this.menu();
      else if (what === "play") this.solo(id);
      else if (what === "again") this.solo(this.game.id, this.mode, true);
      else if (what === "how") this.choose(b.dataset.dev);
      else if (what === "sit") this.sit(Number(b.dataset.who), b.dataset.seat);
      else if (what === "learn") { this.learn = ["a", "b", "c", "d"].filter((k) => HOW[this.game.id][k]); this.learnWas = null; this.rehow(); }
      else if (what === "begin" && this.mode === "local") this.solo(this.game.id, "local", true);
      else if (what === "begin") { this.show("pause", true); this.start({}); }
      else if (what === "mode") this.solo(this.game.id, b.dataset.mode);
      else if (what === "pause") this.pause(!this.paused);
      else if (what === "green") { green = !green; this.api.keep("green", green ? 1 : 0); b.setAttribute("aria-pressed", String(green)); if (this.run) this.paint(); else this.art(); }
      else if (what === "ask") this.ask(id);
      else if (what === "send") this.invite(id, { id: b.dataset.friend, name: b.dataset.name });
      else if (what === "friends") { this.api.close(); this.api.friendsPage(); }
      else if (what === "rematch") this.rematch();
    }

    // ---- the screen
    stage(game) {
      this.stop(); this.game = game; this.box.classList.remove("has-card"); this.view = "game"; this.title(game.name); this.box.classList.add("is-play"); this.show("ranks", false); this.show("menu", true); this.show("pause", !this.duel);
      this.body.innerHTML = `<div class="arc-stage"><div class="arc-vs" hidden></div><div class="arc-screen"><canvas width="${W * K}" height="${H * K}" role="img" aria-label="${game.name}. ${game.help}"></canvas><div class="arc-over" role="status" hidden></div></div>
${this.touchPad(game)}</div><div class="arc-keys"></div>`;
      this.hand = 0; this.latch = false; this.strip();
      this.canvas = this.body.querySelector("canvas"); this.ctx = this.canvas.getContext("2d", { alpha: false });
      const st = this.body.querySelector(".arc-stage");
      const which = (e) => {
        const at = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".arc-pad, .arc-ab, canvas");
        const from = this.held.get(e.pointerId)?.zone || (at === this.canvas ? "tap" : at?.classList[0]);
        if (from === "arc-pad") { // slide the thumb anywhere on the cross
          const r = st.querySelector(".arc-pad").getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
          return { zone: from, k: HOW[game.id].move === "lr" ? (x < 0 ? "left" : "right") : Math.hypot(x, y) < 12 ? null : HOW[game.id].eight && Math.abs(x) < Math.abs(y) * 2.4 && Math.abs(y) < Math.abs(x) * 2.4 ? `${x < 0 ? "left" : "right"} ${y < 0 ? "up" : "down"}` : Math.abs(x) > Math.abs(y) ? (x < 0 ? "left" : "right") : y < 0 ? "up" : "down" };
        }
        if (from === "arc-ab") return { zone: from, k: document.elementFromPoint(e.clientX, e.clientY)?.dataset?.k || (this.held.get(e.pointerId)?.k ?? null) };
        return from === "tap" ? { zone: from, k: "a" } : null;
      };
      const down = (e) => { if (e.target.closest("button")) return; const w = which(e); if (!w) return; e.preventDefault(); if (this.dev !== "touch") return; if (w.k === "d" && HOW[game.id].latch) this.latch = !this.latch; this.held.set(e.pointerId, w); this.sync(); };
      const move = (e) => { if (!this.held.has(e.pointerId)) return; this.held.set(e.pointerId, which(e) || { zone: this.held.get(e.pointerId).zone, k: null }); this.sync(); };
      const up = (e) => { if (this.held.delete(e.pointerId)) this.sync(); };
      st.addEventListener("pointerdown", down); st.addEventListener("pointermove", move); for (const t of ["pointerup", "pointercancel"]) { st.addEventListener(t, up); }
      st.addEventListener("pointerdown", (e) => { try { st.setPointerCapture(e.pointerId); } catch {} if (e.target.closest("button")) try { st.releasePointerCapture(e.pointerId); } catch {} });
    }
    // ---- what to press: words on the touch buttons, a line under the screen, and a card
    device(d) { // touch, keys or pad: what the person chose, and what the screen shows. It never changes during a game.
      if (this.dev === d) return; this.dev = d; this.box.classList.toggle("is-touch", d === "touch"); this.strip();
    }
    touchPad(game) {
      const h = HOW[game.id], set = ["c", "b", "d", "a"].filter((k) => h[k]);
      return `${h.move ? `<div class="arc-pad${h.move === "lr" ? " is-lr" : ""}" aria-hidden="true">${(h.move === "lr" ? [["left", "◀"], ["right", "▶"]] : [["up", "▲"], ["left", "◀"], ["right", "▶"], ["down", "▼"]]).map(([k, c]) => `<i data-k="${k}">${c}</i>`).join("")}</div>` : ""}${set.length ? `<div class="arc-ab is-${set.length}" aria-hidden="true">${set.map((k) => `<i data-k="${k}">${word(h[k], 0)}</i>`).join("")}</div>` : ""}`;
    }
    keysOf(game, dev) { // [what it does, what to press]
      const h = HOW[game.id], sony = /sony|054c|dual|playstation/i.test(this.padName || ""), xbox = this.padName && !sony, name = (n) => { if (this.odd) return `Button ${n + 1}`; const x = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT"][n], p = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2"][n]; return sony ? p : xbox ? x : `${x} / ${p}`; };
      const list = [], put = (what, ...keys) => list.push([what, keys]), four = ["a", "b", "c", "d"];
      if (dev === "arrows") { if (h.move) put(h.go, h.move === "lr" ? "← →" : "↑ ← ↓ →"); four.forEach((k, i) => h[k] && put(words(h[k]), ["&lt; ,", "&gt; .", "? /", "Enter"][i])); return list; }
      if (h.move) put(h.go, dev === "keys" ? (h.move === "lr" ? "A D" : "W A S D") : dev === "pad" ? "Left stick" : h.move === "lr" ? "◀ ▶" : "◀ ▲ ▼ ▶");
      for (const k of four) if (h[k]) put(words(h[k]), ...(dev === "keys" ? { a: ["J"], b: ["K"], c: ["H"], d: ["L"] }[k] : dev === "pad" ? this.padFor(game, k).map(name) : h.tap ? ["Tap anywhere"] : [`<kbd class="k-${k}">${word(h[k], 0)}</kbd>`]));
      return list;
    }
    padFor(game, k) { const own = this.api.load(`pad-${game.id}-${k}`, 0); return own ? [own - 1] : k === "a" ? [0] : HOW[game.id].pad ? HOW[game.id].pad[k] || [] : k === "b" ? [1, 2, 7] : []; } // own: set by hand
    seat(i) { const v = this.seats[i]; return v === "wasd" ? "keys" : v; }
    chips(keys) { return keys.map((k) => (k.startsWith("<") ? k : `<kbd>${k}</kbd>`)).join(""); }
    strip() {
      const el = this.body?.querySelector(".arc-keys"); if (!el || !this.game) return;
      const list = (dev) => this.keysOf(this.game, dev).map(([what, keys]) => `<span>${this.chips(keys.slice(0, 1))} ${what}</span>`).join("");
      el.innerHTML = this.mode === "local" ? ["Blue", "Orange"].map((n, i) => `<div><b>${n}</b>${list(this.seat(i))}</div>`).join("") : `${list(this.dev)}${this.duel ? "" : `<span>${this.chips([this.dev === "pad" ? "Start" : "P"])} Pause</span>`}`;
    }
    choose(dev) { this.chosen = true; with_ = dev; this.learn = null; this.held.clear(); this.keys = {}; this.touch = this.tapped = null; this.device(dev); this.rehow(); this.body.querySelector(`.arc-how [data-dev=${dev}]`)?.focus({ preventScroll: true }); }
    rehow() { const at = this.body?.querySelector(".arc-how"); if (at) { const tip = at.nextElementSibling; if (tip?.classList.contains("arc-tip")) tip.remove(); at.outerHTML = this.how(this.game); } }
    sit(i, v) { const other = 1 - i, was = this.seats[i]; this.seats[i] = v; if (this.seats[other] === v && !(v === "pad" && (this.awake?.size || 0) > 1)) this.seats[other] = was; this.keys = {}; this.keys2 = {}; this.strip(); this.rehow(); this.body.querySelector(`.arc-how [data-who="${i}"][data-seat=${v}]`)?.focus({ preventScroll: true }); }
    how(game) {
      const dev = this.dev, h = HOW[game.id], row = ([what, keys]) => `<li>${what}<span>${this.chips(keys)}</span></li>`, tip = h.tip ? `<p class="arc-tip">${h.tip}</p>` : "", tab = (on, data, n) => `<button type="button" class="arc-b" ${data} aria-pressed="${on}">${n}</button>`;
      if (this.mode === "local") { // each of the two chooses
        const lists = [0, 1].map((i) => this.keysOf(game, this.seat(i))), chip = (i, k) => `<kbd class="k-${i ? "orange" : "blue"}">${k}</kbd>`, need = this.seats.filter((v) => v === "pad").length > (this.awake?.size || 0);
        return `<div class="arc-how">${["Blue", "Orange"].map((n, i) => `<div class="arc-seat"><b>${n}</b>${[["wasd", "W A S D"], ["arrows", "Arrows"], ["pad", "Controller"]].map(([v, t]) => tab(this.seats[i] === v, `data-arc="sit" data-who="${i}" data-seat="${v}"`, t)).join("")}</div>`).join("")}<ul>${need ? '<li class="is-who">Connect the controller and press any button on it.</li>' : ""}${lists[0].map(([what, keys], n) => `<li>${what}<span>${chip(0, keys[0])}${chip(1, lists[1][n][1][0])}</span></li>`).join("")}</ul></div>${tip}`;
      }
      let list = this.keysOf(game, dev).map(row).join("");
      if (dev === "pad") list = this.learn ? `<li class="is-who">Press the button for: ${words(h[this.learn[0]])}</li>` : `${this.awake?.size ? "" : '<li class="is-who">Connect the controller and press any button on it.</li>'}${list}<li>These are the buttons of the controller, not letters of the keyboard.</li><li>A button does something else?<button type="button" class="arc-b" data-arc="learn">Set the buttons</button></li>`;
      return `<div class="arc-how"><b>Play with</b><div>${[["touch", "Touch"], ["keys", "Keyboard"], ["pad", "Controller"]].map(([d, n]) => tab(d === dev, `data-arc="how" data-dev="${d}"`, n)).join("")}</div><ul>${list}</ul></div>${tip}`;
    }
    sync() {
      const on = new Set([...this.held.values()].flatMap((h) => (h.k ? h.k.split(" ") : []))); if (this.game && HOW[this.game.id].latch) { if (this.latch) on.add("d"); else on.delete("d"); } // one tap on Sprint keeps it on
      this.touch = on;
      this.body.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", on.has(b.dataset.k)));
      on.forEach((k) => { if (k) (this.tapped ||= new Set()).add(k); }); // a tap shorter than one picture still counts
    }
    // ---- controllers. Cross or left stick; A = A; B, X or the right trigger = B; Start = pause
    pads() {
      let list = [];
      for (const n of [navigator, (() => { try { return window.parent.navigator; } catch { return null; } })()]) { try { list = [...(n?.getGamepads?.() || [])].filter((p) => p && p.connected && p.buttons.length > 1); } catch {} if (list.length) break; }
      // Only a controller somebody has pressed counts: some mice, keyboards and drivers look like one and lean to a side
      this.padsAt ||= {}; this.awake ||= new Set();
      list = list.filter((p) => { const now = p.buttons.map((b) => (b.pressed ? 1 : 0)).join(""), was = this.padsAt[p.index || 0]; this.padsAt[p.index || 0] = now; if (was !== undefined && was !== now && !this.awake.has(p.index || 0)) { this.awake.add(p.index || 0); this.padName = p.id || ""; this.odd = p.mapping !== undefined && p.mapping !== "standard"; if (this.seats[1] !== "pad" && !this.sat) { this.sat = true; this.seats = ["wasd", "pad"]; } if (!this.run || this.paused) { this.strip(); this.rehow(); } } return this.awake.has(p.index || 0); });
      const map = Object.fromEntries(["a", "b", "c", "d"].map((k) => [k, this.game && HOW[this.game.id][k] ? this.padFor(this.game, k) : k === "a" ? [0] : []]));
      this.padsNow = list.flatMap((p) => p.buttons.map((b, i) => (b.pressed && (i < 12 || i > 15) ? i : -1)).filter((i) => i >= 0));
      return list.map((p) => { const on = (i) => Boolean(p.buttons[i]?.pressed || p.buttons[i]?.value > 0.4), x = p.axes[0] || 0, y = p.axes[1] || 0; return { left: on(14) || x < -0.4, right: on(15) || x > 0.4, up: on(12) || y < -0.5, down: on(13) || y > 0.5, ...Object.fromEntries(["a", "b", "c", "d"].map((k) => [k, map[k].some(on)])), ok: on(0), start: on(9), back: on(1) }; });
    }
    padMenu() { // outside a game the controller moves between the buttons
      const pads = this.pads(), was = this.padWas || {}, now = {};
      if (pads.length) this.padSeen = true; else if (!this.padSeen) return;
      for (const k of ["left", "right", "up", "down", "ok", "back", "start"]) now[k] = pads.some((p) => p[k]);
      this.padWas = now; const hit = (k) => now[k] && !was[k];
      if (document.hidden) return;
      if (this.learn) { // "press the button for ...": the next new press is the one
        const down = this.padsNow || [], fresh = this.learnWas && down.find((n) => !this.learnWas.includes(n)); this.learnWas = down;
        if (fresh !== undefined && fresh !== null && fresh !== false) { this.api.keep(`pad-${this.game.id}-${this.learn.shift()}`, fresh + 1); if (!this.learn.length) this.learn = null; this.strip(); this.rehow(); } return;
      }
      if (hit("start") && this.run && !this.duel) { this.pause(!this.paused); return; }
      const card = this.body.querySelector(".arc-over"), playing = this.run && card?.hidden; if (playing) return;
      const all = [...(card && !card.hidden ? card : this.el).querySelectorAll("button")].filter((b) => b.offsetParent), at = all.includes(document.activeElement) ? document.activeElement : null;
      if (hit("ok")) { if (at) at.click(); else all.find((b) => b.classList.contains("hot"))?.focus(); return; }
      if (hit("back")) { if (this.view !== "menu" && (!card || card.hidden)) this.menu(); return; } // on a card B is only a button to try
      const k = ["left", "right", "up", "down"].find(hit); if (!k) return;
      if (!at) { (all.find((b) => b.classList.contains("hot")) || all[0])?.focus(); return; }
      const c = (b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(at), side = k === "left" || k === "right", sign = k === "left" || k === "up" ? -1 : 1; let best = null, near = 1e9;
      for (const b of all) { const [u, v] = c(b), ahead = (side ? u - x : v - y) * sign, off = Math.abs(side ? v - y : u - x), far = ahead + off * 2.5; if (ahead > 4 && far < near) { near = far; best = b; } }
      best?.focus();
    }
    input() { // the only person, or Blue
      const pads = this.pads(), two = this.mode === "local", p = two ? (this.seats[0] === "pad" ? pads.slice(0, 1) : []) : this.dev === "pad" ? pads : [], out = {};
      for (const k of ALL) out[k] = Boolean(this.keys[k] || this.touch?.has(k) || this.tapped?.has(k) || p.some((q) => q[k])); this.tapped = null; return out;
    }
    input2() { // Orange
      const pads = this.pads(), p = this.seats[1] === "pad" ? pads[this.seats[0] === "pad" ? 1 : 0] : null, out = {};
      for (const k of ALL) out[k] = Boolean(this.keys2?.[k] || this.tapped2?.has(k) || p?.[k]); this.tapped2 = null; return out;
    }
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const down = e.type === "keydown";
      if (e.code === "Escape") { if (down) { e.preventDefault(); e.stopPropagation(); if (this.view !== "menu") this.menu(); else this.api.close(); } return; }
      if (e.code === "Tab" && down) { const all = [...this.el.querySelectorAll("button")].filter((b) => b.offsetParent), edge = e.shiftKey ? all[0] : all.at(-1); if (document.activeElement === edge || !this.el.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0])?.focus(); } return; }
      if (down && KEYS[e.code] && !this.run && !this.chosen && this.dev === "touch") { this.device("keys"); this.rehow(); } // a tablet with a keyboard
      if (!this.run) { if (down && this.view === "trivia") this.quizKey1(e); return; }
      if (e.code === "KeyP" && down && !e.repeat) { e.preventDefault(); e.stopPropagation(); this.pause(!this.paused); return; }
      const over = !this.body.querySelector(".arc-over")?.hidden; if (over && down) return; // the buttons on the card work as usual
      const h = HOW[this.game.id], one = (code) => { const k = KEYS[code]; if (code === "KeyB") return ["b", "c", "d"].find((n) => h[n] && this.padFor(this.game, n).includes(1)) || "b"; return k === "d" && !h.d && code.startsWith("Shift") ? "b" : k; };
      const put = (who, k) => { if (!k) return false; (who ? this.keys2 : this.keys)[k] = down; if (down && !e.repeat) (who ? (this.tapped2 ||= new Set()) : (this.tapped ||= new Set())).add(k); return true; };
      const seat = (i) => put(i, { keys: (c) => WASD[c], arrows: (c) => ARROWS[c] }[this.seat(i)]?.(e.code));
      if (this.mode === "local" ? [seat(0), seat(1)].some(Boolean) : put(0, one(e.code))) { e.preventDefault(); e.stopPropagation(); } // the keyboard always plays
    }

    start(o) {
      const game = this.game;
      this.keys = {}; this.keys2 = {}; this.held.clear(); this.touch = this.tapped = this.tapped2 = null; this.paused = false; this.latch = false; this.strip(); this.el.querySelector(".arc-top [data-arc=pause]").textContent = "Pause"; this.card(null);
      this.run = new Run(game, { ...o, sfx: (n) => this.sound(n), from: this.api.load("boxesAt", 0), fromScore: this.api.load("boxesScore", 0), keep: (k, v) => this.api.keep(k, v) });
      cancelAnimationFrame(this.raf);
      this.music(true);
      let was = 0, due = 0, frames = 0;
      const loop = (t) => {
        this.raf = requestAnimationFrame(loop);
        if (this.paused || !this.run) { was = 0; return; }
        due = Math.min(0.1, due + (was ? (t - was) / 1000 : 0)); was = t;
        let n = 0;
        while (due >= STEP) { this.run.step(this.input(), this.mode === "local" ? this.input2() : undefined); due -= STEP; n += 1; if (this.run.over) break; }
        if (n) this.paint();
        if (n && this.duel && this.game.live && ++frames % 3 === 0) this.wire(frames);
        if (this.run.over) this.finish();
      };
      this.raf = requestAnimationFrame(loop);
      this.canvas.focus?.(); document.activeElement?.blur?.();
    }
    paint() {
      this.run.draw(this.ctx); const hand = this.run.play.hand?.() || 0; if (hand === this.hand) return; this.hand = hand; // the buttons say what they do now
      const h = HOW[this.game.id]; this.body.querySelectorAll(".arc-ab [data-k]").forEach((b) => { b.textContent = word(h[b.dataset.k], hand); });
    }
    stop() { clearInterval(this.quizT); this.quizNow = this.quizTurn = null; cancelAnimationFrame(this.raf); this.music(false); this.run = null; this.keys = {}; this.held.clear(); this.touch = this.tapped = null; }
    card(html) { const o = this.body.querySelector(".arc-over"); if (!o) return; o.hidden = !html; this.box.classList.toggle("has-card", Boolean(html)); o.innerHTML = html ? `<div>${html}</div>` : ""; if (html) { this.keys = {}; this.keys2 = {}; this.held.clear(); this.sync(); o.querySelector(".hot")?.focus({ preventScroll: true }); } }

    solo(id, mode, quick) {
      const game = GAMES.find((g) => g.id === id); this.leaveDuel(); this.stage(game); this.mode = mode || ""; if (mode === "local" && this.dev === "touch") this.box.classList.remove("is-touch"); else this.box.classList.toggle("is-touch", this.dev === "touch"); this.strip();
      if ((mode && mode !== "local") || quick) { this.start({ mode }); return; }
      this.show("pause", false); new Run(game, { seed: 97 }).draw(this.ctx);
      if (!game.live || mode) { this.card(`<h3>${game.name}</h3>${this.how(game)}<div class="arc-go"><button type="button" class="arc-b hot" data-arc="begin">Start</button></div>`); return; }
      this.card(`<h3>${game.name}</h3>${this.how(game)}<div class="arc-go"><button type="button" class="arc-b hot" data-arc="mode" data-mode="bot">Play the bot</button><button type="button" class="arc-b" data-arc="mode" data-mode="local">Two on this device</button><button type="button" class="arc-b" data-arc="ask" data-game="${id}">Friend online</button></div>`);
    }
    pause(on) {
      if (!this.run || this.duel || this.run.over || this.paused === on) return; // a match does not wait
      this.paused = on; this.music(!on); this.el.querySelector(".arc-top [data-arc=pause]").textContent = on ? "Go on" : "Pause";
      this.card(on ? `<h3>Paused</h3><div class="arc-go"><button type="button" class="arc-b hot" data-arc="pause">Go on</button><button type="button" class="arc-b" data-arc="again">Start again</button></div>${this.how(this.game)}` : null);
    }
    finish() {
      cancelAnimationFrame(this.raf); this.music(false);
      if (this.game.live && this.duel) { this.endLive(); return; }
      if (this.mode === "local") { const [a, b] = this.run.play.goals(); this.card(`<h3>${a === b ? "A draw!" : `${a > b ? "Blue" : "Orange"} wins!`}</h3><p>Blue <strong>${a}</strong> · Orange <strong>${b}</strong></p><div class="arc-go"><button type="button" class="arc-b hot" data-arc="again">Play again</button><button type="button" class="arc-b" data-arc="menu">Games</button></div>`); return; }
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
        ? `<h3>Who do you want to play?</h3><p>${game.live ? game.vs : `Same game, same surprises, ${this.secs(game) / 60} minutes. Most points wins.`}</p><div class="arc-go">${friends.slice(0, 8).map((f) => `<button type="button" class="arc-b hot" data-arc="send" data-game="${id}" data-friend="${esc(f.id)}" data-name="${esc(f.name)}">${esc(f.name)}</button>`).join("")}</div>`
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
      this.leaveDuel(); this.mode = ""; this.duel = { host: m.playerIds[0] === this.api.me(), id: m.matchId, foeId, foeName: [this.api.friends().find((f) => f.id === foeId)?.name, m.names?.[foeId]].find((n) => n && n !== "You") || "Friend", round: 0, wins: [0, 0], me: {}, foe: {}, heard: Date.now() };
      this.stage(game); this.round(1);
    }
    round(n) {
      const d = this.duel; Object.assign(d, { round: n, me: { ready: true, sc: 0, out: false, atk: 0 }, startAt: 0, done: false, took: 0 });
      if (d.foe.r !== n) d.foe = { r: 0, sc: 0, out: false, atk: 0 };
      this.stop(); this.card(`<h3>You vs ${esc(d.foeName)}</h3><p>Getting ready…</p>`); this.score(); this.tell(); this.tryStart();
    }
    tell(bye) { const d = this.duel; if (d) this.api.send(this.game.id, { m: d.id, by: this.api.me(), r: d.round, ...d.me, ...(bye ? { bye: true } : {}) }); }
    // One shared match: the friend who asked keeps the real one, the other plays ahead and is put right.
    // On a direct line this goes twenty times a second; through the server only ten.
    wire(n) {
      const d = this.duel, relay = Date.now() - (d.direct || 0) > 2000;
      this.api.fast?.(this.game.id, { m: d.id, by: this.api.me(), r: d.round, net: this.run.play.out() }, relay && n % 6 === 0);
    }
    endLive() {
      const d = this.duel, [a, b] = this.run.play.goals(); d.me.out = true;
      if (d.host) { d.me.sc = a; d.me.fin = [a, b]; } else if (d.foe.fin) { d.me.sc = d.foe.fin[1]; d.foe.sc = d.foe.fin[0]; } else { d.me.sc = a; d.foe.sc = b; }
      if (d.host) d.foe.sc = b;
      this.tell(); this.judge();
    }
    hear(id, s, relayed) {
      const d = this.duel; if (!d || !s || s.m !== d.id || s.by !== d.foeId || id !== this.game?.id) return;
      d.heard = Date.now(); if (!relayed) d.direct = d.heard;
      if (s.net) { if (this.game.live && this.run && !this.run.over && s.r === d.round) this.run.play.hear(s.net); return; }
      if (s.bye) { d.gone = true; if (!d.done) this.judge(); else this.result(); return; }
      const r = Number(s.r) || 0; if (r < d.foe.r) return;
      const num = (v) => clamp(Math.floor(Number(v) || 0), 0, 9999999);
      d.foe = { r, sc: num(s.sc), out: Boolean(s.out), atk: clamp(num(s.atk), 0, 400), fin: Array.isArray(s.fin) ? s.fin.slice(0, 2).map(num) : null };
      if (this.game.live && r === d.round && d.foe.out && !d.host && this.run && !this.run.over) { this.run.over = true; this.finish(); return; }
      if (d.done) { if (r > d.round) this.result(); return; }
      if (r === d.round) { if (this.run && d.foe.atk > d.took) { this.run.g.incoming += d.foe.atk - d.took; d.took = d.foe.atk; } this.score(); this.tryStart(); this.judge(); }
    }
    tryStart() {
      const d = this.duel; if (!d || d.startAt || d.foe.r !== d.round) return;
      d.startAt = Date.now() + 3000; d.endAt = d.startAt + this.secs(this.game) * 1000; this.tell();
      const n = d.round, tick = () => {
        if (this.duel !== d || d.round !== n || d.done) return;
        const left = Math.ceil((d.startAt - Date.now()) / 1000);
        if (left > 0) { const c = this.body.querySelector(".arc-count"); if (c) c.textContent = left; else this.card(`<h3>You vs ${esc(d.foeName)}</h3><div class="arc-count">${left}</div>${this.how(this.game)}`); setTimeout(tick, 200); } else this.start({ duel: true, seed: hash(`${d.id}:${n}`), ...(this.game.live ? { mode: "net", side: d.host ? 0 : 1, names: d.host ? ["You", d.foeName] : [d.foeName, "You"] } : {}) });
      };
      tick();
    }
    pulse() { // once a second, also when the screen is asleep
      const d = this.duel;
      this.api.beat?.(); this.quizPulse();
      if (!d) return;
      if (!d.gone && Date.now() - d.heard > WAIT_GONE) { d.gone = true; if (d.done) this.result(); }
      if (d.gone && !d.done && (!this.run || this.game.live)) { this.judge(); return; }
      if (d.done) { if (!d.gone) this.tell(); return; }
      if (this.run) { d.me.sc = this.run.g.score; d.me.atk = this.run.g.attack; }
      if (!this.game.live && d.startAt && Date.now() >= d.endAt && this.run && !this.run.over) { this.run.over = true; this.finish(); return; }
      this.tell(); this.score(); this.judge();
    }
    score() {
      const d = this.duel, v = this.body.querySelector(".arc-vs"); if (!d || !v) return;
      const goals = this.game.live && this.run?.play.goals();
      const left = this.game.live ? Math.ceil(this.run?.play.clock() ?? 90) : d.startAt ? clamp(Math.ceil((d.endAt - Math.max(Date.now(), d.startAt)) / 1000), 0, 999) : this.secs(this.game);
      v.hidden = false; v.innerHTML = `<span class="${d.me.out ? "is-out" : ""}">You<em>${goals ? goals[0] : this.run ? this.run.g.score : d.me.sc}</em></span><b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}</b><span class="${d.foe.out || d.gone ? "is-out" : ""}"><em>${goals ? goals[1] : d.foe.sc}</em>${esc(d.foeName)}${d.gone ? " (left)" : ""}</span>`;
    }
    judge() {
      const d = this.duel; if (!d || d.done) return;
      this.score();
      const foeDone = d.gone || d.foe.out || (!this.game.live && d.startAt && Date.now() > d.endAt + 6000);
      if (d.gone && this.game.live && this.run && !this.run.over) { this.run.over = true; cancelAnimationFrame(this.raf); this.music(false); [d.me.sc, d.foe.sc] = this.run.play.goals(); d.me.out = true; }
      if (d.gone && this.run && !this.run.over) return; // finish your own go, or stop when you like
      if (!d.me.out && !(d.gone && !this.run)) return;
      if (!foeDone && !(this.game.live && (d.host || d.foe.fin))) { this.card(`<h3>${d.me.sc} points</h3><p>${esc(d.foeName)} is still playing…</p>`); return; }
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

  Object.assign(Machine.prototype, Quiz);
  window.HonestArcade = { GAMES, Run, open: (api) => new Machine(api) };
})();
