import { SUPABASE } from "./config.js";

const clean = (u) => (u || "").trim().replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
let client = null, libP = null;

// Muat library otomatis kalau belum ada di halaman
function loadLib() {
  if (window.supabase?.createClient) return Promise.resolve(true);
  return (libP ??= new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "assets/js/vendor/supabase.js";
    s.onload = () => ok(!!window.supabase?.createClient);
    s.onerror = () => ok(false);
    document.head.appendChild(s);
  }));
}

// Mengembalikan { ok, reason }
export async function init() {
  const url = clean(SUPABASE.url), key = (SUPABASE.anonKey || "").replace(/\s+/g, "");
  if (!url || !key) return { ok: false, reason: "url / anonKey di config.js masih kosong" };
  if (!(await loadLib())) return { ok: false, reason: "file assets/js/vendor/supabase.js tidak termuat" };
  try { client ??= window.supabase.createClient(url, key); }
  catch (e) { return { ok: false, reason: `kunci tidak valid (${e.message})` }; }
  return { ok: true };
}

const bucket = () => client.storage.from(SUPABASE.bucket);
// Pesan error diberi nama langkahnya supaya mudah dilacak
const fail = (step, e) => {
  console.error(`[Supabase] ${step}`, e);
  return new Error(`${step}: ${e?.message || e}`);
};

const toPhoto = (r) => ({
  slot: r.slot,
  path: r.path,
  url: `${bucket().getPublicUrl(r.path).data.publicUrl}?v=${Date.parse(r.updated_at) || 0}`,
});

export async function listPhotos() {
  const { data, error } = await client.from("memory_photos").select("slot,path,updated_at").order("slot");
  if (error) throw fail("Memuat daftar foto gagal", error);
  return data.map(toPhoto);
}

// Unggah file ke Storage, simpan metadata ke Database, lalu hapus file lama (jika mengganti)
export async function savePhoto(slot, blob, oldPath) {
  const path = `slot-${slot}-${Date.now()}.jpg`;

  const up = await bucket().upload(path, blob, { contentType: "image/jpeg", cacheControl: "3600", upsert: false });
  if (up.error) throw fail("Unggah file gagal", up.error);

  const { data, error } = await client.from("memory_photos")
    .upsert({ slot, path, updated_at: new Date().toISOString() })
    .select("slot,path,updated_at").single();
  if (error) { await bucket().remove([path]); throw fail("Simpan catatan gagal", error); }

  if (oldPath) await bucket().remove([oldPath]);
  return toPhoto(data);
}

export async function deletePhoto(slot, path) {
  if (path) { const r = await bucket().remove([path]); if (r.error) throw fail("Hapus file gagal", r.error); }
  const { error } = await client.from("memory_photos").delete().eq("slot", slot);
  if (error) throw fail("Hapus catatan gagal", error);
}