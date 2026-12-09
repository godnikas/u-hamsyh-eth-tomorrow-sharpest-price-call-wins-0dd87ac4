// ETH Tomorrow: Sharpest Price Call Wins
// Writes one short ETH forecast for the next trading day to /output/entry.txt.
// Gate (per RULES.txt): UTF-8 text, 1-240 characters, not only whitespace.
// Fails loudly on violation.
//
// --- Candidate calls, scored against the published judge brief ---
// Brief order: (1) direction + catalyst + exact invalidation; (2) one exact
// invalidation price, no range/approximation; (3) one specific, checkable
// catalyst; (4) one direction, no hedging; (5) direction/catalyst/
// invalidation mutually consistent.
//
// Grounding (checked 2026-12-09 ~07:45 WIB): ETH $1,433.88 (CoinGecko),
// flat 24h; rebounded ~15% off the $1,243.20 weekend low (Dec 5), touched
// $1,500 on Monday then slipped back; spot ETH ETFs: $365M net outflows in
// the week to Dec 4, 10th straight weekly outflow. Tomorrow Thu Dec 10,
// 8:30 ET: US November CPI (BLS), consensus 3.9% vs 3.7% prior. Fed decision
// lands today Dec 9, 14:00 ET.
//
// A (192c) "ETH falls tomorrow: November CPI prints above the 3.9%
// consensus at 8:30 ET, killing rate-cut hopes and extending the 10-week
// streak of spot ETH ETF outflows. Wrong if ETH trades above $1,500."
// Scores well on 1-4, but the ETF-outflow clause is a consequence, not the
// mechanism, and the catalyst lacks the weekday. Strong, not sharpest.
//
// B (204c) "ETH rises tomorrow: November CPI prints cooler than the 3.9%
// consensus at 8:30 ET Thursday, reviving rate-cut bets and extending ETH's
// rebound off the $1,243 weekend low. Wrong if ETH trades below $1,400."
// As concrete as A/F on 1-4, but the catalyst must surprise soft against a
// consensus that is itself hotter than the prior print, and $1,400 is a
// round number rather than a documented level. Loses to F on 5.
//
// C (188c) "ETH falls tomorrow: spot ETH ETFs just printed a 10th straight
// week of outflows ($365M) and ETH was rejected at $1,500 on Monday, so
// sellers keep control. Wrong if ETH trades above $1,500."
// Catalyst already happened: a backward-looking theme, not a checkable
// tomorrow driver. Fails criterion 3 against A/B/F. Also repeats $1,500.
//
// D (189c) "ETH rises tomorrow: the Fed's dovish hold today plus a soft
// November CPI print at 8:30 ET Thursday extends ETH's rebound from the
// $1,243 low toward $1,500. Wrong if ETH trades below $1,400."
// Names TWO catalysts (Fed + CPI); the brief wants one key catalyst.
// Diluted on 1 and 3.
//
// E (198c) "ETH drops tomorrow when November CPI prints hotter than the
// 3.9% consensus at 8:30 ET Thursday, repricing rate cuts and dumping risk
// after ETH's failed $1,500 test. Wrong if ETH trades above $1,500."
// Same thesis as F; "dumping risk" is loose desk language and "drops" is
// weaker than "falls". Loses to F on polish.
//
// F (203c) CHOSEN. One direction (falls); one dated, numeric catalyst
// (November CPI hotter than the 3.9% consensus, 8:30 ET Thursday —
// checkable the morning after); one exact invalidation ($1,500) that IS
// the documented failed test level (touched Monday, slipped back), so
// reclaiming it genuinely kills the thesis — maximal on criterion 5.
// Short direction matches the tape: hotter consensus, 10 straight weeks
// of ETF outflows, sellers in control below $1,500.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ENTRY =
  "ETH falls tomorrow: November CPI prints hotter than the 3.9% consensus at 8:30 ET Thursday, repricing rate cuts and extending the selloff after ETH's failed $1,500 test. Wrong if ETH trades above $1,500.";

const OUT = "/output/entry.txt";

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

// Gate: 1-240 characters, not only whitespace.
const chars = [...ENTRY].length;
if (chars < 1 || chars > 240) fail(`entry is ${chars} characters, must be 1-240`);
if (ENTRY.trim().length === 0) fail("entry is only whitespace");

// Structural gate: the call must keep all three judged parts — a direction,
// one checkable catalyst, and one exact invalidation level — so a later edit
// cannot silently drop one and still pass the length gate.
const REQUIRED_PARTS: Array<[string, string]> = [
  ["ETH falls tomorrow", "direction"],
  ["November CPI", "catalyst"],
  ["Wrong if ETH trades above $1,500", "exact invalidation level"],
];
for (const [needle, part] of REQUIRED_PARTS) {
  if (!ENTRY.includes(needle)) fail(`entry is missing its ${part} (${needle})`);
}
// No hedge, no range, no approximation in the invalidation.
if (/approximately|around \$|~\$|\$1,4\d\d-\$1,5\d\d/i.test(ENTRY)) {
  fail("entry contains a hedged or ranged invalidation");
}

mkdirSync("/output", { recursive: true });
writeFileSync(OUT, ENTRY, "utf8");

// Read-back verification: the written file must match exactly.
const written = readFileSync(OUT, "utf8");
if (written !== ENTRY) fail("read-back mismatch: /output/entry.txt differs from the entry");

console.log(`wrote ${OUT} (${chars} characters, ${Buffer.byteLength(ENTRY, "utf8")} bytes)`);
