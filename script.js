/* ============================================================
   EDIT ME. Everything personal lives in this block.
   Drop your PNGs into the assets/ folder, then put the paths here.
   Leave a path as "" to use the built-in drawn character / no music.
   (The words and song assume a birthday. Change `occasion` and
   the letter if it is something else.)
   ============================================================ */
const CONFIG = {
  friendName: "Sucy",
  fromName: "your favourite person",
  occasion: "Happy Birthday",

  // One PNG used for every mood (it will still bounce, squish, spin and dance):
  character: "",                    // e.g. "assets/character.png"
  // Optional: one PNG per mood. Missing ones fall back to `idle`, then `character`.
  poses: { idle: "", happy: "", wow: "", love: "", sing: "" },
  // e.g. { idle:"assets/idle.png", happy:"assets/happy.png", wow:"assets/wow.png", love:"assets/love.png", sing:"assets/sing.png" }

  music: "",                        // optional looping track, e.g. "assets/music.mp3"

  // Words that pop out of the balloons (you need 10 or more; they repeat if fewer).
  wishes: ["だいすき", "brave", "ありがとう", "loved", "hilarious", "すてき", "glowing", "iconic", "unstoppable", "my favourite", "かわいい", "golden"],

  // The letter at the end. One string per paragraph.
  letter: [
    "สุขสันต์วันเกิดนะไออ้วน โตขึ้นอีกปีแล้ว 18แล้ว เปนผู้ใหญ่แยะ เหนมาตั้งแต่แบเบาะไม่สู้คน ตอนนี้สุ้กุ ภูมิใจจริงๆ ขอให้เปนปีที่มึงสนุกกับชีวิตนะ ขอให้จุฬาลอยมา คนอย่างมึงยังไงก้ทำได้อยู่แล้ว ขอให้ทุกความพยายามประสบความสำเร็จ ขอให้ทุกความรักที่มึงส่งให้คนอื่น มึงได้รับอะไรแบบนั้นกลับไปร้อยเท่าจากตัวมึงเอง อยากให้มิวสิคมีความสุขมากๆ ยิ้มเยอะๆนะน้อง จะได้อ้วนๆบวมๆ น่ารักดี ขอบคุณที่ช่วยกุในวันนั้น ขอบคุณที่สนิทกันมาถึงตอนนี้ เก่งมากที่ผ่านอะไรต่ออะไรมาได้จนอายุ18",
    "-I'm always proud of u -",
    "อย่าลืมไปเที่ยวกันนะ มหาลัยเราต้องได้ไปไหนกันเยอะๆแล้วแหละ คู่หู(+1จินจิน) หน้าตาดีขนาดพวกเราต้องแจ้งเกิดแล้วป่ะ จะทริปไหนก้มาเถอะ ให้หมดเลย หลังเข้ามหาลัยได้",
    "โอมเพี้ยง ขอให้ปีนี้ เป็นเต้าหู้อ้วนๆเด้งๆอร่อยๆมากขึ้นไปอีก ขอให้ไม่ต้องเจออะไรที่เป็นอุปสรรคมาก แต่ถ้าเจอกุก้เชื่อว่ามึงจะสามารถโป่งพองจนเอาชนะมันได้",
    "เค้ารักเสี่ยซูเสมอ มีอะไรทักมาได้นะ เราต้องสนิทกันไปอีกนานๆ อย่าไปคบคนอื่นนะ งื้อ",
    "「生まれてきてくれてありがとう。」",
    "Umarete kite kurete arigatou",
    "ขอบคุณที่เกิดมานะ ยัยมิวสิค ♥"
  ],

  // What the character says when you poke it.
  pokeLines: ["だいすき！", "えへへ", "Hey!", "That tickles!", "I'm busy being cute.", "Boop!", "Again, again!", "Rude. Do it again.", "Eek!", "I felt that."]
};

