import { ASSETS, GIFTS } from "./config.js";
import { mountImage } from "./animations.js";
import { playSfx } from "./audio.js";

const $ = (s) => document.querySelector(s);
const KEY = "dba-gift";
const SHOW_ICON = false;   // true = ikon hadiah (emoji) terlihat di badan kotak
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TARGETS = "#gift-title, #gift-orbs, .gift-opt, .gift-opt *, #gift-hint, #gift-card, " +
  ".gift-dora-wrap, #pocket-glow, #gift-bubble, #magic-rays";

// Posisi tiap gelembung di layar (titik tengah, dalam % lebar & tinggi layar). Ubah sesuka hati.
const POS = [
  { l: "22%", t: "27%" },
  { l: "78%", t: "25%" },
  { l: "50%", t: "39%" },
  { l: "20%", t: "60%" },
  { l: "80%", t: "59%" },
];

// Ilustrasi cadangan jika foto hadiah belum ada
const ART = {
  ring: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="66" rx="27" ry="25" fill="none" stroke="#c9962e" stroke-width="11"/><ellipse cx="50" cy="66" rx="27" ry="25" fill="none" stroke="#f4d77a" stroke-width="6"/><polygon points="50,10 66,26 50,46 34,26" fill="#d6f0ff" stroke="#6cb8e6" stroke-width="3" stroke-linejoin="round"/><path d="M34 26H66M50 10L44 26L50 46L56 26Z" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
  pillow: `<svg viewBox="0 0 100 100"><path d="M24 26 Q24 78 50 78 Q76 78 76 26" fill="none" stroke="#a88ae8" stroke-width="26" stroke-linecap="round"/><path d="M24 26 Q24 78 50 78 Q76 78 76 26" fill="none" stroke="#c7b6fa" stroke-width="18" stroke-linecap="round"/><path d="M24 26 Q24 78 50 78 Q76 78 76 26" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 7"/></svg>`,
  necklace: `<svg viewBox="0 0 100 100"><path d="M16 14 Q50 100 84 14" fill="none" stroke="#e0b24a" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="0.1 6"/><path d="M50 62 C34 50 40 34 50 42 C60 34 66 50 50 62Z" transform="translate(0 14)" fill="#ff7fae" stroke="#e8558e" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  keychain: `<svg viewBox="0 0 100 100"><circle cx="50" cy="16" r="11" fill="none" stroke="#a9b3c4" stroke-width="5"/><path d="M50 27 V42" stroke="#a9b3c4" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 5"/><polygon points="50,40 58,58 78,60 63,73 68,92 50,82 32,92 37,73 22,60 42,58" fill="#ffd35c" stroke="#e8a22f" stroke-width="3" stroke-linejoin="round"/><circle cx="44" cy="66" r="2.2" fill="#5a4a3a"/><circle cx="56" cy="66" r="2.2" fill="#5a4a3a"/><path d="M45 72 Q50 77 55 72" fill="none" stroke="#5a4a3a" stroke-width="2" stroke-linecap="round"/></svg>`,
  bouquet: `<svg viewBox="0 0 100 100"><defs><g id="bqf" stroke="#fff" stroke-width="1.2"><circle cx="0" cy="-7" r="6"/><circle cx="6.7" cy="-2.2" r="6"/><circle cx="4.1" cy="5.7" r="6"/><circle cx="-4.1" cy="5.7" r="6"/><circle cx="-6.7" cy="-2.2" r="6"/><circle r="3.6" fill="#ffe27a" stroke="none"/></g></defs><ellipse cx="33" cy="40" rx="5" ry="13" fill="#6fcf8a" transform="rotate(-50 33 40)"/><ellipse cx="67" cy="40" rx="5" ry="13" fill="#6fcf8a" transform="rotate(50 67 40)"/><path d="M22 46 L78 46 L56 95 L44 95Z" fill="#f4eaff" stroke="#d8c6f2" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 68 L60 68 L56 77 L44 77Z" fill="#ff9fbd"/><ellipse cx="45" cy="68" rx="6" ry="3.4" fill="#ff9fbd" transform="rotate(-18 45 68)"/><ellipse cx="55" cy="68" rx="6" ry="3.4" fill="#ff9fbd" transform="rotate(18 55 68)"/><use href="#bqf" x="50" y="24" fill="#4f93e8"/><use href="#bqf" x="33" y="36" fill="#6aa8f0"/><use href="#bqf" x="67" y="36" fill="#6aa8f0"/><use href="#bqf" x="41" y="47" fill="#8dbdf7"/><use href="#bqf" x="59" y="47" fill="#4f93e8"/></svg>`,
};

