import React, { useState, useEffect } from "react";
import { missions, day } from "./logic";
import { groups, swaps, validSet, historyFor, confidence } from "./training";
import { Dumbbell, Check, ArrowLeft, Timer, RotateCcw } from "lucide-react";

const quantity = (n, word) => n + " " + word + (n === 1 ? "" : "s");
function substitutes(id, gear) {
  const choices = swaps[id] || [];
  const available = choices.filter(
    (n) => !missions[n][3] || missions[n][3] === gear,
  );
  if (!available.some((n) => !missions[n][3]))
    available.push(id === 11 ? 22 : 11);
  return available;
}
export function Progress({ log }) {
  const ids = [
    ...new Set(
      log
        .slice()
        .reverse()
        .flatMap((x) => (x.sets || []).map((y) => y.id)),
    ),
  ];
  return (
    <div className="gym">
      <h1>Strength log</h1>
      <p>
        Compare the same exercise and equipment. A personal best is your highest
        recorded load, not a recommended next weight.
      </p>
      {!ids.length && (
        <section>
          Your first logged set will appear here after you finish a workout.
        </section>
      )}
      {ids.map((id) => {
        const sessions = historyFor(log, id),
          last = sessions.at(-1),
          prev = sessions.at(-2),
          max = Math.max(...sessions.map((l) => l.best));
        return (
          <section key={id}>
            <h2>{missions[id][0]}</h2>
            <div className="line">
              <b>{max ? max + " kg best" : "Bodyweight"}</b>
              <small>{quantity(sessions.length, "session")}</small>
            </div>
            <p>
              Last session · {quantity(last.sets.length, "set")} ·{" "}
              {quantity(last.reps, "rep")}
              {last.volume
                ? " · " + Number(last.volume.toFixed(2)) + " kg total lifted"
                : ""}
            </p>
            {prev && (
              <div className="highlight">
                Since last time · {Number((last.best - prev.best).toFixed(2))}{" "}
                kg change in top load · {last.reps - prev.reps} rep change
              </div>
            )}
            <details>
              <summary>All sets</summary>
              {sessions
                .slice()
                .reverse()
                .map((row, i) => (
                  <p key={i}>
                    {row.day} ·{" "}
                    {row.sets
                      .map((x) => x.reps + " × " + x.kg + " kg")
                      .join(" / ")}
                  </p>
                ))}
            </details>
          </section>
        );
      })}
    </div>
  );
}
export function Gym({ s, update, finish, go, Demo, backup, buddies }) {
  const g = s.gymDraft;
  const [gear, chooseGear] = useState(s.gear || "None");
  const [reps, setReps] = useState(""),
    [kg, setKg] = useState(""),
    [swap, setSwap] = useState(false),
    [clock, tick] = useState(Date.now()),
    [error, fail] = useState(""),
    [close, ask] = useState(false);
  const edit = (patch) => update({ gymDraft: { ...g, ...patch } });
  const index = g.index,
    id = g.ids[index],
    exercise = missions[id],
    prior = historyFor(s.log, id).at(-1);
  const remaining = Math.max(0, Math.ceil((g.until - clock) / 1000)) || 0;
  useEffect(() => {
    if (!remaining) return;
    const h = setInterval(() => tick(Date.now()), 400);
    return () => clearInterval(h);
  }, [remaining > 0, g.until]);
  const rounds = g.sets.filter((r) => r.slot === index).length;
  const change = (i, newId) => {
    const ids = g.ids.slice();
    if (newId !== undefined) ids[i] = newId;
    edit({ ids, index: i });
    setReps("");
    setKg("");
    setSwap(false);
    fail("");
  };
  const save = () => {
    if (!validSet(reps, kg)) {
      fail("Enter reps from 1 to 999 and a load in kg. Use 0 for bodyweight.");
      return;
    }
    const now = Date.now();
    tick(now);
    edit({
      started: g.started || now,
      sets: [
        ...g.sets,
        { slot: index, id, reps: Number(reps), kg: Number(kg) },
      ],
      until: now + g.rest * 1000,
    });
    fail("");
    setReps("");
  };
  const total = g.ids.length;
  return (
    <div className="gym">
      <div className="line">
        <button onClick={() => go("Today")}>
          <ArrowLeft size={16} /> Save & exit
        </button>
        <b>{g.length} min plan</b>
      </div>
      <h1>{g.focus} session</h1>
      <p>Choose your pace. Log only completed sets. Stop if anything hurts.</p>
      <div className="choices">
        {g.ids.map((n, i) => (
          <button key={i} aria-pressed={i === index} onClick={() => change(i)}>
            {g.sets.some((v) => v.slot === i) && <Check size={14} />}
            {i + 1}. {missions[n][0]}
          </button>
        ))}
      </div>
      <section>
        <div className="line">
          <b>
            Exercise {index + 1} / {total}
          </b>
          <small>
            {rounds} of {g.rounds} planned {g.rounds === 1 ? "set" : "sets"}
          </small>
        </div>
        <h2>{exercise[0]}</h2>
        <Demo id={id} key={id} />
        <p>{exercise[2]}</p>
        <button onClick={() => setSwap(!swap)}>Equipment busy? Swap</button>
        {swap && (
          <div className="choices">
            <label>
              Available for this swap
              <select
                style={{
                  display: "block",
                  width: "100%",
                  padding: 10,
                  borderRadius: 10,
                  marginTop: 6,
                }}
                value={gear}
                onChange={(e) => chooseGear(e.target.value)}
              >
                {["None", "Band", "Weights", "Wall", "Chair", "Gym"].map(
                  (x) => (
                    <option key={x} value={x}>
                      {x === "Gym" ? "Other machines" : x}
                    </option>
                  ),
                )}
              </select>
            </label>
            <p>
              Choose a substitute or take a gentle movement break. Check the
              equipment before switching.
            </p>
            {substitutes(id, gear).map((n) => (
              <button key={n} onClick={() => change(index, n)}>
                {missions[n][0]} ·{" "}
                {[11, 22].includes(n)
                  ? "Movement break"
                  : missions[n][3] || "Bodyweight"}
              </button>
            ))}
          </div>
        )}
        {prior && (
          <p>
            Last time ·{" "}
            {prior.sets.map((v) => v.reps + " × " + v.kg + " kg").join(" / ")}
          </p>
        )}
        <div className="line">
          <label>
            Reps
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={reps}
              placeholder="Reps"
              onChange={(e) => setReps(e.target.value)}
            />
          </label>
          <label>
            Weight (kg)
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={kg}
              placeholder="0 if none"
              onChange={(e) => setKg(e.target.value)}
            />
          </label>
        </div>
        <p>
          Use 0 for bodyweight. For dumbbells, log the weight per hand
          consistently.
        </p>
        {error && <p role="alert">{error}</p>}
        {remaining ? (
          <div className="line highlight">
            <Timer size={20} />
            <b>Rest · {remaining}s</b>
            <button onClick={() => edit({ until: 0 })}>End rest</button>
          </div>
        ) : (
          <button className="action" onClick={save}>
            Log set
          </button>
        )}
        <div className="line">
          <small>Rest after set</small>
          {[30, 60, 90].map((n) => (
            <button
              key={n}
              aria-pressed={g.rest === n}
              onClick={() => edit({ rest: n })}
            >
              {n}s
            </button>
          ))}
        </div>
        {index < total - 1 && (
          <button onClick={() => change(index + 1)}>Next exercise</button>
        )}
      </section>
      <section>
        <b>Session record · {quantity(g.sets.length, "set")}</b>
        {g.sets.map((r, i) => (
          <div className="line" key={i}>
            <small>
              {missions[r.id][0]} · {r.reps} × {r.kg} kg
            </small>
            <button
              aria-label={"Remove set " + (i + 1)}
              onClick={() =>
                edit({ sets: g.sets.filter((_, j) => j !== i), until: 0 })
              }
            >
              <RotateCcw size={15} />
            </button>
          </div>
        ))}
        {g.sets.length > 0 && (
          <>
            <label>
              Actual session minutes
              <input
                type="number"
                min="1"
                max="240"
                placeholder="Enter time spent"
                value={g.actual || ""}
                onChange={(e) => edit({ actual: e.target.value })}
              />
            </label>
            <button
              className="action"
              disabled={
                !/^\d+$/.test(g.actual) ||
                Number(g.actual) < 1 ||
                Number(g.actual) > 240
              }
              onClick={() => finish(g)}
            >
              Finish & save workout
            </button>
          </>
        )}
      </section>
      <button onClick={() => ask(!close)}>Discard draft</button>
      {close && (
        <button
          onClick={() => {
            update({ gymDraft: null, stops: [...s.stops, day()] });
            go("Today");
          }}
        >
          Confirm discard
        </button>
      )}
      {backup}
    </div>
  );
}
export function GymStart({ s, update, plan, begin, go, buddies, Demo }) {
  const [focus, change] = useState(plan.focus);
  const [time, duration] = useState(plan.length);
  const ids = groups[focus]
    .filter(
      (n) =>
        !missions[n][3] ||
        missions[n][3] === "Gym" ||
        missions[n][3] === s.gear,
    )
    .slice(0, time === 15 ? 2 : time === 30 ? 3 : 5);
  return (
    <div className="gym">
      <h1>Gym day</h1>
      {s.gymDraft && (
        <section>
          <p>
            Your {s.gymDraft.focus} workout has {s.gymDraft.sets.length} saved{" "}
            {s.gymDraft.sets.length === 1 ? "set" : "sets"}. Finish or discard
            it before starting another.
          </p>
          <button className="action" onClick={() => go("Lifting")}>
            Resume workout
          </button>
        </section>
      )}
      <section>
        <div className="line">
          <b>First gym visit</b>
          <small>
            {confidence.filter((_, i) => s.checklist?.[i]).length}/3
          </small>
        </div>
        <p>
          Machine designs vary. Ask the instructor to check your setup before
          you start. Keep movements comfortable and breathe normally.
        </p>
        {confidence.map((v, i) => (
          <button
            className="task"
            key={v}
            aria-pressed={!!s.checklist?.[i]}
            onClick={() =>
              update({ checklist: { ...s.checklist, [i]: !s.checklist?.[i] } })
            }
          >
            <Check size={18} />
            {v}
          </button>
        ))}
      </section>
      <h2>Choose your focus</h2>
      <div className="choices">
        {Object.keys(groups).map((k) => (
          <button key={k} aria-pressed={focus === k} onClick={() => change(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="choices">
        {[15, 30, 45].map((v) => (
          <button key={v} aria-pressed={time === v} onClick={() => duration(v)}>
            {v} min
          </button>
        ))}
      </div>
      <section>
        <b>
          {focus} · {plan.rounds} planned {plan.rounds === 1 ? "set" : "sets"}{" "}
          each
        </b>
        {ids.map((i) => (
          <details key={i}>
            <summary>{missions[i][0]}</summary>
            <Demo id={i} auto={false} />
            <p>{missions[i][2]}</p>
          </details>
        ))}
        {!s.gymDraft && (
          <button
            className="action"
            onClick={() =>
              begin({ ids, focus, length: time, rounds: plan.rounds })
            }
          >
            Start gym workout
          </button>
        )}
      </section>
      <button onClick={() => go("Strength")}>Strength history</button>
      <button onClick={buddies}>Find a gym buddy</button>
    </div>
  );
}
