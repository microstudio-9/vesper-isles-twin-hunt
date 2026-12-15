// Progress that survives a reload: stars per hunt and the furthest
// island unlocked. Storage is best-effort — the game plays the same
// in a sandbox that refuses localStorage.

const KEY = "vesper-isles-twin-hunt-v1";
let memoryFallback = null;

export function loadProgress(levelCount) {
  const fresh = { stars: Array(levelCount).fill(0), unlocked: 1, bestScore: 0 };
  try {
    const raw = window.localStorage.getItem(KEY) || memoryFallback;
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.stars)) return fresh;
    fresh.stars = fresh.stars.map((_, i) => parsed.stars[i] | 0);
    fresh.unlocked = Math.max(1, Math.min(levelCount, parsed.unlocked | 0 || 1));
    fresh.bestScore = parsed.bestScore | 0;
    return fresh;
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  const raw = JSON.stringify(progress);
  memoryFallback = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Private mode or a locked-down host: the in-memory copy still works.
  }
}

export function recordResult(progress, levelIndex, stars, score) {
  progress.stars[levelIndex] = Math.max(progress.stars[levelIndex], stars);
  progress.unlocked = Math.max(progress.unlocked, Math.min(progress.stars.length, levelIndex + 2));
  progress.bestScore = Math.max(progress.bestScore, score);
  saveProgress(progress);
  return progress;
}

export const totalStars = (progress) => progress.stars.reduce((a, b) => a + b, 0);
