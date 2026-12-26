import { ASSETS, FINAL_LETTER } from "./config.js";
import { mountImage } from "./animations.js";
import { playSfx } from "./audio.js";

const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TARGETS = "#cl-sky, #cl-moon, #cl-glow, #cl-dora, #cl-sindi, #cl-dora-img, #cl-sindi-img, " +
  "#cl-title, #cl-static, #cl-cta, #btn-restart, .firefly";
const NL_TARGETS = "#nl-card, #nl-back, #nl-close, #nl-moon, .nl-w";

// Pesan penutup: tiap grup = satu kembang api. Edit teks & warna di sini.
const GROUPS = [
  { font: "cg", lines: ["May your days always be filled with", "happiness, laughter,", "and wonderful memories."],
    m: ["May your days", "always be filled with", "happiness, laughter,", "and wonderful", "memories."],
    hold: 2.5, color: "#ffd6ea", glow: "rgba(255,140,190,.85)", pal: ["#ffc2d8", "#ffb3cf", "#ffe9f1", "#ffffff"] },
  { font: "cg", lines: ["Keep smiling and", "never stop dreaming!"],
    hold: 2.5, color: "#eadfff", glow: "rgba(170,140,255,.9)", pal: ["#ffd9ec", "#c7b6fa", "#ffe9b0", "#ffffff"] },
  { font: "gv", lines: ["Happy Birthday,", "Sindi Susan"], cta: true,
    hold: Infinity, color: "#fff1c4", glow: "rgba(255,200,110,.95)", pal: ["#fff1c4", "#ffe9b0", "#ffd9ec", "#ffffff"] },
];
// Opsional: gambar tampak belakang (dipakai otomatis jika filenya ada)
const BACK = { dora: "assets/images/characters/doraemon-back.png", sindi: "assets/images/characters/sindi-back.png" };

// Lekuk atas bukit (sama dengan bentuk di index.html) untuk menaruh bunga
const SEG = [[0, 200, 37, 200, 73, 200, 110, 200], [110, 200, 150, 200, 170, 190, 190, 165],
             [190, 165, 250, 80, 380, 20, 500, 20], [500, 20, 620, 20, 750, 80, 810, 165],
             [810, 165, 830, 190, 850, 200, 890, 200], [890, 200, 926, 200, 963, 200, 1000, 200]];
const RIM = [];
SEG.forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => {
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    RIM.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
              u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
  }
});
function rimY(x) {
  for (let i = 1; i < RIM.length; i++) {
    if (RIM[i][0] >= x) {
      const [xa, ya] = RIM[i - 1], [xb, yb] = RIM[i];
      return xb === xa ? yb : ya + ((yb - ya) * (x - xa)) / (xb - xa);
    }
  }
  return 200;
}

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const probe = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = src; });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const words = (s) => (s || "").trim() ? s.trim().split(/\s+/).map((w) => `<span class="nl-w">${esc(w)}</span>`).join(" ") : "";

let built = false, tl = null, fontsP = Promise.resolve(), nlOpen = false, nlTl = null;
const hasBack = { dora: false, sindi: false };
const fw = { cv: null, cx: null, W: 0, H: 0, d: 1, parts: [], rockets: [], labels: [], raf: 0, last: 0 };

/* ---------- Mesin kembang api ---------- */
function sizeCanvas() {
  const sc = $("#scene-closing");
  fw.cv = $("#cl-fw");
  fw.cx = fw.cv.getContext("2d");
  fw.W = sc.clientWidth; fw.H = sc.clientHeight;
  const d = Math.min(devicePixelRatio || 1, 1.5);
  fw.d = d;
  fw.cv.width = fw.W * d; fw.cv.height = fw.H * d;
  fw.cx.setTransform(d, 0, 0, d, 0, 0);
}

