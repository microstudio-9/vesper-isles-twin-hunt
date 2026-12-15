// Everything the player sees: twin painted panels with gold frames,
// glowing find-rings, the lantern dock, the island map and the payoff.
// Drawn fresh each frame on one canvas; images are preloaded by main.js.

import { LEVELS, WORLDS } from "./levels.js";
import { STAGE, PANEL, panelRect, diffPoint } from "./layout.js";
import { remainingCount } from "./hunt.js";

export const INK = "#fdf3d8";
export const GOLD = "#ffc65c";
export const TEAL = "#0d2b33";

const FONT = "'Avenir Next', 'Segoe UI', system-ui, sans-serif";
const DISPLAY = "'Palatino Linotype', Palatino, Georgia, serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  grad.addColorStop(0, "#10333d");
  grad.addColorStop(0.55, "#0a2530");
  grad.addColorStop(1, "#06181f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  // Deterministic starfield so screenshots are stable.
  ctx.fillStyle = "rgba(255,236,190,0.75)";
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % STAGE.w;
    const y = (i * 97.7) % 300;
    const tw = 0.5 + 0.5 * Math.sin(now / 900 + i * 1.7);
    ctx.globalAlpha = 0.25 + tw * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, i % 7 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPanelTag(ctx, side, label, shakeX) {
  const r = panelRect(side);
  ctx.save();
  ctx.translate(shakeX, 0);
  ctx.font = `700 15px ${FONT}`;
  const w = ctx.measureText(label).width + 26;
  roundRect(ctx, r.x + 12, r.y + 10, w, 27, 13);
  ctx.fillStyle = "rgba(6,24,31,0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,198,92,0.85)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, r.x + 12 + w / 2, r.y + 24);
  ctx.restore();
}

export function drawTwinPanels(ctx, hunt, images, now) {
  const shake = now < hunt.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  for (const side of [0, 1]) {
    const r = panelRect(side);
    const img = images[hunt.level.id][side];
    // Gold frame first, painted panel over it, corner tag last.
    ctx.save();
    ctx.translate(shake, 0);
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 16);
    const frame = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    frame.addColorStop(0, "#e8b45a");
    frame.addColorStop(0.5, "#9a6a2e");
    frame.addColorStop(1, "#e8b45a");
    ctx.fillStyle = frame;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.clip();
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, r.x, r.y, r.w, r.h);
    else { ctx.fillStyle = "#17414e"; ctx.fillRect(r.x, r.y, r.w, r.h); }
    ctx.restore();
    drawPanelTag(ctx, side, side === 0 ? "THE ISLE" : "ITS TWIN", shake);
  }
  drawFoundMarkers(ctx, hunt, now, shake);
  drawHintPulse(ctx, hunt, now, shake);
  drawWrongMarks(ctx, hunt, now, shake);
  drawParticles(ctx, hunt, now);
  drawTwinLoupe(ctx, hunt, images, shake);
  if (hunt.crosshair.visible && hunt.state === "playing") drawCrosshair(ctx, hunt, shake);
}

