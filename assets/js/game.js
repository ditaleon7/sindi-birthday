import { playSfx } from "./audio.js";
import { next } from "./navigation.js";

const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const KEY = "dba-game";
const TARGETS = "#g-note, #g-toast, .intro-card, .room-svg, .pp";
const WRONG = ["Bukan di sini! 😝", "Hmm, kosong... 🔎", "Belum ketemu! 🙈", "Ups, salah! 😆", "Cari lagi ya! 🕵️"];

const STAR = "0,-8 2.06,-2.83 7.61,-2.47 3.33,1.08 4.7,6.47 0,3.5 -4.7,6.47 -3.33,1.08 -7.61,-2.47 -2.06,-2.83";
const star = (cx) => `<polygon transform="translate(${cx} 21) scale(1.7)" points="${STAR}" fill="#f2d57a" stroke="#a8842f" stroke-width="1.2" stroke-linejoin="round"/>`;

// Lima benda ajaib (x, y, s = posisi & ukuran di ruangan; art = gambar 40x40)
const GADGETS = [
  { id: "glasses", name: "Kacamata Bintang", x: 29.5, y: 43.2, s: 0.19, r: -6,
    art: `<path d="M2 19 L7 19 M33 19 L38 19 M17 21 Q20 17 23 21" fill="none" stroke="#a8842f" stroke-width="2.2" stroke-linecap="round"/>${star(11)}${star(29)}` },
  { id: "hourglass", name: "Jam Pasir Ajaib", x: 59.2, y: 65.5, s: 0.17, r: 8,
    art: `<path d="M11 5 H29 M11 35 H29" stroke="#c9a24e" stroke-width="3.5" stroke-linecap="round"/><path d="M14 6 Q14 18 20 20 Q14 22 14 34 H26 Q26 22 20 20 Q26 18 26 6Z" fill="#fff" fill-opacity=".75" stroke="#7a5ac8" stroke-width="2" stroke-linejoin="round"/><path d="M16 32 H24 L20 25Z" fill="#ff9fc8"/><path d="M17.5 9 H22.5 L20 14Z" fill="#ff9fc8"/>` },
  { id: "umbrella", name: "Payung Awan", x: 128.5, y: 77.6, s: 0.2, r: -8,
    art: `<path d="M4 21 Q4 6 20 6 Q36 6 36 21 Q32 16 28 21 Q24 16 20 21 Q16 16 12 21 Q8 16 4 21Z" fill="#bfe3ff" stroke="#5fb0e8" stroke-width="2" stroke-linejoin="round"/><path d="M20 21 V32 Q20 36 16 35" fill="none" stroke="#8a6a4a" stroke-width="2.8" stroke-linecap="round"/>` },
  { id: "compass", name: "Kompas Hati", x: 34, y: 76, s: 0.17, r: 10,
    art: `<circle cx="20" cy="20" r="15" fill="#fff" stroke="#e8a22f" stroke-width="3"/><path d="M20 28 C10 21 13 12 20 16.5 C27 12 30 21 20 28Z" fill="#ff7fae"/><path d="M20 3 v4 M20 33 v4 M3 20 h4 M33 20 h4" stroke="#e8a22f" stroke-width="2" stroke-linecap="round"/>` },
  { id: "key", name: "Kunci Bulan", x: 99.6, y: 37, s: 0.18, r: 18,
    art: `<path d="M14 5 A9 9 0 1 0 23 14 A7 7 0 1 1 14 5Z" fill="#e8c35a" stroke="#b8932e" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 21 L36 36 M30 30 L34 26 M34 34 L37.5 30.5" stroke="#b8932e" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M21 21 L36 36" stroke="#f3d97c" stroke-width="1.4" stroke-linecap="round"/>` },
];
const G = Object.fromEntries(GADGETS.map((g) => [g.id, g]));
const gTf = (g) => `translate(${g.x} ${g.y}) rotate(${g.r}) scale(${g.s}) translate(-20 -20)`;
const gArt = (id) => `<g transform="${gTf(G[id])}" style="filter:drop-shadow(0 0 4px rgba(255,255,255,.95))">${G[id].art}</g>`;

