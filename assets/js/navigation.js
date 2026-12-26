import { SCENES } from "./config.js";

const KEY = "dba-progress";
let current = 0;
let busy = false;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const listeners = {};
const leaveListeners = {};
export const onLeave = (id, fn) => (leaveListeners[id] = fn);

export const onEnter = (id, fn) => (listeners[id] = fn);
const el = (id) => document.getElementById(id);

function renderProgress() {
  el("btn-back").classList.toggle("invisible", current === 0);
  el("btn-next").classList.toggle("invisible", current === 0 || current === SCENES.length - 1);
}

export function goTo(index) {
  if (busy || index < 0 || index >= SCENES.length || index === current) return;
  busy = true;
  const from = el(SCENES[current].id);
  const to = el(SCENES[index].id);
  const done = () => {
    leaveListeners[SCENES[current].id]?.();
    from.classList.remove("is-active")
    to.classList.add("is-active");
    current = index;
    sessionStorage.setItem(KEY, String(current));
    renderProgress();
    gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: reduce ? 0 : 0.6,
      onComplete: () => { busy = false; } });
    listeners[SCENES[index].id]?.();
  };
  gsap.to(from, { opacity: 0, duration: reduce ? 0 : 0.4, onComplete: done });
}

export const next = () => goTo(current + 1);
export const back = () => goTo(current - 1);
export const getCurrent = () => current;

export function restart() {
  sessionStorage.removeItem(KEY);
  sessionStorage.removeItem("dba-gift");
  sessionStorage.removeItem("dba-game");   
  location.reload();
}

export function initNavigation() {
  el("btn-next").addEventListener("click", next);
  el("btn-back").addEventListener("click", back);
  const saved = Number(sessionStorage.getItem(KEY) || 0);
  const first = el(SCENES[saved].id);
  first.classList.add("is-active");
  current = saved;
  gsap.set(first, { opacity: 1 });
  renderProgress();
  listeners[SCENES[saved].id]?.();
}