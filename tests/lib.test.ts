import { test } from "node:test";
import assert from "node:assert/strict";
import { getSunRashi, getMoonRashi, resolveRashi } from "../lib/rashi";
import { computeScore } from "../lib/score";

test("sun rashi boundaries", () => {
  assert.equal(getSunRashi("2004-04-14"), "mesha");
  assert.equal(getSunRashi("2004-04-13"), "meena");
  assert.equal(getSunRashi("2004-12-16"), "dhanu");
  assert.equal(getSunRashi("2004-12-15"), "vrishchika");
  assert.equal(getSunRashi("2004-01-05"), "dhanu");
});
test("moon rashi: 1 Jan 2000, 17:30 IST", () => {
  assert.equal(getMoonRashi("2000-01-01", "17:30"), "tula");
});
test("manual moon sign wins", () => {
  const r = resolveRashi({ dob: "2000-01-01", moonSign: "simha", birthTime: "17:30" });
  assert.deepEqual(r, { key: "simha", method: "moon_manual" });
});
test("unknown moon sign -> calculated", () => {
  const r = resolveRashi({ dob: "2000-01-01", moonSign: "unknown", birthTime: "17:30" });
  assert.equal(r.method, "moon_calculated");
});
test("no birth time: both outcomes occur in a month", () => {
  const methods = new Set(
    Array.from({ length: 30 }, (_, i) => resolveRashi({ dob: `2004-06-${String(i + 1).padStart(2, "0")}` }).method),
  );
  assert.equal(methods.size, 2);
});
test("score modes", () => {
  assert.equal(computeScore({}).mode, "flavor_only");
  assert.equal(computeScore({ mood: 5 }).mode, "flavor_only");
  assert.equal(computeScore({ sleepHours: 7.5, mood: 5 }).overall, 100);
  assert.equal(computeScore({ appHours: { Social: 2 }, mood: 1 }).components.appBalance, 40);
});
