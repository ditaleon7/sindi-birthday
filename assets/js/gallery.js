import { STICKERS, GALLERY } from "./config.js";
import * as sb from "./supabase.js";
import { playSfx } from "./audio.js";

const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const SLOTS = 6;                                                     // tepat 6 bingkai, tidak pernah berubah
const POS = [[58, 140], [352, 172], [196, 394], [694, 62], [968, 132], [820, 352]];   // [kiri, atas] px rancangan (berantakan)
const R = [-7, 5, -4, 6, -6, 3];                                     // rotasi
const DY = ["0px", "0px", "0px", "0px", "0px", "0px"];
const AR = ["4 / 3", "5 / 4", "4 / 3", "5 / 4", "4 / 3", "5 / 4"];   // rasio foto
const BG = ["#fff", "#fff7fb", "#f6fbff", "#fffcec", "#fff", "#fbf7ff"];
const RAD = ["4px", "14px", "4px", "6px", "16px", "4px"];
const TAPE = ["#ffb3cf", "#9fd3f7", "#ffe27a", "#b9efd0", "#d9ccff", "#ffc9a3"];
const TR = [-6, 5, -3, 7, -8, 4];
const TOP = ["tape", "corner", "pin", "tape", "clip", "corner"];     // pengait tiap bingkai
const BADGE = [
  ["💗", "right:-14px;top:50px;rotate:10deg"], ["⭐", "left:-14px;bottom:44px;rotate:-12deg"],
  ["🌸", "right:-14px;bottom:50px;rotate:14deg"], ["🎀", "left:-14px;top:40px;rotate:-10deg"],
  ["✨", "right:-14px;top:50px;rotate:8deg"], ["🍓", "left:-14px;bottom:50px;rotate:-14deg"],
];

