// Convert TanStack Start + Nitro public prerender output to the
// existing Dockerfile.coolify / Nginx static artifact contract.
// No production runtime or secrets are used in this build-only tool.
import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const origin = resolve('.output/public');
const target = resolve('dist/client');
if (!existsSync(resolve(origin, 'index.html'))) {
  console.error('Native TanStack/Nitro output is missing .output/public/index.html');
  process.exit(1);
}
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(origin, target, { recursive: true, force: true });

const htaccess = resolve('public/.htaccess');
if (existsSync(htaccess)) copyFileSync(htaccess, resolve(target, '.htaccess'));

if (!existsSync(resolve(target, 'index.html'))) {
  console.error('Static output normalization failed: missing dist/client/index.html');
  process.exit(1);
}
console.log('CO-WORK native static site normalized: .output/public -> dist/client');
