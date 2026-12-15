// Self-test: extracts the game script from index.html, stubs the DOM,
// and checks level data, rendering, hit detection and scoring logic.
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/game/index.html", "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("FAIL: no script block"); process.exit(1); }
const code = m[1];

// --- minimal DOM stub ---
function makeEl() {
  return {
    innerHTML: "", textContent: "", disabled: false, style: {},
    classList: { add(){}, remove(){} },
    appendChild(){}, addEventListener(){}, remove(){},
    getBoundingClientRect(){ return {left:0, top:0, width:400, height:300}; },
    offsetWidth: 400
  };
}
const els = {};
global.document = { getElementById(id){ return els[id] || (els[id] = makeEl()); },
                    createElement(){ return makeEl(); } };
global.setInterval = () => 0;
global.setTimeout = () => 0;

let fail = 0;
function ok(cond, label){ console.log((cond ? "ok   " : "FAIL ") + label); if (!cond) fail++; }

// run game code in this scope, exposing internals
const api = eval(code + "\n;({LEVELS, renderScene, gradeFor, fmtTime, HIT_R, VB_W, VB_H," +
  " getState:()=>state, onSceneClick, useHint, startGame, loadLevel});");

ok(api.LEVELS.length === 5, "5 levels present");
let totalDiffs = 0;
api.LEVELS.forEach((lv, i) => {
  totalDiffs += lv.diffs.length;
  ok(lv.diffs.length >= 5, `level ${i+1} has >=5 diffs (${lv.diffs.length})`);
  const ids = new Set(lv.els.map(e => e.id));
  ok(ids.size === lv.els.length, `level ${i+1} element ids unique`);
  lv.diffs.forEach((d, j) => {
    ok(ids.has(d.el), `level ${i+1} diff ${j+1} references existing element "${d.el}"`);
    ok(d.at[0] >= 0 && d.at[0] <= api.VB_W && d.at[1] >= 0 && d.at[1] <= api.VB_H,
       `level ${i+1} diff ${j+1} click point inside viewBox`);
  });
  // diffs must not overlap each other's hit circles (ambiguous clicks)
  for (let a = 0; a < lv.diffs.length; a++)
    for (let b = a + 1; b < lv.diffs.length; b++) {
      const d = Math.hypot(lv.diffs[a].at[0]-lv.diffs[b].at[0], lv.diffs[a].at[1]-lv.diffs[b].at[1]);
      ok(d > api.HIT_R, `level ${i+1} diffs ${a+1}/${b+1} separated (${Math.round(d)}px)`);
    }
  const A = api.renderScene(lv, false), B = api.renderScene(lv, true);
  ok(A.startsWith("<svg") && B.startsWith("<svg"), `level ${i+1} renders SVG both sides`);
  ok(A !== B, `level ${i+1} picture B actually differs from A`);
  ok(!/undefined|NaN/.test(A) && !/undefined|NaN/.test(B), `level ${i+1} SVG has no undefined/NaN`);
});
ok(totalDiffs === 31, `31 differences total (${totalDiffs})`);

// --- gameplay simulation on level 1 ---
api.startGame();
let st = api.getState();
const scene = makeEl();
const lv0 = api.LEVELS[0];
// click exactly on each diff -> all found, combo & score climb, level completes
lv0.diffs.forEach(d => api.onSceneClick(scene, {clientX: d.at[0], clientY: d.at[1]}));
st = api.getState();
ok(Object.keys(st.found).length === lv0.diffs.length, "clicking each diff point finds them all");
ok(st.score >= 100 + 125 + 150 + 175 + 200, `combo scoring accumulates (score=${st.score})`);
ok(st.wrong === 0, "no misses recorded for accurate clicks");

// wrong click on fresh game: -30, combo reset, floor at 0
api.startGame();
api.onSceneClick(scene, {clientX: 200, clientY: 285}); // empty ground, far from diffs
st = api.getState();
ok(st.wrong === 1 && st.score === 0 && st.combo === 0, "wrong click: miss counted, score floored at 0");
// near-miss within hit radius still counts
const d0 = lv0.diffs[0];
api.onSceneClick(scene, {clientX: d0.at[0] + api.HIT_R - 2, clientY: d0.at[1]});
st = api.getState();
ok(st.found[0] === true, "click inside hit radius counts as found");
// hint consumes one and resets combo
const hintsBefore = st.hints;
api.useHint();
st = api.getState();
ok(st.hints === hintsBefore - 1 && st.combo === 0, "hint consumed, combo reset");

// helpers
ok(api.fmtTime(65) === "1:05" && api.fmtTime(0) === "0:00", "fmtTime formats m:ss");
ok(api.gradeFor(3200, 0, 300) === "S" && api.gradeFor(1000, 5, 900) === "C", "grade thresholds sane");
ok(!/https?:\/\//.test(html.replace(/<!--[\s\S]*?-->/g, "")), "no external URLs (fully offline)");

console.log(fail === 0 ? "\nALL TESTS PASSED" : `\n${fail} FAILURES`);
process.exit(fail ? 1 : 0);