/* ============================================================ */
(() => {
"use strict";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const INK = "#14103A";
const COLORS = ["#FFE14D", "#FF4F9A", "#6EF2C0", "#FFF8EC", "#FF5B3A", "#8FA0FF"];
const NAME = CONFIG.friendName;

const st = $("#stage");
const rel = e => { const r = st.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const mid = el => { const r = el.getBoundingClientRect(), s = st.getBoundingClientRect(); return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }; };

/* ---------------- sound (all synthesised) ---------------- */
const snd = (() => {
  let ctx, master, nbuf, muted = false, bgm = null;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = muted ? 0 : .7; master.connect(ctx.destination);
        nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(f, { t = 0, d = .25, type = "triangle", v = .25, to = 0, a = .008 } = {}) {
    if (!ensure()) return;
    const n = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, n);
    if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
    g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(.0001, n + d);
    o.connect(g); g.connect(master); o.start(n); o.stop(n + d + .05);
  }
  function noise({ t = 0, d = .15, v = .3, f = 1800, to = 0, q = 1, type = "bandpass" } = {}) {
    if (!ensure()) return;
    const n = ctx.currentTime + t, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = nbuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, n);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, n + d);
    g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(n); s.stop(n + d + .05);
  }
  const api = {
    ensure,
    tone,
    pluck(f, t = 0, d = .55) { tone(f, { t, d, v: .28 }); tone(f * 2, { t, d: d * .5, type: "sine", v: .07 }); },
    pop() { noise({ d: .12, v: .6, f: 1400, q: .6 }); tone(320, { d: .12, to: 70, type: "sine", v: .45 }); },
    boing() { tone(200, { d: .38, to: 640, type: "sine", v: .32 }); tone(640, { t: .36, d: .2, to: 300, type: "sine", v: .15 }); },
    clap() { [0, .025, .05].forEach(t => noise({ t, d: .07, v: .45, f: 2300, q: .8 })); },
    whoosh() { noise({ d: .55, v: .35, f: 300, to: 3200, q: .9 }); },
    thud() { tone(130, { d: .3, to: 38, type: "sine", v: .8 }); noise({ d: .12, v: .3, f: 400, type: "lowpass" }); },
    boom() { noise({ d: .35, v: .16, f: 500, to: 90, type: "lowpass" }); noise({ t: .05, d: .4, v: .06, f: 4000, to: 800, q: .5 }); },
    sparkle() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, { t: i * .07, d: .3, type: "sine", v: .16 })); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => api.pluck(f, i * .11, .6)); [523, 659, 784].forEach(f => tone(f, { t: .5, d: 1, v: .12 })); },
    hum() { [262, 330, 392].forEach(f => tone(f, { d: 1.5, type: "sine", v: .13, a: .25 })); },
    tick() { tone(900 + Math.random() * 300, { d: .03, type: "square", v: .035 }); },
    groove() {
      for (let i = 0; i < 8; i++) {
        const t = i * .3;
        if (i % 2 === 0) tone(150, { t, d: .2, to: 45, type: "sine", v: .6 }); else noise({ t, d: .05, v: .18, f: 7000, type: "highpass" });
        tone([262, 330, 392, 330][i % 4] * (i > 3 ? 1.5 : 1), { t, d: .22, v: .14, type: "square" });
      }
    },
    setMuted(m) {
      muted = m; if (master) master.gain.value = m ? 0 : .7;
      if (bgm) { m ? bgm.pause() : bgm.play().catch(() => {}); }
    },
    startMusic() {
      if (!CONFIG.music || bgm) return;
      bgm = new Audio(CONFIG.music); bgm.loop = true; bgm.volume = .45;
      bgm.addEventListener("error", () => { bgm = null; });
      if (!muted) bgm.play().catch(() => {});
    },
    duck(on) { if (bgm) bgm.volume = on ? .1 : .45; },
    get now() { return ctx ? ctx.currentTime : 0; }
  };
  return api;
})();

/* ---------------- confetti / fireworks canvas ---------------- */
const fx = (() => {
  const cv = $("#fx"), c = cv.getContext("2d");
  let W = 0, H = 0, ps = [], on = false;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = st.clientWidth; H = st.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener("resize", size);
  const k = RM ? .5 : 1;
  function star(r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); }
  function heart(r) { c.beginPath(); c.moveTo(0, r * .9); c.bezierCurveTo(-r * 1.6, -r * .2, -r * .8, -r * 1.2, 0, -r * .4); c.bezierCurveTo(r * .8, -r * 1.2, r * 1.6, -r * .2, 0, r * .9); c.closePath(); }
  function add(p) { ps.push(p); if (!on) { on = true; requestAnimationFrame(loop); } }
  function burst(x, y, n = 28, o = {}) {
    n = Math.round(n * k);
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), s = rand(2, o.speed || 9);
      add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up ?? 3), g: .28, drag: .985, r: rand(0, 6.28), vr: rand(-.3, .3), s: rand(5, 10), col: pick(o.colors || COLORS), shape: pick(o.shapes || ["rect", "circle", "star", "rect", "heart"]), life: rand(55, 95), max: 95 });
    }
  }
  function rain(n = 70) {
    n = Math.round(n * k);
    for (let i = 0; i < n; i++) add({ x: rand(0, W), y: rand(-80, -5), vx: rand(-1, 1), vy: rand(2, 5), g: .05, drag: .995, r: rand(0, 6.28), vr: rand(-.2, .2), s: rand(6, 11), col: pick(COLORS), shape: pick(["rect", "rect", "circle", "star"]), life: rand(120, 190), max: 190 });
  }
  function spark(x, y) { burst(x, y, 6, { speed: 4, up: 1, colors: ["#FFE14D", "#FFF8EC"], shapes: ["star"] }); }
  function firework(x, y) {
    const col = pick(COLORS), n = Math.round(36 * k);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = rand(3, 6.5); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .06, drag: .955, r: 0, vr: 0, s: rand(3, 5.5), col, shape: "circle", life: rand(55, 80), max: 80 }); }
    for (let i = 0; i < 8 * k; i++) add({ x, y, vx: rand(-2, 2), vy: rand(-2, 2), g: .04, drag: .97, r: rand(0, 6), vr: .1, s: rand(7, 10), col: "#FFF8EC", shape: "star", life: rand(40, 60), max: 60 });
  }
  function loop() {
    c.clearRect(0, 0, W, H);
    ps = ps.filter(p => p.life > 0 && p.y < H + 30);
    for (const p of ps) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, p.life / 24);
      c.fillStyle = p.col; c.strokeStyle = INK; c.lineWidth = p.shape === "circle" && p.s < 6 ? 0 : 2; c.lineJoin = "round";
      if (p.shape === "rect") { c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); if (c.lineWidth) c.strokeRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
      else if (p.shape === "circle") { c.beginPath(); c.arc(0, 0, p.s / 2, 0, 6.283); c.fill(); if (c.lineWidth) c.stroke(); }
      else if (p.shape === "star") { star(p.s * .8); c.fill(); c.stroke(); }
      else { heart(p.s * .6); c.fill(); c.stroke(); }
      c.restore();
    }
    if (ps.length) requestAnimationFrame(loop); else { on = false; c.clearRect(0, 0, W, H); }
  }
  return { burst, rain, spark, firework, get W() { return W; }, get H() { return H; } };
})();

