import { ASSETS, STICKERS } from "./config.js";
import { mountImage } from "./animations.js";
import { playSfx } from "./audio.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);

const TITLE_COLORS = ["#ff6fa5", "#3fa0e6", "#ffb020", "#4cc38a", "#9b7af0"];
const CONFETTI = ["#ff9fbd", "#7ec4f5", "#ffd35c", "#9be3b5", "#c7a8ff", "#ffffff"];
const TARGETS = "#bunting, .party-light, .balloon, .letter, #cake, #cake *, #btn-blow, #wish, " +
  "#sindi-bubble, #dora-wrap, #dora-cake, #dora-hat, #sindi-wrap, #sindi-img";

// [x%, y%, ukuran, rotasi, nomor stiker]
const SPOTS = [
  [2, 12, 6, -14, 0], [12, 22, 4.5, 12, 1], [20, 8, 4, -8, 2], [30, 30, 5, 18, 3],
  [4, 36, 5.4, 8, 4], [14, 48, 6.5, -10, 5], [26, 58, 4.5, 14, 6], [38, 40, 4, -16, 0],
  [46, 22, 3.6, 10, 1], [96, 10, 5.8, 12, 2], [86, 20, 4.5, -12, 3], [78, 8, 4, 8, 4],
  [70, 30, 5, -18, 5], [94, 36, 5.4, -8, 6], [84, 48, 6.5, 10, 0], [72, 58, 4.5, -14, 1],
  [60, 40, 4, 16, 2], [54, 14, 3.6, -10, 3], [50, 60, 4, 12, 4], [62, 10, 3.6, -6, 5],
  [8, 60, 4, -10, 6], [24, 18, 3.4, 20, 5], [34, 12, 3.6, -12, 6], [8, 26, 3.6, 16, 3],
  [66, 20, 3.4, -20, 0], [90, 62, 4, 14, 2], [42, 8, 3.2, 8, 4], [58, 26, 3.4, -14, 1],
  [18, 34, 3.6, -6, 2], [80, 34, 3.6, 12, 6],
];

// Palet kado: [badan, tutup, pita]
const PAL = {
  pink: ["#ffb3cf", "#ff9fc2", "#fff3b0"], blue: ["#9fd3f7", "#7ec4f5", "#ff9fbd"],
  purple: ["#d9ccff", "#c7b6fa", "#ffe27a"], yellow: ["#ffe9a3", "#ffd35c", "#ff9fbd"],
  mint: ["#b9efd0", "#9be3b5", "#fff3b0"],
};

