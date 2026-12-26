import "./style.css";
import "./journey.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONFIG } from "./config.js";
import { validBirthday } from "./story.js";
import { createWorld } from "./world.js";
import { createJourney } from "./journey.js";
gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
let world;
try {
  world = createWorld($("#world"));
} catch {
  document.body.classList.add("webgl-fallback");
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const go = (id) =>
  $(id).scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
let unlocked = false;
let typing;
let typed = false;
let journeyActive = false;
let journeyPaused = false;
let journeyStart = 0;
let chimneyActive = false;
let chimneyPlayed = false;
const chimneyControls = document.createElement('div');
chimneyControls.className = 'journey-controls';
chimneyControls.hidden = true;
chimneyControls.innerHTML = '<span>Ông già Noel đang vào nhà…</span><button type="button">Bỏ qua</button>';
document.body.append(chimneyControls);
const sectionTop = id => $(id).getBoundingClientRect().top + scrollY;
const chimneyScene = createJourney({
  duration: Math.max(5, Number(CONFIG.chimneySceneSeconds) || 12) * 1000,
  update(t) {
    const start = sectionTop('#chimney');
    const end = sectionTop('#gift');
    window.scrollTo({ top: start + (end - start) * t, behavior: 'instant' });
    ScrollTrigger.update();
    world?.setProgress(2 + t * 2);
  },
  complete: finishChimney,
});
function stopChimney() {
  chimneyScene.stop();
  chimneyActive = false;
  chimneyControls.hidden = true;
  document.body.classList.remove('chimney-playing');
}
function finishChimney() {
  stopChimney();
  window.scrollTo({ top: sectionTop('#gift'), behavior: 'instant' });
  ScrollTrigger.update();
  world?.setProgress(4);
}
function startChimney() {
  if (chimneyPlayed || chimneyActive || journeyActive) return;
  chimneyPlayed = chimneyActive = true;
  chimneyControls.hidden = false;
  document.body.classList.add('chimney-playing');
  chimneyScene.pause('hidden', document.hidden);
  chimneyScene.pause('dialog', !!document.querySelector('dialog[open]'));
  chimneyScene.start();
}
chimneyControls.querySelector('button').onclick = finishChimney;
const controls = document.createElement("div");
controls.className = "journey-controls";
controls.hidden = true;
controls.innerHTML = '<span>Đang đi qua ký ức…</span><button type="button" id="pause-journey" aria-pressed="false">Tạm dừng</button>';
document.body.append(controls);
const duration = Math.max(10, Number(CONFIG.memoryJourneySeconds) || 20) * 1000;
const journey = createJourney({
  duration: duration + 2500,
  update(progress) {
    const elapsed = progress * (duration + 2500);
    const memoryTop = $("#memories").getBoundingClientRect().top + scrollY;
    const finaleTop = $("#finale").getBoundingClientRect().top + scrollY;
    const entry = Math.min(1, elapsed / 2500);
    const travel = Math.max(0, Math.min(1, (elapsed - 2500) / duration));
    const top = elapsed < 2500
      ? journeyStart + (memoryTop - journeyStart) * (entry * entry * (3 - 2 * entry))
      : memoryTop + (finaleTop - memoryTop) * travel;
    window.scrollTo({ top, behavior: "instant" });
    ScrollTrigger.update();
    // Finish the camera flight even though the letter remains at the top of the viewport.
    world?.setProgress(elapsed < 2500 ? 4 + entry * 2 : 6 + travel * 2);
  },
  complete() {
    stopJourney();
    if (!typed) typeLetter();
    requestAnimationFrame(() => {
      window.scrollTo({ top: Math.ceil(sectionTop("#finale")) + 1, behavior: "instant" });
      ScrollTrigger.update();
      syncStory();
      world?.setProgress(8);
    });
  },
});
function stopJourney() {
  journey.stop();
  journeyActive = false;
  controls.hidden = true;
  document.body.classList.remove("journey-running");
}
function startJourney() {
  stopChimney();
  world?.pause(false);
  journeyStart = scrollY;
  journeyActive = true;
  journeyPaused = false;
  $("#pause-journey").textContent = "Tạm dừng";
  $("#pause-journey").setAttribute("aria-pressed", "false");
  controls.hidden = false;
  document.body.classList.add("journey-running");
  journey.pause("user", false);
  journey.pause("dialog", !!document.querySelector("dialog[open]"));
  journey.pause("hidden", document.hidden);
  journey.start();
}
$("#pause-journey").onclick = () => {
  journeyPaused = !journeyPaused;
  journey.pause("user", journeyPaused);
  $("#pause-journey").textContent = journeyPaused ? "Tiếp tục" : "Tạm dừng";
  $("#pause-journey").setAttribute("aria-pressed", String(journeyPaused));
  world?.pause(journeyPaused);
};
document.addEventListener("visibilitychange", () => {
  journey.pause("hidden", document.hidden);
  chimneyScene.pause("hidden", document.hidden);
});
// Prevent a swipe from fighting the automatic camera; photo taps remain available.
for (const event of ["wheel", "touchmove"]) window.addEventListener(event, e => {
  if ((journeyActive || chimneyActive) && !document.querySelector("dialog[open]")) e.preventDefault();
}, { passive: false });
window.addEventListener("keydown", e => {
  if ((journeyActive || chimneyActive) && !document.querySelector("dialog[open]") && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key) && !e.target.closest("button,input")) e.preventDefault();
});
function toast(text) {
  $("#status").textContent = text;
  $("#status").classList.add("visible");
  setTimeout(() => $("#status").classList.remove("visible"), 4500);
}
const audio = new Audio(CONFIG.music);
audio.loop = true;
audio.volume = CONFIG.volume;
let playing = false;
async function sound() {
  if (playing) {
    audio.pause();
    playing = false;
  } else {
    try {
      await audio.play();
      playing = true;
    } catch {
      toast("Chưa có file nhạc nền. Bạn vẫn có thể khám phá câu chuyện.");
    }
  }
  $("#sound").setAttribute("aria-pressed", String(playing));
  $("#sound").setAttribute(
    "aria-label",
    playing ? "Tắt âm thanh" : "Bật âm thanh",
  );
}
$("#sound").onclick = sound;
$("#begin").onclick = () => {
  sound();
  go("#village");
};
const ids = ["sky", "village", "chimney", "room", "gift", "memories", "finale"];
ids.forEach((id, i) => {
  let b = document.createElement("button");
  b.setAttribute("aria-label", `Cảnh ${i + 1}`);
  b.disabled = i > 4;
  b.onclick = () => { stopJourney(); stopChimney(); world?.pause(false); go("#" + id); };
  $("#chapter-dots").append(b);
});
let lastStoryScroll = 0;
function syncStory() {
  const chapters = [...document.querySelectorAll('.chapter')].filter(el => el.getClientRects().length);
  let index = 0;
  for (let i = 0; i < chapters.length; i++) if (chapters[i].getBoundingClientRect().top <= 1) index = i;
  const section = chapters[index];
  if (!section) return;
  const fraction = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / section.offsetHeight));
  const progress = index === 5 ? 6 + fraction * 2 : index === 6 ? 8 : index + fraction;
  if (!journeyActive && !chimneyActive) world?.setProgress(progress);
  if (!chimneyPlayed && scrollY > lastStoryScroll && progress >= 1.95 && progress < 3) startChimney();
  lastStoryScroll = scrollY;
  document.body.classList.toggle('memory-scene', index === 5);
  $('#scene-count').textContent = String(index + 1).padStart(2, '0');
  document.querySelectorAll('#chapter-dots button').forEach((button, i) => button.classList.toggle('active', i === index));
  if (index === 6 && !typed && !journeyActive) typeLetter();
}
function triggers() {
  ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  ScrollTrigger.create({start: 0, end: 'max', onUpdate: syncStory});
  ScrollTrigger.refresh();
  syncStory();
}
window.addEventListener('scroll', syncStory, { passive: true });
function modal(id) {
  chimneyScene.pause('dialog', true);
  journey.pause("dialog", true);
  world?.pause(true);
  document.body.classList.add("locked");
  $(id).showModal();
}
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelector("[data-close]").onclick = () => d.close();
  d.addEventListener("close", () => {
    document.body.classList.remove("locked");
    journey.pause("dialog", false);
    chimneyScene.pause('dialog', false);
    world?.pause(journeyActive && journeyPaused);
  });
});
$("#open-gift").onclick = () =>
  unlocked ? startJourney() : modal("#birthday-dialog");
