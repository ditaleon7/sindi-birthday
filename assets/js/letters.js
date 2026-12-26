import { LETTERS } from "./config.js";
import { playSfx } from "./audio.js";

const $ = (s) => document.querySelector(s);

// [depan, belakang, tutup]
const PAL = {
  blue:   ["#d3e4f4", "#a9c6e4", "#bdd5ec"],
  pink:   ["#f8dbe4", "#e8b3c4", "#f0c4d2"],
  yellow: ["#f7ebc0", "#e6d08a", "#eedca0"],
};
const TINT = { blue: ["#a9c6e4", "#4a76a3"], pink: ["#e8b3c4", "#a64d6e"], yellow: ["#e6d08a", "#8a6a1c"] };
// Posisi tumpukan: x, y (kali diameter meja), rotasi. Surat ke-3 paling depan.
const PILE = [
  { x: -0.13, y: -0.09, r: -12, z: 1 },   // biru, paling bawah
  { x: 0.06,  y: -0.03, r: 9,   z: 2 },   // pink
  { x: -0.04, y: 0.12,  r: -4,  z: 3 },   // kuning, paling atas
];

let built = false, isOpen = false, tl = null;
const opened = [];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const words = (s) => (s || "").trim() ? s.trim().split(/\s+/).map((w) => `<span class="lm-w">${esc(w)}</span>`).join(" ") : "";

function envHTML(color, label) {
  const [c, c2, c3] = PAL[color] || PAL.blue;
  return `<div class="env" style="--c:${c};--c2:${c2};--c3:${c3}">
    <i class="env-back"></i><i class="env-paper"></i><i class="env-front"></i>
    <svg class="env-lines" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 L150 112 L300 200" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg>
    <i class="env-flap"></i>${label ? `<em class="env-lab">${esc(label)}</em>` : ""}<b class="env-seal">S</b></div>`;
}