// Satu kado; (cx, cy) = tengah bawah kotak, bisa dimiringkan / dijatuhkan
function gift(cx, cy, rot, s, [b, l, r]) {
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" stroke="#fff" stroke-width="3" stroke-linejoin="round">
    <rect x="-40" y="-46" width="80" height="46" rx="6" fill="${b}"/>
    <rect x="-6" y="-46" width="12" height="46" fill="${r}" stroke="none"/>
    <circle cx="-22" cy="-24" r="3.5" fill="#fff" stroke="none"/><circle cx="24" cy="-14" r="3.5" fill="#fff" stroke="none"/>
    <rect x="-44" y="-60" width="88" height="18" rx="5" fill="${l}"/>
    <rect x="-6" y="-60" width="12" height="18" fill="${r}" stroke="none"/>
    <ellipse cx="-13" cy="-66" rx="13" ry="8" fill="${r}" transform="rotate(-20 -13 -66)"/>
    <ellipse cx="13" cy="-66" rx="13" ry="8" fill="${r}" transform="rotate(20 13 -66)"/>
    <circle cx="0" cy="-64" r="5" fill="${l}"/></g>`;
}

let built = false, tl = null, timer = null, ready = false, blown = false, mic = null;

function setBtn(text, disabled) {
  const b = $("#btn-blow");
  b.textContent = text;
  b.disabled = disabled;
}

/* ---------- Persiapan sekali jalan ---------- */
function buildOnce() {
  if (built) return;
  built = true;

  // Judul → huruf-huruf
  document.querySelectorAll(".bday-title .line").forEach((line) => {
    const text = line.textContent;
    line.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "letter";
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.color = TITLE_COLORS[i % TITLE_COLORS.length];
      line.appendChild(s);
    });
  });

  // Bendera + lampu pesta (viewBox 1000 x 86, tidak terpotong)
  const PEN = ["#ff9fbd", "#7ec4f5", "#ffd35c", "#9be3b5", "#c7a8ff"];
  const y = (t) => 8 + 100 * t * (1 - t);
  let svg = '<path d="M0 8 Q500 58 1000 8" stroke="#fff" stroke-width="3" fill="none"/>';
  for (let i = 0; i < 8; i++) {
    const t = 0.15 + i * 0.1, x = 1000 * t;
    svg += `<polygon points="${x - 22},${y(t)} ${x + 22},${y(t)} ${x},${y(t) + 46}" fill="${PEN[i % 5]}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
  }
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    svg += `<circle class="party-light" cx="${1000 * t}" cy="${y(t) + 7}" r="7" fill="#fff3a8"/>`;
  }
  $("#bunting").innerHTML = svg;

  // Kado: ada yang miring, ada yang jatuh
  $(".gifts-l").innerHTML =
    gift(90, 250, 0, 1.6, PAL.pink) + gift(95, 162, -14, 1.15, PAL.blue) +
    gift(118, 100, 24, 0.8, PAL.purple) + gift(190, 214, 90, 0.9, PAL.yellow);
  $(".gifts-r").innerHTML =
    gift(170, 250, 0, 1.5, PAL.mint) + gift(160, 167, 12, 1.1, PAL.pink) +
    gift(150, 108, -26, 0.75, PAL.blue) + gift(70, 216, -90, 0.85, PAL.yellow);

  // Stiker bunga (langsung tampil tanpa animasi)
  const layer = $("#wall-stickers");
  SPOTS.forEach(([x, yy, s, r, k]) => {
    const img = new Image();
    img.src = STICKERS.flowers[k % STICKERS.flowers.length];
    img.alt = "";
    img.className = "wall-sticker";
    img.style.cssText = `left:${x}%;top:${yy}%;rotate:${r}deg;` +
      `width:clamp(${Math.round(s * 5)}px,${s}vw,${Math.round(s * 11)}px)`;
    img.onerror = () => img.remove();
    layer.appendChild(img);
  });

  // Gambar karakter
  mountImage($("#dora-cake"), ASSETS.characters.doraemonCake, "doraemon-cake.png", "char");
  mountImage($("#dora-hat"), ASSETS.characters.doraemonHat, "doraemon-hat.png", "char");
  mountImage($("#sindi-img"), ASSETS.characters.sindi, "sindi-character.png", "char");

  $("#btn-blow").addEventListener("click", listen);   // tiup lewat mikrofon
  $("#cake").addEventListener("click", blow);         // atau ketuk kue
}

/* ---------- Efek ---------- */
function say(sel, text, hold = 2.4) {
  const b = $(sel);
  b.textContent = text;
  gsap.killTweensOf(b);
  gsap.timeline()
    .fromTo(b, { autoAlpha: 0, scale: 0.4, y: 10, transformOrigin: "50% 100%" },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.2)" })
    .to(b, { autoAlpha: 0, duration: 0.25 }, `+=${hold}`);
}

function confetti(n, x, y) {
  const box = $("#confetti");
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${x}px;top:${y}px;background:${gsap.utils.random(CONFETTI)};` +
      `width:${gsap.utils.random(6, 11)}px;height:${gsap.utils.random(8, 16)}px`;
    box.appendChild(p);
    const dx = gsap.utils.random(-innerWidth * 0.45, innerWidth * 0.45);
    const up = gsap.utils.random(80, innerHeight * 0.45);
    gsap.timeline({ onComplete: () => p.remove() })
      .to(p, { x: dx * 0.6, y: -up, rotation: gsap.utils.random(-300, 300), duration: 0.55, ease: "power2.out" })
      .to(p, { x: dx, y: innerHeight - y + 40, rotation: `+=${gsap.utils.random(200, 500)}`,
        duration: gsap.utils.random(1.6, 2.8), ease: "power1.in" });
  }
}

function ambient() {
  if (reduce) return;
  const box = $("#confetti");
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${gsap.utils.random(0, 100)}%;top:-20px;background:${gsap.utils.random(CONFETTI)};` +
      `width:${gsap.utils.random(5, 9)}px;height:${gsap.utils.random(7, 13)}px`;
    box.appendChild(p);
    gsap.fromTo(p, { y: -30, x: 0, rotation: 0 },
      { y: innerHeight + 40, x: gsap.utils.random(-60, 60), rotation: gsap.utils.random(200, 700),
        duration: gsap.utils.random(4, 8), delay: gsap.utils.random(0, 6), repeat: -1, ease: "none" });
  }
}

