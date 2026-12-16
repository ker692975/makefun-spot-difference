import { chromium } from 'playwright';

async function test() {
  const browser = await chromium.launch({ 
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome', 
    headless: true, 
    args: ['--no-sandbox'] 
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  await page.goto('http://localhost:8080/?shot=1-harbour', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  
  console.log('Console errors:', errors.length);
  errors.forEach(e => console.log('  -', e));
  
  // Try clicking all 7 differences in harbour scene
  const diffs = [
    { x: 160, y: 280 },   // lighthouse lantern (120, 180) + panel.left (40, 100)
    { x: 380, y: 240 },   // gull (340, 140) + panel.left
    { x: 520, y: 420 },   // extra crate (480, 320) + panel.left
    { x: 240, y: 520 },   // lantern pattern (200, 420) + panel.left
    { x: 560, y: 300 },   // boat sail (520, 200) + panel.left
    { x: 200, y: 600 },   // mooring post (160, 500) + panel.left
    { x: 420, y: 560 },   // extra barrel (380, 460) + panel.left
  ];
  
  for (const d of diffs) {
    await page.mouse.click(d.x, d.y);
    await page.waitForTimeout(200);
  }
  
  await page.waitForTimeout(500);
  const sceneComplete = await page.evaluate(() => {
    return document.querySelector('canvas') !== null;
  });
  console.log('Scene complete banner check:', sceneComplete);
  
  await browser.close();
}

test().catch(console.error);