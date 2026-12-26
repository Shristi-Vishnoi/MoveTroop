import React from "react";
import {
  LockKeyhole,
  Pencil,
  Flag,
  CalendarDays,
  Dumbbell,
} from "lucide-react";

const fields = [
  ["age", "Age", "years", 1, 120],
  ["height", "Height", "cm", 30, 300],
  ["weight", "Weight", "kg", 1, 700],
];
const sections = [
  [
    "About me",
    [
      ["displayName", "First name", "text"],
      [
        "gender",
        "Gender",
        ["Woman", "Man", "Non-binary", "Self-described", "Prefer not to say"],
      ],
      ["pronouns", "Pronouns", "text"],
      [
        "activityLevel",
        "Typical day",
        [
          "Mostly seated",
          "Lightly active",
          "Moderately active",
          "Very active",
          "Physically demanding work",
        ],
      ],
    ],
  ],
  [
    "Goals & measurements",
    [
      [
        "objective",
        "Fitness priority",
        [
          "Stay consistent",
          "Gain muscle",
          "Improve endurance",
          "Lose weight",
          "Gain weight",
          "Maintain weight",
          "Build strength",
          "Improve mobility",
          "Feel more energetic",
          "Return after a break",
        ],
      ],
      ["milestone", "Next milestone", "text"],
      ["reviewDate", "Check-in date", "date"],
      ["startWeight", "Starting weight", "kg", 1, 700],
      ["targetWeight", "Target weight", "kg", 1, 700],
      ["waistSize", "Waist", "cm", 1, 400],
      ["hipSize", "Hips", "cm", 1, 400],
      ["chestSize", "Chest", "cm", 1, 400],
      ["bodyFat", "Body fat", "%", 0, 100],
    ],
  ],
  [
    "Daily targets & nutrition",
    [
      ["stepsGoal", "Daily steps", "steps", 1, 999999],
      ["activeGoal", "Active minutes", "min", 1, 1440],
      ["sleepGoal", "Sleep", "hours", 0, 24],
      ["waterGoal", "Water", "litres", 0, 99],
      [
        "dietStyle",
        "Food preference",
        [
          "No preference",
          "Vegetarian",
          "Vegan",
          "Eggetarian",
          "Non-vegetarian",
          "Pescatarian",
          "Other",
        ],
      ],
      ["foodNotes", "Food preferences or restrictions", "text"],
    ],
  ],
  [
    "Training & recovery",
    [
      [
        "pacePreference",
        "Preferred intensity",
        ["Gentle", "Moderate", "Challenging", "Varies by day"],
      ],
      [
        "trainingStyle",
        "Workout company",
        ["Solo", "Buddy", "Squad", "Flexible"],
      ],
      [
        "usualBarrier",
        "Biggest obstacle",
        [
          "Limited time",
          "Low energy",
          "Low motivation",
          "Gym confidence",
          "Equipment access",
          "Changing schedule",
          "Other",
        ],
      ],
      ["backupIdea", "My backup plan", "text"],
      ["limits", "Injuries, movement limits or exercises to avoid", "text"],
      ["recoveryNotes", "Rest and recovery preferences", "text"],
    ],
  ],
];
const extras = sections.flatMap(([, items]) => items);
const integer = (k) => ["age", "stepsGoal", "activeGoal"].includes(k);
function ExtraFields({ draft, bind }) {
  return (
    <div className="moreFields">
      <p>
        Private notes and personal targets only. These entries do not change
        exercise selection or track daily activity automatically.
      </p>
      {sections.map(([title, items]) => (
        <details key={title}>
          <summary>
            {title}
            <span>
              {items.filter(([k]) => draft[k]).length}/{items.length}
            </span>
          </summary>
          {items.map(([key, label, type, min, max]) => {
            const err =
              min !== undefined && issue(key, draft[key], type, min, max);
            return (
              <label key={key}>
                {label}
                {min !== undefined ? " (" + type + ")" : ""}
                {Array.isArray(type) ? (
                  <select {...bind(key)} aria-label={label}>
                    <option value="">Not set</option>
                    {type.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                ) : min !== undefined ? (
                  <input
                    {...bind(key)}
                    inputMode={integer(key) ? "numeric" : "decimal"}
                    aria-invalid={!!err}
                  />
                ) : (
                  <input {...bind(key)} type={type} maxLength={100} />
                )}
                {err && <small role="alert">{err}</small>}
              </label>
            );
          })}
        </details>
      ))}
    </div>
  );
}
function Details({ s }) {
  const items = extras.filter(([key]) => s[key]);
  if (!items.length) return null;
  return (
    <details className="privateDetails">
      <summary>My details & targets</summary>
      {sections.map(
        ([heading, rows]) =>
          rows.some(([key]) => s[key]) && (
            <div key={heading}>
              <h3>{heading}</h3>
              {rows
                .filter(([k]) => s[k])
                .map(([key, label, type, min]) => (
                  <div className="fieldrow" key={key}>
                    <p>{label}</p>
                    <b>
                      {s[key]}
                      {min !== undefined ? " " + type : ""}
                    </b>
                  </div>
                ))}
            </div>
          ),
      )}
      <p>For your reference. These notes do not filter workouts.</p>
    </details>
  );
}

function issue(key, value, unit, min, max) {
  if (!value) return "";
  if (!(integer(key) ? /^\d{1,6}$/ : /^\d{1,4}([.,]\d{1,2})?$/).test(value))
    return key === "age"
      ? "Use whole years."
      : integer(key)
        ? "Use a whole number."
        : "Use a number with up to two decimals.";
  const n = Number(value.replace(",", "."));
  return n < min || n > max
    ? "Enter " + min + "–" + max + " " + unit + "."
    : "";
}
export function readProfile(d) {
  const numbers = [...fields, ...extras.filter((x) => x.length === 5)];
  const invalid = numbers.find(([key, , unit, min, max]) =>
    issue(key, d[key], unit, min, max),
  );
  if (invalid || !d.name.trim()) {
    const bad = document.getElementById(
      "personal-" + (!d.name.trim() ? "name" : invalid[0]),
    );
    const group = bad?.closest("details");
    if (group) group.open = true;
    bad?.focus();
    return null;
  }
  const patch = {
    name: d.name.trim(),
    why: (d.why || "").trim(),
    profileReady: true,
  };
  for (const [key] of extras) patch[key] = (d[key] || "").trim();
  for (const [key] of numbers)
    patch[key] = d[key] ? String(Number(d[key].replace(",", "."))) : "";
  return patch;
}
export function PersonalFields({ draft, setDraft }) {
  const bind = (key) => ({
    id: "personal-" + key,
    value: draft[key] ?? "",
    onChange: (e) => setDraft({ ...draft, [key]: e.target.value }),
  });
  return (
    <div className="personal editor">
      <label>
        Username
        <input
          {...bind("name")}
          autoComplete="off"
          maxLength={24}
          placeholder="Choose a username"
          aria-label="Username"
        />
      </label>
      {!draft.name.trim() && (
        <small role="alert">Choose a username or use Mover.</small>
      )}
      <p>Your crew and buddy matches see this name. A nickname is fine.</p>
      <div className="lockline">
        <LockKeyhole size={14} /> Private · optional
      </div>
      <div className="measures">
        {fields.map(([key, label, unit, min, max]) => {
          const error = issue(key, draft[key], unit, min, max);
          return (
            <label key={key}>
              {label}
              <span className="measure">
                <input
                  {...bind(key)}
                  aria-label={label}
                  aria-invalid={!!error}
                  aria-describedby={"unit-" + key}
                  inputMode={key === "age" ? "numeric" : "decimal"}
                  placeholder="—"
                />
                <span id={"unit-" + key}>{unit}</span>
              </span>
              {error && <small role="alert">{error}</small>}
            </label>
          );
        })}
      </div>
      <label>
        What keeps you moving?
        <textarea
          {...bind("why")}
          rows={2}
          maxLength={120}
          placeholder="I want more energy after work."
        />
      </label>
      <ExtraFields draft={draft} bind={bind} />
      <p>
        Everything below your username stays in this browser. Clear a field and
        save to remove it.
      </p>
    </div>
  );
}
export function ProfileCard({ s, edit, Portrait, routine }) {
  return (
    <div className="personal">
      <section className="identity">
        <div className="who">
          <Portrait user={s} size={72} />
          <div>
            <span className="eyebrow">MOVETROOP</span>
            <h1>{s.name}</h1>
            <p>{s.goal}</p>
          </div>
        </div>
        <button className="editme" onClick={edit}>
          <Pencil size={15} />
          {s.profileReady ? "Edit profile" : "Set up profile"}
        </button>
      </section>
      <section className="private">
        <div className="lockline">
          <LockKeyhole size={14} /> Only in this browser
        </div>
        <div className="measures">
          {fields.map(([key, label, unit]) => (
            <div key={key}>
              <p>{label}</p>
              <strong>{s[key] || "—"}</strong> <span>{unit}</span>
            </div>
          ))}
        </div>
        {s.why && (
          <div className="mywhy">
            <Flag size={15} />
            <div>
              <b>Why I move</b>
              <p>{s.why}</p>
            </div>
          </div>
        )}
        <Details s={s} />
      </section>
      <section className="personalPlan">
        <div>
          <b>My routine</b>
          <button onClick={routine}>Edit routine</button>
        </div>
        <p>
          <Dumbbell size={17} />
          {s.place} · {s.place === "Gym" ? s.focus : s.pref} ·{" "}
          {s.place === "Gym" ? s.gymTime : s.length} min
        </p>
        <p>
          <CalendarDays size={17} />
          {s.weekly} {s.weekly === 1 ? "day" : "days"} a week · {s.time}
        </p>
        <p>
          Experience · {s.level === "Some" ? "Some experience" : s.level} ·
          Equipment · {s.gear}
        </p>
        <p>
          {s.slots
            .map((i) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i])
            .join(" · ")}
        </p>
        <p>
          {s.vibe} · {s.support} · {s.tone || "English"}
        </p>
      </section>
    </div>
  );
}