/* ---------- Permukaan meja + alat tulis (statis, tanpa animasi) ---------- */
function tableArt() {
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  let flecks = "";
  for (let i = 0; i < 140; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 485;
    const x = 500 + Math.cos(a) * r, y = 500 + Math.sin(a) * r, t = rnd();
    const [fill, sz] = t < 0.12 ? ["#2b55b8", 2.5 + rnd() * 3.5]
      : t < 0.4 ? ["#8fb2e6", 2 + rnd() * 4]
      : t < 0.7 ? ["#c4cfdd", 2 + rnd() * 4.5] : ["#d8cbb4", 1.5 + rnd() * 3];
    flecks += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${sz.toFixed(1)}" ry="${(sz * (0.6 + rnd() * 0.5)).toFixed(1)}" fill="${fill}" opacity=".85" transform="rotate(${(rnd() * 180) | 0} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  const clip = (x, y, rot) => `<g filter="url(#tsh)" transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 V46 a9 9 0 0 0 18 0 V8 a5.5 5.5 0 0 0 -11 0 V38" fill="none" stroke="#b7bcc6" stroke-width="4" stroke-linecap="round"/></g>`;
  return `<defs><filter id="tsh" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#5a4632" flood-opacity=".3"/></filter></defs>
  ${flecks}
  <!-- Pena fountain -->
  <g filter="url(#tsh)" transform="translate(690 810) rotate(-38)">
    <rect x="0" y="-13" width="190" height="26" rx="13" fill="#1f3a5f"/>
    <rect x="6" y="-10" width="170" height="7" rx="3.5" fill="#fff" opacity=".18"/>
    <rect x="28" y="-14" width="7" height="28" fill="#d9b86c"/><rect x="150" y="-14" width="7" height="28" fill="#d9b86c"/>
    <path d="M190 -10 L238 -6 L238 6 L190 10Z" fill="#c9a24e"/>
    <path d="M238 -6 L292 0 L238 6Z" fill="#e8d08a"/>
    <path d="M238 0 L286 0" stroke="#9c7a2e" stroke-width="1.5"/><circle cx="252" cy="0" r="2.5" fill="#9c7a2e"/>
  </g>
  <!-- Pena tinta bolpoin -->
  <g filter="url(#tsh)" transform="translate(105 690) rotate(-82)">
    <rect x="0" y="-8" width="210" height="16" rx="8" fill="#f1e6d6" stroke="#d9c7ad"/>
    <rect x="0" y="-8" width="62" height="16" rx="8" fill="#e5a7b0"/>
    <rect x="30" y="-12" width="110" height="5" rx="2.5" fill="#c9a24e"/>
    <rect x="150" y="-8.5" width="30" height="17" fill="#c9a24e"/>
    <path d="M210 -6 L246 -1.5 L246 1.5 L210 6Z" fill="#b8bcc4"/>
  </g>
  <!-- Botol tinta -->
  <g filter="url(#tsh)" transform="translate(170 735)">
    <rect x="0" y="22" width="92" height="76" rx="18" fill="#2c4a7c"/>
    <rect x="9" y="30" width="16" height="52" rx="8" fill="#fff" opacity=".2"/>
    <rect x="24" y="2" width="44" height="26" rx="6" fill="#d9b86c"/>
    <rect x="20" y="52" width="52" height="30" rx="4" fill="#fff8e8"/>
    <path d="M46 57 q7 9 0 15 q-7 -6 0 -15z" fill="#2c4a7c"/>
  </g>
    <!-- Buku catatan -->
  <g filter="url(#tsh)" transform="translate(215 190) rotate(-14)">
    <rect width="150" height="108" rx="9" fill="#b9cde6"/>
    <rect width="16" height="108" rx="6" fill="#98b3d6"/>
    <rect x="122" width="9" height="108" fill="#e8a9b8"/>
    <rect x="38" y="28" width="70" height="42" rx="4" fill="#fff8ea"/>
    <path d="M48 44h50M48 54h36" stroke="#c9a24e" stroke-width="2" stroke-linecap="round"/>
  </g>
  <!-- Kartu catatan -->
  <g filter="url(#tsh)" transform="translate(800 330) rotate(12)">
    <rect width="92" height="62" rx="3" fill="#fff" stroke="#e4d9c4" transform="rotate(-6 46 31)"/>
    <rect width="92" height="62" rx="3" fill="#fffaf0" stroke="#e4d9c4"/>
    <path d="M12 22h60M12 34h46M12 46h54" stroke="#b9cde6" stroke-width="2" stroke-linecap="round"/>
  </g>
  <!-- Batang lilin segel -->
  <g filter="url(#tsh)" transform="translate(630 150) rotate(-20)">
    <rect width="84" height="16" rx="4" fill="#a63a52"/>
    <rect x="3" y="3" width="78" height="4" rx="2" fill="#fff" opacity=".25"/>
    <rect x="70" width="14" height="16" rx="4" fill="#7d2a3e"/>
  </g>
  <!-- Stempel -->
  <g filter="url(#tsh)" transform="translate(420 905)">
    <rect x="-13" y="-62" width="26" height="46" rx="12" fill="#c9a24e"/>
    <rect x="-28" y="-18" width="56" height="12" rx="3" fill="#8a5a44"/>
    <rect x="-24" y="-6" width="48" height="8" rx="2" fill="#a63a52"/>
  </g>
  <!-- Bunga kering -->
  <g filter="url(#tsh)" transform="translate(330 900) rotate(18)">
    <path d="M0 0 Q18 -62 8 -140" fill="none" stroke="#97a577" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="14" cy="-40" rx="14" ry="6" fill="#aebb8d" transform="rotate(-35 14 -40)"/>
    <ellipse cx="-2" cy="-70" rx="12" ry="5" fill="#aebb8d" transform="rotate(30 -2 -70)"/>
    <circle cx="8" cy="-150" r="6" fill="#b8a6d9"/><circle cx="14" cy="-134" r="6" fill="#c7b8e6"/>
    <circle cx="4" cy="-122" r="6" fill="#b8a6d9"/><circle cx="11" cy="-108" r="5.5" fill="#c7b8e6"/>
  </g>
  <!-- Pita -->
  <g filter="url(#tsh)" transform="translate(470 80)">
    <path d="M0 0 L-50 -26 L-50 26Z M0 0 L50 -26 L50 26Z" fill="#f2b8c6"/>
    <path d="M-4 8 L-24 52 L-10 46 L-2 58Z M4 8 L24 52 L10 46 L2 58Z" fill="#e48fa6"/>
    <circle r="9" fill="#e48fa6"/>
  </g>
  ${clip(790, 170, 20)}${clip(830, 215, -15)}
  <!-- Segel lilin -->
  <g filter="url(#tsh)" transform="translate(560 885)">
    <circle r="30" fill="#a63a52"/><circle r="22" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <text y="9" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="26" fill="#f6dfe3">S</text>
  </g>`;
}

/* ---------- Persiapan sekali jalan ---------- */
function buildOnce() {
  if (built) return;
  built = true;

  $("#table-art").innerHTML = tableArt();

   $("#desk-envs").innerHTML = LETTERS.map((L, i) => {
    const p = PILE[i % PILE.length];
    return `<button class="desk-env" data-i="${i}" style="left:${50 + p.x * 100}%;top:${50 + p.y * 100}%;--z:${p.z}" aria-label="Buka surat ${i + 1}">
      ${envHTML(L.color, L.label || `Surat ${i + 1}`)}
    </button>`;
  }).join("");

  document.querySelectorAll(".desk-env").forEach((b) =>
    b.addEventListener("click", () => openLetter(Number(b.dataset.i))));

  $("#lm-close").addEventListener("click", closeLetter);
  $("#lm-back").addEventListener("click", closeLetter);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLetter(); });
}

