import { spawn } from 'child_process';
import { resolve } from 'path';

const CHROME_PATH = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const SCREENSHOTS_DIR = resolve('/home/hatch/workspace/makefun-spot-difference/screenshots');
const BASE_URL = 'http://localhost:8080';

const shots = [
  { name: '1-harbour.jpg', url: `${BASE_URL}/?shot=1-harbour` },
  { name: '2-market.jpg', url: `${BASE_URL}/?shot=2-market` },
  { name: '3-cabin.jpg', url: `${BASE_URL}/?shot=3-cabin` },
  { name: '4-win.jpg', url: `${BASE_URL}/?shot=4-win` },
];

async function takeScreenshot(shot) {
  const pngPath = resolve(SCREENSHOTS_DIR, shot.name.replace('.jpg', '.png'));
  const jpgPath = resolve(SCREENSHOTS_DIR, shot.name);

  console.log(`Capturing ${shot.name}...`);

  await new Promise((resolve, reject) => {
    const proc = spawn(CHROME_PATH, [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--window-size=1280,720',
      '--screenshot=' + pngPath,
      shot.url,
    ], { stdio: 'ignore' });

    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Chrome exited with code ${code}`));
    });
    proc.on('error', reject);
  });

  // Convert PNG to JPEG with ffmpeg
  await new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', [
      '-y',
      '-i', pngPath,
      '-q:v', '3',
      jpgPath,
    ], { stdio: 'ignore' });

    proc.on('close', (code) => {
      if (code === 0) {
        // Remove PNG
        spawn('rm', [pngPath], { stdio: 'ignore' });
        resolve();
      } else reject(new Error(`ffmpeg exited with code ${code}`));
    });
    proc.on('error', reject);
  });

  const fs = await import('fs');
  const stat = fs.statSync(jpgPath);
  console.log(`  ${shot.name}: ${stat.size} bytes (${(stat.size / 1024).toFixed(1)} KiB)`);
  return stat.size;
}

async function main() {
  console.log('Taking screenshots...');
  for (const shot of shots) {
    try {
      await takeScreenshot(shot);
    } catch (e) {
      console.error(`Failed to capture ${shot.name}:`, e.message);
    }
  }
  console.log('Done!');
}

main();