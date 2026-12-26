export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function week(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - ((now.getDay() + 6) % 7) + i);
    return day(d);
  });
}
export function gap(log, now = day()) {
  return log.length
    ? Math.max(
        0,
        Math.round((Date.parse(now) - Date.parse(log.at(-1).day)) / 86400000) -
          1,
      )
    : 0;
}
export const missions = [
  [
    "Fresh air walk",
    "Walking",
    "Walk at a comfortable pace outside or around your room. Pause whenever you like.",
  ],
  [
    "Easy reset",
    "Mobility",
    "Sit comfortably. Relax your shoulders, slowly roll them back, then rest. Keep the range comfortable.",
  ],
  [
    "Move to a beat",
    "Dance",
    "Play a favourite track and step side to side at your own pace.",
  ],
  [
    "Indoor stroll",
    "Walking",
    "Find a clear path indoors. Walk slowly, turn gently and take breaks as needed.",
  ],
  [
    "Desk break",
    "Mobility",
    "Sit with both feet supported. Gently lift and lower your heels, pausing between rounds.",
  ],
  [
    "Freestyle flow",
    "Dance",
    "Choose a small movement you enjoy. Repeat it to your own rhythm and switch whenever you like.",
  ],
];
// Nearest-neighbour preference model: use the five most similar rated sessions.
// Hard constraints and a preference-based fallback handle sparse history.
export function suggest(s, reason, minutes, ids) {
  const candidates = missions
    .map((m, i) => i)
    .filter((i) => !ids || ids.includes(i))
    .filter((i) =>
      reason === "Low energy"
        ? missions[i][1] === "Mobility"
        : reason === "Bored"
          ? missions[i][1] !== s.pref
          : true,
    );
  const near = s.log
    .filter((x) => x.rating && candidates.includes(x.id))
    .reverse()
    .map((x) => ({
      ...x,
      dist: (x.reason === reason ? 0 : 2) + Math.abs(x.minutes - minutes) / 5,
    }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 5);
  function score(i) {
    return (
      (s.pref === missions[i][1] ? 1 : 0) -
      (s.log.at(-1)?.id === i ? 0.5 : 0) +
      near
        .filter((x) => x.id === i)
        .reduce((n, x) => n + (x.rating * 1.6) / (1 + x.dist), 0)
    );
  }
  return candidates.sort((a, b) => score(b) - score(a))[0];
}
