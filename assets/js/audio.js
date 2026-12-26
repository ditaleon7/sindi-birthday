import { ASSETS } from "./config.js";

const TRACKS = {
  main: { el: new Audio(ASSETS.audio.bgm), vol: 0.4 },
  closing: { el: new Audio(ASSETS.audio.bgmClosing), vol: 0.45 },
};
Object.values(TRACKS).forEach((t) => { t.el.loop = true; t.el.volume = 0; t.el.preload = "auto"; });

let mode = "main", enabled = false, closingBad = false;
TRACKS.closing.el.addEventListener("error", () => { closingBad = true; });   // file belum ada → pakai musik utama

const cur = () => TRACKS[mode];

function fadeTo(t, v, d, done) {
  gsap.killTweensOf(t.el);
  gsap.to(t.el, { volume: v, duration: d, ease: "none", onComplete: done });
}
function play(t) { t.el.play().catch(() => {}); fadeTo(t, t.vol, 1.2); }
function stop(t, d) {
  fadeTo(t, 0, d, () => { if (!(enabled && cur() === t)) t.el.pause(); });
}

function render() {
  const b = document.getElementById("btn-music");
  if (!b) return;
  b.classList.remove("invisible");
  b.textContent = enabled ? "🔊" : "🔇";
  b.setAttribute("aria-pressed", String(enabled));
}

// Dipanggil dari klik pengguna (tombol Start), jadi aman dari blokir autoplay
export function startMusic() {
  enabled = true;
  play(cur());
  render();
}

export function toggleMusic() {
  enabled = !enabled;
  if (enabled) play(cur()); else stop(cur(), 0.4);
  render();
}

// Untuk kasus halaman di-refresh di tengah petualangan (musik belum menyala)
export function showMusicButton() { render(); }

// Ganti lagu: "main" atau "closing"
export function setBgm(next) {
  if (next === "closing" && closingBad) next = "main";
  if (next === mode) return;
  const prev = cur();
  mode = next;
  if (!enabled) return;
  stop(prev, 1.2);
  if (next === "closing") TRACKS.closing.el.currentTime = 0;   // lagu penutup mulai dari awal
  play(cur());
}

// Sound effect: "click" | "envelope" | "magic" | "win"
export function playSfx(name) {
  if (!enabled) return;
  const src = ASSETS.audio[name];
  if (!src) return;
  const a = new Audio(src);
  a.volume = 0.7;
  a.play().catch(() => {});
}