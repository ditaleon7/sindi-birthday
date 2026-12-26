const fs = require("fs");
fs.mkdirSync("assets/js/vendor", { recursive: true });
fs.copyFileSync("node_modules/gsap/dist/gsap.min.js", "assets/js/vendor/gsap.min.js");
const s = "node_modules/@supabase/supabase-js/dist/umd/supabase.js";
if (fs.existsSync(s)) fs.copyFileSync(s, "assets/js/vendor/supabase.js");
else console.warn("supabase-js belum terpasang: jalankan npm install @supabase/supabase-js");