/* ---------- Efek percikan saat segel terbuka ---------- */
function burst() {
  const seal = $("#lm-env-slot .env-seal");
  if (!seal) return;
  const r = seal.getBoundingClientRect(), fx = $("#lm-fx"), E = ["✨", "🤍", "💛", "✦", "💙"];
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("span");
    s.textContent = E[i % E.length];
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height / 2}px`;
    fx.appendChild(s);
    const a = (Math.PI * 2 * i) / 10;
    gsap.fromTo(s, { x: 0, y: 0, scale: 0.4, opacity: 1 },
      { x: Math.cos(a) * 90, y: Math.sin(a) * 90 - 20, scale: 1.2, opacity: 0, duration: 1,
        ease: "power2.out", onComplete: () => s.remove() });
  }
}

/* ---------- Membuka surat ---------- */
function openLetter(i) {
  if (isOpen) return;
  isOpen = true;
  const L = LETTERS[i];
  const btn = document.querySelectorAll(".desk-env")[i];
  playSfx("envelope");
  gsap.to(btn, { rotation: "+=6", duration: 0.06, yoyo: true, repeat: 5, onComplete: () => showModal(L, i) });
}

function showModal(L, i) {
  const [lc, lc2] = TINT[L.color] || TINT.blue;
  const card = $("#lm-card");
  card.style.setProperty("--lc", lc);
  card.style.setProperty("--lc2", lc2);

  $("#lm-env-slot").innerHTML = envHTML(L.color);
  $("#lm-title").innerHTML = words(L.title);
  $("#lm-text").innerHTML = L.body.trim().split(/\n\s*\n/)
    .map((p) => `<p>${words(p.replace(/\n/g, " "))}</p>`).join("");
  $("#lm-sign").innerHTML = words(L.sign);
  $("#lm").classList.add("is-open");

  const env = $("#lm-env-slot .env"), seal = env.querySelector(".env-seal");
  const flap = env.querySelector(".env-flap"), paper = env.querySelector(".env-paper");
  const w = document.querySelectorAll(".lm-w");

  gsap.set(".lm-back", { autoAlpha: 0 });
  gsap.set("#lm-close", { autoAlpha: 0 });
  gsap.set(card, { autoAlpha: 0, rotationX: -90, scaleY: 0.6, y: 0, scale: 1 });
  gsap.set(w, { autoAlpha: 0, y: 6 });

  const step = Math.min(0.06, 4 / Math.max(w.length, 1));
  tl = gsap.timeline()
    .to(".lm-back", { autoAlpha: 1, duration: 0.3 }, 0)
    .fromTo(env, { scale: 0.5, y: 60, rotation: -8, autoAlpha: 0 },
      { scale: 1, y: 0, rotation: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.8)" }, 0.1)
    .to("#lm-close", { autoAlpha: 1, duration: 0.3 }, 0.5)
    .to(env, { rotation: 3, duration: 0.07, yoyo: true, repeat: 5 })
    .to(seal, { scale: 1.35, duration: 0.15, ease: "back.out(3)" })
    .add(burst)
    .to(seal, { scale: 0, autoAlpha: 0, duration: 0.2 })
    .to(flap, { rotationX: 180, duration: 0.55, ease: "power2.inOut" })
    .set(flap, { zIndex: 1 }, "<0.27")
    .to(paper, { yPercent: -70, duration: 0.7, ease: "power2.out" })
    .add(() => {
      opened[i] = true;
      document.querySelectorAll(".desk-env .env")[i]?.classList.add("opened");
    })
    .to(env, { y: 60, scale: 0.85, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, ">0.1")
    .to(card, { autoAlpha: 1, rotationX: 0, scaleY: 1, duration: 0.8, ease: "back.out(1.3)" }, "<0.15")
    .to(w, { autoAlpha: 1, y: 0, duration: 0.4, stagger: step }, ">-0.1");
}

function closeLetter() {
  if (!isOpen) return;
  tl?.kill();
  gsap.timeline({ onComplete: () => { $("#lm").classList.remove("is-open"); isOpen = false; } })
    .to("#lm-card, #lm-env-slot .env", { autoAlpha: 0, y: 30, scale: 0.92, duration: 0.3, ease: "power2.in" })
    .to("#lm-close", { autoAlpha: 0, duration: 0.2 }, 0)
    .to(".lm-back", { autoAlpha: 0, duration: 0.3 }, 0.1);
}

/* ---------- Masuk / keluar scene (meja & amplop langsung tampil, tanpa animasi) ---------- */
export function playLetters() {
  buildOnce();
  isOpen = false;
  $("#lm").classList.remove("is-open");
  gsap.set(".desk-env", { xPercent: -50, yPercent: -50, autoAlpha: 1,
    rotation: (i) => PILE[i % PILE.length].r });
  document.querySelectorAll(".desk-env .env").forEach((e, i) => e.classList.toggle("opened", !!opened[i]));
}

export function stopLetters() {
  tl?.kill(); tl = null;
  gsap.killTweensOf(".desk-env, #lm-card, #lm-close, .lm-back, #lm-env-slot .env");
  isOpen = false;
  $("#lm")?.classList.remove("is-open");
  const fx = $("#lm-fx"); if (fx) fx.innerHTML = "";
}