// Titik-titik tujuan partikel + gambar tulisan jernih yang menggantikannya
function textPoints(g) {
  const W = fw.W, H = fw.H, d = fw.d, small = W < 700, gv = g.font === "gv";
  const lines = small && g.m ? g.m : g.lines;
  const MAX = small ? 1200 : 1900;
  const font = (s) => gv ? `400 ${s}px "Great Vibes", "Brush Script MT", cursive`
                         : `italic 600 ${s}px "Cormorant Garamond", Georgia, serif`;
  const c = document.createElement("canvas"), x = c.getContext("2d");
  x.font = font(100);
  const widest = Math.max(...lines.map((l) => x.measureText(l).width));
  const cap = gv ? (small ? 56 : 96) : (small ? 36 : 60);
  const fs = Math.max(16, Math.min(100 * (W * 0.9) / widest, cap, H * (gv ? 0.15 : 0.1)));
  const lh = fs * (gv ? 1.35 : 1.3), bw = Math.ceil(W), bh = Math.ceil(lh * lines.length + fs);
  const ly = (i) => fs * 0.5 + lh * (i + 0.5);

  // Mask untuk titik partikel
  c.width = bw; c.height = bh;
  x.font = font(fs); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "#fff"; x.strokeStyle = "#fff"; x.lineJoin = "round"; x.lineWidth = fs * (gv ? 0.045 : 0.05);
  lines.forEach((l, i) => { x.strokeText(l, bw / 2, ly(i)); x.fillText(l, bw / 2, ly(i)); });

  // Tulisan jernih: satu warna + cahaya lembut, tanpa berkedip
  const v = document.createElement("canvas");
  v.width = Math.ceil(bw * d); v.height = Math.ceil(bh * d);
  const vx = v.getContext("2d");
  vx.setTransform(d, 0, 0, d, 0, 0);
  vx.font = font(fs); vx.textAlign = "center"; vx.textBaseline = "middle"; vx.lineJoin = "round";
  vx.fillStyle = g.color; vx.strokeStyle = g.color; vx.lineWidth = fs * (gv ? 0.04 : 0.03);
  const paint = () => lines.forEach((l, i) => { vx.strokeText(l, bw / 2, ly(i)); vx.fillText(l, bw / 2, ly(i)); });
  vx.shadowColor = g.glow; vx.shadowBlur = fs * 0.45; paint();
  vx.shadowBlur = 0; paint();

  const dd = x.getImageData(0, 0, bw, bh).data;
  let step = Math.max(2, Math.round(fs / 16)), pts;
  do {
    pts = [];
    for (let y = 0; y < bh; y += step) for (let xx = 0; xx < bw; xx += step) if (dd[(y * bw + xx) * 4 + 3] > 140) pts.push([xx, y]);
    step++;
  } while (pts.length > MAX && step < 14);
  const oy = H * 0.34 - bh / 2;
  return { pts: pts.map(([a, b]) => [a, b + oy]), step: step - 1, img: v, oy, w: bw, h: bh,
           bottom: oy + fs * 0.5 + lh * lines.length };
}

function launch(i) {
  const g = GROUPS[i];
  fontsP.then(() => {
    const tp = textPoints(g);
    if (g.cta) $("#cl-cta").style.top = `${Math.round(tp.bottom + 14)}px`;   // "Pesan Terakhir" tepat di bawah tulisan
    const a = $("#cl-dora").getBoundingClientRect(), b = $("#cl-sindi").getBoundingClientRect();
    const sx = (a.left + a.width / 2 + b.left + b.width / 2) / 2, sy = Math.min(a.top, b.top) + 6;
    fw.rockets.push({ x: sx, y: sy, sx, sy, tx: fw.W / 2, ty: fw.H * 0.34, t: 0, dur: 1.1,
      pts: tp.pts, s: Math.max(1.2, tp.step * 0.55), pal: g.pal, label: { img: tp.img, oy: tp.oy, w: tp.w, h: tp.h, hold: g.hold } });
    playSfx("magic");
  });
}