/* ---------- Ilustrasi kamar (viewBox 160 x 100) ---------- */
const BC = ["#c96f6f", "#6f8fc9", "#d9b25a", "#7fae8f", "#9a7fc4", "#c98f5f", "#5f8f9a"];
function books(x0, x1, yb, max, skip) {
  let s = "", x = x0, i = 0;
  while (x < x1 - 2) {
    if (skip && x >= skip[0] && x < skip[1]) { x = skip[1]; continue; }
    const w = 1.8 + ((i * 7) % 3) * 0.7, h = max - ((i * 5) % 4) * 1.5;
    s += `<rect x="${x.toFixed(1)}" y="${(yb - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx=".3" fill="${BC[i % 7]}"/>` +
         `<rect x="${x.toFixed(1)}" y="${(yb - h + 1.2).toFixed(1)}" width="${w.toFixed(1)}" height=".5" fill="#fff" opacity=".4"/>`;
    x += w + 0.25; i++;
  }
  return s;
}
const leaf = (rot, rx, ry, cy, c) => `<ellipse cx="53" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${rot} 53 62)"/>`;

function room() {
  let stripes = "";
  for (let x = 0; x < 160; x += 16) stripes += `<rect x="${x}" width="8" height="52" fill="#fff" opacity=".18"/>`;
  let panels = "";
  for (let x = 0; x < 160; x += 20) panels += `<rect x="${x + 3}" y="55" width="14" height="13" fill="none" stroke="#b3cfe3" stroke-width=".4"/>`;

  return `<defs>
    <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8eee2"/><stop offset="1" stop-color="#ecd9c1"/></linearGradient>
    <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcab79"/><stop offset="1" stop-color="#b57d4c"/></linearGradient>
    <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1650"/><stop offset="1" stop-color="#3d4fa8"/></linearGradient>
    <linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd0ff" stop-opacity=".35"/><stop offset="1" stop-color="#bcd0ff" stop-opacity="0"/></linearGradient>
    <radialGradient id="lg"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <filter id="bl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="1"/></filter>
  </defs>

  <!-- Dinding, wainscot, lantai, karpet -->
  <rect width="160" height="72" fill="url(#wl)"/>${stripes}
  <rect y="51" width="160" height="21" fill="#cfe3f2"/><rect y="50.4" width="160" height="1.6" fill="#fff"/>${panels}
  <rect y="72" width="160" height="28" fill="url(#fl)"/>
  <g stroke="#a46d3c" stroke-opacity=".35" stroke-width=".25"><path d="M0 78H160M0 85H160M0 92H160"/><path d="M20 72V78M70 72V78M120 72V78M45 78V85M95 78V85M140 78V85M10 85V92M60 85V92M110 85V92M150 85V92M30 92V100M80 92V100M130 92V100"/></g>
  <rect y="70.4" width="160" height="2" fill="#fff"/>
  <ellipse cx="84" cy="85" rx="30" ry="5.4" fill="#f4bdd3"/><ellipse cx="84" cy="85" rx="26" ry="4" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="1.2 1.2"/><ellipse cx="84" cy="85" rx="14" ry="2.2" fill="#f9d3e2"/>
  <polygon points="68,46 88,46 122,100 78,100" fill="url(#bw)"/>

  <!-- Hiasan dinding -->
  <g><rect x="43" y="17" width="8" height="10" fill="#fff" stroke="#c9a273" stroke-width=".8"/><rect x="44.2" y="18.2" width="5.6" height="7.6" fill="#bfe3ff"/><path d="M45 25l1.8-2.4 1.4 1.6 1.2-1.6 1 2.4z" fill="#8cc79d"/></g>
  <g><rect x="46" y="31" width="9" height="7" fill="#fff" stroke="#c9a273" stroke-width=".8"/><rect x="47.1" y="32.1" width="6.8" height="4.8" fill="#ffe3ee"/><path d="M50.5 36 C47.5 33.8 48.6 32.6 50.5 33.8 C52.4 32.6 53.5 33.8 50.5 36Z" fill="#ff7fae"/></g>
  <g><rect x="113" y="17" width="15" height="17" fill="#fff" stroke="#c9a273" stroke-width=".8"/><rect x="114.4" y="18.4" width="12.2" height="14.2" fill="#2d3a6b"/><circle cx="122" cy="23.5" r="2.8" fill="#ffe9a0"/><circle cx="123.2" cy="22.8" r="2.4" fill="#2d3a6b"/><circle cx="117" cy="28" r=".5" fill="#fff"/><circle cx="124" cy="29" r=".5" fill="#fff"/><circle cx="118.5" cy="21" r=".4" fill="#fff"/></g>
  <circle cx="139" cy="25" r="5.4" fill="#fff" stroke="#c9a273" stroke-width="1"/><path d="M139 25V21.4M139 25L141.4 26.4" stroke="#6b5a4a" stroke-width=".6" stroke-linecap="round"/><circle cx="139" cy="25" r=".6" fill="#6b5a4a"/>

  <!-- Jendela + tirai (Kunci Bulan terselip di balik tirai kanan) -->
  <rect x="66" y="18" width="24" height="28" fill="url(#sk)"/>
  <circle cx="83" cy="25" r="3.4" fill="#fff3bf"/><circle cx="84.6" cy="24" r="3" fill="#1a2470"/>
  <g fill="#fff"><circle cx="70" cy="23" r=".5"/><circle cx="75" cy="30" r=".4"/><circle cx="72" cy="36" r=".4"/><circle cx="87" cy="35" r=".4"/><circle cx="78" cy="21" r=".35"/></g>
  <path d="M66 46 Q74 38 82 42 T90 40 V46Z" fill="#26456a"/>
  <path d="M78 18V46M66 32H90" stroke="#fff" stroke-width="1"/><rect x="66" y="18" width="24" height="28" fill="none" stroke="#fff" stroke-width="1.6"/>
  <rect x="63.5" y="46" width="29" height="2.2" fill="#fff"/><rect x="63.5" y="48.2" width="29" height="1" fill="#000" opacity=".08"/>
  <path d="M57 14 H68 V60 Q63 62 57 60Z" fill="#f7c4d8"/><path d="M60 15V60M63.5 15V60" stroke="#e8a3bf" stroke-width=".5" opacity=".8"/><rect x="57" y="40" width="11" height="1.8" fill="#fff" opacity=".85"/>
  <rect x="55" y="12.6" width="46" height="1.3" fill="#8a6a4a"/><circle cx="55" cy="13.2" r="1.3" fill="#8a6a4a"/><circle cx="101" cy="13.2" r="1.3" fill="#8a6a4a"/>
  ${gArt("key")}
  <path d="M88 14 H99 V60 Q94 62 88 60Z" fill="#f7c4d8"/><path d="M91 15V60M94.5 15V60" stroke="#e8a3bf" stroke-width=".5" opacity=".8"/><rect x="88" y="40" width="11" height="1.8" fill="#fff" opacity=".85"/>

  <!-- Lampu berdiri -->
  <circle cx="104" cy="40" r="15" fill="url(#lg)" opacity=".4"/>
  <rect x="103.6" y="40" width=".9" height="32" fill="#8a6a4a"/><ellipse cx="104" cy="72" rx="4" ry="1.1" fill="#8a6a4a"/>
  <path d="M99.5 30 L108.5 30 L110 40 L98 40Z" fill="#ffe9a8" stroke="#f0c66a" stroke-width=".3"/>
  
  <!-- Rak buku (Kacamata Bintang terselip di antara buku) -->
  <rect x="5" y="13" width="36" height="60" rx="1.5" fill="#a9733f"/><rect x="6.8" y="14.8" width="32.4" height="56.4" fill="#7a4e27"/>
  <rect x="6.8" y="29.2" width="32.4" height="1.8" fill="#b98350"/><rect x="6.8" y="45.2" width="32.4" height="1.8" fill="#b98350"/><rect x="6.8" y="61.2" width="32.4" height="1.8" fill="#b98350"/>
  ${books(8, 38.5, 29.2, 12)}
  ${gArt("glasses")}
  ${books(8, 38.5, 45.2, 12, [20, 33])}
  <rect x="21" y="41" width="8" height="2.2" rx=".3" fill="#c96f6f"/><rect x="21.6" y="43.2" width="7.4" height="2" rx=".3" fill="#6f8fc9"/>
  <circle cx="14" cy="55" r="4.8" fill="#6fa8d9"/><path d="M9.5 55Q14 51 18.5 55M9.5 55Q14 59 18.5 55" stroke="#fff" stroke-width=".4" fill="none"/><rect x="13.2" y="59.4" width="1.6" height="1.8" fill="#8a6a4a"/>
  <rect x="22" y="50" width="7" height="11" fill="#fff" stroke="#c9a273" stroke-width=".6"/><rect x="23" y="51" width="5" height="8" fill="#ffd0e0"/>
  <rect x="31" y="54" width="6" height="7" fill="#d9b25a"/><rect x="31" y="53" width="6" height="1.4" fill="#b8932e"/>
  ${books(8, 38.5, 71.2, 9)}

  <!-- Tanaman (Jam Pasir terselip di balik pot) -->
  <ellipse cx="53" cy="71.6" rx="8" ry="1.3" fill="#000" opacity=".16" filter="url(#bl)"/>
  ${gArt("hourglass")}
  <path d="M48.5 62 H57.5 L56.2 71 H49.8Z" fill="#d9855a"/><rect x="48" y="61" width="10" height="2.2" fill="#e89a6c"/>
  ${leaf(-48, 2.6, 8, 52, "#4a9a60")}${leaf(48, 2.6, 8, 52, "#4a9a60")}${leaf(-22, 3, 9.5, 51, "#5fb273")}${leaf(22, 3, 9.5, 51, "#5fb273")}${leaf(0, 3, 10, 50, "#74c385")}
  <ellipse cx="59.4" cy="66.2" rx="1.5" ry="4.6" fill="#5fb273" transform="rotate(58 59.4 66.2)"/>

  <!-- Peti mainan (Kompas Hati terselip di antara mainan) -->
  <ellipse cx="28" cy="87.2" rx="17" ry="1.8" fill="#000" opacity=".16" filter="url(#bl)"/>
  ${gArt("compass")}
  <circle cx="21" cy="74.8" r="4.3" fill="#c99a6b"/><circle cx="17.6" cy="71.4" r="1.7" fill="#c99a6b"/><circle cx="24.4" cy="71.4" r="1.7" fill="#c99a6b"/><ellipse cx="21" cy="76" rx="2" ry="1.5" fill="#e8c9a0"/><circle cx="19.7" cy="73.6" r=".5" fill="#3a2a1a"/><circle cx="22.3" cy="73.6" r=".5" fill="#3a2a1a"/><ellipse cx="21" cy="75.2" rx=".7" ry=".5" fill="#3a2a1a"/>
  <rect x="28" y="72.4" width="5" height="5" fill="#ffd35c" stroke="#d9a62e" stroke-width=".3"/><text x="30.5" y="76.2" text-anchor="middle" font-size="3.2" font-weight="800" fill="#c96f6f" font-family="sans-serif">A</text>
  <g transform="rotate(8 40 75)"><rect x="37.6" y="72.8" width="4.6" height="4.6" fill="#7ec4f5" stroke="#4a9ad0" stroke-width=".3"/><text x="39.9" y="76.3" text-anchor="middle" font-size="3" font-weight="800" fill="#fff" font-family="sans-serif">B</text></g>
  <rect x="14" y="77" width="28" height="10" rx="1.2" fill="#f4a6c0"/><rect x="14" y="80" width="28" height="1.3" fill="#fff" opacity=".8"/><rect x="14" y="83.3" width="28" height="1.3" fill="#fff" opacity=".8"/>
  <rect x="13" y="75.6" width="30" height="2.2" rx=".6" fill="#e07da0"/>

  <!-- Tempat tidur (Payung Awan terselip di bawahnya) -->
  <ellipse cx="136" cy="76" rx="26" ry="2.4" fill="#000" opacity=".16" filter="url(#bl)"/>
  <rect x="152" y="40" width="6" height="26" rx="1.4" fill="#9a6a3f"/>
  <rect x="110" y="62" width="48" height="4" fill="#b98350"/>
  <rect x="111" y="52" width="41" height="11" rx="3" fill="#fff7ec"/>
  <path d="M111 58 Q118 53 128 55 Q136 52 141 56 L141 63 H111Z" fill="#9fd3f2"/>
  <path d="M111 58 Q118 53 128 55 Q136 52 141 56" fill="none" stroke="#c9e6f8" stroke-width="1.6"/>
  <g fill="#fff" opacity=".75"><circle cx="116" cy="59.5" r=".8"/><circle cx="123" cy="60.5" r=".8"/><circle cx="130" cy="58.5" r=".8"/><circle cx="136" cy="60.5" r=".8"/><circle cx="119" cy="62" r=".8"/><circle cx="127" cy="62.2" r=".8"/></g>
  <ellipse cx="146.5" cy="51" rx="6.6" ry="3.6" fill="#fff" stroke="#e8dccb" stroke-width=".3" transform="rotate(-4 146.5 51)"/>
  <ellipse cx="141" cy="52" rx="4.8" ry="2.9" fill="#ffd3e2" stroke="#f0b3c8" stroke-width=".3"/>
  ${gArt("umbrella")}
  <path d="M110 64 H152 V75 Q148 76.6 144 75 Q140 76.6 136 75 Q132 76.6 128 75 Q124 76.6 120 75 Q116 76.6 112 75 H110Z" fill="#f7b8d0"/>
  <path d="M116 64V75M122 64V75M128 64V75M134 64V75M140 64V75M146 64V75" stroke="#e898b6" stroke-width=".4" opacity=".7"/>

  <!-- Suasana malam: ruangan diredupkan, lampu tetap menyala -->
  <rect width="160" height="100" fill="#6a76c4" opacity=".14" style="mix-blend-mode:multiply"/>

  <!-- Area ketuk (lapisan paling atas, transparan) -->
  ${GADGETS.map((g) => `<circle class="hit" data-id="${g.id}" cx="${g.x}" cy="${g.y}" r="4.6" fill="rgba(0,0,0,0)"/>`).join("")}
  <g id="fx-layer"></g>`;
}

