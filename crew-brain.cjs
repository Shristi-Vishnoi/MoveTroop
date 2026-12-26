const DAY = 86400000;
const weekday = (t) => (new Date(t).getUTCDay() + 6) % 7;
function match(a, b) {
  const common = (a.slots || []).filter((x) => b.slots?.includes(x));
  const factors = [
    ["Activity", 20, a.pref === b.pref],
    ["Goal", 15, a.goal === b.goal],
    ...(a.place === "Gym" && b.place === "Gym" && a.focus && b.focus
      ? [
          ["Setting", 5, true],
          ["Gym focus", 5, a.focus === b.focus],
        ]
      : [["Setting", 10, a.place === b.place]]),
    ["Experience", 10, a.level === b.level],
    ["Personality", 10, a.vibe === b.vibe],
    ["Motivation", 10, a.support === b.support],
  ];
  const overlap =
    common.length /
    Math.max(1, new Set([...(a.slots || []), ...(b.slots || [])]).size);
  const slotScore = Math.round(25 * overlap * (a.time === b.time ? 1 : 0.4));
  const parts = factors.map(([label, w, same]) => ({
    label,
    max: w,
    points: same ? w : 0,
  }));
  parts.push({ label: "Schedule", max: 25, points: slotScore });
  return {
    score: parts.reduce((n, f) => n + f.points, 0),
    parts,
    common,
    time: a.time === b.time ? a.time : "",
  };
}
function eligible(p, start, days) {
  return Array.from({ length: days }, (_, i) => start + i * DAY).filter(
    (t) => !p.slots || p.slots.includes(weekday(t)),
  );
}
// Estimate weekly participation from completed days with a two-week preference prior.
function capacity(p, now, days) {
  const recent = p.dates.filter((d) => Date.parse(d) > now - 28 * DAY).length;
  const weeks = Math.min(
    4,
    Math.max(
      0,
      Math.floor(
        (now -
          Date.parse(
            p.dates.slice().sort()[0] || new Date(now).toISOString(),
          )) /
          (7 * DAY),
      ),
    ),
  );
  const estimate = Math.min(
    p.capacity || 3,
    ((p.capacity || 3) * 2 + recent) / (2 + weeks),
  );
  return Math.min(
    eligible(p, now, days).length,
    Math.max(1, Math.round((estimate * days) / 7)),
  );
}
function generate(r, members, now) {
  const days = members.some((p) => p.capacity < 3) ? 7 : 3;
  const duration = members.every((p) => capacity(p, now, days) > 0) ? days : 7;
  const target = Math.max(
    1,
    members.reduce((n, p) => n + capacity(p, now, duration), 0),
  );
  const common = members.every((p) => p.pref === members[0].pref);
  const theme = common ? members[0].pref : "Mixed movement";
  const title =
    theme +
    " · " +
    ["Forest relay", "Lake crossing", "Summit climb", "Camp lights"][
      (r.round || 0) % 4
    ];
  r.round = (r.round || 0) + 1;
  r.quest = {
    title,
    days: duration,
    target,
    auto: true,
    start: now,
    expires: now + duration * DAY,
    earned: {},
    baseline: Object.fromEntries(members.map((p) => [p.id, p.dates.slice()])),
  };
}
function coordinate(r, members, now) {
  const q = r.quest;
  if (!q) return null;
  const daysLeft = Math.max(0, Math.ceil((q.expires - now) / DAY));
  const score = members.reduce((n, p) => n + (q.earned?.[p.id] || 0), 0);
  const tasks = members.map((p) => {
    const earned = q.earned?.[p.id] || 0;
    const available = eligible(p, now, daysLeft).filter(
      (t) =>
        !p.dates.includes(new Date(t).toISOString().slice(0, 10)) &&
        !(t === now && p.off === new Date(now).toISOString().slice(0, 10)),
    );
    return {
      id: p.id,
      name: p.name,
      earned,
      assigned: 0,
      available,
      weight: capacity(p, now, 7) || 1,
      limit: Math.min(available.length, capacity(p, now, daysLeft)),
      activity: p.activity || p.pref,
      minutes: p.minutes || 5,
    };
  });
  const possible = tasks.reduce((n, t) => n + t.limit, 0);
  if (q.auto && daysLeft && score < q.target && !q.completed && possible) {
    q.target = Math.max(
      score + 1,
      Math.min(
        score + possible,
        members.reduce((n, p) => n + capacity(p, now, q.days), 0),
      ),
    );
  }
  if (score >= q.target && !q.completed) q.completed = now;
  const target = q.target;
  for (let i = score; i < target; i++) {
    const load = (t) => (t.assigned + t.earned) / t.weight;
    const next = tasks
      .filter((t) => t.assigned < (q.auto ? t.limit : t.available.length))
      .sort((a, b) => load(a) - load(b))[0];
    if (!next) break;
    next.assigned++;
  }
  const assigned = tasks.reduce((n, t) => n + t.assigned, 0);
  const joint = Array.from({ length: daysLeft }, (_, i) => now + i * DAY).find(
    (t) => tasks.every((m) => m.available.includes(t)),
  );
  const note =
    score >= target
      ? "Goal reached. Enjoy the rest of this round together."
      : !daysLeft
        ? "This round has ended. Start another whenever you like."
        : assigned + score < target
          ? "There are fewer shared openings than points left. Try a smaller goal or another round."
          : joint
            ? "Everyone has an opening on " +
              [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ][weekday(joint)] +
              ". Try a group check-in."
            : "Your schedules differ. Pass the relay on your own days.";
  return {
    title: q.title,
    auto: !!q.auto,
    target,
    score,
    daysLeft,
    note,
    round: q.start,
    tasks: tasks.map(({ weight, available, limit, ...task }) => task),
  };
}
module.exports = { match, generate, coordinate };