function floatBalloons() {
  if (reduce) return;
  gsap.utils.toArray(".balloon").forEach((b, i) => {
    gsap.to(b, { yPercent: -7, duration: 1.8 + (i % 4) * 0.35, yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.2 });
    gsap.to(b, { x: i % 2 ? 10 : -10, rotation: i % 2 ? 4 : -4, duration: 2.6 + (i % 3) * 0.4,
      yoyo: true, repeat: -1, ease: "sine.inOut" });
  });
}

function releaseBalloons() {
  gsap.utils.toArray(".balloon").forEach((b, i) => {
    gsap.timeline({ delay: i * 0.12 })
      .to(b, { y: -(innerHeight + 300), duration: 2.4, ease: "power1.in" })
      .set(b, { y: innerHeight })
      .to(b, { y: 0, duration: 2.6, ease: "power1.out" });
  });
}

function smoke(flame) {
  const s = document.createElement("i");
  s.className = "smoke";
  s.style.left = flame.style.left || "50%";
  flame.parentElement.appendChild(s);
  gsap.fromTo(s, { y: 0, x: 0, opacity: 0.7, scale: 0.5 },
    { y: -30, x: gsap.utils.random(-6, 6), opacity: 0, scale: 1.8, duration: 1.1, onComplete: () => s.remove() });
}

/* ---------- Tiup lilin lewat mikrofon ---------- */
function stopMic() {
  if (!mic) return;
  cancelAnimationFrame(mic.raf);
  mic.stream.getTracks().forEach((t) => t.stop());
  mic.ac.close().catch(() => {});
  mic = null;
}

async function listen() {
  if (!ready || blown || mic) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    setBtn("Ketuk kuenya 👆", true);
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    await ac.resume?.();
    const an = ac.createAnalyser();
    an.fftSize = 1024;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    mic = { stream, ac, raf: 0 };

    setBtn("🌬️ Tiup sekarang!", true);

    const flames = gsap.utils.toArray("#cake .flame");
    let floor = 0, frames = 0, prog = 0;
    const loop = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) { const d = (v - 128) / 128; sum += d * d; }
      const rms = Math.sqrt(sum / buf.length);

      if (frames < 30) {                       // ±0,5 detik kalibrasi suara sekitar
        floor = Math.max(floor, rms);
        frames++;
      } else {
        const threshold = Math.max(0.09, floor * 3);   // naikkan 0.09 jika terlalu sensitif
        prog = rms > threshold ? Math.min(1.2, prog + 0.035) : Math.max(0, prog - 0.02);
        gsap.set(flames, { scaleY: 1 - prog * 0.35, skewX: prog * 25 });
        if (prog >= 1) { blow(); return; }
      }
      mic.raf = requestAnimationFrame(loop);
    };
    loop();
  } catch {
    setBtn("Ketuk kuenya 👆", true);
  }
}

/* ---------- Padamkan lilin ---------- */
function blow() {
  if (!ready || blown) return;
  blown = true;
  stopMic();
  const flames = gsap.utils.toArray("#cake .flame");
  playSfx("magic");
  gsap.to("#btn-blow", { autoAlpha: 0, duration: 0.2 });
  gsap.to("#cake", { rotation: -2, duration: 0.08, yoyo: true, repeat: 5, transformOrigin: "50% 100%" });
  flames.forEach((f, i) => {
    gsap.to(f, { scale: 0, autoAlpha: 0, duration: 0.25, delay: 0.15 + i * 0.3,
      ease: "power2.in", onStart: () => smoke(f) });
  });
  timer = gsap.delayedCall(0.15 + flames.length * 0.3 + 0.4, celebrate);
}

