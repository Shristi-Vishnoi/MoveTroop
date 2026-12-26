import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import apply from "./crew.cjs";
import brain from "./crew-brain.cjs";

const script = buildSync({
  stdin: {
    contents:
      "export * from './rewards'; export * from './planner';export * from './insights';export * from './retention'",
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  format: "esm",
});
const {
  wallet,equip,defaults,
  outlook,
  plan,
  dateShift,
  surprise,
  intervention,
  coach,
  record,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(script.outputFiles[0].contents).toString("base64")
);
const now = "2026-12-21";
const starter={log:[{day:now,id:0,minutes:2}]}
assert.equal(wallet(starter).balance,25)
assert.equal(wallet({log:[...starter.log,...starter.log]}).balance,25)
assert.equal(equip(starter,'Sunset'),starter)
assert.equal(wallet(equip(equip(starter,'Gold'),'Gold')).balance,0)
const veteran={rhythm:true,log:Array.from({length:30},(_,i)=>({day:dateShift(now,-i),id:i%26,minutes:5,comeback:i===10}))}
assert.equal(wallet(veteran).earned.length,12)
const base = {
  ...defaults,
  weekly: 4,
  log: [],
  rest: [],
  pref: "Walking",
  key: "test",
};
assert(!outlook(base, now).learned);
const help = (s) => intervention(s, coach(s, now), now);
assert(!help(base).show);
const tired = { ...base, barrier: { day: now, key: "energy" } };
assert.equal(help(tired).options[0].key, "easy");
const trial = { key: "easy", context: "energy" };
const interrupted = { ...tired, trials: record(tired, trial, "stopped", now) };
assert.notEqual(help(interrupted).options[0].key, "easy");
const returned = {
  ...interrupted,
  trials: record(interrupted, trial, "done", now),
};
assert.equal(help(returned).options[0].key, "easy");
const past = {
  ...base,
  trials: [{ ...trial, result: "done", day: dateShift(now, -8) }],
};
const easy = (s) => help(s).options.find((x) => x.key === "easy");
const followed = { ...past, log: [{ day: dateShift(now, -3) }] };
assert.equal(easy(followed).followed, 1);
assert(easy(followed).score > easy(past).score);
assert.equal(
  easy({
    ...past,
    rest: [-7, -6, -5, -4, -3, -2, -1].map((i) => dateShift(now, i)),
  }).eligible,
  0,
);
for (const state of [
  { rest: [now] },
  { coaching: false },
  { quiet: now },
  { log: [{ day: now }] },
  { delays: [now] },
]) {
  assert.equal(help({ ...tired, ...state }).show, false);
}
const regular = {
  ...base,
  log: [-14, -12, -10, -8, -6].map((i) => ({ day: dateShift(now, i) })),
};
assert.equal(outlook(regular, now).usualGap, 2);
assert(help(regular).show);
assert.equal(outlook({ ...base, stops: [dateShift(now, -7)] }, now).windows, 0);
assert.equal(
  outlook(
    {
      ...base,
      stops: [dateShift(now, -8)],
      rest: [-7, -6, -5, -4, -3, -2, -1].map((i) => dateShift(now, i)),
    },
    now,
  ).windows,
  0,
);
const history = {
  ...base,
  stops: [now, now],
  log: [-40, -38, -36, -25, -22, -15, -9, -7].map((i) => ({
    day: dateShift(now, i),
    id: 0,
    hour: 9,
  })),
};
const o = outlook(history, now);
assert(o.learned && o.lighter && o.target === 3 && o.best === "Morning");
assert.equal(outlook({ ...history, adapt: false }, now).target, 4);
assert.equal(outlook({ ...history, rest: [now] }, now).target, 4);
assert.deepEqual(
  plan({ ...base, slots: [1, 3] }, now)
    .filter((d) => d.type === "Planned")
    .map((d) => d.d),
  ["2026-12-22", "2026-12-24"],
);
assert.equal(surprise(base, [1, 2, 3], now), surprise(base, [1, 2, 3], now));
const user = {
  pref: "Walking",
  time: "Morning",
  level: "New",
  place: "Gym",
  support: "Cheers",
  goal: "Active",
  vibe: "Calm",
  slots: [1, 2],
  weekly: 2,
  length: 5,
};
assert.equal(brain.match(user, user).score, 100);
assert.equal(
  brain.match(user, { ...user, time: "Evening", slots: [3, 5] }).score,
  75,
);
const db = { rooms: {}, people: {} };
let i = 0;
const call = (k, action, id, value, p = {}) =>
  apply(
    db,
    {
      key: k.repeat(48),
      profile: { ...user, ...p, name: k },
      action,
      id,
      value,
    },
    () => String(++i),
  );
const r = call("a", "create", "Squad", "Test").rooms[0];
assert(r.quest.auto);
const joined = call("b", "join", r.code, null, {
  weekly: 4,
  slots: [0, 1, 2, 3, 4, 5, 6],
});
assert(joined.rooms[0].quest.tasks.length === 2);
assert(!JSON.stringify(joined).includes("baseline"));
const previous = db.rooms[r.code].round;
db.rooms[r.code].quest.expires = Date.now() - 1;
call("a");
assert.equal(db.rooms[r.code].round, previous + 1);
call("a", "challenge", r.code, { title: "My own", days: 7, target: 2 });
assert(!call("b").rooms[0].quest.auto);
assert(call("a", "automatic", r.code).rooms[0].quest.auto);
assert.throws(() => call("c", "automatic", r.code));
call("a", "list", "", true);
const b = call("b").buddies[0];
assert.equal(b.fit.score, 100);
assert(!b.slots && !b.dates && !b.support);
console.log(
  "Personal model, scheduling, surprise, private matching, automatic renewal and custom overrides passed",
);

