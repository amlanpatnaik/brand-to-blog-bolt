/**
 * Playwright demo recorder for AIBuddy Brand-to-Blog pipeline.
 * Records a walkthrough using findshaanti.com as the demo brand.
 *
 * Usage: node demo/record.js
 * Output: demo/output/demo.webm
 */

const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');

const OUTPUT_DIR = path.join(__dirname, 'output');
const HTML_PATH = path.join(__dirname, 'demo.html');

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function record() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1.5,
    recordVideo: {
      dir: OUTPUT_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();

  // ── Load demo page ──
  const fileUrl = `file://${HTML_PATH}`;
  console.log(`Loading: ${fileUrl}`);
  await page.goto(fileUrl, { waitUntil: 'networkidle' });

  // ── Allow fonts + star field to render ──
  await sleep(2000);
  console.log('[1/5] Hero phase visible');

  // ── Wait for typing animation to complete ──
  // URL typing: ~22 chars × 60ms = ~1320ms + 1200ms delay = 2520ms
  await sleep(4000);
  console.log('[2/5] URL typed, provider selected');

  // ── Wait for loading + extractor to appear ──
  // loading delay = 3500ms, then extractor shown
  await sleep(6000);
  console.log('[3/5] Extractor phase visible — scrolling through cards');

  // Scroll down through extractor results
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'smooth' }));
  await sleep(1200);
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'smooth' }));
  await sleep(1200);
  await page.evaluate(() => window.scrollTo({ top: 1100, behavior: 'smooth' }));
  await sleep(1200);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(800);

  // ── Wait for architect loading + phase ──
  // Auto-click fires at 5000ms after extractor render
  // Loading = 3000ms → total ~8s after extractor appears
  await sleep(9000);
  console.log('[4/5] Architect phase — blog ideas visible');

  // Scroll through ideas
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'smooth' }));
  await sleep(1000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(500);

  // ── Wait for writer loading + article ──
  // Auto-select at 3s, auto-click at 5s, loading 4s = ~9s
  await sleep(10000);
  console.log('[5/5] Writer phase — article visible');

  // Scroll through article
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'smooth' }));
  await sleep(1500);
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'smooth' }));
  await sleep(1500);
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'smooth' }));
  await sleep(1500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(2000);

  // ── Wrap up ──
  console.log('Recording complete — closing browser');
  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  // Rename to predictable filename
  if (videoPath && fs.existsSync(videoPath)) {
    const dest = path.join(OUTPUT_DIR, 'brand-to-blog-demo.webm');
    fs.renameSync(videoPath, dest);
    const size = (fs.statSync(dest).size / 1024 / 1024).toFixed(1);
    console.log(`\n✓ Video saved: ${dest} (${size} MB)`);
    console.log('  Tip: Open with any modern browser or convert to MP4 with:');
    console.log('  ffmpeg -i brand-to-blog-demo.webm -c:v libx264 demo.mp4');
  } else {
    console.log('\nNo video file found — check Playwright video support.');
  }
}

record().catch(err => {
  console.error('Recording failed:', err);
  process.exit(1);
});