let built = false, tl = null, ready = false, chosen = false;

// Kotak kado sesuai warna hadiah
function boxHTML([b, l, r], icon) {
  const mark = SHOW_ICON
    ? `<text x="33" y="76" text-anchor="middle" font-size="14" stroke="none">${icon || "🎁"}</text>`
    : `<path d="M34 62 l2.6 6 6.4.5 -4.9 4.2 1.5 6.3 -5.6 -3.4 -5.6 3.4 1.5 -6.3 -4.9 -4.2 6.4 -.5z" fill="#fff" opacity=".85" stroke="none"/>`;
  return `<svg viewBox="0 0 100 100" stroke="#fff" stroke-width="2.5" stroke-linejoin="round">
    <ellipse cx="50" cy="92" rx="34" ry="4" fill="#000" opacity=".18" stroke="none"/>
    <rect x="20" y="48" width="60" height="42" rx="5" fill="${b}"/>
    <rect x="46" y="48" width="8" height="42" fill="${r}" stroke="none"/>
    <circle cx="64" cy="62" r="1.8" fill="#fff" stroke="none"/><circle cx="72" cy="76" r="1.8" fill="#fff" stroke="none"/><circle cx="63" cy="82" r="1.8" fill="#fff" stroke="none"/>
    ${mark}
    <g class="lid">
      <rect x="16" y="36" width="68" height="14" rx="4" fill="${l}"/>
      <rect x="46" y="36" width="8" height="14" fill="${r}" stroke="none"/>
      <ellipse cx="40" cy="30" rx="10" ry="6" fill="${r}" transform="rotate(-20 40 30)"/>
      <ellipse cx="60" cy="30" rx="10" ry="6" fill="${r}" transform="rotate(20 60 30)"/>
      <circle cx="50" cy="33" r="4" fill="${l}"/>
    </g></svg>`;
}

const optHTML = (g, i) => {
  const p = POS[i % POS.length];
  return `<button class="gift-opt" data-id="${g.id}" style="--l:${p.l};--t:${p.t}" aria-label="Kado misteri">
    <i class="opt-halo"></i>
    <span class="opt-box">${boxHTML(g.box || ["#ffb3cf", "#ff9fc2", "#fff3b0"], g.icon)}</span>
    <span class="opt-art"></span>
    <span class="orb"></span></button>`;
};

function fillArt() {
  document.querySelectorAll(".gift-opt").forEach((o) => {
    const g = GIFTS.find((x) => x.id === o.dataset.id), art = o.querySelector(".opt-art");
    art.innerHTML = "";
    const img = new Image();
    img.className = "gift-img"; img.alt = g.name; img.src = g.img;
    img.onerror = () => { art.innerHTML = ART[g.id] || "🎁"; };
    art.appendChild(img);
  });
}

