// One fixed stage, scaled to fit the window: 1280x720, twin panels
// side by side under a slim HUD, a lantern dock along the bottom.

export const STAGE = { w: 1280, h: 720 };
export const PANEL = { w: 624, h: 351, y: 74, leftX: 8, rightX: 648 };
export const HUD = { y: 0, h: 62 };
export const DOCK = { y: 442, h: 262 };

export const panelRect = (side) => ({
  x: side === 0 ? PANEL.leftX : PANEL.rightX,
  y: PANEL.y, w: PANEL.w, h: PANEL.h,
});

// A difference centre in panel fractions -> stage pixels on one side.
export function diffPoint(diff, side) {
  const r = panelRect(side);
  return { x: r.x + diff.x * r.w, y: r.y + diff.y * r.h, r: diff.r * r.w };
}

export function stageScale(canvas) {
  return Math.min(canvas.clientWidth / STAGE.w, canvas.clientHeight / STAGE.h);
}

export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = stageScale(canvas);
  const ox = (rect.width - STAGE.w * scale) / 2;
  const oy = (rect.height - STAGE.h * scale) / 2;
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

export const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