/* ---------------- floaters (hearts, notes, smoke) ---------------- */
const SHAPES = {
  heart: `<svg viewBox="-12 -12 24 24"><path d="M0 9C-16 -2 -9 -14 0 -6C9 -14 16 -2 0 9Z" fill="currentColor" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  note: `<svg viewBox="0 0 24 24"><ellipse cx="7" cy="19" rx="5" ry="4" fill="currentColor" stroke="${INK}" stroke-width="2"/><path d="M11.5 18V3l9 3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  puff: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="currentColor" stroke="${INK}" stroke-width="2.4"/></svg>`
};
function floater(x, y, shape, color, { dx = rand(-40, 40), dur = 1.6, size = 28 } = {}) {
  const s = document.createElement("span");
  s.className = "fl"; s.innerHTML = SHAPES[shape];
  s.style.cssText = `left:${x}px;top:${y}px;color:${color};--dx:${dx}px;--d:${dur}s;width:${size}px;height:${size}px`;
  $("#fl").appendChild(s); s.addEventListener("animationend", () => s.remove());
}

/* ---------------- the character ---------------- */
const CHAR_SVG = `
<svg class="cs" viewBox="0 -40 200 268" aria-hidden="true">
  <defs>
    <clipPath id="bc"><path d="M100 18C152 18 182 66 180 122C178 182 142 208 100 208C58 208 22 182 20 122C18 66 48 18 100 18Z"/></clipPath>
    <pattern id="ht" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="5" cy="5" r="2.3" fill="#E8408A"/></pattern>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <mask id="fade"><rect x="0" y="-40" width="200" height="268" fill="url(#lg)"/></mask>
  </defs>
  <g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="56" cy="38" r="17" fill="#FF9CC8"/><circle cx="144" cy="38" r="17" fill="#FF9CC8"/>
    <ellipse cx="74" cy="209" rx="22" ry="12" fill="#FF6FAE"/><ellipse cx="126" cy="209" rx="22" ry="12" fill="#FF6FAE"/>
    <ellipse class="arm al" cx="22" cy="152" rx="12" ry="22" fill="#FF9CC8"/>
    <ellipse class="arm ar" cx="178" cy="152" rx="12" ry="22" fill="#FF9CC8"/>
    <path d="M100 18C152 18 182 66 180 122C178 182 142 208 100 208C58 208 22 182 20 122C18 66 48 18 100 18Z" fill="#FF9CC8"/>
  </g>
  <circle cx="56" cy="38" r="7" fill="#FF4F9A"/><circle cx="144" cy="38" r="7" fill="#FF4F9A"/>
  <rect x="20" y="18" width="160" height="190" fill="url(#ht)" clip-path="url(#bc)" mask="url(#fade)" opacity=".7"/>
  <ellipse cx="62" cy="62" rx="12" ry="21" transform="rotate(28 62 62)" fill="#fff" opacity=".6"/>
  <g class="face">
    <ellipse cx="46" cy="126" rx="12" ry="7.5" fill="#FF4F6D" opacity=".75"/><ellipse cx="154" cy="126" rx="12" ry="7.5" fill="#FF4F6D" opacity=".75"/>
    <g class="e-open"><ellipse cx="72" cy="100" rx="11" ry="14" fill="${INK}"/><ellipse cx="128" cy="100" rx="11" ry="14" fill="${INK}"/><circle cx="76" cy="94" r="4.2" fill="#fff"/><circle cx="132" cy="94" r="4.2" fill="#fff"/></g>
    <g class="e-happy" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"><path d="M60 106Q72 88 84 106"/><path d="M116 106Q128 88 140 106"/></g>
    <g class="e-heart" stroke="${INK}" stroke-width="3" stroke-linejoin="round" fill="#FF4F6D"><path transform="translate(72 100) scale(1.15)" d="M0 9C-16 -2 -9 -14 0 -6C9 -14 16 -2 0 9Z"/><path transform="translate(128 100) scale(1.15)" d="M0 9C-16 -2 -9 -14 0 -6C9 -14 16 -2 0 9Z"/></g>
    <path class="m-smile" d="M88 128Q100 141 112 128" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
    <g class="m-grin" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M80 124Q100 129 120 124Q118 156 100 156Q82 156 80 124Z" fill="${INK}"/><ellipse cx="100" cy="148" rx="10" ry="5.5" fill="#FF5B3A" stroke="none"/></g>
    <ellipse class="m-o" cx="100" cy="138" rx="8.5" ry="11" fill="${INK}"/>
    <g class="m-sing" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M80 124Q100 129 120 124Q118 156 100 156Q82 156 80 124Z" fill="${INK}"/><ellipse cx="100" cy="148" rx="10" ry="5.5" fill="#FF5B3A" stroke="none"/></g>
  </g>
  <g class="hat" stroke="${INK}" stroke-width="6" stroke-linejoin="round" transform="rotate(-10 100 34)">
    <path d="M70 34L100 -18L130 34Z" fill="#FFE14D"/>
    <circle cx="97" cy="8" r="4" fill="#FF4F9A" stroke="none"/><circle cx="88" cy="24" r="4" fill="#FF4F9A" stroke="none"/><circle cx="110" cy="22" r="4" fill="#FF4F9A" stroke="none"/>
    <ellipse cx="100" cy="35" rx="35" ry="7" fill="#FF4F9A"/><circle cx="100" cy="-20" r="9" fill="#6EF2C0"/>
  </g>
</svg>`;

