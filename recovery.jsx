import React, { useState } from "react";
import { missions, day } from "./logic";
import { validSet, groups, modes } from "./training";
function requireValid(ok) {
  if (!ok) throw Error("Invalid workout");
}
function clean(x) {
  const validId = (n) => Number.isInteger(n) && !!missions[n];
  requireValid(
    typeof x.day === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(x.day) &&
      x.day <= day() &&
      day(new Date(x.day + "T12:00:00")) === x.day &&
      validId(x.id) &&
      Number.isInteger(x.minutes) &&
      x.minutes > 0 &&
      x.minutes <= 240,
  );
  const row = {
    day: x.day,
    id: x.id,
    minutes: x.minutes,
    hour: Number.isInteger(x.hour) && x.hour >= 0 && x.hour < 24 ? x.hour : 12,
    mode: modes.includes(x.mode) ? x.mode : undefined,
    backup: !!x.backup,
    comeback: !!x.comeback,
    ramp: [1, 2, 3].includes(x.ramp) ? x.ramp : 0,
    reason: [
      "Busy",
      "Returning",
      "Low energy",
      "Bored",
      "Want company",
    ].includes(x.reason)
      ? x.reason
      : "Ready",
    rating: [-1, 0, 1].includes(x.rating) ? x.rating : undefined,
  };
  if (x.sets) {
    requireValid(
      Array.isArray(x.sets) && x.sets.length && Object.hasOwn(groups, x.focus),
    );
    row.focus = x.focus;
    row.sets = x.sets.map(({ id, slot, reps, kg }) => {
      requireValid(
        validId(id) &&
          Number.isInteger(slot) &&
          slot >= 0 &&
          slot < 6 &&
          Number.isInteger(reps) &&
          Number.isFinite(kg) &&
          validSet(reps, kg),
      );
      return { slot, id, reps, kg };
    });
  }
  return row;
}
function merge(log, rows) {
  const counts = new Map(),
    out = [...log];
  const key = (x) => JSON.stringify([x.day, x.hour, x.id, x.minutes, x.sets]);
  for (const x of log.map(clean))
    counts.set(key(x), (counts.get(key(x)) || 0) + 1);
  for (const x of rows) {
    const k = key(x);
    if (counts.get(k)) counts.set(k, counts.get(k) - 1);
    else out.push(x);
  }
  return out.sort((a, b) => a.day.localeCompare(b.day));
}
export function Backup({ s, update }) {
  const [status, msg] = useState(""),
    [pending, stage] = useState(null);
  function save() {
    try {
      const url = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify({
              format: "movecrew-history-v1",
              log: s.log.map(clean),
            }),
          ],
          { type: "application/json" },
        ),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "MoveTroop-" + day() + ".json";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg(
        "Keep your downloaded file private. Export again after new workouts.",
      );
    } catch {
      msg("Could not export history. Keep this browser data intact.");
    }
  }
  async function load(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    stage(null);
    try {
      requireValid(file.size <= 5000000);
      const data = JSON.parse(await file.text());
      requireValid(
        data.format === "movecrew-history-v1" && Array.isArray(data.log),
      );
      const next = merge(s.log, data.log.map(clean));
      requireValid(new Set(next.map((x) => x.day)).size <= 5000);
      const n = next.length - s.log.length;
      msg(
        n
          ? "Ready to add " +
              n +
              " workout" +
              (n === 1 ? "" : "s") +
              ". Active dates sync to your current crew."
          : "No new workouts to add.",
      );
      if (n) stage(next);
    } catch {
      msg("Invalid history file or too large. Your history is unchanged.");
    }
  }
  return (
    <div className="gym">
      <details>
        <summary>Back up or restore workouts</summary>
        <p>
          Save a private JSON file before clearing browser data or changing
          devices. Includes completed workouts, sets, check-ins and ratings.
          Crew identity, purchases and drafts are excluded. Restoring merges
          history and recalculates progress.
        </p>
        <button disabled={!s.log.length} onClick={save}>
          Download history
        </button>
        <label style={{ display: "block" }}>
          Restore from file
          <input type="file" accept=".json,application/json" onChange={load} />
        </label>
        <p role="status">{status}</p>
        {pending && (
          <>
            <button
              className="action"
              onClick={() => {
                try {
                  localStorage.setItem(
                    "movecrew-v1",
                    JSON.stringify({ ...s, log: pending }),
                  );
                  update({ log: pending });
                  stage(null);
                  msg("History restored.");
                } catch {
                  msg("Insufficient storage. History unchanged.");
                }
              }}
            >
              Merge history
            </button>
            <button
              onClick={() => {
                stage(null);
                msg("Cancelled");
              }}
            >
              Cancel restore
            </button>
          </>
        )}
      </details>
    </div>
  );
}
export function Branch({ s, update }) {
  const [code, change] = useState(s.branch || "");
  return (
    <div className="gym">
      <details>
        <summary>Match at my gym</summary>
        <p>
          Agree on a branch code with people at your gym. Use 6–24 letters or
          digits. Anyone using that code in Gym mode can see a match when you’re
          discoverable. The server stores the code. No GPS or membership
          verification.
        </p>
        <label style={{ display: "block" }}>
          Gym branch code
          <input
            maxLength={24}
            value={code}
            onChange={(e) => change(e.target.value.trim().toUpperCase())}
          />
        </label>
        <button
          disabled={!/^[A-Z0-9]{6,24}$/.test(code) || s.branch === code}
          onClick={() => update({ branch: code, place: "Gym" })}
        >
          Save code and use Gym mode
        </button>
        {s.branch && (
          <button
            onClick={() => {
              change("");
              update({ branch: "" });
            }}
          >
            Remove branch code
          </button>
        )}
      </details>
    </div>
  );
}