function celebrate() {
  playSfx("win");
  const r = $("#cake").getBoundingClientRect();
  confetti(reduce ? 20 : 90, r.left + r.width / 2, r.top);
  gsap.fromTo("#wish", { autoAlpha: 0, scale: 0.4, y: 10, transformOrigin: "50% 100%" },
    { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2.5)" });
  say("#sindi-bubble", "Thanks! 😊", 3);
  gsap.to("#dora-wrap, #sindi-wrap", { y: -22, duration: 0.2, yoyo: true, repeat: 5, stagger: 0.08 });
  if (!reduce) releaseBalloons();
}

/* ---------- Alur utama Scene 2 ---------- */
export function playBirthday() {
  buildOnce();
  stopBirthday();
  ready = false;
  blown = false;
  setBtn("🎤 Blow The Candles", false);

  gsap.set(".balloon", { y: innerHeight, yPercent: 0, x: 0, rotation: 0 });
  gsap.set(".letter", { autoAlpha: 0 });
  gsap.set("#cake", { scale: 0, rotation: 0, transformOrigin: "50% 100%" });
  gsap.set("#cake .flame", { scale: 0, scaleY: 0, skewX: 0, autoAlpha: 1 });
  gsap.set("#dora-cake", { x: "-70vw", y: 0, autoAlpha: 1 });
  gsap.set("#dora-hat", { autoAlpha: 0 });
  gsap.set("#dora-wrap", { y: 0 });
  gsap.set("#sindi-wrap", { x: "60vw", y: 0, autoAlpha: 0 });
  gsap.set("#sindi-bubble, #wish", { autoAlpha: 0 });
  gsap.set("#btn-blow", { autoAlpha: 0, y: 20 });

  tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  tl.add(() => playSfx("magic"), 0)
    .to(".balloon", { y: 0, duration: 2.2, stagger: 0.15, ease: "power1.out" }, 0)
    .add(() => {
      floatBalloons();
      ambient();
      confetti(reduce ? 0 : 45, innerWidth / 2, -10);
      if (!reduce) gsap.to(".party-light", { opacity: 0.55, duration: 1, yoyo: true, repeat: -1,
        stagger: { each: 0.2, from: "random" }, ease: "sine.inOut" });
    }, 0.4)
    .to("#dora-cake", { x: 0, duration: 1.4, ease: "none" }, 0.3)
    .to("#dora-cake", { y: -10, duration: 0.17, repeat: 7, yoyo: true, ease: "sine.inOut" }, 0.3)
    .addLabel("arrive", 1.7)
    .set("#dora-cake", { autoAlpha: 0 }, "arrive")
    .set("#dora-hat", { autoAlpha: 1 }, "arrive")
    .to("#cake", { scale: 1, duration: 0.8, ease: "elastic.out(1,0.55)" }, "arrive")
    .to("#cake .flame", { scale: 1, scaleY: 1, duration: 0.3, stagger: 0.15, ease: "back.out(3)" }, "arrive+=0.6")
    .set("#sindi-wrap", { autoAlpha: 1 }, "arrive+=1.3")
    .to("#sindi-wrap", { x: 0, duration: 0.8, ease: "back.out(1.4)" }, "arrive+=1.3")
    .add(() => say("#sindi-bubble", "Eh?! Kejutan?! 😲", 1.4), "arrive+=2.1")
    .add(() => say("#sindi-bubble", "Yeaay! 🥳", 1.6), "arrive+=3.7")
    .to("#sindi-wrap, #dora-wrap", { y: -20, duration: 0.2, yoyo: true, repeat: 5, stagger: 0.08 }, "arrive+=3.9")
    .fromTo(".letter",
      { y: -120, scale: 0, rotation: () => gsap.utils.random(-60, 60) },
      { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, stagger: 0.04, ease: "back.out(2.2)" }, "arrive+=5.3")
    .add(() => {
      confetti(reduce ? 10 : 60, innerWidth / 2, innerHeight * 0.25);
      if (!reduce) gsap.to(".letter", { y: -6, duration: 0.5, yoyo: true, repeat: -1, stagger: 0.05, ease: "sine.inOut" });
    })
    .to("#btn-blow", { autoAlpha: 1, y: 0, duration: 0.4 })
    .add(() => { ready = true; });

  if (reduce) tl.timeScale(3);
}

export function stopBirthday() {
  tl?.kill(); tl = null;
  timer?.kill(); timer = null;
  stopMic();
  gsap.killTweensOf(TARGETS);
  const c = $("#confetti");
  if (c) { gsap.killTweensOf("#confetti i"); c.innerHTML = ""; }
}