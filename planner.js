import { day, week, missions, gap, suggest } from "./logic";
import { equipment } from "./training";
import { outlook } from "./insights";
export const defaults = {
  slots: [0, 1, 2, 3, 4, 5, 6],
  vibe: "Calm",
  support: "Cheers",
  adapt: true,
  animal: "Fox",
  color: "Lime",
  pin: "Sprout",
  level: "New",
  place: "Home",
  gymTime: 45,
  focus: "Balanced",
  gear: "None",
  length: 5,
  stops: [],
  delays: [],
  slot: 0,
};
export const extras = [
  [
    "Wall press",
    "Strength",
    "Stand a step from a stable wall. With palms on the wall, bend your elbows a little, then press away.",
    "Wall",
  ],
  [
    "Chair rise",
    "Strength",
    "Use a sturdy chair against a wall. Stand up slowly, using your hands for support as needed, then sit gently.",
    "Chair",
  ],
  [
    "Standing heel lift",
    "Strength",
    "Stand comfortably near support. Lift your heels a little and lower them slowly.",
  ],
  [
    "Gentle fist squeeze",
    "Strength",
    "Make a soft fist, release and spread your fingers. Keep your wrists comfortable.",
  ],
  [
    "Light curls",
    "Strength",
    "Hold light weights at your sides. Bend your elbows slowly and lower with control.",
    "Weights",
  ],
  [
    "Shoulder glide",
    "Mobility",
    "Relax your arms. Gently draw your shoulder blades back and release.",
  ],
  [
    "Wrist circles",
    "Mobility",
    "With relaxed hands, make small circles in both directions.",
  ],
  [
    "Side reach",
    "Mobility",
    "Reach one hand comfortably to the side and return. Switch sides.",
  ],
  [
    "Toe taps",
    "Cardio",
    "Alternate tapping each foot just ahead of you. Keep an easy pace.",
  ],
  [
    "Side steps",
    "Cardio",
    "Take a small step sideways and bring the other foot across. Reverse direction.",
  ],
  [
    "Easy march",
    "Cardio",
    "Stand tall and gently march in place. Keep each step small.",
  ],
  [
    "Step and clap",
    "Dance",
    "Step to one side and clap, then repeat to the other side. Choose your own tempo.",
  ],
  [
    "Rhythm taps",
    "Dance",
    "Tap alternate feet to a favourite beat. Let your arms swing gently.",
  ],
  [
    "Trail stroll",
    "Walking",
    "Choose a clear, flat outdoor path. Walk at a pace you can easily talk at.",
    "Outdoors",
  ],
  [
    "Gym lap",
    "Walking",
    "Walk a short loop in a clear gym aisle, away from moving equipment.",
    "Gym",
  ],
  [
    "Slow walk",
    "Walking",
    "Choose a clear route and take relaxed steps. Keep your shoulders loose.",
  ],
  [
    "Arm sweep",
    "Mobility",
    "Gently swing your arms forward and back within a comfortable range.",
  ],
  [
    "Band pull",
    "Strength",
    "Hold a light resistance band in front of you with slack. Pull gently apart, then release slowly.",
    "Band",
  ],
  [
    "Balance shift",
    "Strength",
    "Keep both feet down and slowly shift your weight from side to side near support.",
  ],
  [
    "Heel taps",
    "Cardio",
    "Tap one heel ahead, then switch. Keep your knees soft.",
  ],
];
if (missions.length === 6) missions.push(...extras, ...equipment);
export function allowed(s) {
  return missions
    .map((m, i) => i)
    .filter((i) => {
      if (i >= 26 && i <= 31) return false; // machine work is logged by set, never assigned by the movement timer
      const need = missions[i][3];
      if (i === 1 || i === 4) return s.gear === "Chair";
      if (i === 3) return !["Outdoors", "Anywhere"].includes(s.place);
      if (i === 19) return ["Anywhere", "Outdoors"].includes(s.place);
      return !need || need === s.gear || need === s.place;
    });
}
export function dateShift(d, n) {
  let x = new Date(d + "T12:00:00");
  x.setDate(x.getDate() + n);
  return day(x);
}
export function coach(s, now = day()) {
  const missed = gap(s.log, now),
    recent = (d) => d >= dateShift(now, -6) && d <= now;
  const events = s.stops.filter(recent),
    moved = s.delays.filter(recent);
  const done = s.log.filter((x) => recent(x.day)),
    active = done.some((x) => x.day === now);
  const returning = missed > 0;
  const longer = missed >= 15,
    review = longer && s.reviewed !== now;
  const prior = (s.stops.length + 1) / (s.stops.length + s.log.length + 3);
  const pressure =
    (events.length + 2 * prior) / (events.length + done.length + 2);
  const trend = outlook(s, now);
  const signal =
    s.coaching !== false &&
    !active &&
    !s.rest.includes(now) &&
    (trend.strained ||
      s.stops.includes(now) ||
      events.length >= 2 ||
      moved.length >= 2 ||
      (events.length && pressure > 0.53) ||
      done.filter((l) => l.rating < 0).length >= 2);
  let message = review
    ? "A fresh start. Check your preferences before picking a short session."
    : missed >= 8
      ? "Start with two minutes. Your first three sessions stay short."
      : missed >= 4
        ? "Try a two-minute return, then an easy follow-up."
        : returning
          ? "A short return is enough. Nothing to catch up on."
          : signal
            ? events.length
              ? "Some sessions ended early. Try a shorter version or take today off."
              : moved.length
                ? "Busy week? Your next session can fit into two minutes."
                : trend.insight
            : "";
  const previous = s.log.findLastIndex((x) => x.ramp);
  const remaining = returning
    ? missed >= 8
      ? 3
      : missed >= 4
        ? 2
        : 1
    : previous < 0
      ? 0
      : Math.max(
          0,
          s.log[previous].ramp -
            new Set(s.log.slice(previous).map((x) => x.day)).size,
        );
  const length =
    returning || signal ? 2 : remaining ? Math.min(5, s.length) : s.length;
  return {
    trend,
    signal,
    remaining,
    review,
    message,
    length,
    returning,
    ramp: remaining,
  };
}
export function plan(s, now = day()) {
  const info = coach(s, now),
    dates = week(new Date(now + "T12:00:00")),
    done = new Set(s.log.map((x) => x.day));
  const free = dates.filter(
    (d) =>
      d >= now &&
      s.slots.includes(dates.indexOf(d)) &&
      !done.has(d) &&
      !s.rest.includes(d) &&
      !s.delays.includes(d),
  );
  const due = Math.min(
    free.length,
    Math.max(0, info.trend.target - dates.filter((d) => done.has(d)).length),
  );
  const chosen = Array.from(
    { length: due },
    (_, i) => free[Math.floor((i * free.length) / due)],
  );
  return dates.map((d) => {
    let pos = chosen.indexOf(d),
      recovery = pos >= 0 && pos < info.remaining;
    const length =
      pos === 0
        ? info.length
        : recovery || info.trend.lighter
          ? Math.min(5, s.length)
          : s.length;
    const focus =
      pos === 0
        ? s.pref
        : (s.goal === "Build strength"
            ? ["Strength", "Mobility", "Strength"]
            : ["Walking", "Mobility", s.pref, "Cardio"])[
            Math.max(0, pos - 1) % (s.goal === "Build strength" ? 3 : 4)
          ];
    const id = pick(
      { ...s, pref: focus },
      recovery ? "Returning" : "Ready",
      length,
    );
    return {
      d,
      id,
      length,
      type: done.has(d)
        ? "Done"
        : s.rest.includes(d)
          ? "Rest"
          : s.delays.includes(d)
            ? "Moved"
            : pos < 0
              ? "Open"
              : "Planned",
    };
  });
}
export function pick(s, reason, length) {
  const ids = allowed(s),
    easy = ["Low energy", "Returning"].includes(reason);
  const ranked = suggest(s, reason, length, ids);
  if (easy && missions[ranked][1] !== "Mobility")
    return ids.find((i) => missions[i][1] === "Mobility");
  return ranked;
}
export function routine(s, id, minutes) {
  const ids = allowed(s),
    type = missions[id][1];
  const light = ids.filter((i) => missions[i][1] === "Mobility" && i !== id);
  const related = ids.filter((i) => missions[i][1] === type && i !== id);
  const count = minutes <= 2 ? 2 : minutes <= 5 ? 4 : minutes <= 10 ? 6 : 10;
  const steps = Array.from({ length: count }, (_, i) =>
    i === count - 1
      ? light.at(-1)
      : i === 0 && count > 2
        ? light[0]
        : i === (count === 2 ? 0 : 1)
          ? id
          : (related[(i - 2) % related.length] ?? id),
  );
  const span = (minutes * 60) / count,
    pause = Math.min(
      span / 3,
      s.level === "New" ? 20 : s.level === "Regular" ? 10 : 15,
    );
  return steps.flatMap((id, i) => [
    { id, seconds: span - pause, step: i + 1 },
    { id: null, seconds: pause, step: i + 1 },
  ]);
}
export function stage(blocks, elapsed) {
  for (let b of blocks) {
    if (elapsed < b.seconds)
      return { ...b, remaining: Math.ceil(b.seconds - elapsed) };
    elapsed -= b.seconds;
  }
  return { ...blocks.at(-1), remaining: 0 };
}