// Tujuh stiker Doraemon: [nomor stiker, kiri, atas, lebar, tinggi, rotasi]. Boleh menimpa album.
const STK = [
  [0, 2, 14, 124, 124, -10],      // sudut kiri atas (menimpa sampul)
  [1, 514, 34, 116, 116, 8],      // dekat tengah atas (menimpa halaman kiri)
  [2, 54, 452, 124, 124, 8],      // kiri bawah
  [3, 1128, 28, 124, 124, 9],     // sudut kanan atas
  [4, 470, 310, 128, 100, -6],    // bawah tengah (menimpa lipatan buku)
  [5, 1136, 462, 126, 126, 7],    // kanan bawah
  [6, 1000, 292, 112, 112, -8],   // kanan tengah (menimpa tepi foto)
];
// Pita washi di halaman: [kiri, atas, rotasi, warna]
const WASH = [[26, 30, -38, "#ffb3cf"], [1138, 24, 38, "#9fd3f7"], [34, 584, 32, "#ffe27a"], [1130, 586, -34, "#b9efd0"]];
// Coretan tangan: [jenis, kiri, atas, lebar, rotasi, warna]
const DD = [
  ["star", 572, 60, 28, 12, "#e8a22f"], ["heart", 560, 330, 28, 10, "#e8558e"], ["dots", 60, 572, 56, -8, "#c7a8ff"],
  ["wave", 410, 560, 90, -6, "#6fb7ea"], ["heart", 706, 292, 26, -12, "#e8558e"], ["star", 1196, 236, 26, 10, "#c7a8ff"],
  ["wave", 700, 560, 90, 4, "#e8558e"], ["arrow", 1040, 560, 70, 6, "#6fb7ea"], ["dots", 380, 100, 56, 6, "#e8a22f"],
  ["star", 920, 330, 24, -10, "#e8558e"],
];
const DOODLE = {
  heart: `<svg viewBox="0 0 40 36"><path d="M20 33C4 21 4 8 13 6c4-1 7 2 7 5 0-3 3-6 7-5 9 2 9 15-7 27Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  star: `<svg viewBox="0 0 40 40"><polygon points="20,3 25,15 38,16 28,24 31,37 20,30 9,37 12,24 2,16 15,15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  wave: `<svg viewBox="0 0 80 20"><path d="M2 10Q12-2 22 10T42 10T62 10T78 10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  arrow: `<svg viewBox="0 0 70 50"><path d="M4 40C20 8 48 8 62 30M62 30L50 28M62 30L58 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  dots: `<svg viewBox="0 0 60 20"><g fill="currentColor"><circle cx="6" cy="10" r="3"/><circle cx="22" cy="10" r="3"/><circle cx="38" cy="10" r="3"/><circle cx="54" cy="10" r="3"/></g></svg>`,
};

const DEMO_KEY = "dba-gallery-demo";
const TARGETS = ".pf, .pf-img, .gal-ribbon, .gal-sub, #gal-lb .lb-card, #gal-toast";

let built = false, photos = {}, busy = false, pendingSlot = 0, token = 0, toastT = null;
let live = false, ready = false, initP = null, store = null;

/* ---------- Skala buku (1280 x 640) mengikuti layar ---------- */
function fit() {
  const sc = $("#gal-scroll");
  if (!sc || !sc.clientWidth) return;
  const k = Math.max(0.58, Math.min(1.5, (sc.clientWidth - 16) / 1280, (sc.clientHeight - 16) / 640));
  $("#gal-fit").style.cssText = `width:${1280 * k}px;height:${640 * k}px`;
  $("#gal-stage").style.transform = `scale(${k})`;
}

/* ---------- Mengolah foto (kecilkan & kompres sebelum disimpan) ---------- */
async function toBitmap(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file); } catch { /* lanjut */ } }
  return new Promise((ok, err) => {
    const i = new Image(), u = URL.createObjectURL(file);
    i.onload = () => ok(i); i.onerror = () => err(new Error("Foto tidak bisa dibaca.")); i.src = u;
  });
}
async function compress(file, max, q, as) {
  const im = await toBitmap(file);
  const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height);
  x.drawImage(im, 0, 0, cv.width, cv.height);
  if (as === "url") return cv.toDataURL("image/jpeg", q);
  return new Promise((ok, err) => cv.toBlob((b) => (b ? ok(b) : err(new Error("Gagal memproses foto."))), "image/jpeg", q));
}

/* ---------- Penyimpanan: demo (browser) & Supabase ---------- */
const demo = {
  load() { try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || {}; } catch { return {}; } },
  put(d) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(d)); } catch { throw new Error("Penyimpanan browser penuh."); } },
  async list() { return Object.entries(this.load()).map(([s, url]) => ({ slot: +s, url, path: "" })); },
  async save(slot, file) {
    const url = await compress(file, 900, 0.8, "url");
    const d = this.load(); d[slot] = url; this.put(d);
    return { slot, url, path: "" };
  },
  async remove(slot) { const d = this.load(); delete d[slot]; this.put(d); },
};
const remote = {
  list: () => sb.listPhotos(),
  async save(slot, file, old) { return sb.savePhoto(slot, await compress(file, 1400, 0.85, "blob"), old); },
  remove: (slot, old) => sb.deletePhoto(slot, old),
};

/* ---------- Tampilan ---------- */
function toast(text) {
  const t = $("#gal-toast");
  t.textContent = text;
  gsap.killTweensOf(t); toastT?.kill();
  gsap.fromTo(t, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.25 });
  toastT = gsap.delayedCall(2.8, () => gsap.to(t, { autoAlpha: 0, duration: 0.3 }));
}
const errText = (e) => {
  const m = `${e?.message || e}`;
  if (/failed to fetch|network/i.test(m)) return "Tidak bisa terhubung ke Supabase. Cek URL dan internet.";
  if (/jwt|api key|apikey|unauthorized/i.test(m)) return "Kunci Supabase ditolak. Pakai kunci anon (eyJ…) dari tab Legacy.";
  if (/bucket not found/i.test(m)) return "Bucket 'memory-photos' belum ada. Jalankan SQL-nya dulu.";
  if (/row-level|permission|42501|not authorized|policy|violates/i.test(m)) return "Ditolak aturan Supabase (RLS). Jalankan ulang SQL-nya.";
  if (/mime|not supported|invalid.*type/i.test(m)) return "Format foto ditolak (harus JPEG).";
  if (/size|too large|413|exceed/i.test(m)) return "Foto terlalu besar. Coba foto lain ya.";
  return m;
};

function topHTML(i) {
  const t = TOP[i - 1], c = TAPE[i - 1];
  if (t === "pin") return `<i class="pf-pin"></i>`;
  if (t === "clip") return `<i class="pf-clip">📎</i>`;
  if (t === "corner") return `<i class="pf-ct a" style="--tc:${c}"></i><i class="pf-ct b" style="--tc:${c}"></i>`;
  return `<i class="pf-tape" style="--tc:${c};rotate:${TR[i - 1]}deg"></i>`;
}

function frameHTML(i) {
  const [em, pos] = BADGE[i - 1], [x, y] = POS[i - 1];
  return `<figure class="pf" data-slot="${i}" style="--x:${x}px;--y:${y}px;--r:${R[i - 1]}deg;--dy:${DY[i - 1]};--ar:${AR[i - 1]};--bg:${BG[i - 1]};--rad:${RAD[i - 1]}">
    ${topHTML(i)}
    <i class="pf-badge" style="${pos}">${em}</i>
    <div class="pf-ph">
      <div class="pf-empty"><span>📷</span><b>Ketuk untuk<br>menambah foto</b></div>
      <img class="pf-img" alt="Kenangan ${i}" draggable="false" />
    </div>
    <figcaption>${GALLERY.captions[i - 1] || `Kenangan #${i}`}</figcaption>
    <div class="pf-tools">
      <button class="pf-btn" data-act="swap" title="Ganti foto" aria-label="Ganti foto" hidden>✏️</button>
      <button class="pf-btn del" data-act="del" title="Hapus foto" aria-label="Hapus foto" hidden>🗑️</button>
    </div>
    <div class="pf-busy">Mengunggah…</div>
  </figure>`;
}
const frame = (i) => document.querySelector(`.pf[data-slot="${i}"]`);

function renderFrame(i) {
  const el = frame(i), p = photos[i], img = el.querySelector(".pf-img");
  el.classList.toggle("has", !!p);
  if (p) { if (img.getAttribute("src") !== p.url) img.src = p.url; } else img.removeAttribute("src");
  el.querySelector('[data-act="swap"]').hidden = !p;
  el.querySelector('[data-act="del"]').hidden = !p;
}
const renderAll = () => { for (let i = 1; i <= SLOTS; i++) renderFrame(i); };

function pop(i) {
  const img = frame(i).querySelector(".pf-img");
  gsap.fromTo(img, { scale: 1.25, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: reduce ? 0.2 : 0.7, ease: "power2.out" });
  gsap.fromTo(frame(i), { scale: 1.06 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
}

/* ---------- Tambah / ganti / hapus (terbuka untuk semua pengunjung) ---------- */
const setBusy = (slot, on) => frame(slot).classList.toggle("busy", on);
const notReady = () => { if (ready) return false; toast("Sebentar ya, galeri sedang disiapkan…"); return true; };

async function upload(slot, file) {
  if (busy || notReady()) return;
  if (!file.type.startsWith("image/")) { toast("Pilih file gambar ya 🙂"); return; }
  busy = true; setBusy(slot, true);
  try {
    photos[slot] = await store.save(slot, file, photos[slot]?.path);
    renderFrame(slot); pop(slot); playSfx("magic");
    toast("Foto tersimpan ✨");
  } catch (e) { console.error(e); toast(errText(e)); }
  finally { busy = false; setBusy(slot, false); }
}

async function remove(slot) {
  if (busy || !photos[slot] || notReady()) return;
  if (!confirm("Hapus foto ini?")) return;
  busy = true; setBusy(slot, true);
  try {
    await store.remove(slot, photos[slot].path);
    delete photos[slot]; renderFrame(slot);
    toast("Foto dihapus");
  } catch (e) { console.error(e); toast(errText(e)); }
  finally { busy = false; setBusy(slot, false); }
}

function openLightbox(slot) {
  const p = photos[slot];
  if (!p) return;
  $("#lb-img").src = p.url;
  $("#lb-cap").textContent = GALLERY.captions[slot - 1] || "";
  const m = $("#gal-lb");
  m.classList.add("is-open");
  gsap.fromTo(m.querySelector(".lb-card"), { autoAlpha: 0, y: 30, scale: 0.92 },
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" });
}
const closeLightbox = () => $("#gal-lb")?.classList.remove("is-open");

/* ---------- Persiapan sekali jalan ---------- */
function buildOnce() {
  if (built) return;
  built = true;

  // Spiral logam di tengah buku (18 cincin)
  $("#gal-rings").innerHTML = Array.from({ length: 18 }, (_, i) => `<i class="gal-ring" style="top:${24 + i * 34}px"></i>`).join("");

  $("#gal-board").innerHTML = Array.from({ length: SLOTS }, (_, i) => frameHTML(i + 1)).join("");

  // 7 stiker Doraemon (diam, boleh menimpa album; object-fit: contain → tidak terpotong)
  const stk = $("#gal-stk"), D = STICKERS.doraemon;
  STK.forEach(([k, x, y, w, h, r]) => {
    if (!D[k]) return;
    const img = new Image();
    img.src = D[k]; img.alt = ""; img.className = "gal-st";
    img.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${r}deg`;
    img.onerror = () => img.remove();   // file belum ada → dilewati
    stk.appendChild(img);
  });

  // Pita washi, coretan tangan, dan bintang/hati kecil (di belakang bingkai)
  const deco = $("#gal-deco");
  WASH.forEach(([x, y, r, c]) => {
    const w = document.createElement("i");
    w.className = "gal-wash"; w.style.cssText = `left:${x}px;top:${y}px;rotate:${r}deg;--tc:${c}`;
    deco.appendChild(w);
  });
  DD.forEach(([t, x, y, w, r, c]) => {
    const d = document.createElement("i");
    d.className = "gal-dd"; d.innerHTML = DOODLE[t];
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;rotate:${r}deg;color:${c}`;
    deco.appendChild(d);
  });
  const BITS = ["✦", "💗", "⭐", "✨", "🌸"];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span");
    const onLeft = i % 2 === 0, x = onLeft ? 50 + Math.random() * 520 : 700 + Math.random() * 520;
    s.className = "gal-bit"; s.textContent = BITS[i % BITS.length];
    s.style.cssText = `left:${x}px;top:${40 + Math.random() * 560}px;font-size:${14 + Math.random() * 12}px`;
    deco.appendChild(s);
  }

  // Interaksi: ketuk bingkai kosong = tambah foto, ketuk foto = perbesar
  $("#gal-board").addEventListener("click", (e) => {
    const fr = e.target.closest(".pf");
    if (!fr) return;
    const slot = +fr.dataset.slot, btn = e.target.closest(".pf-btn");
    if (btn) {
      if (btn.dataset.act === "del") remove(slot);
      else if (!notReady()) { pendingSlot = slot; $("#gal-file").click(); }
      return;
    }
    if (e.target.closest(".pf-ph")) {
      if (photos[slot]) openLightbox(slot);
      else if (!notReady()) { pendingSlot = slot; $("#gal-file").click(); }
    }
  });
  $("#gal-file").addEventListener("change", (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (f && pendingSlot) upload(pendingSlot, f);
  });
  $("#gal-rotate-skip").addEventListener("click", () => $("#gal-rotate").classList.add("hide"));
  document.querySelectorAll("#gal-lb [data-close]").forEach((n) => n.addEventListener("click", closeLightbox));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
  addEventListener("resize", fit);
}

/* ---------- Masuk / keluar scene ---------- */
export async function playGallery() {
  buildOnce();
  stopGallery();
  const my = ++token;
  ready = false;
  $("#gal-badge").textContent = "";
  fit();

  renderAll();   // enam bingkai selalu tampil, walau foto belum ada
  gsap.fromTo(".gal-ribbon", { y: -30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(1.8)" });
  gsap.fromTo(".gal-sub", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, delay: 0.3 });
  gsap.fromTo(".pf", { autoAlpha: 0, y: -50, scale: 0.85 },
    { autoAlpha: 1, y: 0, scale: 1, duration: reduce ? 0.2 : 0.7, stagger: 0.1, delay: 0.15, ease: "back.out(1.6)" });

  // Cek koneksi Supabase (dimuat otomatis; lencana menampilkan alasan jika gagal)
  let st;
  try { st = await (initP ??= sb.init()); } catch (e) { st = { ok: false, reason: e.message }; }
  if (my !== token) return;
  live = st.ok;
  store = live ? remote : demo;
  ready = true;
  console.info("[Galeri]", live ? "Supabase aktif" : `Mode demo: ${st.reason}`);
  $("#gal-badge").textContent = live ? "" : `Mode demo: ${st.reason}`;

  try {
    const list = await store.list();
    if (my !== token) return;
    photos = {};
    list.forEach((p) => { if (p.slot >= 1 && p.slot <= SLOTS) photos[p.slot] = p; });
    renderAll();
    Object.keys(photos).forEach((s, k) => {
      const img = frame(s).querySelector(".pf-img");
      gsap.fromTo(img, { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1, duration: 0.7, delay: 0.2 + k * 0.12, ease: "power2.out" });
    });
  } catch (e) {
    console.error(e);
    if (my === token) toast(errText(e) || "Foto belum bisa dimuat 💕");
  }
}

export function stopGallery() {
  token++;
  gsap.killTweensOf(TARGETS);
  closeLightbox();
}