export function drawFoundMarkers(ctx, hunt, now, shakeX = 0) {
  for (const diff of hunt.level.differences) {
    if (!hunt.found.has(diff.id)) continue;
    const justFound = hunt.lastFind && hunt.lastFind.diff.id === diff.id;
    const age = justFound ? now - hunt.lastFind.at : 9999;
    const pop = age < 450 ? 1 + Math.sin((age / 450) * Math.PI) * 0.35 : 1;
    for (const side of [0, 1]) {
      const c = diffPoint(diff, side);
      const radius = Math.max(24, c.r * 0.72) * pop;
      ctx.save();
      ctx.translate(shakeX, 0);
      ctx.shadowColor = "rgba(255,198,92,0.95)";
      ctx.shadowBlur = 16;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,248,225,0.95)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radius - 4, 0, Math.PI * 2);
      ctx.stroke();
      // Lantern dot at the top of the ring.
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(c.x, c.y - radius, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawHintPulse(ctx, hunt, now, shakeX) {
  if (!hunt.hintPulse) return;
  const age = now - hunt.hintPulse.at;
  if (age > 2600) return;
  for (const side of [0, 1]) {
    const c = diffPoint(hunt.hintPulse.diff, side);
    for (let ring = 0; ring < 3; ring++) {
      const t = ((age / 850) + ring / 3) % 1;
      ctx.save();
      ctx.translate(shakeX, 0);
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = "#7fe7d2";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 14 + t * 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawWrongMarks(ctx, hunt, now, shakeX) {
  hunt.wrongMarks = hunt.wrongMarks.filter((m) => now - m.at < 900);
  for (const m of hunt.wrongMarks) {
    const t = (now - m.at) / 900;
    ctx.save();
    ctx.translate(shakeX, 0);
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = "#ff6b5e";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.font = `800 19px ${FONT}`;
    ctx.fillStyle = "#ffb3a7";
    ctx.textAlign = "center";
    ctx.fillText("-5s", m.x, m.y - 26 - t * 16);
    ctx.restore();
  }
}

function drawParticles(ctx, hunt, now) {
  for (const p of hunt.particles) {
    const t = (now - p.born) / p.life;
    if (t < 0 || t > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = `hsl(${p.hue} 95% ${62 + t * 18}%)`;
    ctx.shadowColor = "rgba(255,198,92,0.9)";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCrosshair(ctx, hunt, shakeX) {
  const c = hunt.crosshair;
  const r = panelRect(c.side);
  const x = r.x + c.x * r.w;
  const y = r.y + c.y * r.h;
  ctx.save();
  ctx.translate(shakeX, 0);
  ctx.strokeStyle = "#7fe7d2";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 10, y);
  ctx.moveTo(x + 10, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 10);
  ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.restore();
}

// Synchronized twin loupe: the same spot, magnified 2.3x on both
// panels at once, so a swap can be compared without eye travel.
export const LOUPE_ZOOM = 2.3;
function drawTwinLoupe(ctx, hunt, images, shakeX) {
  const loupe = hunt.loupe;
  if (!loupe || !loupe.visible || !loupe.enabled || hunt.state !== "playing") return;
  const R = 86;
  for (const side of [0, 1]) {
    const r = panelRect(side);
    const img = images[hunt.level.id][side];
    if (!img || !img.complete || !img.naturalWidth) continue;
    const cx = Math.max(r.x + R - 6, Math.min(r.x + r.w - R + 6, r.x + loupe.x * r.w));
    const cy = Math.max(r.y + R + 24, Math.min(r.y + r.h - R + 6, r.y + loupe.y * r.h));
    const sw = (2 * R / LOUPE_ZOOM) / r.w * img.naturalWidth;
    const sh = (2 * R / LOUPE_ZOOM) / r.h * img.naturalHeight;
    const sx = Math.max(0, Math.min(img.naturalWidth - sw, loupe.x * img.naturalWidth - sw / 2));
    const sy = Math.max(0, Math.min(img.naturalHeight - sh, loupe.y * img.naturalHeight - sh / 2));
    ctx.save();
    ctx.translate(shakeX, 0);
    // Handle first, under the glass.
    ctx.strokeStyle = "#7a4a16";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.68, cy + R * 0.68);
    ctx.lineTo(cx + R * 1.12, cy + R * 1.12);
    ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = "#0d2b33";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, cx - R, cy - R, 2 * R, 2 * R);
    // Glass sheen.
    const sheen = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    sheen.addColorStop(0, "rgba(255,255,255,0.20)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0.02)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.save();
    ctx.translate(shakeX, 0);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,248,225,0.95)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, Math.PI * 2); ctx.stroke();
    // Centre reticle + zoom pill.
    ctx.strokeStyle = "rgba(127,231,210,0.95)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy); ctx.lineTo(cx - 5, cy);
    ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 16, cy);
    ctx.moveTo(cx, cy - 16); ctx.lineTo(cx, cy - 5);
    ctx.moveTo(cx, cy + 5); ctx.lineTo(cx, cy + 16);
    ctx.stroke();
    ctx.font = `800 15px ${FONT}`;
    const label = side === 0 ? "TWIN LOUPE 2.3x" : "SAME SPOT 2.3x";
    const w = ctx.measureText(label).width + 24;
    roundRect(ctx, cx - w / 2, cy - R - 17, w, 27, 13);
    ctx.fillStyle = "rgba(6,24,31,0.88)";
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy - R - 3);
    ctx.restore();
  }
}

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.ceil(s % 60) % 60).padStart(2, "0")}`;

export function drawHud(ctx, hunt, muted) {
  const level = hunt.level;
  ctx.textBaseline = "middle";
  // Level name, left.
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = `700 25px ${DISPLAY}`;
  ctx.fillText(level.title, 18, 24);
  ctx.font = `500 14.5px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.72)";
  ctx.fillText(level.subtitle, 18, 48);
  // Found counter pill, centre — the number the whole game hangs on.
  const total = level.differences.length;
  const left = remainingCount(hunt);
  const label = `FOUND ${hunt.found.size} / ${total}   ·   ${left} LEFT`;
  ctx.font = `800 27px ${FONT}`;
  const w = ctx.measureText(label).width + 56;
  roundRect(ctx, STAGE.w / 2 - w / 2, 6, w, 50, 25);
  ctx.fillStyle = "rgba(6,24,31,0.82)";
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.textAlign = "center";
  ctx.fillText(label, STAGE.w / 2, 32);
  // Timer + score + combo, right.
  const urgent = hunt.timeLeft <= 20 && hunt.state === "playing";
  ctx.textAlign = "right";
  ctx.font = `800 27px ${FONT}`;
  ctx.fillStyle = urgent ? "#ff8a7a" : INK;
  ctx.fillText(fmtTime(hunt.timeLeft), STAGE.w - 214, 24);
  ctx.font = `600 14.5px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.72)";
  ctx.fillText(urgent ? "TIME — HURRY" : "TIME LEFT", STAGE.w - 214, 48);
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.fillText(String(hunt.score), STAGE.w - 104, 24);
  ctx.font = `600 14.5px ${FONT}`;
  ctx.fillStyle = hunt.combo >= 2 ? GOLD : "rgba(253,243,216,0.72)";
  ctx.fillText(hunt.combo >= 2 ? `COMBO x${hunt.combo}` : "SCORE", STAGE.w - 104, 48);
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.85)";
  ctx.textAlign = "center";
  ctx.fillText(muted ? "MUTED" : "SOUND", STAGE.w - 36, 22);
  ctx.fillText("key M", STAGE.w - 36, 44);
  // Timer bar under the panels' top edge.
  const frac = Math.max(0, hunt.timeLeft / level.seconds);
  roundRect(ctx, 8, 60, STAGE.w - 16, 5, 3);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  roundRect(ctx, 8, 60, (STAGE.w - 16) * frac, 5, 3);
  ctx.fillStyle = urgent ? "#ff6b5e" : frac < 0.4 ? "#ffb35c" : "#57d9a3";
  ctx.fill();
}

function drawLanternProgress(ctx, hunt, now) {
  // One paper lantern per difference along the dock; found ones glow.
  const total = hunt.level.differences.length;
  const y = 512;
  const span = Math.min(760, total * 92);
  const x0 = STAGE.w / 2 - span / 2;
  ctx.strokeStyle = "rgba(255,198,92,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0 - 30, y - 34);
  ctx.quadraticCurveTo(STAGE.w / 2, y - 8, x0 + span + 30, y - 34);
  ctx.stroke();
  hunt.level.differences.forEach((diff, i) => {
    const x = total === 1 ? STAGE.w / 2 : x0 + (span * i) / (total - 1);
    const sag = Math.sin((i / Math.max(1, total - 1)) * Math.PI) * 14;
    const ly = y - 22 + sag;
    const found = hunt.found.has(diff.id);
    const bob = Math.sin(now / 700 + i * 1.3) * 2.5;
    ctx.strokeStyle = "rgba(255,198,92,0.55)";
    ctx.beginPath();
    ctx.moveTo(x, ly - 12);
    ctx.lineTo(x, ly + bob);
    ctx.stroke();
    ctx.save();
    if (found) { ctx.shadowColor = "rgba(255,190,80,0.95)"; ctx.shadowBlur = 26; }
    const grad = ctx.createRadialGradient(x - 6, ly + bob + 12, 4, x, ly + bob + 18, 30);
    grad.addColorStop(0, found ? "#fff3c4" : "#33555f");
    grad.addColorStop(1, found ? "#f59b3c" : "#1d3942");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, ly + bob + 14, 17, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = found ? "#a8641e" : "rgba(255,198,92,0.35)";
    ctx.lineWidth = 1.6;
    for (const off of [-12, -6, 0, 6, 12]) {
      ctx.beginPath();
      ctx.ellipse(x, ly + bob + 14, Math.max(2, 17 - Math.abs(off) * 0.8), 19, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.35;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#7a4a16";
    ctx.fillRect(x - 8, ly + bob - 7, 16, 5);
    ctx.fillRect(x - 8, ly + bob + 31, 16, 5);
    ctx.restore();
  });
}

export const BUTTONS = {
  hint: { x: 260, y: 566, w: 176, h: 46 },
  loupe: { x: 452, y: 566, w: 176, h: 46 },
  map: { x: 644, y: 566, w: 176, h: 46 },
  restart: { x: 836, y: 566, w: 176, h: 46 },
};

function drawButton(ctx, rect, label, sub, enabled = true) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, enabled ? "#1d4a56" : "#14303a");
  grad.addColorStop(1, enabled ? "#12333d" : "#0d242c");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = enabled ? GOLD : "rgba(255,198,92,0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = enabled ? INK : "rgba(253,243,216,0.4)";
  ctx.font = `800 21px ${FONT}`;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 17);
  ctx.font = `600 13.5px ${FONT}`;
  ctx.fillStyle = enabled ? GOLD : "rgba(255,198,92,0.4)";
  ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 35);
}

export function drawDock(ctx, hunt, now) {
  drawLanternProgress(ctx, hunt, now);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (hunt.lastFind && now - hunt.lastFind.at < 4200 && hunt.state === "playing") {
    ctx.font = `italic 700 24px ${DISPLAY}`;
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText(`“${hunt.lastFind.diff.label}”  +${hunt.lastFind.points}`, STAGE.w / 2, 550);
  } else {
    ctx.font = `italic 600 21px ${DISPLAY}`;
    ctx.fillStyle = "rgba(253,243,216,0.88)";
    ctx.fillText(hunt.level.story, STAGE.w / 2, 550);
  }
  drawButton(ctx, BUTTONS.hint, "HINT", hunt.hintsLeft > 0 ? `${hunt.hintsLeft} left · key H` : "none left", hunt.hintsLeft > 0);
  drawButton(ctx, BUTTONS.loupe, "TWIN LOUPE", hunt.loupe.enabled ? "on · hover · key L" : "off · key L", hunt.loupe.enabled);
  drawButton(ctx, BUTTONS.map, "ISLAND MAP", "key Esc");
  drawButton(ctx, BUTTONS.restart, "RESTART", "key R");
  ctx.font = `500 13.5px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.6)";
  ctx.textAlign = "left";
  ctx.fillText("Hover: loupe magnifies both twins.", 22, 580);
  ctx.fillText("Click a swap. Wrong marks cost 5s.", 22, 602);
  ctx.textAlign = "right";
  ctx.fillText("Arrows + Enter mark by keyboard.", STAGE.w - 22, 580);
  ctx.fillText("Tab switches twin.", STAGE.w - 22, 602);
}