$("#birthday-form").onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  if (!validBirthday(data.get("day"), data.get("month"), CONFIG.birthday)) {
    $("#birthday-error").textContent = CONFIG.hint;
    $("#birthday-dialog").classList.remove("shake");
    void $("#birthday-dialog").offsetWidth;
    $("#birthday-dialog").classList.add("shake");
    return;
  }
  unlocked = true;
  $("#birthday-dialog").close();
  world?.open();
  $("#unlocked-story").hidden = false;
  $("#open-gift").textContent = "Bước vào ký ức ↗";
  $("#gift-note").textContent = "Đúng là em rồi. Món quà này thuộc về em.";
  document
    .querySelectorAll("#chapter-dots button")
    .forEach((b) => (b.disabled = false));
  triggers();
  startJourney();
};
function placeholder(i) {
  const colors = ["#446a66", "#69756b", "#8d7059", "#58647a"];
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="520"><rect width="600" height="520" fill="${colors[i % 4]}"/><circle cx="420" cy="120" r="55" fill="#e4d1a9"/><path d="M0 430L170 180L350 430L470 250L600 430V520H0" fill="#233e40"/><path d="M125 245L170 180L218 245" fill="#e7e5d7"/><text x="300" y="460" text-anchor="middle" fill="#eee4d0" font-size="22" font-family="Georgia">Kỷ niệm ${String(i + 1).padStart(2, "0")} · ♡</text></svg>`,
    )
  );
}
CONFIG.memories.forEach((m, i) => {
  const b = document.createElement("button");
  b.className = "polaroid";
  b.dataset.number = String(i + 1).padStart(2, '0');
  b.setAttribute('aria-label', `Xem ảnh ${i + 1}: ${m.title}`);
  const img = new Image();
  img.src = m.src;
  img.alt = m.title;
  // These also back the photo modal; hidden keyboard shortcuts cannot trigger lazy loading.
  img.loading = "eager";
  img.onerror = () => {
    img.onerror = null;
    img.src = placeholder(i);
  };
  const title = document.createElement("strong");
  title.textContent = m.title;
  const cap = document.createElement("span");
  cap.className = "caption";
  cap.textContent = m.caption;
  b.append(img, title, cap);
  b.onclick = () => {
    $("#photo-large").src = img.src;
    $("#photo-large").alt = m.title;
    $("#photo-title").textContent = m.title;
    $("#photo-caption").textContent = m.caption;
    modal("#photo-dialog");
  };
  $("#memory-grid").append(b);
});
let photoPointer;
document.addEventListener('pointerdown', event => {
  photoPointer = { x: event.clientX, y: event.clientY };
});
document.addEventListener('pointerup', event => {
  if (!photoPointer || !document.body.classList.contains('memory-scene') || event.target.closest('button,a,dialog,input')) return;
  if (Math.hypot(event.clientX - photoPointer.x, event.clientY - photoPointer.y) > 10) return;
  const index = world?.pickMemory(event.clientX, event.clientY) ?? -1;
  if (index >= 0) document.querySelectorAll('.polaroid')[index]?.click();
});
$("#wish").textContent = `${CONFIG.recipient} ơi, Giáng sinh an lành.`;
$("#signature").textContent = CONFIG.sender;
$("#signature-script").textContent = CONFIG.signatureName || "";
$("#signature-fullname").textContent = CONFIG.fullName || "";
function typeLetter() {
  typed = true;
  let n = 0;
  clearInterval(typing);
  if (reduced) {
    $("#letter-text").textContent = CONFIG.letter;
    return;
  }
  typing = setInterval(() => {
    n += 3;
    $("#letter-text").textContent = CONFIG.letter.slice(0, n);
    if (n >= CONFIG.letter.length) clearInterval(typing);
  }, 25);
}
$("#replay").onclick = () => {
  stopChimney();
  chimneyPlayed = false;
  stopJourney();
  world?.pause(false);
  clearInterval(typing);
  typed = false;
  unlocked = false;
  $("#letter-text").textContent = "";
  $("#unlocked-story").hidden = true;
  $("#birthday-form").reset();
  $("#birthday-error").textContent = "";
  $("#open-gift").innerHTML = "Mở quà <span>♡</span>";
  document
    .querySelectorAll("#chapter-dots button")
    .forEach((b, i) => (b.disabled = i > 4));
  world?.reset();
  scrollTo({ top: 0, behavior: "instant" });
  triggers();
};
triggers();
Promise.resolve(world?.ready).finally(() => {
  $("#load-bar").style.width = "100%";
  $("#load-percent").textContent = "100%";
  setTimeout(() => $("#loading").classList.add("done"), 400);
});
