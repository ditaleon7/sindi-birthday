import { ASSETS } from "./config.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function preload(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();   // 404 tidak membuat loading macet
    img.src = src;
  });
}

export async function runLoader() {
  const loader = document.getElementById("loader");
  if (!loader) return;

  const fill = document.getElementById("loader-fill");
  const files = [ASSETS.backgrounds.world, ASSETS.characters.doraemonWave];
  const total = files.length + 1;   // + font
  let done = 0;
  const bump = () => {
    done++;
    if (fill) gsap.to(fill, { width: `${(done / total) * 100}%`, duration: 0.4, ease: "power1.out" });
  };

  const minWait = new Promise((r) => setTimeout(r, reduce ? 300 : 2200));

  await Promise.all([
    ...files.map((f) => preload(f).then(bump)),
    document.fonts.ready.then(bump),
    minWait,
  ]);

  if (fill) gsap.to(fill, { width: "100%", duration: 0.3 });
  await new Promise((r) => setTimeout(r, 350));

  await new Promise((resolve) => {
    gsap.to(loader, {
      autoAlpha: 0,
      duration: reduce ? 0 : 0.6,
      onComplete: () => { loader.remove(); resolve(); },
    });
  });
}