// Kembang api kecil sebagai hiasan di antara pesan
function mini(fx, fy) {
  const sx = fw.W * (fx < 0.5 ? fx + 0.12 : fx - 0.12);
  fw.rockets.push({ x: sx, y: fw.H * 0.8, sx, sy: fw.H * 0.8, tx: fw.W * fx, ty: fw.H * fy, t: 0, dur: 0.9,
    pts: null, pal: pick(GROUPS).pal });
}

function explode(r) {
  if (r.pts) {
    playSfx("win");
    r.pts.forEach(([tx, ty]) => {
      const a = Math.random() * 6.283, sp = rnd(380, 900);
      fw.parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, tx, ty, t: 0,
        d: Math.random() * 0.1, s: r.s, c: pick(r.pal) });
    });
    fw.labels.push({ ...r.label, t: 0 });
  }
  const n = r.pts ? 50 : 80;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, sp = rnd(80, r.pts ? 320 : 360);
    fw.parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0,
      life: rnd(0.8, 1.6), s: rnd(1, 2.3), c: pick(r.pal), g: 160 });
  }
}

function frame(now) {
  const dt = Math.min((now - fw.last) / 1000, 0.05);
  fw.last = now;
  const c = fw.cx;
  c.globalCompositeOperation = "source-over";
  c.clearRect(0, 0, fw.W, fw.H);
  c.globalCompositeOperation = "lighter";

  for (let i = fw.rockets.length - 1; i >= 0; i--) {
    const r = fw.rockets[i];
    r.t += dt;
    const k = Math.min(r.t / r.dur, 1), e = 1 - (1 - k) * (1 - k);
    r.x = r.sx + (r.tx - r.sx) * e + Math.sin(r.t * 22) * 2 * (1 - k);
    r.y = r.sy + (r.ty - r.sy) * e;
    fw.parts.push({ x: r.x, y: r.y, vx: rnd(-20, 20), vy: rnd(10, 50), t: 0, life: 0.5, s: 1.8, c: "#ffd9a8", g: 0 });
    c.globalAlpha = 1; c.fillStyle = "#fff"; c.beginPath(); c.arc(r.x, r.y, 2.6, 0, 6.283); c.fill();
    if (k >= 1) { explode(r); fw.rockets.splice(i, 1); }
  }

  for (let i = fw.parts.length - 1; i >= 0; i--) {
    const p = fw.parts[i];
    p.t += dt;
    let a = 1;
    if (p.tx === undefined) {                               // percikan biasa
      if (p.t > p.life) { fw.parts.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      a = 1 - p.t / p.life;
    } else {                                                // partikel pembentuk huruf
      const t = p.t - p.d;
      if (t < 0) continue;
      if (t < 0.6) {                                        // 1. meledak keluar
        const f = Math.pow(0.03, dt);
        p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      } else if (t < 1.8) {                                 // 2. berkumpul membentuk huruf
        if (!p.f) { p.f = 1; p.bx = p.x; p.by = p.y; }
        const u = (t - 0.6) / 1.2, e = u * u * (3 - 2 * u);
        p.x = p.bx + (p.tx - p.bx) * e; p.y = p.by + (p.ty - p.by) * e;
      } else {                                              // 3. diam di tempat, lalu memudar (diganti tulisan jernih)
        p.x = p.tx; p.y = p.ty;
        const o = t - 1.8;
        if (o > 0.7) { fw.parts.splice(i, 1); continue; }
        a = 1 - o / 0.7;
      }
    }
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.fillStyle = p.c;
    c.beginPath(); c.arc(p.x, p.y, p.s, 0, 6.283); c.fill();
  }

  // Tulisan jernih (tidak berkedip)
  c.globalCompositeOperation = "source-over";
  for (let i = fw.labels.length - 1; i >= 0; i--) {
    const l = fw.labels[i];
    l.t += dt;
    let a = Math.min(1, Math.max(0, (l.t - 1.4) / 0.8));
    if (l.hold !== Infinity) {
      const o = l.t - 2.2 - l.hold;
      if (o > 0) { if (o > 1) { fw.labels.splice(i, 1); continue; } a *= 1 - o; }
    }
    c.globalAlpha = a;
    c.drawImage(l.img, 0, l.oy, l.w, l.h);
  }
  fw.raf = requestAnimationFrame(frame);
}

function startFW() {
  sizeCanvas();
  fw.parts = []; fw.rockets = []; fw.labels = [];
  fw.last = performance.now();
  cancelAnimationFrame(fw.raf);
  fw.raf = requestAnimationFrame(frame);
}
function stopFW() {
  cancelAnimationFrame(fw.raf); fw.raf = 0;
  fw.parts = []; fw.rockets = []; fw.labels = [];
  fw.cx?.clearRect(0, 0, fw.W, fw.H);
}

/* ---------- Surat malam "Pesan Terakhir" ---------- */
function openLetter() {
  if (nlOpen) return;
  nlOpen = true;
  playSfx("envelope");
  $("#nl-title").innerHTML = words(FINAL_LETTER.title);
  $("#nl-text").innerHTML = FINAL_LETTER.body.trim().split(/\n\s*\n/)
    .map((p) => `<p>${words(p.replace(/\n/g, " "))}</p>`).join("");
  $("#nl-sign").innerHTML = words(FINAL_LETTER.sign);
  $("#nl").classList.add("is-open");
  $("#nl-text").parentElement.scrollTop = 0;

  const w = document.querySelectorAll(".nl-w");
  gsap.set("#nl-back", { autoAlpha: 0 });
  gsap.set("#nl-close", { autoAlpha: 0 });
  gsap.set("#nl-moon", { autoAlpha: 0, scale: 0.6 });
  gsap.set("#nl-card", { autoAlpha: 0, y: 70, scale: 0.88, rotationX: -12, transformPerspective: 900 });
  gsap.set(w, { autoAlpha: 0, y: 6 });

  const step = Math.min(0.07, 5 / Math.max(w.length, 1));
  nlTl = gsap.timeline()
    .to("#nl-back", { autoAlpha: 1, duration: 0.5 }, 0)
    .to("#nl-card", { autoAlpha: 1, y: 0, scale: 1, rotationX: 0, duration: 0.9, ease: "back.out(1.3)" }, 0.15)
    .to("#nl-moon", { autoAlpha: 1, scale: 1, duration: 0.8 }, 0.6)
    .to("#nl-close", { autoAlpha: 1, duration: 0.4 }, 0.9)
    .to(w, { autoAlpha: 1, y: 0, duration: 0.5, stagger: step }, 1);
}

function closeLetter() {
  if (!nlOpen) return;
  nlTl?.kill();
  gsap.timeline({ onComplete: () => { $("#nl").classList.remove("is-open"); nlOpen = false; } })
    .to("#nl-card", { autoAlpha: 0, y: 40, scale: 0.92, duration: 0.35, ease: "power2.in" })
    .to("#nl-close", { autoAlpha: 0, duration: 0.2 }, 0)
    .to("#nl-back", { autoAlpha: 0, duration: 0.35 }, 0.1);
}

/* ---------- Persiapan sekali jalan ---------- */
function buildOnce() {
  if (built) return;
  built = true;

  const st = $("#cl-stars");
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i"), z = 1 + Math.random() * 2.2;
    s.className = "cl-star";
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 62}%;width:${z}px;height:${z}px;` +
      `animation-delay:${(Math.random() * 3).toFixed(2)}s;animation-duration:${(2 + Math.random() * 2.5).toFixed(2)}s`;
    st.appendChild(s);
  }
  const ff = $("#cl-fireflies");
  for (let i = 0; i < 14; i++) {
    const f = document.createElement("i");
    f.className = "firefly";
    f.style.cssText = `left:${Math.random() * 100}%;top:${58 + Math.random() * 36}%;animation-delay:${(Math.random() * 2.6).toFixed(2)}s`;
    ff.appendChild(f);
  }

  // Bunga berpendar di bukit
  const m = $("#cl-mound"), BL = ["#ffc2d8", "#ffe9b0", "#bfe3ff", "#d9ccff"];
  for (let i = 0; i < 16; i++) {
    const x = rnd(120, 880), b = Math.max(4, ((200 - rimY(x)) / 200) * 100 - rnd(8, 30));
    const f = document.createElement("i");
    f.className = "bloom";
    f.style.cssText = `left:${(x / 10).toFixed(1)}%;bottom:${b.toFixed(1)}%;--c:${pick(BL)};animation-delay:${rnd(0, 3).toFixed(2)}s`;
    m.appendChild(f);
  }

  // Bintang kecil di dalam surat
  const ns = $("#nl-stars");
  for (let i = 0; i < 34; i++) {
    const s = document.createElement("i"), z = 1 + Math.random() * 2;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${z}px;height:${z}px;` +
      `animation-delay:${(Math.random() * 3).toFixed(2)}s`;
    ns.appendChild(s);
  }
  $("#cl-cta").addEventListener("click", openLetter);
  $("#nl-close").addEventListener("click", closeLetter);
  $("#nl-back").addEventListener("click", closeLetter);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLetter(); });

  probe(BACK.dora).then((v) => (hasBack.dora = v));
  probe(BACK.sindi).then((v) => (hasBack.sindi = v));
  addEventListener("resize", () => { if (fw.raf) sizeCanvas(); });
}

