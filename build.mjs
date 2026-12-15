import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

function ensureInstalled(dir, markerRelativePath) {
  const marker = path.resolve(dir, markerRelativePath);
  if (!fs.existsSync(marker)) {
    console.log(`Installing dependencies in ${dir} (including devDependencies)...`);
    run(`npm --prefix ${dir} install --include=dev`);
  }
}

ensureInstalled('backend', 'node_modules/@types/node/package.json');
ensureInstalled('frontend', 'node_modules/vite/package.json');

run('npm --prefix backend run build');
run('npm --prefix frontend run build');