const actor = document.createElement("div");
actor.className = "actor";
actor.innerHTML = `<div class="bubble" role="status"></div><div class="char"><div class="bw"></div></div><div class="shade"></div>`;
const charEl = $(".char", actor), bw = $(".bw", actor), bubble = $(".bubble", actor);
let imgMode = false, imgEl = null, svgEl = null, baseMood = "idle", curMood = "idle";

function loadImg(src) {
  return new Promise(res => { if (!src) return res(false); const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
}
async function buildActor() {
  const poses = {}, any = [CONFIG.character, ...Object.values(CONFIG.poses || {})].some(Boolean);
  if (any) {
    const entries = Object.entries({ idle: CONFIG.character, ...CONFIG.poses }).filter(([, v]) => v);
    const ok = await Promise.all(entries.map(([, v]) => loadImg(v)));
    entries.forEach(([k, v], i) => { if (ok[i]) poses[k] = v; });
    const fallback = poses.idle || Object.values(poses)[0];
    if (fallback) {
      imgMode = true; CONFIG._poses = { ...poses, _f: fallback };
      imgEl = new Image(); imgEl.alt = ""; imgEl.src = fallback; bw.appendChild(imgEl);
      return;
    }
  }
  bw.innerHTML = CHAR_SVG; svgEl = $("svg", bw); svgEl.dataset.mood = "idle";
}
function setMood(m) {
  curMood = m;
  if (imgMode) { const p = CONFIG._poses; imgEl.src = p[m] || p.idle || p._f; }
  else if (svgEl) svgEl.dataset.mood = m;
}
let actT = 0;
function act(name, mood, ms = 900) {
  clearTimeout(actT);
  charEl.dataset.act = ""; void charEl.offsetWidth; charEl.dataset.act = name;
  if (mood) setMood(mood);
  actT = setTimeout(() => { charEl.dataset.act = ""; setMood(baseMood); }, ms);
}
function setBase(m) { baseMood = m; setMood(m); }
let sayT = 0;
function say(text, ms = 2400) {
  clearTimeout(sayT);
  bubble.textContent = text; bubble.style.setProperty("--sx", "0px");
  const s = st.getBoundingClientRect(), a = actor.getBoundingClientRect();
  const w = bubble.offsetWidth, cx = a.left + a.width / 2 - s.left;
  let sx = 0;
  if (cx - w / 2 < 8) sx = 8 - (cx - w / 2); else if (cx + w / 2 > s.width - 8) sx = s.width - 8 - (cx + w / 2);
  bubble.style.setProperty("--sx", sx + "px");
  bubble.classList.add("show");
  sayT = setTimeout(() => bubble.classList.remove("show"), ms);
}

/* ---------------- reactions ---------------- */
let locked = false, pokes = 0;
const reactions = {
  hug() {
    act("hug", "love", 1650); snd.hum();
    say(pick(["ぎゅー！", "Aww, come here.", "Hug delivered!", "*squish*", "Hugging you from far away."]));
    const p = mid(actor);
    for (let i = 0; i < 7; i++) setTimeout(() => floater(p.x + rand(-40, 40), p.y - 20, "heart", pick(["#FF4F9A", "#FF5B3A", "#FFF8EC"]), { dur: rand(1.4, 2), size: rand(22, 34) }), i * 130);
  },
  dance() {
    act("dance", "happy", 2450); snd.groove(); say("Watch this!", 1800);
    const p = mid(actor);
    for (let i = 0; i < 6; i++) setTimeout(() => floater(p.x + rand(-60, 60), p.y - 30, "note", pick(["#6EF2C0", "#FFE14D", "#FF4F9A"]), { dur: 1.8, size: 28 }), i * 360);
  },
  five() {
    act("five", "happy", 950); say("いえーい！！", 1300);
    setTimeout(() => { snd.clap(); const p = mid(actor); fx.burst(p.x + 62, p.y - 70, 18, { speed: 7, shapes: ["star"], colors: ["#FFE14D", "#FFF8EC"] }); }, 330);
  },
  poke() {
    pokes++; act("poke", "wow", 650); snd.boing();
    if (pokes % 10 === 0) { say("OK OK, I love you too!", 2200); setTimeout(() => act("spin", "love", 900), 700); }
    else say(pick(CONFIG.pokeLines), 1400);
  }
};
$$(".deco").forEach(d => d.addEventListener("pointerdown", e => { e.stopPropagation(); snd.ensure(); snd.boing(); d.classList.remove("hop"); void d.offsetWidth; d.classList.add("hop"); const p = mid(d); fx.burst(p.x, p.y, 10, { speed: 6, shapes: ["heart"], colors: ["#FF4F9A", "#FFF8EC"] }); }));
$("#react").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b || locked || busy) return; snd.ensure(); reactions[b.dataset.r](); });
charEl.addEventListener("pointerdown", () => { if (!locked && !busy && cur > 0) reactions.poke(); });