// Berbalik menghadap langit: menyempit, ganti gambar (jika ada), melebar, lalu mendongak
function turn(sel, key, backSrc, label) {
  const el = $(sel);
  return gsap.timeline()
    .to(el, { scaleX: 0.1, duration: 0.2, ease: "power1.in" })
    .add(() => { if (hasBack[key]) mountImage(el, backSrc, label, "cl-img"); })
    .to(el, { scaleX: 1, duration: 0.3, ease: "back.out(2)" })
    .to(el, { rotationX: hasBack[key] ? 0 : -16, transformPerspective: 500, transformOrigin: "50% 100%",
      duration: 1.3, ease: "power2.out" });
}

/* ---------- Alur Scene 7 ---------- */
export function playClosing() {
  buildOnce();
  stopClosing();

  // Pastikan font tulisan kembang api sudah termuat sebelum dipakai di canvas
  fontsP = Promise.all([
    document.fonts.load('400 60px "Great Vibes"'),
    document.fonts.load('italic 600 40px "Cormorant Garamond"'),
    document.fonts.load('500 24px "Dancing Script"'),
  ]).catch(() => {});

  mountImage($("#cl-dora-img"), ASSETS.characters.doraemonWave, "doraemon-wave.png", "cl-img");
  mountImage($("#cl-sindi-img"), ASSETS.characters.sindi, "sindi-character.png", "cl-img");

  gsap.set("#cl-sky", { autoAlpha: 0 });
  gsap.set("#cl-moon", { autoAlpha: 0 });                       // bulan diam, hanya muncul perlahan
  gsap.set("#cl-glow", { autoAlpha: 0, scale: 0.8 });
  gsap.set("#cl-title", { autoAlpha: 0 });
  gsap.set("#cl-static", { autoAlpha: 0 });
  gsap.set("#cl-cta", { autoAlpha: 0, y: 8 });
  gsap.set("#btn-restart", { autoAlpha: 0, y: 20 });
  gsap.set(".firefly", { x: 0, y: 0 });
  gsap.set("#cl-dora-img, #cl-sindi-img", { scaleX: 1, rotationX: 0, y: 0 });
  gsap.set("#cl-dora", { x: "-62vw", y: "15vh", autoAlpha: 1 });
  gsap.set("#cl-sindi", { x: "62vw", y: "15vh", autoAlpha: 1 });

  tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  tl.to("#cl-sky", { autoAlpha: 1, duration: 1.2 })                                              // langit malam
    .to("#cl-moon", { autoAlpha: 1, duration: 1.6 }, "<0.2")
    .to("#cl-glow", { autoAlpha: 1, scale: 1, duration: 1.6 }, "<0.2")
    .to("#cl-title", { autoAlpha: 1, duration: 1 }, "<0.4")
    .add(() => {
      if (reduce) return;
      gsap.to("#cl-glow", { scale: 1.08, autoAlpha: 0.75, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
      document.querySelectorAll(".firefly").forEach((f) => {
        gsap.to(f, { x: rnd(-50, 50), y: rnd(-40, 40), duration: rnd(3, 6), yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
    }, "<");

  if (reduce) {                                                                                   // mode kurangi gerakan
    tl.set("#cl-dora, #cl-sindi", { x: 0, y: 0, autoAlpha: 1 })
      .to("#cl-static", { autoAlpha: 1, duration: 1 })
      .add(() => { $("#cl-cta").style.top = `${Math.round($("#cl-static").getBoundingClientRect().bottom + 8)}px`; })
      .to("#cl-cta", { autoAlpha: 1, y: 0, duration: 0.6 })
      .to("#btn-restart", { autoAlpha: 1, y: 0, duration: 0.6 });
    return;
  }

  tl.addLabel("walk", "+=0.2")                                                                    // masuk dari tepi, naik ke bukit
    .to("#cl-dora", { x: 0, duration: 4, ease: "power1.out" }, "walk")
    .to("#cl-dora", { y: 0, duration: 2.6, ease: "sine.inOut" }, "walk+=1.4")
    .to("#cl-dora-img", { y: -5, duration: 0.2, yoyo: true, repeat: 19, ease: "sine.out" }, "walk")
    .to("#cl-sindi", { x: 0, duration: 4, ease: "power1.out" }, "walk+=0.3")
    .to("#cl-sindi", { y: 0, duration: 2.6, ease: "sine.inOut" }, "walk+=1.7")
    .to("#cl-sindi-img", { y: -5, duration: 0.2, yoyo: true, repeat: 19, ease: "sine.out" }, "walk+=0.3")
    .add(startFW, "walk")
    .addLabel("turn", "walk+=4.7")                                                                // menghadap langit
    .add(turn("#cl-dora-img", "dora", BACK.dora, "doraemon-back.png"), "turn")
    .add(turn("#cl-sindi-img", "sindi", BACK.sindi, "sindi-back.png"), "turn+=0.15")
    .addLabel("fw", "turn+=2");                                                                   // kembang api

  const GAP = 7;        // jeda antar-pesan (detik)
  const TEXT_IN = 3;    // detik setelah peluncuran: tulisan sedang menyala penuh

  GROUPS.forEach((g, i) => {
    const t = i * GAP;
    tl.add(() => launch(i), `fw+=${t}`);                                                          // luncurkan pesan ke-i
    if (g.cta) {                                                                                  // pesan terakhir (Happy Birthday)
      tl.to("#cl-cta", { autoAlpha: 1, y: 0, duration: 0.8 }, `fw+=${t + TEXT_IN}`)              // "Pesan Terakhir" muncul langsung
        .to("#btn-restart", { autoAlpha: 1, y: 0, duration: 0.6 }, `fw+=${t + TEXT_IN + 1}`);     // lalu tombol Restart
    }
  });

  // Kembang api kecil sebagai hiasan di sisi layar
  [[0.2, 0.22, 0.28], [0.82, 0.3, 3.4], [0.18, 0.26, 10.4], [0.85, 0.24, 17.6]]
    .forEach(([fx, fy, t]) => tl.add(() => mini(fx, fy), `fw+=${t}`));
}

export function stopClosing() {
  tl?.kill(); tl = null;
  nlTl?.kill(); nlTl = null;
  stopFW();
  gsap.killTweensOf(TARGETS);
  gsap.killTweensOf(NL_TARGETS);
  nlOpen = false;
  $("#nl")?.classList.remove("is-open");
}