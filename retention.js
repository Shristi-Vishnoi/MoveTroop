import { day, missions } from "./logic";
import { pick, allowed } from "./planner";

// An on-device contextual bandit. Actions start with small, barrier-specific
// priors. Observed results from similar situations receive greater weight.
export const strategies = [
  {
    key: "short",
    title: "Quick win",
    reason: "Busy",
    copy: "Keep your favourite kind of movement, just for two minutes.",
  },
  {
    key: "easy",
    title: "Take it easy",
    reason: "Low energy",
    copy: "Ease into a gentle mobility break.",
  },
  {
    key: "new",
    title: "Change it up",
    reason: "Bored",
    copy: "Break the routine with a different activity.",
  },
];
export function optionsFor(s, context, now = day()) {
  const observations = (s.trials || []).filter((t) => t.result && t.day <= now);
  const prior = {
    short: "short",
    move: "short",
    swap: "new",
    light: "easy",
    steady: "short",
    energy: "easy",
    return: "easy",
  };
  return strategies
    .map((strategy) => {
      let yes = 1 + (strategy.key === (prior[context] || "short") ? 1.5 : 0),
        no = 1;
      const trials = observations.filter((t) => t.key === strategy.key);
      let followed = 0,
        eligible = 0;
      for (const t of trials) {
        const age = (Date.parse(now) - Date.parse(t.day)) / 86400000;
        const weight =
          (t.context === context ? 2 : 0.65) * Math.pow(0.5, age / 42);
        let reward =
          t.result === "done" ? (t.feedback === false ? 0.25 : 1) : 0;
        // Do not treat an unfinished follow-up period or a week of rest as a failure.
        if (age > 7 && t.result === "done") {
          const within = (d) => {
            const n = (Date.parse(d) - Date.parse(t.day)) / 86400000;
            return n >= 1 && n <= 7;
          };
          if (new Set(s.rest.filter(within)).size < 7) {
            const returned = s.log.some((l) => within(l.day));
            eligible++;
            if (returned) followed++;
            reward *= returned ? 1 : 0.5;
          }
        }
        yes += reward * weight;
        no += (1 - reward) * weight;
      }
      let id = pick(s, strategy.reason, 2);
      if (strategy.key === "new") {
        const avoid = s.log.at(-1)?.id;
        const alternative = allowed(s).find(
          (i) =>
            i !== avoid &&
            missions[i][1] !== s.pref &&
            missions[i][1] !== "Mobility",
        );
        if (
          alternative !== undefined &&
          (id === avoid || missions[id][1] === "Mobility")
        )
          id = alternative;
      }
      return {
        ...strategy,
        eligible,
        followed,
        id,
        score: yes / (yes + no),
        tries: trials.length,
        wins: trials.filter((x) => x.result === "done").length,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function intervention(s, advice, now = day()) {
  const trend = advice.trend;
  const active = s.log.some((x) => x.day === now);
  const blocked =
    active ||
    s.rest.includes(now) ||
    s.delays.includes(now) ||
    s.quiet === now ||
    s.coaching === false;
  const available = s.slots.includes(
    (new Date(now + "T12:00:00").getDay() + 6) % 7,
  );
  const reason = s.barrier?.day === now ? s.barrier.key : null;
  const context =
    reason ||
    (trend.priority !== "steady"
      ? trend.priority
      : advice.returning
        ? "return"
        : "steady");
  const show =
    !blocked &&
    (!!reason ||
      s.stops.includes(now) ||
      (available && (advice.signal || trend.overdue || advice.review)));
  const why = reason
    ? {
        energy: "You said your energy is low.",
        move: "Time is tight today.",
        swap: "You asked for a change.",
      }[reason]
    : trend.breaks
      ? "You stopped early " +
        trend.breaks +
        (trend.breaks === 1 ? " time" : " times") +
        " in the past week."
      : trend.postponed
        ? "You moved a session to another day."
        : trend.negative
          ? "You wanted to try something different."
          : trend.overdue
            ? "You usually move every " +
              trend.usualGap +
              (trend.usualGap === 1 ? " day" : " days") +
              ". This gap is a little longer."
            : advice.review
              ? "It’s been a while. Your previous progress is safe."
              : trend.previous > trend.recent
                ? "You’ve had fewer active days than last week."
                : "Your recent pattern suggests a smaller step might help.";
  return { show, context, why, options: optionsFor(s, context, now) };
}

// Only a started, explicitly selected intervention is counted. Rest, browsing,
// closing a tab or dismissing a card never count as a negative response here.
export function record(s, trial, result, today = day()) {
  if (!trial) return s.trials || [];
  return [...(s.trials || []), { ...trial, day: today, result }].slice(-100);
}
