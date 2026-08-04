import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("builds the complete bamboo cicada experience", async () => {
  const [page, legal, layout, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/legal/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(layout, /<html lang="zh-CN">/);
  assert.match(layout, /在线转竹知了/);
  assert.match(page, /千万以内/);
  assert.match(page, /按住屏幕 · 转起来/);
  assert.match(page, /setPointerCapture/);
  assert.match(page, /开启摇一摇/);
  assert.match(page, /仿真/);
  assert.match(page, /传统/);
  assert.match(page, /纸艺/);
  assert.match(page, /人正转/);
  assert.match(page, /人玩过/);
  assert.match(page, /声哇/);
  assert.match(page, /我的[\s\S]*mine-value[\s\S]*哇/);
  assert.match(css, /\.stat-wahs small/);
  assert.match(css, /\.cicada-body/);
  assert.match(css, /\.head-band[\s\S]*right: 5%/);
  assert.match(css, /\.wing \{[\s\S]*top: 50%[\s\S]*transform-origin: 91% 0%/);
  assert.match(css, /\.wing-left[\s\S]*scaleY\(-1\) rotate\(var\(--wing-left-angle\)\)/);
  assert.match(css, /\.wing-right[\s\S]*rotate\(var\(--wing-right-angle\)\)/);
  assert.match(css, /--wing-left-angle/);
  assert.match(css, /--wing-right-angle/);
  assert.match(page, /const wingAngle/);
  assert.match(page, /"--wing-left-angle", `\$\{wingAngle\}deg`/);
  assert.match(page, /"--wing-right-angle", `\$\{wingAngle\}deg`/);
  assert.match(page, /const aimStick/);
  assert.match(page, /Math\.atan2\(deltaY, deltaX\)/);
  assert.match(page, /onPointerMove/);
  assert.match(css, /\.pivot[\s\S]*transform-origin: 50% 100%/);
  assert.match(css, /touch-action: none/);
  assert.match(css, /\.icon-action/);
  assert.match(css, /\.controls[\s\S]*position: fixed/);
  assert.match(css, /\.controls[\s\S]*flex-direction: column/);
  assert.match(page, /createShareCard/);
  assert.match(page, /zhuzhiliao\.szlk\.uk/);
  assert.match(page, /带二维码的竹知了分享卡/);
  assert.match(page, /href="https:\/\/szlk\.ai\/"/);
  assert.match(page, /className="topbar-actions"/);
  assert.match(page, /访问 SZLK\.AI，发现更多好玩项目/);
  assert.match(page, /href="\/legal"/);
  assert.match(page, /隐私政策与用户协议/);
  assert.match(legal, /随机访客标识与玩法统计/);
  assert.match(legal, /设备运动数据/);
  assert.match(legal, /Cloudflare/);
  assert.match(legal, /SZLK\.LTD/);
  assert.match(legal, /admin@szlk\.site/);
  assert.match(legal, /用户行为规范/);
  assert.match(legal, /未成年人保护/);
  assert.match(legal, /免责声明与第三方权益/);
  assert.match(legal, /不以任何现实中的自然人、法人、非法人组织/);
  assert.match(legal, /不表示相关第三方参与制作、授权、赞助、推荐或认可本站/);
  assert.match(legal, /姓名权、名称权、肖像权、声音权益、名誉权/);
  assert.match(legal, /本声明不用于排除或限制本站依法不得排除的责任/);
  assert.match(legal, /在线竹知了第三方权益通知/);
  assert.match(legal, /用户传播与二次使用/);
  assert.match(css, /\.footer-left/);
  assert.match(css, /\.legal-document/);
  assert.match(css, /\.szlk-entry/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.doesNotMatch(page + layout, /codex-preview|SkeletonPreview|Your site is taking shape/);
  await access(new URL("../dist/server/index.js", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
});

test("ships speed-linked sound, motion controls, and durable stats", async () => {
  const [page, css, route, wrangler, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/api/stats/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /createOscillator/);
  assert.match(page, /createBiquadFilter/);
  assert.match(page, /createDynamicsCompressor/);
  assert.match(page, /createWaveShaper/);
  assert.match(page, /createBufferSource/);
  assert.match(page, /context\.state !== "running"/);
  assert.match(page, /context\.resume\(\)\.catch/);
  assert.match(page, /harmonic/);
  assert.match(page, /modulator/);
  assert.match(page, /navigator\.vibrate/);
  assert.match(page, /pendingWahs/);
  assert.match(page, /Math\.abs\(speedRef\.current\)/);
  assert.match(page, /Math\.max\(-980, speedRef\.current - strength\)/);
  assert.match(page, /Math\.max\(-980, speedRef\.current - 920 \* delta\)/);
  assert.match(page, /requestPermission/);
  assert.match(page, /Promise\.all/);
  assert.match(page, /DeviceOrientationEvent/);
  assert.match(page, /devicemotion/);
  assert.match(page, /deviceorientation/);
  assert.match(page, /deviceorientationabsolute/);
  assert.match(page, /rotationRate/);
  assert.match(page, /lastMotionSample < 480/);
  assert.match(page, /force > 1\.35/);
  assert.match(page, /smoothedForce > 1\.05/);
  assert.match(page, /now - lastImpulse <= 72/);
  assert.match(page, /motionEnabledRef\.current \|\| motionStartingRef\.current/);
  assert.match(page, /removeEventListener\("devicemotion"/);
  assert.match(page, /摇一摇已开启并保持开启/);
  assert.match(page, /Math\.hypot/);
  assert.match(page, /cycleStyle/);
  assert.match(page, /emitWah/);
  assert.match(page, /wah\.animate/);
  assert.match(page, /Math\.random\(\) \* Math\.PI \* 2/);
  assert.match(page, /Math\.min\(0\.14, absoluteSpeed \/ 7_000\)/);
  assert.match(page, /Math\.min\(150, 92 \+ absoluteSpeed \* 0\.055\)/);
  assert.match(page, /pitchBendCents/);
  assert.match(page, /42 \* Math\.sin\(Math\.PI \* 2 \* rhythm\.phase \+ 0\.9\)/);
  assert.match(page, /formant\.frequency\.value = 1420/);
  assert.match(page, /upperFormant\.frequency\.value = 1900/);
  assert.match(page, /thirdFormant\.frequency\.value = 3100/);
  assert.match(page, /noiseFilter\.frequency\.value = 3600/);
  assert.match(page, /filter\.type = "peaking"/);
  assert.match(page, /filter\.Q\.value = 0\.9/);
  assert.match(page, /filter\.gain\.value = 8/);
  assert.match(page, /bodyGain\.gain\.value = 0\.14/);
  assert.match(page, /floorFilter\.type = "highpass"/);
  assert.match(page, /floorFilter\.frequency\.value = 720/);
  assert.match(page, /toneFilter\.type = "lowpass"/);
  assert.match(page, /toneFilter\.frequency\.value = 6800/);
  assert.match(page, /noise\.connect\(noiseFilter\)\.connect\(noiseGain\)\.connect\(gain\)/);
  assert.match(page, /filter\.connect\(bodyGain\)\.connect\(gain\)/);
  assert.match(page, /1_180 \+ 180 \* audioActive \+ 650 \* vowelArc/);
  assert.match(page, /1_850 \+ 250 \* audioActive \+ 900 \* vowelArc/);
  assert.match(page, /3_000 \+ 350 \* audioActive \+ 1_400 \* vowelArc/);
  assert.match(page, /3_100 \+ 1_800 \* vowelArc/);
  assert.match(page, /baseWahRate = 0\.72 \+ audioActive \* 1\.73/);
  assert.match(page, /Math\.random\(\) \+ Math\.random\(\) - 1/);
  assert.match(page, /rhythm\.rateScale/);
  assert.match(page, /rhythm\.breathCountdown = 3 \+ Math\.floor\(Math\.random\(\) \* 4\)/);
  assert.match(page, /0\.82 \+ Math\.random\(\) \* 0\.04/);
  assert.match(page, /72 \+ audioActive \* 30/);
  assert.match(page, /amount \* \(0\.014 \+ audioActive \* 0\.014\)/);
  assert.doesNotMatch(page, /24 \+ \(absoluteSpeed \/ 360\) \* 4\.5/);
  assert.doesNotMatch(page, /Math\.abs\(Math\.sin\(audioTheta\)\)/);
  assert.match(page, /cordSagRef/);
  assert.match(page, /Math\.sin\(pendulumAngle\)/);
  assert.match(page, /cordBaseRef/);
  assert.match(page, /wingSpreadRef/);
  assert.match(page, /wahs: current\.wahs \+ completedWahs/);
  assert.match(page, /mine: current\.mine \+ completedWahs/);
  assert.match(page, /next\.mine \+ optimisticWahs/);
  assert.match(page, /mine-critical/);
  assert.match(page, /flutterPhase/);
  assert.match(page, /prefers-reduced-motion/);
  assert.match(css, /\.flying-wah/);
  assert.match(css, /\.cord-stripe/);
  assert.match(css, /@keyframes mine-tick/);
  assert.match(css, /@keyframes mine-critical/);
  assert.match(page, /requestAnimationFrame/);
  assert.match(route, /ON CONFLICT\(visitor_id\) DO UPDATE/);
  assert.match(route, /last_seen >= unixepoch\(\) - 35/);
  assert.match(route, /wah_count/);
  assert.match(route, /AS mine/);
  assert.match(route, /wah_count = wah_count \+ excluded\.wah_count/);
  const workerConfig = JSON.parse(wrangler);
  assert.equal(workerConfig.name, "zhuzhiliao");
  assert.equal(workerConfig.d1_databases[0].binding, "DB");
  assert.equal(workerConfig.d1_databases[0].database_name, "zhuzhiliao-db");
  assert.equal(workerConfig.assets.binding, "ASSETS");
  assert.match(packageJson, /"qrcode"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