export function drawCompleteOverlay(ctx, hunt, now, isLast) {
  ctx.fillStyle = "rgba(4,16,21,0.62)";
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  const card = { x: 340, y: 84, w: 600, h: 452 };
  roundRect(ctx, card.x, card.y, card.w, card.h, 26);
  const grad = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
  grad.addColorStop(0, "#17414e");
  grad.addColorStop(1, "#0c2a34");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 44px ${DISPLAY}`;
  ctx.fillStyle = INK;
  ctx.fillText(hunt.state === "complete" ? "Every swap found!" : "The lanterns dimmed…", STAGE.w / 2, card.y + 58);
  ctx.font = `italic 600 21px ${DISPLAY}`;
  ctx.fillStyle = "rgba(253,243,216,0.85)";
  ctx.fillText(
    hunt.state === "complete"
      ? `${hunt.level.title} matches its twin again.`
      : `${remainingCount(hunt)} swaps still hide in ${hunt.level.title}.`,
    STAGE.w / 2, card.y + 98);
  if (hunt.state === "complete") drawStars(ctx, STAGE.w / 2, card.y + 168, hunt.stars, now);
  ctx.font = `700 23px ${FONT}`;
  ctx.fillStyle = INK;
  const lines = hunt.state === "complete"
    ? [`Score ${hunt.score}   ·   time bonus +${hunt.timeBonus}`,
       `Best combo x${hunt.bestCombo}   ·   mistakes ${hunt.mistakes}   ·   hints ${hunt.hintsUsed}`]
    : [`Found ${hunt.found.size} of ${hunt.level.differences.length}   ·   score ${hunt.score}`];
  lines.forEach((line, i) => ctx.fillText(line, STAGE.w / 2, card.y + 238 + i * 36));
  drawButton(ctx, { x: 420, y: card.y + 322, w: 200, h: 58 },
    hunt.state === "complete" ? (isLast ? "ISLAND MAP" : "NEXT ISLE") : "TRY AGAIN",
    "key Enter");
  drawButton(ctx, { x: 660, y: card.y + 322, w: 200, h: 58 }, "ISLAND MAP", "key Esc");
}

export function drawStars(ctx, cx, cy, earned, now) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 92;
    const lit = i < earned;
    const pop = lit ? 1 + Math.max(0, Math.sin(now / 420 + i)) * 0.06 : 1;
    ctx.save();
    ctx.translate(x, cy);
    ctx.scale(pop, pop);
    if (lit) { ctx.shadowColor = "rgba(255,198,92,0.95)"; ctx.shadowBlur = 24; }
    ctx.fillStyle = lit ? GOLD : "rgba(255,255,255,0.16)";
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const angle = -Math.PI / 2 + (k * Math.PI) / 5;
      const radius = k % 2 === 0 ? 36 : 15;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// --- Island map -------------------------------------------------------

export const MAP_CARDS = LEVELS.map((level, i) => ({
  x: 56 + (i % 4) * 300,
  y: i < 4 ? 178 : 386,
  w: 268, h: 192,
}));

export function drawIslandMap(ctx, progress, images, now, hoverIndex = -1) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 58px ${DISPLAY}`;
  ctx.fillStyle = INK;
  ctx.fillText("Vesper Isles", STAGE.w / 2, 52);
  ctx.font = `italic 600 24px ${DISPLAY}`;
  ctx.fillStyle = GOLD;
  ctx.fillText("The Twin Hunt — find every swap the sprites hid", STAGE.w / 2, 96);
  ctx.font = `600 17px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.75)";
  const stars = progress.stars.reduce((a, b) => a + b, 0);
  ctx.fillText(`★ ${stars} of 24 stars   ·   best hunt ${progress.bestScore}   ·   click an island to play`, STAGE.w / 2, 130);
  LEVELS.forEach((level, i) => {
    const card = MAP_CARDS[i];
    const locked = i >= progress.unlocked;
    const hover = i === hoverIndex && !locked;
    ctx.save();
    if (hover) { ctx.shadowColor = "rgba(255,198,92,0.8)"; ctx.shadowBlur = 24; }
    roundRect(ctx, card.x, card.y, card.w, card.h, 18);
    ctx.fillStyle = "#0e2e39";
    ctx.fill();
    ctx.strokeStyle = hover ? GOLD : "rgba(255,198,92,0.45)";
    ctx.lineWidth = hover ? 3 : 1.6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    roundRect(ctx, card.x + 8, card.y + 8, card.w - 16, 104, 12);
    ctx.clip();
    const img = images[level.id] && images[level.id][0];
    if (img) ctx.drawImage(img, card.x + 8, card.y + 8, card.w - 16, 104);
    if (locked) { ctx.fillStyle = "rgba(4,16,21,0.72)"; ctx.fillRect(card.x, card.y, card.w, card.h); }
    ctx.restore();
    ctx.textAlign = "left";
    ctx.font = `700 18px ${DISPLAY}`;
    ctx.fillStyle = locked ? "rgba(253,243,216,0.45)" : INK;
    ctx.fillText(`${i + 1}. ${level.title}`, card.x + 14, card.y + 132);
    ctx.font = `600 14.5px ${FONT}`;
    ctx.fillStyle = "rgba(253,243,216,0.7)";
    ctx.fillText(locked ? "Finish the isle before this one" :
      `${level.differences.length} swaps · ${Math.floor(level.seconds / 60)}:${String(level.seconds % 60).padStart(2, "0")}${level.dusk ? " · dusk return" : ""}`,
      card.x + 14, card.y + 156);
    ctx.font = `700 19px ${FONT}`;
    ctx.fillStyle = GOLD;
    ctx.fillText("★".repeat(progress.stars[i]) + "☆".repeat(3 - progress.stars[i]), card.x + 14, card.y + 180);
    ctx.textAlign = "right";
    ctx.font = `600 13.5px ${FONT}`;
    ctx.fillStyle = "rgba(253,243,216,0.55)";
    ctx.fillText(WORLDS[level.world].name, card.x + card.w - 14, card.y + 180);
    if (locked) {
      ctx.textAlign = "center";
      ctx.font = `800 30px ${FONT}`;
      ctx.fillStyle = "rgba(253,243,216,0.85)";
      ctx.fillText("LOCKED", card.x + card.w / 2, card.y + 60);
    }
  });
  ctx.textAlign = "center";
  ctx.font = `500 15.5px ${FONT}`;
  ctx.fillStyle = "rgba(253,243,216,0.6)";
  ctx.fillText("Each island has a twin. The sprites swapped a few details between them — click a difference on either picture to ring it.", STAGE.w / 2, 600);
}
