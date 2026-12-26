const fs = require("fs");
const { execSync } = require("child_process");

// 1. Salin library (GSAP, Supabase) ke assets/js/vendor
execSync("node scripts/vendor.js", { stdio: "inherit" });

// 2. Build CSS (versi kecil / minify)
execSync("npx tailwindcss -i ./assets/css/input.css -o ./assets/css/output.css --minify", { stdio: "inherit" });

// 3. Kumpulkan file website ke folder dist
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");
fs.cpSync("index.html", "dist/index.html");
fs.cpSync("assets", "dist/assets", { recursive: true });
console.log("\nSelesai! Upload isi folder dist.");