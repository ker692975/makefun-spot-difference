import { copyFileSync, mkdirSync, readdirSync, statSync, readFileSync, writeFileSync, rmSync, existsSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';
import { buildDossier } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const MAKEFUN_OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const GAME_DIR = join(__dirname, 'game');
const SCREENSHOTS_DIR = join(__dirname, 'screenshots');
const VENDOR_FILE = join(__dirname, 'vendor', 'makefun-game.ts');

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyRecursive(src: string, dest: string) {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

function clearDirectory(dir: string) {
  if (!existsSync(dir)) return;
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const entryPath = join(dir, entry);
    try {
      rmSync(entryPath, { recursive: true, force: true });
    } catch {
      // tolerate failures per entry (e.g. mount points, permissions)
    }
  }
}

function getAllFiles(dir: string, base: string = ''): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  let files: string[] = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    const relPath = join(base, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(getAllFiles(fullPath, relPath));
    } else {
      files.push(relPath);
    }
  }
  return files;
}

function sha256File(path: string): string {
  const content = readFileSync(path);
  return createHash('sha256').update(content).digest('hex');
}

async function main() {
  console.log('Building dossier...');

  mkdirSync(MAKEFUN_OUTPUT_DIR, { recursive: true });
  clearDirectory(MAKEFUN_OUTPUT_DIR);

  console.log('Copying game/...');
  copyRecursive(GAME_DIR, join(MAKEFUN_OUTPUT_DIR, 'game'));

  console.log('Copying screenshots/...');
  if (existsSync(SCREENSHOTS_DIR)) {
    copyRecursive(SCREENSHOTS_DIR, join(MAKEFUN_OUTPUT_DIR, 'screenshots'));
  } else {
    mkdirSync(join(MAKEFUN_OUTPUT_DIR, 'screenshots'), { recursive: true });
  }

  const gameDir = join(MAKEFUN_OUTPUT_DIR, 'game');
  const gameFiles = getAllFiles(gameDir);
  console.log(`Game files: ${gameFiles.length}`);

  let totalBytes = 0;
  for (const file of gameFiles) {
    const stat = statSync(join(gameDir, file));
    totalBytes += stat.size;
    if (Buffer.byteLength(file, 'utf8') > CAPS.game_path_max_bytes) {
      console.error(`ERROR: Path too long: ${file} (${Buffer.byteLength(file, 'utf8')} bytes > ${CAPS.game_path_max_bytes})`);
      process.exit(1);
    }
  }
  console.log(`Game total bytes: ${totalBytes} (max ${CAPS.game_max_bytes})`);
  if (totalBytes > CAPS.game_max_bytes) {
    console.error(`ERROR: Game too large: ${totalBytes} > ${CAPS.game_max_bytes}`);
    process.exit(1);
  }
  if (gameFiles.length > CAPS.game_max_files) {
    console.error(`ERROR: Too many game files: ${gameFiles.length} > ${CAPS.game_max_files}`);
    process.exit(1);
  }

  const screenshotDir = join(MAKEFUN_OUTPUT_DIR, 'screenshots');
  const screenshotFiles = existsSync(screenshotDir) ? getAllFiles(screenshotDir) : [];
  console.log(`Screenshot files: ${screenshotFiles.length}`);

  for (const file of screenshotFiles) {
    const stat = statSync(join(screenshotDir, file));
    if (stat.size > CAPS.screenshots.max_bytes) {
      console.error(`ERROR: Screenshot too large: ${file} (${stat.size} > ${CAPS.screenshots.max_bytes})`);
      process.exit(1);
    }
  }
  if (screenshotFiles.length > CAPS.screenshots.max) {
    console.error(`ERROR: Too many screenshots: ${screenshotFiles.length} > ${CAPS.screenshots.max}`);
    process.exit(1);
  }

  console.log('Building dossier.json...');
  const dossierBytes = await buildDossier(
    MAKEFUN_OUTPUT_DIR,
    CAPS
  );

  writeFileSync(join(MAKEFUN_OUTPUT_DIR, 'dossier.json'), dossierBytes);

  console.log('Dossier built successfully!');
  console.log(`Output: ${MAKEFUN_OUTPUT_DIR}/dossier.json`);

  const dossierHash = sha256File(join(MAKEFUN_OUTPUT_DIR, 'dossier.json'));
  console.log(`Dossier SHA256: ${dossierHash}`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});