/* ---------------- scene machinery ---------------- */
const scenes = $$(".scene"), stamps = $("#stamps");
scenes.forEach((_, i) => { const li = document.createElement("li"); li.textContent = i + 1; stamps.appendChild(li); });
let cur = 0, busy = false;
const S = [];

function hud() { $$("li", stamps).forEach((li, i) => { li.className = i === cur ? "cur" : i < cur ? "done" : ""; }); }
function showNext(scene, delay = 700) {
  setTimeout(() => { if (scenes[cur] !== scene) return; const b = $(".next", scene); if (b) { b.hidden = false; snd.sparkle(); } }, delay);
}
$$(".next").forEach(b => b.addEventListener("click", () => { snd.ensure(); const p = mid(b); go(cur + 1, p); }));

const wipe = $("#wipe"), [w1, w2] = wipe.children;
const iris = (el, a, b, delay = 0, dur = 480) => el.animate([{ clipPath: a }, { clipPath: b }], { duration: RM ? 1 : dur, delay: RM ? 0 : delay, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" });
async function go(i, from) {
  if (busy || i === cur || i < 0 || i >= scenes.length) return;
  busy = true; wipe.style.pointerEvents = "auto";
  const r = st.getBoundingClientRect(), o = from || { x: r.width / 2, y: r.height * .8 }, R = Math.hypot(r.width, r.height) + 20;
  const c = (rad, p) => `circle(${rad}px at ${p.x}px ${p.y}px)`;
  const a = [iris(w1, c(0, o), c(R, o)), iris(w2, c(0, o), c(R, o), 110)];
  await Promise.all(a.map(x => x.finished));
  S[cur].leave && S[cur].leave();
  scenes[cur].classList.remove("on"); cur = i;
  scenes[i].classList.add("on"); st.dataset.scene = i; hud();
  $(".slot", scenes[i]).appendChild(actor);
  bubble.classList.remove("show"); charEl.dataset.act = "";
  if (i >= 1) actor.dataset.hat = "";
  $$(".next", scenes[i]).forEach(b => { b.hidden = true; });
  S[i].enter();
  const p = mid(actor), b2 = [iris(w2, c(R, p), c(0, p), 0, 560), iris(w1, c(R, p), c(0, p), 110, 560)];
  await Promise.all(b2.map(x => x.finished));
  [...a, ...b2].forEach(x => x.cancel());
  wipe.style.pointerEvents = "none"; busy = false;
}

/* ---------- scene 0 · gift ---------- */
S[0] = (() => {
  const gift = $("#gift"), hint = $("#giftHint"), sc = $("#s0");
  let taps = 0, opened = false;
  gift.addEventListener("click", async () => {
    if (opened) return;
    snd.ensure(); snd.startMusic(); taps++;
    if (taps < 3) {
      gift.className = "gift s" + taps; void gift.offsetWidth; gift.className = "gift s" + taps;
      snd.pluck(330 * taps, 0, .3);
      hint.textContent = taps === 1 ? "something moved inside" : "one more!";
      const p = mid(gift); fx.spark(p.x, p.y - 40);
      return;
    }
    opened = true; gift.className = "gift open"; hint.hidden = true;
    snd.thud(); snd.fanfare();
    const p = mid(gift); fx.burst(p.x, p.y - 50, 50, { speed: 12, up: 6 }); fx.rain(50);
    actor.classList.remove("inbox"); actor.classList.add("rise"); setBase("idle"); act("shock", "wow", 1000);
    await wait(700); say("Surprise!!", 1500);
    await wait(1100);
    gift.classList.add("gone"); actor.classList.remove("rise");
    await wait(450); snd.thud(); act("cheer", "happy", 1700);
    say(`${CONFIG.occasion}, ${NAME}! おめでとう！`, 2800);
    showNext(sc, 1500);
  });
  return {
    enter() {
      taps = 0; opened = false; gift.className = "gift"; hint.hidden = false; hint.textContent = "tap the gift";
      actor.classList.add("inbox"); actor.classList.remove("rise"); delete actor.dataset.hat; setBase("idle");
      $(".next", sc).hidden = true;
    }
  };
})();

/* ---------- scene 1 · cake ---------- */
S[1] = (() => {
  const sc = $("#s1"), cake = $("#cake"), layers = $("#layers"), tray = $("#tray"), btn = $("#cakeBtn");
  const chips = $$(".chip", tray), order = ["sponge", "cream", "berries", "candles"];
  const notes = [392, 440, 523, 659], lines = ["Sponge down.", "Cream time. Nom.", "Berries. Obviously.", "Okay, that is a cake."];
  const berry = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="4"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".7"/>`;
  const candle = (x, col) => `<rect x="${x}" y="76" width="9" height="38" rx="2" fill="${col}" stroke="${INK}" stroke-width="4"/><path d="M${x + 4.5} 76v-5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path class="flame" d="M${x + 4.5} 52C${x + 14} 62 ${x + 14} 70 ${x + 4.5} 72C${x - 5} 70 ${x - 5} 62 ${x + 4.5} 52Z" fill="#FFE14D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const L = {
    sponge: `<rect x="36" y="168" width="168" height="68" rx="14" fill="#FFC24B" stroke="${INK}" stroke-width="5"/><rect x="64" y="118" width="112" height="56" rx="12" fill="#FFD36E" stroke="${INK}" stroke-width="5"/><g fill="#E58A00" opacity=".5"><circle cx="60" cy="200" r="3"/><circle cx="96" cy="218" r="3"/><circle cx="150" cy="206" r="3"/><circle cx="186" cy="222" r="3"/><circle cx="90" cy="148" r="2.5"/><circle cx="146" cy="156" r="2.5"/></g>`,
    cream: `<path d="M40 176C40 160 200 160 200 176V184C196 198 190 198 186 186C182 202 174 202 170 188C166 200 158 200 154 186C148 204 138 204 134 188C130 200 120 200 116 186C112 198 104 198 100 186C96 200 88 198 84 186C80 198 72 198 68 186C64 196 56 196 52 186C48 194 42 192 40 184Z" fill="#FFF8EC" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M60 126C60 106 180 106 180 126V134C176 148 170 148 166 136C162 152 154 152 150 138C146 150 138 150 134 136C128 154 118 154 114 138C110 150 100 150 96 136C92 150 84 148 80 134C76 146 68 146 64 134Z" fill="#FFF8EC" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    berries: berry(80, 114, 10, "#FF5B3A") + berry(160, 114, 10, "#FF4F9A") + berry(90, 106, 9, "#FF4F9A") + berry(152, 106, 9, "#FF5B3A") + berry(58, 174, 8, "#FF5B3A") + berry(182, 174, 8, "#FF4F9A"),
    candles: candle(96, "#6EF2C0") + candle(116, "#FFE14D") + candle(136, "#8FA0FF")
  };
  let placed, phase;
  function refresh() { chips.forEach((c, i) => { c.disabled = i !== placed; c.classList.toggle("up", i === placed); c.classList.toggle("used", i < placed); }); }
  chips.forEach((c, i) => c.addEventListener("click", () => {
    if (i !== placed) return;
    snd.ensure(); snd.pluck(notes[i], 0, .45);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "layer"); g.innerHTML = L[order[i]]; layers.appendChild(g);
    act("jump", "happy", 800); say(lines[i], 1600); placed++;
    if (placed === 4) { tray.hidden = true; btn.hidden = false; btn.textContent = "Light the candles"; phase = "light"; setTimeout(() => say("Light them up!", 1800), 900); }
    else refresh();
  }));
  btn.addEventListener("click", async () => {
    snd.ensure();
    if (phase === "light") {
      cake.classList.add("lit"); snd.sparkle(); setBase("love"); act("bop", "love", 500);
      say("Make a wish. Quietly.", 3200); btn.textContent = "Blow them out!"; phase = "blow";
    } else if (phase === "blow") {
      phase = "done"; btn.hidden = true;
      const flames = $$(".flame", cake).map(mid);
      cake.classList.remove("lit"); snd.whoosh(); act("shock", "wow", 600);
      flames.forEach((p, i) => { for (let k = 0; k < 3; k++) setTimeout(() => floater(p.x, p.y, "puff", "rgba(255,248,236,.9)", { dur: 1.8, size: 16 + k * 3, dx: rand(-14, 14) }), i * 80 + k * 140); });
      await wait(500); fx.rain(80); snd.fanfare();
      const p = mid(actor); fx.burst(p.x, p.y - 60, 40, { speed: 11, up: 6 });
      setBase("happy"); act("cheer", "happy", 1800); say("Wish sent. No take-backs! やったー！", 2800);
      showNext(sc, 1400);
    }
  });
  return {
    enter() {
      layers.innerHTML = ""; cake.classList.remove("lit"); placed = 0; phase = "build";
      tray.hidden = false; btn.hidden = true; refresh(); setBase("idle");
      setTimeout(() => say("Help me bake?", 2200), 900);
    }
  };
})();

/* ---------- scene 2 · balloons ---------- */
S[2] = (() => {
  const sc = $("#s2"), sky = $("#sky"), score = $("#score"), GOAL = 10;
  const BCOL = ["#FF4F9A", "#FFE14D", "#2F3BFF", "#FF5B3A", "#FFF8EC", "#B79CFF"];
  let n, timer, goldOut;
  const balloonSVG = (col, gold) => `<svg viewBox="0 0 64 104"><path d="M32 4C54 4 62 26 56 46C50 66 38 72 32 74C26 72 14 66 8 46C2 26 10 4 32 4Z" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 74L32 83L36 74Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M32 83q-9 6 0 12t0 9" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="20" cy="26" rx="5" ry="10" transform="rotate(22 20 26)" fill="#fff" opacity=".55"/>${gold ? `<path d="M32 22l4.5 10 11 1-8.4 7.2 2.6 10.8L32 45l-9.7 6 2.6-10.8L16.5 33l11-1z" fill="#FFF8EC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : ""}</svg>`;
  function spawn(gold = false) {
    if (scenes[cur] !== sc) return;
    const b = document.createElement("div"), col = gold ? "#FFC21A" : pick(BCOL), w = gold ? 112 : rand(58, 78);
    b.className = "balloon" + (gold ? " gold" : ""); b.dataset.col = col;
    b.style.cssText = `--w:${w}px;--t:${gold ? 10 : rand(5.5, 8.5)}s;--h:${sky.clientHeight}px;left:${rand(14, 86)}%`;
    b.innerHTML = `<div class="sw">${balloonSVG(col, gold)}</div>`;
    b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); pop(b, gold); });
    b.addEventListener("animationend", e => { if (e.target === b) { b.remove(); if (gold && goldOut) spawn(true); } });
    sky.appendChild(b);
  }
  function pop(b, gold) {
    if (b.dataset.done) return; b.dataset.done = 1;
    const p = mid(b), col = b.dataset.col; b.remove();
    snd.pop(); fx.burst(p.x, p.y, gold ? 70 : 22, { colors: [col, "#FFF8EC", "#FFE14D"], speed: gold ? 13 : 8 });
    const word = document.createElement("div"); word.className = "wordpop";
    word.textContent = gold ? `${NAME}, you're the best` : CONFIG.wishes[n % CONFIG.wishes.length];
    const sr = sky.getBoundingClientRect(), s = st.getBoundingClientRect();
    word.style.cssText = `left:${Math.min(Math.max(p.x - (sr.left - s.left), 70), sr.width - 70)}px;top:${p.y - (sr.top - s.top)}px;--rot:${rand(-8, 8)}deg`;
    sky.appendChild(word); word.addEventListener("animationend", () => word.remove());
    if (gold) {
      goldOut = false; fx.rain(90); snd.fanfare(); act("cheer", "love", 1800); setBase("happy");
      say("That golden one was for you.", 3000); showNext(sc, 1500); return;
    }
    n++; score.textContent = `${n} / ${GOAL}`;
    if (n % 3 === 0) act("jump", "happy", 700); else act("bop", "happy", 400);
    if (n >= GOAL) {
      clearInterval(timer); say("Ooh, a golden one!", 2600);
      setTimeout(() => { goldOut = true; spawn(true); }, 900);
    }
  }
  return {
    enter() {
      $$(".balloon,.wordpop", sky).forEach(x => x.remove()); n = 0; goldOut = false; score.textContent = `0 / ${GOAL}`; setBase("happy");
      setTimeout(() => say("Pop them all!", 2000), 700);
      spawn(); setTimeout(spawn, 500); setTimeout(spawn, 1100);
      timer = setInterval(() => { if ($$(".balloon:not(.gold)", sky).length < 8) spawn(); }, 760);
    },
    leave() { clearInterval(timer); goldOut = false; }
  };
})();

