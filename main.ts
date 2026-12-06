// Kestrel-9: Dead Air — entrypoint.
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output) and writes the dossier
// with make.fun's own buildDossier, byte for byte as the scorer
// computes it. Node 22+, standard library only, no network, no
// timestamps, no randomness — two runs produce identical bytes.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = new URL('.', import.meta.url).pathname;
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(REPO_ROOT, name);
  const dst = join(OUTPUT_DIR, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in repository`);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  // A short, stable summary for the human running it.
  const gameIndex = readFileSync(join(OUTPUT_DIR, 'game', 'index.html'), 'utf8');
  const shotCount = readdirSync(join(OUTPUT_DIR, 'screenshots')).filter((f) => !f.startsWith('.')).length;
  console.log(`wrote ${OUTPUT_DIR}/dossier.json (${dossier.length} bytes)`);
  console.log(`game/index.html is ${Buffer.byteLength(gameIndex, 'utf8')} bytes; ${shotCount} screenshots`);
}

main();
