// Household Budget site — entrypoint the grader runs (Node 22, stdlib only).
// Copies the static site, its screenshots and the dossier into
// $MAKEFUN_OUTPUT_DIR deterministically. No network, no dependencies.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) {
  console.error('MAKEFUN_OUTPUT_DIR is not set');
  process.exit(1);
}

const FILES = [
  'index.html',
  'planner.html',
  'transactions.html',
  'goals.html',
  'calculator.html',
  'reports.html',
  'styles.css',
  'app.js',
  'DOSSIER.md',
  'README.md',
  'LICENSE',
];

const SHOTS = [
  'screenshots/desktop-dashboard.png',
  'screenshots/desktop-calculator.png',
  'screenshots/desktop-planner.png',
  'screenshots/phone-dashboard.png',
  'screenshots/phone-planner.png',
];

fs.mkdirSync(out, { recursive: true });
for (const rel of [...FILES, ...SHOTS].sort()) {
  const src = path.join(root, rel);
  const dst = path.join(out, rel);
  if (!fs.existsSync(src)) {
    console.error('missing file: ' + rel);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}
console.log('Household Budget site written to ' + out);
console.log('Open index.html in a desktop browser (or any page) — no server or network needed.');
