// Logic tests for Last Light Harbor: drives the real game in headless
// Chromium and checks the difference hit-testing, the sun law, counters,
// hints, and that all 30 scenes / 228 differences are reachable and
// unambiguous. Run: node test.ts

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
function loadPlaywright(): any {
  for (const c of ['playwright-core', '/home/hatch/workspace/shorts/tarsius/node_modules/playwright-core']) {
    try { return require(c); } catch { /* next */ }
  }
  throw new Error('playwright-core not found');
}
const CHROME = [
  '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
].find((p) => existsSync(p));

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra = '') {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}

async function main() {
  const { chromium } = loadPlaywright();
  const html = readFileSync(join(here, 'game', 'index.html'));
  const server = createServer((_req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as any).port;
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (e: any) => { fail++; console.log('FAIL  page error: ' + e.message); });
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(400);

  let report: any;
  try {
  report = await page.evaluate(() => {
    const L = (window as any).LLH;
    const out: any = {};
    out.sceneCount = L.SCENES.length;
    out.totalDiffs = L.TOTAL_DIFFS;
    out.perScene = L.SCENES.map((s: any) => s.diffs.length);
    // every difference reachable: tapping its target point finds exactly it
    out.unreachable = [];
    out.ambiguous = [];
    for (let si = 0; si < L.SCENES.length; si++) {
      const ts = L.diffTargets(si);
      ts.forEach((t: any, di: number) => {
        t.pts.forEach((p: any) => {
          const hit = L.hitDiff(si, p.x, p.y);
          if (hit !== di) out.unreachable.push(`scene ${si + 1} diff ${di} pt(${p.x},${p.y}) -> ${hit}`);
        });
      });
      // pairwise target separation: centres closer than 0.9*HIT_R*2 would fight
      for (let a = 0; a < ts.length; a++) for (let b = a + 1; b < ts.length; b++) {
        let dmin = 1e9;
        ts[a].pts.forEach((pa: any) => ts[b].pts.forEach((pb: any) => { dmin = Math.min(dmin, Math.hypot(pa.x - pb.x, pa.y - pb.y)); }));
        if (dmin < L.HIT_R) out.ambiguous.push(`scene ${si + 1} diffs ${a}/${b} dist ${dmin.toFixed(0)}`);
      }
      // targets inside the panel
      ts.forEach((t: any, di: number) => t.pts.forEach((p: any) => {
        if (p.x < 8 || p.x > 472 || p.y < 8 || p.y > 352) out.unreachable.push(`scene ${si + 1} diff ${di} out of panel (${p.x},${p.y})`);
      }));
    }
    // sun law: wrong tap +1 step, find -0.5, counter drops, sunset loses
    L.startScene(0);
    const s0 = L.state.sunStep;
    const rWrong = L.tapAt(240, 40); // empty sky corner: no diff there
    out.sunAfterWrong = L.state.sunStep;
    out.wrongResult = rWrong;
    const t0 = L.diffTargets(0)[0].pts[0];
    const rFind = L.tapAt(t0.x, t0.y);
    out.sunAfterFind = L.state.sunStep;
    out.findResult = rFind;
    out.leftAfterFind = L.leftCount();
    out.scoreAfterFind = L.state.score;
    L.tapAt(240, 40); // wrong tap after a find: 100 - 25 = 75
    out.scoreAfterWrong = L.state.score;
    out.sunAfterSecondWrong = L.state.sunStep;
    const rAgain = L.tapAt(t0.x, t0.y);
    out.reTapResult = rAgain;
    out.sunAfterRetap = L.state.sunStep;
    // hints: 3 available, 4th refused
    L.useHint(); L.useHint(); L.useHint(); L.useHint();
    out.hintsLeft = L.state.hintsLeft;
    // drive to sunset: repeated wrong taps must end the scene
    L.startScene(1);
    let guard = 0;
    while (L.state.playing && guard++ < 40) L.tapAt(240, 352); // empty platform strip in scene 2
    out.sunsetLost = !L.state.playing && L.state.over && L.state.sunStep >= 10;
    out.sunsetMistakes = L.state.mistakes;
    // full clear of a scene wins and awards stars
    L.startScene(2);
    L.diffTargets(2).forEach((t: any) => L.tapAt(t.pts[0].x, t.pts[0].y));
    out.wonScene = L.state.over && L.leftCount() === 0;
    out.starsAwarded = L.state.stars[2];
    return out;
  });
  } catch (e) {
    console.log('FAIL  evaluate threw: ' + (e as Error).message.split('\n')[0]);
    await browser.close(); server.close();
    console.log(`\n${pass} passed, ${fail + 1} failed`);
    process.exitCode = 1;
    return;
  }

  check('30 scenes', report.sceneCount === 30, String(report.sceneCount));
  check('228 differences total', report.totalDiffs === 228, String(report.totalDiffs));
  check('every scene has 7-8 diffs', report.perScene.every((n: number) => n === 7 || n === 8), JSON.stringify(report.perScene));
  check('all differences reachable & in-panel', report.unreachable.length === 0, report.unreachable.slice(0, 6).join(' | '));
  check('no ambiguous overlapping targets', report.ambiguous.length === 0, report.ambiguous.join(' | '));
  check('wrong tap returns "wrong"', report.wrongResult === 'wrong');
  check('wrong tap drops sun +1 (2 -> 3)', report.sunAfterWrong === 3, String(report.sunAfterWrong));
  check('find returns "found"', report.findResult === 'found');
  check('find holds light -0.5 (3 -> 2.5)', report.sunAfterFind === 2.5, String(report.sunAfterFind));
  check('counter drops after find', report.leftAfterFind === report.perScene[0] - 1, String(report.leftAfterFind));
  check('score: wrong at 0 floors, find +100 => 100', report.scoreAfterFind === 100, String(report.scoreAfterFind));
  check('score: wrong after find -25 => 75, sun 2.5 -> 3.5', report.scoreAfterWrong === 75 && report.sunAfterSecondWrong === 3.5, `${report.scoreAfterWrong}/${report.sunAfterSecondWrong}`);
  check('re-tap found spot is free', report.reTapResult === 'already' && report.sunAfterRetap === 3.5);
  check('hints capped at 3 per scene', report.hintsLeft === 0, String(report.hintsLeft));
  check('repeated wrong taps reach sunset and lose', report.sunsetLost === true, `mistakes=${report.sunsetMistakes}`);
  check('clearing a scene wins', report.wonScene === true);
  check('stars awarded on win', report.starsAwarded >= 1, String(report.starsAwarded));

  await browser.close();
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) process.exitCode = 1;
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
