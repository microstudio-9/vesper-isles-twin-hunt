// Vesper Isles: The Twin Hunt — boot, screens, input and the frame loop.
// Four painted islands each have a twin; mischief sprites swapped a few
// details between them. Ring every swap before the lanterns dim.

import { LEVELS, panelAsset } from "./levels.js";
import { STAGE, stageScale, toStage, inside } from "./layout.js";
import { createHunt, tickHunt, markAt, spendHint, moveCrosshair, markCrosshair, moveLoupe, toggleLoupe } from "./hunt.js";
import {
  drawBackdrop, drawTwinPanels, drawHud, drawDock,
  drawCompleteOverlay, drawIslandMap, BUTTONS, MAP_CARDS,
} from "./render.js";
import { loadProgress, recordResult } from "./save.js";
import { ensureAudio, toggleMute, isMuted, playClick, startPad } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const progress = loadProgress(LEVELS.length);
const images = {};
let screen = "map"; // map | hunt
let hunt = null;
let hoverCard = -1;
let recordedFor = null;
let lastFrame = performance.now();

function preloadPanels() {
  for (const level of LEVELS) {
    images[level.id] = [0, 1].map((side) => {
      const img = new Image();
      img.src = panelAsset(level, side === 0 ? "a" : "b");
      return img;
    });
  }
}

function announce(text) {
  status.textContent = text;
}

function startLevel(index) {
  hunt = createHunt(index);
  recordedFor = null;
  screen = "hunt";
  ensureAudio();
  startPad();
  announce(`${hunt.level.title}. Find ${hunt.level.differences.length} differences.`);
}

function goToMap() {
  screen = "map";
  hunt = null;
  announce("Island map. Choose an island.");
}

function finishIfEnded() {
  if (!hunt || hunt.state === "playing" || recordedFor === hunt) return;
  recordedFor = hunt;
  if (hunt.state === "complete") {
    recordResult(progress, hunt.levelIndex, hunt.stars, hunt.score);
    announce(`Level complete. ${hunt.stars} stars. Score ${hunt.score}.`);
  } else {
    announce("Time up.");
  }
}

// --- Screenshot staging (?shot=cover|map|dusk|complete) ---------------
// Deterministic mid-game states so the cover shows real gameplay:
// markers ringed, counter mid-hunt, combo lit, particles in the air.

function stageShot(name, now) {
  if (name === "map") {
    progress.stars = [3, 3, 2, 2, 3, 1, 0, 0];
    progress.unlocked = 8;
    progress.bestScore = 1840;
    screen = "map";
    return;
  }
  const plan = {
    cover: { level: 0, found: [0, 2, 4], combo: 3, score: 375, elapsed: 28, loupe: 1 },
    dusk: { level: 6, found: [0, 1, 3, 4], combo: 4, score: 550, elapsed: 64, loupe: 2 },
    complete: { level: 3, found: "all", combo: 8, score: 0, elapsed: 71 },
  }[name] || { level: 0, found: [0, 2], combo: 2, score: 225, elapsed: 20 };
  hunt = createHunt(plan.level);
  screen = "hunt";
  const ids = plan.found === "all"
    ? hunt.level.differences.map((d) => d.id)
    : plan.found.map((i) => hunt.level.differences[i].id);
  for (const id of ids) hunt.found.add(id);
  if (plan.loupe != null) {
    const target = hunt.level.differences[plan.loupe];
    hunt.loupe = { x: target.x, y: target.y, visible: true, enabled: true };
  }
  hunt.combo = plan.combo;
  hunt.bestCombo = plan.combo;
  hunt.score = plan.score;
  hunt.elapsed = plan.elapsed;
  hunt.timeLeft = hunt.level.seconds - plan.elapsed;
  const last = hunt.level.differences.find((d) => d.id === ids[ids.length - 1]);
  hunt.lastFind = { diff: last, at: now - 260, points: 150 };
  // Frozen sparkle burst around the freshest find, both twins.
  for (const side of [0, 1]) {
    const r = side === 0 ? { x: 6 } : { x: 646 };
    const cx = r.x + last.x * 628;
    const cy = 66 + last.y * 408;
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const dist = 26 + (i % 5) * 13;
      hunt.particles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist * 0.8,
        vx: 0, vy: 0, born: now - 200, life: 4000,
        size: 2.4 + (i % 4), hue: 40 + (i % 5) * 5,
      });
    }
  }
  if (name === "complete") {
    hunt.state = "complete";
    hunt.stars = 3;
    hunt.timeBonus = Math.round(hunt.timeLeft) * 5;
    hunt.score = 1150 + hunt.timeBonus;
    recordedFor = hunt;
  }
}

// --- Input -------------------------------------------------------------

