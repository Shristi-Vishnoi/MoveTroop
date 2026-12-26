import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import { buildSync } from "esbuild";
import { execFileSync } from "node:child_process";
const bundle = buildSync({
  stdin: {
    contents: "export * from './planner'; export * from './logic'",
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  format: "esm",
});
const {
  day,
  coach,
  defaults,
  plan,
  allowed,
  routine,
  missions,
  pick,
  dateShift,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundle.outputFiles[0].contents).toString("base64")
);
const now = "2026-12-21";
const user = {
  ...defaults,
  log: [],
  weekly: 3,
  rest: [],
  pref: "Walking",
  length: 20,
};
for (const [gap, ramp] of [
  [1, 1],
  [4, 2],
  [8, 3],
  [16, 3],
]) {
  const advice = coach(
    { ...user, log: [{ day: dateShift(now, -gap - 1) }] },
    now,
  );
  assert.equal(advice.length, 2);
  assert.equal(advice.ramp, ramp);
  assert.equal(advice.review, gap >= 15);
}
assert.equal(coach({ ...user, stops: [now, now] }, now).length, 2);
assert.equal(
  plan({ ...user, delays: [now] }, now).filter((x) => x.type === "Planned")
    .length,
  3,
);
assert.equal(plan({ ...user, rest: [now] }, now)[0].type, "Rest");
assert.equal(missions.length, 35);
for (const gear of ["None", "Band", "Chair", "Weights", "Wall"])
  for (const place of ["Home", "Gym", "Outdoors"])
    for (const length of [2, 5, 10, 20]) {
      const s = { ...user, place, gear };
      const ids = allowed(s);
      for (const reason of ["Ready", "Bored", "Low energy", "Returning"])
        assert(ids.includes(pick(s, reason, length)));
      for (const id of ids) {
        const blocks = routine(s, id, length);
        assert(blocks.every((b) => b.id === null || ids.includes(b.id)));
        assert.equal(
          blocks.reduce((n, b) => n + b.seconds, 0),
          length * 60,
        );
      }
    }
console.log(
  "Planner, comeback thresholds, activity constraints and timers passed",
);
execFileSync(process.execPath, ["pack-worker.cjs", "worker-entry.mjs"]);
const { default: worker } = await import("./worker-entry.mjs");
const sqlite = new DatabaseSync(":memory:");
sqlite.exec(fs.readFileSync("schema.sql", "utf8"));
const env = {
  DB: {
    prepare(q) {
      const st = sqlite.prepare(q);
      return {
        first: () => st.get(),
        bind: (...args) => ({ run: () => ({ meta: st.run(...args) }) }),
      };
    },
  },
};
const send = async (who, action, id, value, dates = []) => {
  const req = new Request("https://example.test/sync", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      profile: { name: who, weekly: who === "a" ? 2 : 4 },
      key: who.repeat(48),
      dates,
      action,
      id,
      value,
    }),
  });
  return (await worker.fetch(req, env)).json();
};
const code = (await send("a", "create", "Squad", "Team")).rooms[0].code;
await send("b", "join", code);
assert((await send("c", "invite", code, "x")).error);
const q = (
  await send("a", "challenge", code, { days: 7, title: "Test", target: 6 })
).rooms[0].quest;
assert.deepEqual(
  q.tasks.map((t) => t.assigned),
  [2, 4],
);
const next = await send("a", null, null, null, [day(), day()]);
assert.equal(next.rooms[0].quest.score, 1);
assert(!JSON.stringify(next).includes("baseline"));
assert.equal(
  (await worker.fetch(new Request("https://example.test/"), env)).status,
  200,
);
console.log(
  "Hosted adapter, migration, squad allocation and daily credit passed",
);
