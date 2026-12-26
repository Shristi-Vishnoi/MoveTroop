import { day, week } from "./logic";
// Fit regularized logistic regression to dated activity signals on this device.
// Label = no completion on any of the following seven days. Never train on incomplete windows.
export function outlook(s, now = day()) {
  const epoch = (d) => Math.floor(Date.parse(d) / 86400000),
    today = epoch(now);
  const history = new Map();
  const add = (date, kind, entry) => {
    const key = epoch(date);
    if (key > today || key < today - 120) return;
    const row = history.get(key) || {
      done: 0,
      stop: 0,
      move: 0,
      dislike: 0,
      rest: 0,
    };
    row[kind]++;
    if (entry?.rating < 0) row.dislike++;
    history.set(key, row);
  };
  s.log.forEach((l) => add(l.day, "done", l));
  s.stops.forEach((d) => add(d, "stop"));
  s.delays.forEach((d) => add(d, "move"));
  s.rest.forEach((d) => add(d, "rest"));
  const active = (i) => !!history.get(i)?.done;
  function sample(t) {
    let recent = 0,
      previous = 0,
      breaks = 0,
      postponed = 0,
      negative = 0,
      idle = 0,
      found = false;
    for (let j = 0; j < 14; j++) {
      const r = history.get(t - j);
      if (j >= 7) {
        if (r?.done) previous++;
        continue;
      }
      if (r?.done) {
        found = true;
        recent++;
      }
      if (!found && !r?.rest) idle++;
      breaks += r?.stop || 0;
      postponed += r?.move || 0;
      negative += r?.dislike || 0;
    }
    return {
      recent,
      previous,
      breaks,
      postponed,
      negative,
      idle,
      x: [
        1,
        idle / 7,
        Math.min(1, breaks / 2),
        postponed / 7,
        negative / 7,
        (previous - recent) / 7,
        recent / 7,
      ],
    };
  }
  const first = Math.min(...history.keys()),
    rows = [];
  // Today's outcome isn't known until midnight. Ignore planned rest windows.
  for (let i = first; i < today - 7; i++) {
    if (history.get(i)?.rest) continue;
    let label = 1;
    let rests = 0;
    for (let j = 1; j <= 7; j++) {
      if (active(i + j)) label = 0;
      if (history.get(i + j)?.rest) rests++;
    }
    if (rests === 7) continue;
    rows.push([sample(i).x, label]);
  }
  const cur = sample(today),
    learned =
      rows.length >= 14 && rows.some((r) => r[1]) && rows.some((r) => !r[1]);
  const weights = [-2.2, 1.6, 1.3, 1.1, 0.5, 1.2, -0.5];
  const prob = (x) =>
    1 / (1 + Math.exp(-x.reduce((sum, v, i) => sum + v * weights[i], 0)));
  if (learned)
    for (let e = 0; e < 35; e++)
      for (const [x, y] of rows) {
        const error = y - prob(x);
        weights.forEach(
          (w, i) => (weights[i] += 0.06 * (error * x[i] - 0.006 * w)),
        );
      }
  const slowing = cur.previous > cur.recent + 1 && cur.recent < s.weekly;
  const intervals = [...new Set(s.log.map((l) => epoch(l.day)))]
    .sort((a, b) => a - b)
    .slice(-12);
  const gaps = intervals
    .slice(1)
    .map((n, i) => n - intervals[i])
    .sort((a, b) => a - b);
  const usualGap = gaps.length >= 3 ? gaps[Math.floor(gaps.length / 2)] : null;
  const overdue = !!usualGap && cur.idle > usualGap && cur.recent < s.weekly;
  const strained =
    cur.breaks >= 2 ||
    cur.postponed >= 2 ||
    cur.negative >= 2 ||
    slowing ||
    overdue ||
    ((learned || history.size >= 3) && prob(cur.x) > 0.55);
  const rested = s.rest.includes(now),
    priority = cur.breaks
      ? "short"
      : cur.postponed
        ? "move"
        : cur.negative
          ? "swap"
          : slowing || overdue
            ? "light"
            : "steady";
  const insight = rested
    ? "Today is set aside for rest."
    : cur.breaks
      ? "You ended " +
        cur.breaks +
        " session" +
        (cur.breaks === 1 ? "" : "s") +
        " early this week. Try two minutes."
      : cur.postponed
        ? "You moved " +
          cur.postponed +
          " session" +
          (cur.postponed === 1 ? "" : "s") +
          ". Try a different day."
        : cur.negative
          ? "You wanted something different. Try another activity."
          : slowing
            ? "Your pace has slowed since last week. Leave room for rest."
            : strained
              ? "A short session could make your next start easier."
              : "Keep a pace that fits your week.";
  const lighter = !!(s.adapt && s.coaching !== false && !rested && strained);
  const count = week(new Date(now + "T12:00:00")).filter((d) =>
    active(epoch(d)),
  ).length;
  const target = lighter
    ? Math.min(s.weekly, Math.max(count, 1, s.weekly - 1))
    : s.weekly;
  const times = s.log
    .slice(-20)
    .filter((l) => l.hour !== undefined)
    .map((l) =>
      l.hour < 12 ? "Morning" : l.hour < 17 ? "Afternoon" : "Evening",
    );
  const best =
    times.length >= 3
      ? times
          .slice()
          .sort(
            (a, b) =>
              times.filter((x) => x === b).length -
              times.filter((x) => x === a).length,
          )[0]
      : null;
  return {
    ...cur,
    usualGap,
    overdue,
    forecastBand: learned
      ? prob(cur.x) > 0.55
        ? "Elevated"
        : prob(cur.x) > 0.3
          ? "Watch"
          : "Low"
      : null,
    learned,
    priority,
    insight,
    strained,
    lighter,
    target,
    best,
    count,
    forecast: rested
      ? "Rest day"
      : strained
        ? "Extra support"
        : history.size < 3
          ? "Learning your routine"
          : "Steady pace",
    windows: rows.length,
  };
}
export const prizes = [
  ["Sprout", 0],
  ["Ember", 1],
  ["Crystal", 3],
  ["Crown", 6],
  ["Comet", 10],
  ["Aurora", 15],
];
export function surprise(s, ids, today = day()) {
  const seed = today + s.key;
  const n = [...seed].reduce(
    (n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0,
    0,
  );
  const pool = ids.filter(
    (i) => i !== s.log.findLast((x) => x.day < today)?.id,
  );
  return pool[n % pool.length];
}
