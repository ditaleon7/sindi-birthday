import { initNavigation, onEnter, onLeave, next, restart, getCurrent } from "./navigation.js";
import { playOpening } from "./animations.js";
import { playBirthday, stopBirthday } from "./birthday.js";
import { playLetters, stopLetters } from "./letters.js";
import { playGallery, stopGallery } from "./gallery.js";
import { playGame, stopGame } from "./game.js";
import { playGift, stopGift } from "./mystery-gift.js";
import { playClosing, stopClosing } from "./closing.js";
import { startMusic, toggleMusic, showMusicButton, setBgm, playSfx } from "./audio.js";
import { runLoader } from "./loader.js";

onEnter("scene-opening", playOpening);
onEnter("scene-birthday", playBirthday);
onLeave("scene-birthday", stopBirthday);
onEnter("scene-letters", playLetters);
onLeave("scene-letters", stopLetters);
onEnter("scene-gallery", playGallery);
onLeave("scene-gallery", stopGallery);
onEnter("scene-game", playGame);
onLeave("scene-game", stopGame);
onEnter("scene-gift", playGift);
onLeave("scene-gift", stopGift);
onEnter("scene-closing", () => { setBgm("closing"); playClosing(); });     // musik penutup masuk
onLeave("scene-closing", () => { stopClosing(); setBgm("main"); });        // kembali ke musik utama

function bind(id, handler) {
  const node = document.getElementById(id);
  if (!node) { console.warn(`Elemen #${id} tidak ditemukan di index.html`); return; }
  node.addEventListener("click", handler);
}

bind("btn-start", () => {
  startMusic();
  gsap.killTweensOf("#btn-start");
  gsap.timeline()
    .to("#btn-start", { scale: 0.88, duration: 0.1 })
    .to("#btn-start", { scale: 1.2, opacity: 0, duration: 0.25, ease: "power2.in" })
    .add(next);
});

bind("btn-restart", restart);
bind("btn-music", toggleMusic);

document.addEventListener("click", (e) => {
  if (e.target.closest(".btn-cute")) playSfx("click");
});

await runLoader();
initNavigation();
if (getCurrent() > 0) showMusicButton();