/* ---------- State ---------- */
let built = false, found = [], active = false, winCall = null, drag = null, moved = false;
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; } };
const save = () => sessionStorage.setItem(KEY, JSON.stringify(found));
const renderNote = () => {
  $("#g-list").innerHTML = GADGETS.map((g) =>
    `<li data-id="${g.id}" class="${found.includes(g.id) ? "done" : ""}"><span>${g.name}</span></li>`).join("");
};

function sparkles(x, y, list, n, spread) {
  const fx = $("#g-fx");
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "fl"; s.textContent = list[i % list.length];
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    fx.appendChild(s);
    const a = (Math.PI * 2 * i) / n;
    gsap.fromTo(s, { x: 0, y: 0, scale: 0.4, opacity: 1 },
      { x: Math.cos(a) * spread, y: Math.sin(a) * spread - 10, scale: 1.1, opacity: 0, duration: 0.9,
        ease: "power2.out", onComplete: () => s.remove() });
  }
}

function miss(e) {
  const t = $("#g-toast");
  t.textContent = WRONG[Math.floor(Math.random() * WRONG.length)];
  t.style.left = `${e.clientX}px`; t.style.top = `${e.clientY}px`;
  gsap.killTweensOf(t);
  gsap.timeline().fromTo(t, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(3)" })
    .to(t, { autoAlpha: 0, duration: 0.25 }, "+=0.7");
  gsap.fromTo(".room-svg", { x: -5 }, { x: 0, duration: 0.45, ease: "elastic.out(1,.3)" });
}

function foundIt(id) {
  const g = G[id];
  found.push(id); save();
  playSfx("magic");

  // Salinan benda muncul membesar di atas semua lapisan
  const pp = document.createElementNS(NS, "g");
  pp.setAttribute("class", "pp");
  pp.innerHTML = `<g transform="${gTf(g)}">${g.art}</g>`;
  $("#fx-layer").appendChild(pp);
  const r = pp.getBoundingClientRect();
  sparkles(r.left + r.width / 2, r.top + r.height / 2, ["✨", "⭐", "💖", "🎉"], 10, 80);
  gsap.timeline()
    .fromTo(pp, { scale: 1, rotation: 0, svgOrigin: `${g.x} ${g.y}` },
      { scale: 3.2, rotation: 360, duration: 0.7, ease: "back.out(2)" })
    .to(pp, { scale: 0.3, autoAlpha: 0, duration: 0.35, delay: 0.4, onComplete: () => pp.remove() });

  // Nama benda di catatan diberi garis
  const li = document.querySelector(`#g-list li[data-id="${id}"]`);
  li?.classList.add("done");
  gsap.fromTo("#g-note", { scale: 1.06 }, { scale: 1, duration: 0.4, ease: "back.out(3)" });

  if (found.length >= GADGETS.length) winCall = gsap.delayedCall(1.6, () => showWin(true));
}

function showWin(animate) {
  active = false;
  $("#g-win").classList.add("is-open");
  gsap.fromTo("#g-win .intro-card", { scale: 0.6, autoAlpha: 0, rotation: -6 },
    { scale: 1, autoAlpha: 1, rotation: -2, duration: 0.7, ease: "back.out(2)" });
  if (animate) {
    playSfx("win");
    const fx = $("#g-fx");
    for (let i = 0; i < 30; i++) {
      const s = document.createElement("span");
      s.className = "fl"; s.textContent = ["🎉", "⭐", "💖", "✨", "🎈"][i % 5];
      s.style.left = `${Math.random() * 100}%`; s.style.top = "-20px";
      fx.appendChild(s);
      gsap.to(s, { y: innerHeight + 60, rotation: 360, duration: 1.8 + Math.random() * 1.6,
        delay: Math.random() * 0.8, ease: "power1.in", onComplete: () => s.remove() });
    }
  }
}

function begin() {
  active = true;
  $("#g-intro").classList.remove("is-open");
  gsap.fromTo("#g-note", { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "back.out(1.6)" });
}

/* ---------- Persiapan & siklus scene ---------- */
function buildOnce() {
  if (built) return;
  built = true;
  $("#room-svg").innerHTML = room();
  const sc = $("#room-scroll");

  sc.addEventListener("click", (e) => {
    if (moved) { moved = false; return; }
    if (!active) return;
    const hit = e.target.closest(".hit");
    if (hit && found.includes(hit.dataset.id)) return;
    hit ? foundIt(hit.dataset.id) : miss(e);
  });

  // Geser ruangan dengan mouse (di HP cukup swipe)
  sc.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, sl: sc.scrollLeft }; moved = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) moved = true;
    sc.scrollLeft = drag.sl - dx;
  });
  addEventListener("pointerup", () => { drag = null; });

  $("#g-start").addEventListener("click", begin);
  $("#g-go").addEventListener("click", next);
}

export function playGame() {
  buildOnce();
  stopGame();
  found = load();
  renderNote();
  active = false;

  requestAnimationFrame(() => {
    const sc = $("#room-scroll");
    sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
  });

  gsap.set("#g-note", { autoAlpha: 0 });
  if (found.length >= GADGETS.length) {
    gsap.set("#g-note", { autoAlpha: 1 });
    showWin(false);
  } else if (found.length > 0) {
    gsap.set("#g-note", { autoAlpha: 1 });
    active = true;
  } else {
    $("#g-intro").classList.add("is-open");
    gsap.fromTo("#g-intro .intro-card", { scale: 0.5, autoAlpha: 0, rotation: -8 },
      { scale: 1, autoAlpha: 1, rotation: -2, duration: 0.8, ease: "elastic.out(1,.6)" });
  }
}

export function stopGame() {
  winCall?.kill(); winCall = null;
  active = false;
  gsap.killTweensOf(TARGETS);
  document.querySelectorAll(".pp").forEach((n) => n.remove());
  const fx = $("#g-fx"); if (fx) fx.innerHTML = "";
  $("#g-intro")?.classList.remove("is-open");
  $("#g-win")?.classList.remove("is-open");
}