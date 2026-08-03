import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("builds the complete bamboo cicada experience", async () => {
  const [page, layout, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(layout, /<html lang="zh-CN">/);
  assert.match(layout, /在线转竹知了/);
  assert.match(page, /千万以内/);
  assert.match(page, /按住竹知了 · 转起来/);
  assert.match(page, /开启摇一摇/);
  assert.match(page, /仿真/);
  assert.match(page, /传统/);
  assert.match(page, /纸艺/);
  assert.match(page, /人正转/);
  assert.match(page, /人玩过/);
  assert.match(page, /声哇/);
  assert.match(css, /\.cicada-body/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.doesNotMatch(page + layout, /codex-preview|SkeletonPreview|Your site is taking shape/);
  await access(new URL("../dist/server/index.js", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
});

test("ships speed-linked sound, motion controls, and durable stats", async () => {
  const [page, route, hosting, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/stats/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /createOscillator/);
  assert.match(page, /createBiquadFilter/);
  assert.match(page, /modulator/);
  assert.match(page, /navigator\.vibrate/);
  assert.match(page, /pendingWahs/);
  assert.match(page, /Math\.abs\(speedRef\.current\)/);
  assert.match(page, /requestPermission/);
  assert.match(page, /devicemotion/);
  assert.match(page, /requestAnimationFrame/);
  assert.match(route, /ON CONFLICT\(visitor_id\) DO UPDATE/);
  assert.match(route, /last_seen >= unixepoch\(\) - 35/);
  assert.match(route, /wah_count/);
  const hostingConfig = JSON.parse(hosting);
  assert.equal(hostingConfig.d1, "DB");
  assert.equal(hostingConfig.r2, null);
  assert.match(hostingConfig.project_id, /^appgprj_/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