/* ---------- scene 3 · stage + song ---------- */
S[3] = (() => {
  const sc = $("#s3"), lyr = $("#lyrics"), padsEl = $("#pads"), sing = $("#singBtn"), next = $(".next", sc);
  const PADS = [["do", 523.25, "#FFE14D"], ["re", 587.33, "#FF4F9A"], ["mi", 659.25, "#6EF2C0"], ["sol", 783.99, "#FF5B3A"], ["la", 880, "#8FA0FF"]];
  const G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;
  const SONG = [
    [["Hap", G4, .75], ["py", G4, .25], ["birth", A4, 1], ["day", G4, 1], ["to", C5, 1], ["you", B4, 2]],
    [["Hap", G4, .75], ["py", G4, .25], ["birth", A4, 1], ["day", G4, 1], ["to", D5, 1], ["you", C5, 2]],
    [["Hap", G4, .75], ["py", G4, .25], ["birth", G5, 1], ["day", E5, 1], ["dear", C5, 1], [NAME, B4, 1], ["", A4, 1]],
    [["Hap", F5, .75], ["py", F5, .25], ["birth", E5, 1], ["day", C5, 1], ["to", D5, 1], ["you", C5, 2]]
  ];
  const BEAT = .52;
  let hits, playing, spans, timers = [];
  PADS.forEach(([lab, f, col]) => {
    const b = document.createElement("button"); b.className = "pad"; b.textContent = lab; b.style.background = col; b.setAttribute("aria-label", `Note ${lab}`);
    b.addEventListener("pointerdown", e => {
      e.preventDefault(); if (playing) return;
      snd.ensure(); snd.pluck(f, 0, .6); b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 120);
      const p = mid(actor); floater(p.x + rand(-50, 50), p.y - 40, "note", col, { dur: 1.5 });
      const m = pick([["bop", "happy"], ["jump", "sing"], ["spin", "happy"], ["bop", "sing"]]); act(m[0], m[1], m[0] === "spin" ? 900 : 600);
      if (++hits >= 6) next.hidden = false;
    });
    padsEl.appendChild(b);
  });
  function buildLyrics() {
    lyr.innerHTML = ""; spans = [];
    SONG.forEach(line => { const d = document.createElement("span"); d.className = "ly"; line.forEach(([s]) => { const x = document.createElement("span"); x.className = "sy"; x.textContent = s; if (s) d.appendChild(x); spans.push(x); }); lyr.appendChild(d); });
  }
  sing.addEventListener("click", () => {
    if (playing) return;
    snd.ensure(); playing = true; locked = true; sing.disabled = true; snd.duck(true); buildLyrics(); $$(".pad", padsEl).forEach(p => { p.disabled = true; });
    setBase("sing"); setMood("sing"); say("♪", 800);
    let t = .15, k = 0;
    SONG.forEach(line => line.forEach(([s, f, beats]) => {
      const idx = k++, at = t, dur = beats * BEAT;
      snd.pluck(f, at, Math.min(dur + .25, 1.1)); snd.tone(f / 2, { t: at, d: Math.min(dur, .6), type: "sine", v: .09 });
      timers.push(setTimeout(() => {
        spans.forEach(x => x.classList.remove("now")); if (s) { spans[idx].classList.add("on", "now"); }
        act("bop", "sing", 380); setMood("sing");
        if (idx % 2 === 0) { const p = mid(actor); floater(p.x + rand(-55, 55), p.y - 40, "note", pick(["#FFE14D", "#FF4F9A", "#6EF2C0"]), { dur: 1.6 }); }
      }, at * 1000));
      t += dur;
    }));
    timers.push(setTimeout(finish, (t + .9) * 1000));
  });
  function finish() {
    spans.forEach(x => x.classList.remove("now")); snd.duck(false); snd.fanfare(); fx.rain(90);
    const p = mid(actor); fx.burst(p.x, p.y - 60, 40, { speed: 11, up: 6 });
    setBase("happy"); act("cheer", "happy", 1800); say(`${CONFIG.occasion}, ${NAME}!`, 3000);
    playing = false; locked = false; sing.disabled = false; sing.textContent = "Sing it again";
    $$(".pad", padsEl).forEach(x => { x.disabled = false; }); next.hidden = false;
  }
  return {
    enter() {
      hits = 0; playing = false; locked = false; sing.disabled = false; sing.textContent = "Sing happy birthday";
      next.hidden = true; buildLyrics(); spans.forEach(x => x.classList.remove("on")); $$(".pad", padsEl).forEach(p => { p.disabled = false; });
      setBase("happy"); setTimeout(() => say("Tap the pads, or sing with me!", 2600), 700);
    },
    leave() { timers.forEach(clearTimeout); timers = []; snd.duck(false); locked = false; playing = false; }
  };
})();

