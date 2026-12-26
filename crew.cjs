const brain = require("./crew-brain.cjs");
function requireThat(ok, msg) {
  if (!ok) throw Error(msg);
}
function update(db, { key, profile, dates = [], action, id, value }, random) {
  const { people, rooms } = db;
  requireThat(
    typeof key === "string" && profile && Array.isArray(dates),
    "Invalid session",
  );
  const now = Date.now();
  const validDate = (x) =>
    typeof x === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(x) &&
    Date.parse(x) < now + 86400000;
  dates = dates.filter(validDate);
  requireThat(dates.length <= 5000, "Too many dates");
  requireThat(/^[a-f0-9]{48}$/.test(key), "Invalid session");
  const u = (people[key] ??= {
    id: random(),
    rooms: [],
    requests: [],
    dates: [],
  });
  const clean = (x) =>
    String(x || "")
      .trim()
      .slice(0, 28);
  for (let k of ["name", "pref", "time", "goal"]) u[k] = clean(profile[k]);
  for (let k of [
    "vibe",
    "support",
    "level",
    "focus",
    "place",
    "animal",
    "color",
    "pin",
  ])
    u[k] = clean(profile[k]);
  u.branch =
    u.place === "Gym" &&
    typeof profile.branch === "string" &&
    /^[A-Z0-9]{6,24}$/.test(profile.branch)
      ? profile.branch
      : null;
  u.slots = Array.isArray(profile.slots)
    ? [
        ...new Set(
          profile.slots.filter((x) => Number.isInteger(x) && x >= 0 && x <= 6),
        ),
      ]
    : [0, 1, 2, 3, 4, 5, 6];
  if (!u.slots.length) u.slots = [0, 1, 2, 3, 4, 5, 6];
  u.off =
    profile.available === false
      ? new Date(now).toISOString().slice(0, 10)
      : null;
  u.capacity = Math.max(1, Math.min(7, Math.round(+profile.weekly) || 3));
  u.activity = clean(profile.activity) || u.pref;
  u.minutes = [2, 5, 10, 15, 20, 30, 45].includes(profile.length)
    ? profile.length
    : 5;
  u.inbox = (u.inbox || []).filter(
    (x) => x.expires > now && u.rooms.includes(x.room),
  );
  u.dates = [
    ...new Set([
      ...u.dates,
      ...dates.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)),
    ]),
  ];
  const all = Object.values(people),
    other = all.find((p) => p.id === id);
  const make = (type, name) => {
    let code = random();
    rooms[code] = {
      code,
      name: clean(name) || type,
      type,
      members: [u.id],
      events: [],
      target: 7,
    };
    u.rooms.unshift(code);
    return rooms[code];
  };
  const join = (p, r) => {
    requireThat(r, "Check your invite code");
    if (r.members.includes(p.id)) return;
    requireThat(
      r.members.length < (r.type === "Duo" ? 2 : 6),
      "This crew is full",
    );
    r.members.push(p.id);
    if (r.quest) r.quest.baseline[p.id] ??= p.dates.slice();
    p.rooms.unshift(r.code);
  };
  const r = Object.hasOwn(rooms, id) ? rooms[id] : null;
  if (action === "respond") {
    const msg = u.inbox.find((x) => x.id === id);
    requireThat(msg, "Invitation expired");
    if (value === "later") msg.after = now + 3600000;
    else u.inbox = u.inbox.filter((x) => x.id !== id);
  }
  if (action === "invite") {
    requireThat(
      r?.members.includes(u.id) && value !== u.id && r.members.includes(value),
      "Choose a crew member",
    );
    const p = all.find((x) => x.id === value);
    p.inbox = [
      {
        id: random(),
        room: r.code,
        from: u.id,
        name: u.name,
        expires: now + 7 * 86400000,
        after: 0,
      },
      ...(p.inbox || []).filter((x) => x.from !== u.id),
    ].slice(0, 20);
  }
  const membersOf = (r) => r.members.map((id) => all.find((p) => p.id === id));
  if (action === "automatic") {
    requireThat(r?.members.includes(u.id), "Choose a crew");
    brain.generate(r, membersOf(r), now);
  }
  if (action === "challenge") {
    requireThat(r?.members.includes(u.id), "Choose your crew");
    const { title, days, target } = value;
    requireThat(
      clean(title) &&
        [3, 7, 14].includes(days) &&
        Number.isInteger(target) &&
        target >= 1 &&
        target <= days * r.members.length,
      "Choose an achievable goal",
    );
    const baseline = Object.fromEntries(
      r.members.map((id) => [id, all.find((p) => p.id === id).dates.slice()]),
    );
    r.quest = {
      title: clean(title),
      days,
      target,
      baseline,
      start: now,
      expires: now + days * 86400000,
    };
  }
  if (action === "create") make(id === "Duo" ? "Duo" : "Squad", value);
  if (action === "join") join(u, r);
  if (action === "list") u.visible = !!value;
  if (action === "ask") {
    requireThat(other?.visible && other !== u, "Buddy unavailable");
    if (!other.requests.includes(u.id)) other.requests.push(u.id);
  }
  if (["accept", "pass"].includes(action)) {
    requireThat(other && u.requests.includes(id), "Request unavailable");
    if (action === "accept")
      join(other, make("Duo", u.name + " & " + other.name));
    u.requests = u.requests.filter((i) => i !== id);
  }
  if (["wave", "goal", "leave"].includes(action)) {
    requireThat(r?.members.includes(u.id), "Join this crew first");
    if (action === "wave") {
      requireThat(
        require("./banter.cjs").validWave(r.name, value),
        "Choose a crew message",
      );
      const message = value;
      r.events.unshift({ name: u.name, message });
      r.events.length = Math.min(8, r.events.length);
    }
    if (action === "goal")
      r.target = Math.min(99, Math.max(1, Number(value) || 7));
    if (action === "leave") {
      u.rooms = u.rooms.filter((c) => c !== id);
      r.members = r.members.filter((i) => i !== u.id);
      if (!r.members.length) delete rooms[id];
    }
  }
  for (const c of u.rooms) {
    const room = rooms[c];
    if (!room.quest || (room.quest.auto && room.quest.expires <= now))
      brain.generate(room, membersOf(room), now);
    const q = room.quest;
    if (q && q.expires >= now) {
      q.earned ??= {};
      q.earned[u.id] = u.dates.filter(
        (d) =>
          !(q.baseline[u.id] || []).includes(d) &&
          Date.parse(d) >= q.start - 2 * 86400000,
      ).length;
    }
  }
  const face = (p) => ({ animal: p.animal, color: p.color, pin: p.pin });
  const publicInfo = (p) => ({
    id: p.id,
    name: p.name,
    time: p.time,
    pref: p.pref,
    gym: p.place === "Gym",
    sameBranch: !!(p.visible && u.branch && p.branch === u.branch),
    focus: p.place === "Gym" ? p.focus : undefined,
    goal: p.goal,
    ...face(p),
    fit: brain.match(u, p),
  });
  const paired = (p) =>
    u.rooms.some(
      (c) => rooms[c].type === "Duo" && rooms[c].members.includes(p.id),
    );
  return {
    id: u.id,
    visible: u.visible,
    inbox: u.inbox.filter(
      (x) => x.after <= now && rooms[x.room]?.members.includes(x.from),
    ),
    requests: all.filter((p) => u.requests.includes(p.id)).map(publicInfo),
    buddies: all
      .filter((p) => p.visible && p !== u && !paired(p))
      .map((p) => ({ ...publicInfo(p), sent: p.requests.includes(u.id) })),
    rooms: u.rooms.map((c) => ({
      ...rooms[c],
      quest: brain.coordinate(rooms[c], membersOf(rooms[c]), now),
      members: all
        .filter((p) => rooms[c].members.includes(p.id))
        .map((p) => ({
          name: p.name,
          id: p.id,
          points: p.dates.length,
          ...face(p),
        })),
    })),
  };
}

module.exports = update;