function buildOnce() {
  if (built) return;
  built = true;
  const box = $("#magic-stars");
  for (let i = 0; i < 40; i++) {
    const s = document.createElement("span");
    s.textContent = "✦";
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;` +
      `font-size:${8 + Math.random() * 12}px;animation-delay:${(Math.random() * 2.4).toFixed(2)}s`;
    box.appendChild(s);
  }
  mountImage($("#gift-dora"), ASSETS.characters.doraemonPocket, "doraemon-pocket.png");
  $("#gift-orbs").addEventListener("click", (e) => {
    const o = e.target.closest(".gift-opt");
    if (o) choose(o.dataset.id);
  });
}

/* ---------- Efek ---------- */
function sparkle(x, y, n = 16, dist = 110) {
  const fx = $("#gift-fx"), E = ["✨", "⭐", "💖", "🌟", "💫"];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.textContent = E[i % E.length];
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    fx.appendChild(s);
    const a = (Math.PI * 2 * i) / n;
    gsap.fromTo(s, { x: 0, y: 0, scale: 0.4, opacity: 1 },
      { x: Math.cos(a) * dist, y: Math.sin(a) * dist, scale: 1.2, opacity: 0, duration: 1.1,
        ease: "power2.out", onComplete: () => s.remove() });
  }
}

function miniBubbles(x, y) {
  const fx = $("#gift-fx");
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("i");
    s.className = "mini";
    const d = 8 + Math.random() * 14;
    s.style.cssText = `left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px`;
    fx.appendChild(s);
    const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.3, dist = 60 + Math.random() * 90;
    gsap.fromTo(s, { x: 0, y: 0, scale: 0.3, opacity: 1 },
      { x: Math.cos(a) * dist, y: Math.sin(a) * dist, scale: 1, opacity: 0, duration: 0.9,
        ease: "power2.out", onComplete: () => s.remove() });
  }
}

function bubble(text, hold) {
  const b = $("#gift-bubble");
  b.textContent = text;
  gsap.killTweensOf(b);
  gsap.timeline().fromTo(b, { autoAlpha: 0, scale: 0.4, y: 10, transformOrigin: "50% 100%" },
    { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.2)" })
    .to(b, { autoAlpha: 0, duration: 0.25 }, `+=${hold}`);
}

const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const fillCard = (g) => {
  $("#gift-kind").textContent = g.kind || "Hadiah";
  $("#gift-name").textContent = g.name;
  $("#gift-desc").textContent = g.desc;
};
const bigSize = () => Math.min(innerWidth * 0.55, innerHeight * 0.3, 240);

/* ---------- Keempat gelembung keluar dari kantong lalu menyebar ---------- */
function emerge() {
  const opts = gsap.utils.toArray(".gift-opt");
  gsap.set(opts, { x: 0, y: 0, scale: 1 });
  const [gx, gy] = center($("#pocket-glow"));
  playSfx("magic");
  sparkle(gx, gy, 14, 90);

  opts.forEach((o, i) => {
    const [ox, oy] = center(o);
    gsap.fromTo(o, { x: gx - ox, y: gy - oy, scale: 0.08, autoAlpha: 1 },
      { x: 0, y: 0, scale: 1, duration: reduce ? 0.3 : 1.4, delay: reduce ? 0 : i * 0.3, ease: "back.out(1.3)",
        onComplete: () => {
          if (!reduce) gsap.to(o, { y: i % 2 ? 14 : -14, x: i % 2 ? -12 : 12, rotation: i % 2 ? -3 : 3,
            duration: 1.7 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" });
                  if (i === opts.length - 1) ready = true;
        } });
  });
  gsap.to("#pocket-glow", { autoAlpha: 0.25, duration: 0.8, delay: 0.6 });
}

/* ---------- Pilih satu: yang lain pecah, yang dipilih terbuka ---------- */
function choose(id) {
  if (!ready || chosen) return;
  chosen = true; ready = false;
  sessionStorage.setItem(KEY, id);          // pilihan tersimpan selama sesi
  const g = GIFTS.find((x) => x.id === id);
  fillCard(g);
  playSfx("magic");
  gsap.killTweensOf(".gift-opt");

  const opts = gsap.utils.toArray(".gift-opt"), mine = opts.find((o) => o.dataset.id === id);
  opts.filter((o) => o !== mine).forEach((o, i) => {
    miniBubbles(...center(o));
    gsap.to(o, { scale: 1.25, autoAlpha: 0, duration: 0.3, delay: i * 0.1 });
  });

  // Gelembung pilihan bergeser ke tempat kado di tengah
  const [sx, sy] = center($("#gift-slot")), [mx, my] = center(mine);
  gsap.timeline()
    .to(mine, { x: `+=${sx - mx}`, y: `+=${sy - my}`, rotation: 0, scale: bigSize() / mine.offsetWidth,
      duration: 0.9, ease: "back.out(1.4)" }, 0.5)
    .add(() => openGift(mine, g), 1.6);
}

function openGift(o, g) {
  const orb = o.querySelector(".orb"), lid = o.querySelector(".lid");
  const art = o.querySelector(".opt-art"), halo = o.querySelector(".opt-halo");
  miniBubbles(...center(o));
  gsap.timeline()
    .to(orb, { scale: 1.25, autoAlpha: 0, duration: 0.25 })
    .to(lid, { rotation: -38, x: -6, y: -18, svgOrigin: "16 50", duration: 0.5, ease: "back.out(2)" }, 0.1)
    .add(() => sparkle(...center(o), 20, 150), 0.25)
    .fromTo(art, { scale: 0.1, y: 70, rotation: -30, autoAlpha: 1 },
      { scale: 1, y: 0, rotation: 0, duration: reduce ? 0.3 : 1.1, ease: "back.out(1.6)",
        onComplete: () => { if (!reduce) gsap.to(art, { y: -8, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" }); } }, 0.25)
    .to(halo, { autoAlpha: 1, duration: 0.8 }, 0.5)
    .to("#magic-rays", { autoAlpha: 1, duration: 1.2 }, 0.4)
    .to("#gift-title", { autoAlpha: 1, y: 0, duration: 0.7, ease: "back.out(2)" }, 0.9)
    .to("#gift-card", { autoAlpha: 1, y: 0, duration: 0.7 }, 1.3)
    .add(() => bubble(`Kamu memilih ${g.name}! 🎉`, 3), 1.4);
  if (!reduce) gsap.to("#magic-rays", { rotation: 360, duration: 50, repeat: -1, ease: "none" });
}

/* ---------- Pilihan sudah ada (refresh / kembali ke scene) ---------- */
function showSaved(g) {
  const o = document.querySelector(".gift-opt");
  fillCard(g);
  gsap.set(o, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
  const [sx, sy] = center($("#gift-slot")), [mx, my] = center(o);
  gsap.set(o, { x: sx - mx, y: sy - my, scale: bigSize() / o.offsetWidth });
  gsap.set(o.querySelector(".orb"), { autoAlpha: 0 });
  gsap.set(o.querySelector(".lid"), { rotation: -38, x: -6, y: -18, svgOrigin: "16 50" });
  gsap.set(o.querySelector(".opt-art"), { autoAlpha: 1, scale: 1, y: 0 });
  gsap.set(o.querySelector(".opt-halo"), { autoAlpha: 1 });
  gsap.set("#magic-rays", { autoAlpha: 1 });
  gsap.set("#gift-title, #gift-card", { autoAlpha: 1, y: 0 });
  gsap.set(".gift-dora-wrap", { autoAlpha: 1, y: 0 });
  gsap.set("#pocket-glow", { autoAlpha: 0.25, scale: 1 });
  if (!reduce) {
    gsap.to("#magic-rays", { rotation: 360, duration: 50, repeat: -1, ease: "none" });
    gsap.to(o.querySelector(".opt-art"), { y: -8, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  }
}

/* ---------- Alur Scene 6 ---------- */
export function playGift() {
  buildOnce();
  stopGift();
  ready = false;
  chosen = false;

  const saved = GIFTS.find((x) => x.id === sessionStorage.getItem(KEY));
  $("#gift-orbs").innerHTML = (saved ? [saved] : GIFTS).map(optHTML).join("");
  fillArt();

  gsap.set(".gift-opt", { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: 0 });
  gsap.set(".opt-art", { autoAlpha: 0, scale: 0, y: 0, rotation: 0 });
  gsap.set(".opt-halo", { autoAlpha: 0 });
  gsap.set("#gift-title", { autoAlpha: 0, y: -20 });
  gsap.set("#magic-rays", { autoAlpha: 0, rotation: 0 });
  gsap.set("#gift-card", { autoAlpha: 0, y: 20 });
  gsap.set("#gift-bubble", { autoAlpha: 0 });
  gsap.set("#pocket-glow", { autoAlpha: 0, scale: 0.3 });
  gsap.set(".gift-dora-wrap", { autoAlpha: 0, y: 50, x: 0 });

  if (saved) { showSaved(saved); return; }

  tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  tl.to(".gift-dora-wrap", { autoAlpha: 1, y: 0, duration: 0.8 })                              // Doraemon muncul
    .add(() => bubble("Masih ada kejutan terakhir untuk Sindi! 🎁", 2.2), "+=0.2")             // dialog
    .add(() => bubble("Kantong ajaibku mulai bersinar... ✨", 1.6), "+=2.9")                   // kantong bersinar
    .to("#pocket-glow", { autoAlpha: 1, scale: 1, duration: 1 }, "<0.3")
    .add(() => {
      playSfx("magic");
      sparkle(...center($("#pocket-glow")), 12, 80);                                           // cahaya & bintang
      if (!reduce) gsap.to("#pocket-glow", { scale: 1.25, duration: 0.5, yoyo: true, repeat: 5 });
    }, "<0.5")
    .to(".gift-dora-wrap", { x: 4, duration: 0.05, yoyo: true, repeat: 15 }, "<")
    .add(emerge, "+=0.8");                                                                      // empat kado keluar & menyebar
  if (reduce) tl.timeScale(2.5);
}

export function stopGift() {
  tl?.kill(); tl = null;
  gsap.killTweensOf(TARGETS);
  const fx = $("#gift-fx"); if (fx) fx.innerHTML = "";
}