canvas.addEventListener("pointermove", (event) => {
  const p = toStage(canvas, event.clientX, event.clientY);
  if (screen === "map") {
    hoverCard = MAP_CARDS.findIndex((card) => inside(p, card));
  } else if (hunt) {
    moveLoupe(hunt, p);
  }
});
canvas.addEventListener("pointerleave", () => { if (hunt) hunt.loupe.visible = false; });

canvas.addEventListener("pointerdown", (event) => {
  ensureAudio();
  const p = toStage(canvas, event.clientX, event.clientY);
  const now = performance.now();
  if (screen === "map") {
    const i = MAP_CARDS.findIndex((card) => inside(p, card));
    if (i >= 0 && i < progress.unlocked) { playClick(); startLevel(i); }
    return;
  }
  if (!hunt) return;
  if (hunt.state !== "playing") {
    if (inside(p, { x: 420, y: 406, w: 200, h: 58 })) advanceAfterEnd();
    else if (inside(p, { x: 660, y: 406, w: 200, h: 58 })) goToMap();
    return;
  }
  if (inside(p, BUTTONS.hint)) { spendHint(hunt, now); return; }
  if (inside(p, BUTTONS.loupe)) { playClick(); toggleLoupe(hunt); return; }
  if (inside(p, BUTTONS.map)) { playClick(); goToMap(); return; }
  if (inside(p, BUTTONS.restart)) { playClick(); startLevel(hunt.levelIndex); return; }
  const result = markAt(hunt, p, now);
  if (result === "found") {
    announce(`${hunt.lastFind.diff.label}. ${hunt.level.differences.length - hunt.found.size} left.`);
  }
});

function advanceAfterEnd() {
  if (!hunt) return;
  if (hunt.state === "complete" && hunt.levelIndex < LEVELS.length - 1) {
    startLevel(hunt.levelIndex + 1);
  } else if (hunt.state === "timeup") {
    startLevel(hunt.levelIndex);
  } else {
    goToMap();
  }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const now = performance.now();
  if (key === "m") { toggleMute(); return; }
  if (screen === "map") {
    const n = parseInt(key, 10);
    if (n >= 1 && n <= LEVELS.length && n - 1 < progress.unlocked) startLevel(n - 1);
    return;
  }
  if (!hunt) return;
  if (key === "escape") { goToMap(); return; }
  if (key === "r") { startLevel(hunt.levelIndex); return; }
  if (hunt.state !== "playing") {
    if (key === "enter" || key === " ") advanceAfterEnd();
    return;
  }
  if (key === "h") { spendHint(hunt, now); return; }
  if (key === "l") { toggleLoupe(hunt); return; }
  const step = event.shiftKey ? 0.012 : 0.045;
  if (key === "arrowleft") { moveCrosshair(hunt, -step, 0); event.preventDefault(); }
  else if (key === "arrowright") { moveCrosshair(hunt, step, 0); event.preventDefault(); }
  else if (key === "arrowup") { moveCrosshair(hunt, 0, -step); event.preventDefault(); }
  else if (key === "arrowdown") { moveCrosshair(hunt, 0, step); event.preventDefault(); }
  else if (key === "tab") {
    hunt.crosshair.side = 1 - hunt.crosshair.side;
    hunt.crosshair.visible = true;
    event.preventDefault();
  } else if (key === "enter" || key === " ") {
    if (hunt.crosshair.visible) markCrosshair(hunt, now);
    event.preventDefault();
  }
});

// --- Frame loop --------------------------------------------------------

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}
window.addEventListener("resize", resize);

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const scale = stageScale(canvas) * Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#04141b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ox = (canvas.width - STAGE.w * scale) / 2;
  const oy = (canvas.height - STAGE.h * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawBackdrop(ctx, now);
  if (screen === "map") {
    drawIslandMap(ctx, progress, images, now, hoverCard);
  } else if (hunt) {
    if (!shotMode) tickHunt(hunt, dt, now);
    finishIfEnded();
    drawHud(ctx, hunt, isMuted());
    drawTwinPanels(ctx, hunt, images, now);
    if (hunt.state === "playing") drawDock(ctx, hunt, now);
    if (hunt.state !== "playing") {
      drawCompleteOverlay(ctx, hunt, now, hunt.levelIndex === LEVELS.length - 1);
    }
  }
  requestAnimationFrame(frame);
}

preloadPanels();
resize();
if (shotMode) stageShot(shotMode, performance.now());
requestAnimationFrame(frame);

// A small handle for playtest bots and curious players in the console.
window.vesperHunt = {
  get screen() { return screen; },
  get hunt() { return hunt; },
  get progress() { return progress; },
  startLevel,
  goToMap,
  markAt: (x, y) => (hunt ? markAt(hunt, { x, y }, performance.now()) : "outside"),
  spendHint: () => (hunt ? spendHint(hunt, performance.now()) : null),
  moveLoupe: (x, y) => (hunt ? moveLoupe(hunt, { x, y }) : null),
  toggleLoupe: () => (hunt ? toggleLoupe(hunt) : null),
  levels: LEVELS,
};
