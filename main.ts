// LAST LIGHT — Keeper of Karang Point
// Deterministic submission packager for make.fun best-point-and-click-game-20261206-2000.
// Runs on Node 22+ standard library only; copies game/ and screenshots/ to the output folder
// and writes dossier.json using the unmodified vendor/makefun-game.ts library.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_ROOT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const OFFICIAL_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(sourceDir: string, targetDir: string): void {
  if (existsSync(targetDir)) {
    rmSync(targetDir, { recursive: true, force: true });
  }
  mkdirSync(targetDir, { recursive: true });
  if (existsSync(sourceDir)) {
    cpSync(sourceDir, targetDir, { recursive: true });
  }
}

function packageEntry(): void {
  mkdirSync(OUTPUT_ROOT, { recursive: true });

  const sourceGame = join(REPO_ROOT, 'game');
  const sourceShots = join(REPO_ROOT, 'screenshots');
  const outGame = join(OUTPUT_ROOT, 'game');
  const outShots = join(OUTPUT_ROOT, 'screenshots');

  copyDirectoryClean(sourceGame, outGame);
  copyDirectoryClean(sourceShots, outShots);

  try {
    const dossierJson = buildDossier(OUTPUT_ROOT, OFFICIAL_CAPS);
    writeFileSync(join(OUTPUT_ROOT, 'dossier.json'), dossierJson);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`[last-light] Dossier validation failed: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

packageEntry();
