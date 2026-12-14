// Lantern Cove — hand-in program for the make.fun fishing bounty.
//
// Copies the playable game and its screenshots from this repository into the
// output directory, then writes the dossier the scorer rebuilds and compares.
// The output directory itself is never removed: the grader mounts it, so we
// only ever clear out what sits inside it, entry by entry.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function emptyContents(dir: string): void {
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
emptyContents(outputDir);
copyTree('game');
copyTree('screenshots');

// A short, stable summary for the log: sorted names, no timestamps, so two
// runs over the same repository print and write exactly the same thing.
const shotNames = readdirSync(join(outputDir, 'screenshots')).sort();
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`expected 3-4 screenshots, found ${shotNames.length}`);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.error(`lantern-cove: game + ${shotNames.length} screenshots (${shotNames.join(', ')}), dossier ${dossier.length} bytes -> ${outputDir}`);
