// The hunt itself: timer, combo, hints, wrong marks and the win.
// Rendering lives in render.js; this file only owns the rules, so a
// playtest bot can drive a whole level through markAt() and read state.

import { LEVELS } from "./levels.js";
import { panelRect, diffPoint, inside } from "./layout.js";
import { playFindChime, playWrongThud, playHintShimmer, playLevelFanfare } from "./audio.js";

export const HINTS_PER_LEVEL = 3;
export const WRONG_TIME_PENALTY = 5;

export function createHunt(levelIndex) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    level,
    found: new Set(),
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: level.seconds,
    elapsed: 0,
    state: "playing", // playing | complete | timeup
    lastFind: null, // { diff, at, points }
    wrongMarks: [], // { x, y, at }
    hintPulse: null, // { diff, at }
    particles: [],
    shakeUntil: 0,
    stars: 0,
    timeBonus: 0,
    crosshair: { x: 0.5, y: 0.5, side: 0, visible: false },
    // Twin loupe: one hover point, magnified on BOTH panels at once.
    loupe: { x: 0.5, y: 0.5, visible: false, enabled: true },
  };
}

export const remainingCount = (hunt) => hunt.level.differences.length - hunt.found.size;

export function tickHunt(hunt, dt, now) {
  if (hunt.state !== "playing") return;
  hunt.elapsed += dt;
  hunt.timeLeft = Math.max(0, hunt.level.seconds - hunt.elapsed - hunt.mistakes * WRONG_TIME_PENALTY);
  if (hunt.timeLeft <= 0) {
    hunt.state = "timeup";
    hunt.combo = 0;
  }
  hunt.particles = hunt.particles.filter((p) => now - p.born < p.life);
  for (const p of hunt.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 130 * dt;
  }
}

// Which panel a stage point falls in, and where inside it (fractions).
export function panelAt(point) {
  for (const side of [0, 1]) {
    const r = panelRect(side);
    if (inside(point, r)) {
      return { side, fx: (point.x - r.x) / r.w, fy: (point.y - r.y) / r.h };
    }
  }
  return null;
}

// The nearest still-hidden difference to a panel-fraction point, if the
// point lands inside that difference's find radius.
export function findDifferenceAt(hunt, fx, fy) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of hunt.level.differences) {
    if (hunt.found.has(diff.id)) continue;
    const dx = (fx - diff.x) * 1.0;
    const dy = (fy - diff.y) * (408 / 628);
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

function burstParticles(hunt, diff, now) {
  for (const side of [0, 1]) {
    const c = diffPoint(diff, side);
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 40 + Math.random() * 120;
      hunt.particles.push({
        x: c.x, y: c.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        born: now, life: 750 + Math.random() * 450,
        size: 2 + Math.random() * 3.5,
        hue: 38 + Math.random() * 22,
      });
    }
  }
}

export function awardFind(hunt, diff, now) {
  hunt.found.add(diff.id);
  hunt.combo += 1;
  hunt.bestCombo = Math.max(hunt.bestCombo, hunt.combo);
  const points = 100 + (hunt.combo - 1) * 25;
  hunt.score += points;
  hunt.lastFind = { diff, at: now, points };
  burstParticles(hunt, diff, now);
  playFindChime(hunt.combo);
  if (remainingCount(hunt) === 0) completeLevel(hunt);
  return points;
}

export function completeLevel(hunt) {
  hunt.state = "complete";
  hunt.timeBonus = Math.round(hunt.timeLeft) * 5;
  hunt.score += hunt.timeBonus;
  const clean = hunt.mistakes === 0 && hunt.hintsUsed === 0;
  const swift = hunt.timeLeft > hunt.level.seconds * 0.35;
  hunt.stars = clean && swift ? 3 : hunt.mistakes <= 3 ? 2 : 1;
  playLevelFanfare(hunt.stars);
}

// One mark attempt at a stage point. Returns "found" | "wrong" | "outside".
export function markAt(hunt, point, now) {
  if (hunt.state !== "playing") return "outside";
  const hit = panelAt(point);
  if (!hit) return "outside";
  const diff = findDifferenceAt(hunt, hit.fx, hit.fy);
  if (diff) {
    awardFind(hunt, diff, now);
    return "found";
  }
  hunt.mistakes += 1;
  hunt.combo = 0;
  hunt.wrongMarks.push({ x: point.x, y: point.y, at: now });
  hunt.shakeUntil = now + 260;
  playWrongThud();
  tickHunt(hunt, 0, now);
  return "wrong";
}

export function spendHint(hunt, now) {
  if (hunt.state !== "playing" || hunt.hintsLeft <= 0) return null;
  const hidden = hunt.level.differences.filter((d) => !hunt.found.has(d.id));
  if (!hidden.length) return null;
  // Hint the swap nearest the middle of the panel first: fair, not free.
  const diff = hidden.sort((a, b) =>
    Math.hypot(a.x - 0.5, a.y - 0.5) - Math.hypot(b.x - 0.5, b.y - 0.5))[0];
  hunt.hintsLeft -= 1;
  hunt.hintsUsed += 1;
  hunt.combo = 0;
  hunt.hintPulse = { diff, at: now };
  playHintShimmer();
  return diff;
}

export function moveLoupe(hunt, point) {
  const hit = panelAt(point);
  if (!hit) { hunt.loupe.visible = false; return null; }
  hunt.loupe.x = hit.fx;
  hunt.loupe.y = hit.fy;
  hunt.loupe.visible = hunt.loupe.enabled && hunt.state === "playing";
  return hunt.loupe;
}

export function toggleLoupe(hunt) {
  hunt.loupe.enabled = !hunt.loupe.enabled;
  if (!hunt.loupe.enabled) hunt.loupe.visible = false;
  return hunt.loupe.enabled;
}

export function moveCrosshair(hunt, dx, dy) {
  const c = hunt.crosshair;
  c.visible = true;
  c.x = Math.max(0.01, Math.min(0.99, c.x + dx));
  c.y = Math.max(0.01, Math.min(0.99, c.y + dy));
  hunt.loupe.x = c.x; hunt.loupe.y = c.y;
  hunt.loupe.visible = hunt.loupe.enabled;
  return c;
}

export function markCrosshair(hunt, now) {
  const c = hunt.crosshair;
  const r = panelRect(c.side);
  return markAt(hunt, { x: r.x + c.x * r.w, y: r.y + c.y * r.h }, now);
}