/* ---------- scene 4 · letter ---------- */
S[4] = (() => {
  const sc = $("#s4"), paper = $("#paper"), body = $("#letterText"), dear = $("#dear"), sig = $("#sig"), stamp = $("#stamp"), replay = $("#replay");
  let run = 0, fw = 0, fast = false;
  $("#stampText").textContent = `${CONFIG.occasion.toUpperCase()} • おめでとう • `;
  paper.addEventListener("pointerdown", () => { fast = true; });
  replay.addEventListener("click", () => { snd.ensure(); go(0, mid(replay)); });
  async function type(id) {
    dear.textContent = `Dear ${NAME},`; body.innerHTML = ""; sig.textContent = ""; stamp.classList.remove("in"); replay.hidden = true; fast = false;
    await wait(500);
    for (const para of CONFIG.letter) {
      const p = document.createElement("p"); body.appendChild(p); p.classList.add("caret");
      for (let i = 0; i < para.length; i++) {
        if (id !== run) return;
        p.textContent = para.slice(0, i + 1);
        if (i % 2 === 0) snd.tick();
        paper.scrollTop = paper.scrollHeight;
        await wait(fast ? 4 : 55);
      }
      p.classList.remove("caret"); await wait(fast ? 40 : 320);
    }
    if (id !== run) return;
    sig.textContent = `— ${CONFIG.fromName}`; paper.scrollTop = paper.scrollHeight;
    await wait(500); if (id !== run) return;
    stamp.classList.add("in"); snd.thud(); setBase("love"); act("cheer", "love", 1800);
    say(`${CONFIG.occasion}, ${NAME}! だいすき！`, 3500);
    fx.firework(fx.W * .3, fx.H * .28); setTimeout(() => fx.firework(fx.W * .7, fx.H * .22), 300); snd.boom();
    fw = setInterval(() => { fx.firework(rand(50, fx.W - 50), rand(70, fx.H * .45)); snd.boom(); }, 1100);
    replay.hidden = false;
  }
  return {
    enter() { run++; setBase("happy"); type(run); },
    leave() { run++; clearInterval(fw); }
  };
})();

/* ---------------- boot ---------------- */
$("#heroName").textContent = NAME;
document.title = `${CONFIG.occasion}, ${NAME}`;
const mute = $("#mute");
mute.addEventListener("click", () => { const m = mute.getAttribute("aria-pressed") !== "true"; mute.setAttribute("aria-pressed", m); mute.setAttribute("aria-label", m ? "Unmute sound" : "Mute sound"); snd.setMuted(m); });
st.addEventListener("pointerdown", e => { const p = rel(e); fx.spark(p.x, p.y); }, { passive: true });

buildActor().then(() => {
  $(".slot", scenes[0]).appendChild(actor);
  hud(); S[0].enter();
});
})();
