// Vesper Isles: The Twin Hunt — hand-in program (Node 22, stdlib only).
//
// The game itself is plain static files under game/ (open game/index.html
// in a desktop browser; it plays offline with mouse and keyboard). This
// program copies game/ and screenshots/ to /output and writes the
// dossier the judge reads, using the kit's vendored library unchanged.
// Outside the grader, point MAKEFUN_OUTPUT_DIR at a folder to try it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps, so a local run refuses exactly what grading would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`dossier.json written to ${out} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error("buildDossier refused this entry:", err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
