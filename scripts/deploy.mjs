import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const buildOutputDir = path.join(rootDir, 'dist', 'drink-generator', 'browser');

const defaultTargetDir =
  'E:\\Users\\batz\\code\\web\\batz8191.github.io\\drink-generator';
const targetDir = process.env.DEPLOY_DIR || process.argv[2] || defaultTargetDir;
const baseHref = process.env.BASE_HREF || '/drink-generator/';

console.log(`Building production bundle with base-href "${baseHref}"...`);
const buildCmd =
  baseHref === '/drink-generator/'
    ? 'npm run build:gh-pages'
    : `npx ng build --configuration production --base-href "${baseHref}"`;
execSync(buildCmd, {
  cwd: rootDir,
  stdio: 'inherit',
});

if (!fs.existsSync(buildOutputDir)) {
  throw new Error(`Build output directory not found: ${buildOutputDir}`);
}

console.log(`Deploying to ${targetDir}...`);
fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(buildOutputDir, targetDir, { recursive: true });

// Copy index.html to 404.html as a fallback for static hosts
const indexHtml = path.join(targetDir, 'index.html');
if (fs.existsSync(indexHtml)) {
  fs.copyFileSync(indexHtml, path.join(targetDir, '404.html'));
}

const deployedFiles = fs.readdirSync(targetDir);
console.log(
  `Deployed ${deployedFiles.length} items to ${targetDir}:\n  ${deployedFiles.join(', ')}`
);
