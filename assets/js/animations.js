import { ASSETS } from "./config.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Memasang gambar; jika file belum ada, tampil placeholder bertuliskan nama file
export function mountImage(container, src, label, cls = "") {
  const img = new Image();
  img.src = src; img.alt = label; img.className = "slot-img " + cls;
  img.onerror = () => {
    container.innerHTML = `<div class="placeholder-box ${cls}">${label}<br><small>${src}</small></div>`;
  };
  container.replaceChildren(img);
}

/* ---------- Interaksi karakter: hover / tap ---------- */
let introDone = false;
let greeting = false;
let hoverBound = false;
let hideCall = null;
const FX = ["✨", "🎉", "🎊"];

function burst() {
  const box = document.getElementById("hero-fx");
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.textContent = FX[i % FX.length];
    box.appendChild(s);
    const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
    const d = 70 + Math.random() * 70;
    gsap.fromTo(s,
      { x: 0, y: 0, scale: 0.3, opacity: 1, rotation: 0 },
      { x: Math.cos(a) * d, y: Math.sin(a) * d - 20, scale: 1 + Math.random() * 0.6,
        rotation: Math.random() * 80 - 40, opacity: 0, duration: 1.1 + Math.random() * 0.5,
        ease: "power2.out", onComplete: () => s.remove() });
  }
}

function showBubble() {
  hideCall?.kill();
  gsap.killTweensOf("#hero-bubble");
  gsap.fromTo("#hero-bubble",
    { autoAlpha: 0, scale: 0.4, y: 10, transformOrigin: "50% 100%" },
    { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(2.2)" });
  hideCall = gsap.delayedCall(2.8, hideBubble);
}
function hideBubble() {
  gsap.to("#hero-bubble", { autoAlpha: 0, scale: 0.6, y: 6, duration: 0.25, ease: "power2.in" });
}

function greet() {
  if (!introDone) return;
  showBubble();
  if (greeting) return;
  greeting = true;
  burst();
  const tl = gsap.timeline({ onComplete: () => { greeting = false; } });
  if (reduce) { tl.to({}, { duration: 0.5 }); return; }
  tl.to("#hero", { y: -22, scaleX: 0.94, scaleY: 1.08, duration: 0.16, ease: "power2.out" })
    .to("#hero", { y: 0, scaleX: 1.08, scaleY: 0.9, duration: 0.14, ease: "power2.in" })
    .to("#hero", { y: -12, scaleX: 0.97, scaleY: 1.04, duration: 0.12, ease: "power2.out" })
    .to("#hero", { y: 0, scale: 1, duration: 0.12, ease: "power2.in" })
    .to("#hero", { rotation: 8, duration: 0.08 })
    .to("#hero", { rotation: -8, duration: 0.12 })
    .to("#hero", { rotation: 0, duration: 0.1 });
}

function bindHeroHover() {
  if (hoverBound) return;
  const wrap = document.getElementById("hero-wrap");
  if (!wrap) return;
  hoverBound = true;
  wrap.addEventListener("pointerenter", greet);                 // mouse
  wrap.addEventListener("click", greet);                        // sentuh / tap
  wrap.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") { hideCall?.kill(); hideBubble(); }
  });
}

/* ---------- Scene 1 ---------- */
export function playOpening() {
  introDone = false;
  greeting = false;

  mountImage(document.getElementById("hero"), ASSETS.characters.doraemonWave,
    "Taruh gambar karakter di sini", "w-28 sm:w-40");
  bindHeroHover();

  gsap.killTweensOf("#btn-start");
  gsap.killTweensOf(".bubble, .deco-star");
  gsap.set("#hero", { clearProps: "all" });
  gsap.set(["#welcome-text", "#btn-start"], { clearProps: "all" });

  // Hanya karakter yang beranimasi: jatuh dari atas, memantul, lalu melambai
  gsap.timeline({ defaults: { ease: "power2.out" } })
    .fromTo("#hero-wrap", { y: "-100vh" },
      { y: 0, duration: reduce ? 0 : 1.1, ease: "bounce.out" })
    .fromTo("#hero", { rotation: -4 },
      { rotation: 4, yoyo: true, repeat: reduce ? 0 : 5, duration: 0.25 })
    .to("#hero", { rotation: 0, duration: 0.15 })
    .add(() => { introDone = true; });

  if (!reduce) {
    // Tombol berdenyut halus (bukan efek masuk)
    gsap.to("#btn-start", { scale: 1.05, duration: 0.8, yoyo: true, repeat: -1, ease: "sine.inOut" });

    // Gelembung naik pelan, berulang
    gsap.utils.toArray(".bubble").forEach((b, i) => {
      gsap.fromTo(b, { y: 0 },
        { y: () => -(innerHeight + 220), duration: 9 + i * 1.5, delay: i * 1.2,
          repeat: -1, ease: "none" });
      gsap.to(b, { x: 18, duration: 2.5 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" });
    });
    // Bintang berkedip
    gsap.to(".deco-star", { scale: 1.25, rotation: 12, duration: 1.4, yoyo: true,
      repeat: -1, ease: "sine.inOut", stagger: 0.4, transformOrigin: "50% 50%" });
  }
}