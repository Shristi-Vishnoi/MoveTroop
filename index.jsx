import { PersonalFields, ProfileCard, readProfile } from "./profile";
import { Backup, Branch } from "./recovery";
import { Gym, GymStart, Progress } from "./gym";
import {
  gymPlan,
  modeName,
  modes,
  homeChoices,
  anywhereChoices,
  equipment,
} from "./training";
import banter from "./banter.cjs";
import { wallet, equip } from "./rewards";
import { Coin, MedalArt, Gallery, Store } from "./medals";
import { intervention, record } from "./retention";
import React, { useState, useRef, useEffect } from "react";
import { AppRegistry, View, Text, Pressable, TextInput } from "react-native";
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  House,
  Users,
  Map,
  UserRound,
  UserRoundSearch,
  Check,
  Clock3,
  Zap,
  Moon,
  Shuffle,
  Footprints,
  Flag,
  Lock,
  Medal,
  Play,
  Plus,
  Link2,
  Heart,
  Send,
  Mountain,
} from "lucide-react";
import { day, week, gap, missions, suggest } from "./logic";
import {
  coach,
  plan,
  pick,
  routine,
  stage,
  allowed,
  defaults,
} from "./planner";
import { prizes, surprise } from "./insights";
import { Portrait, Valley, Celebrate } from "./world";
const C = (c) => ({ c: c || "base" });
function Demo({ id, auto = true, compact = false }) {
  const [play, toggle] = useState(
    () =>
      auto && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const label = (play ? "Pause" : "Play") + " demo for " + missions[id][0];
  return (
    <P
      c={compact ? "demo thumb" : "demo"}
      accessibilityLabel={label}
      on={() => toggle(!play)}
    >
      <img
        loading={compact ? "lazy" : "eager"}
        src={"/move-" + String(id).padStart(2, "0") + (play ? ".gif" : ".png")}
        alt={missions[id][2]}
      />
      <V c="demoControl row">
        {play ? (
          <span aria-hidden="true">Ⅱ</span>
        ) : (
          <Play size={12} fill="currentColor" />
        )}
        {!compact && <T c="tiny bold">{play ? "Pause demo" : "Play demo"}</T>}
      </V>
    </P>
  );
}
function RoundPreview({ block, index, rest }) {
  const [open, setOpen] = useState(false);
  return (
    <V>
      <P c="row spread" on={() => setOpen(!open)}>
        <V c="flex">
          <T>
            {index + 1}. {missions[block.id][0]}
          </T>
          <Hint>
            {block.seconds}s + {rest}s rest
          </Hint>
        </V>
        <T c="bold lime">{open ? "Hide" : "View demo"}</T>
      </P>
      {open && (
        <V c="gap top">
          <Demo id={block.id} />
          <Hint>{missions[block.id][2]}</Hint>
        </V>
      )}
    </V>
  );
}
const V = ({ c, children, ...props }) => (
  <View dataSet={C(c)} {...props}>
    {children}
  </View>
);
const T = ({ c, children, ...props }) => (
  <Text dataSet={C(c)} {...props}>
    {children}
  </Text>
);
const P = ({ c, on, children, ...props }) => (
  <Pressable accessibilityRole="button" onPress={on} dataSet={C(c)} {...props}>
    {children}
  </Pressable>
);
const B = ({ on, primary, c = "", children }) => (
  <P c={"btn " + (primary ? "primary " : "") + c} on={on}>
    {typeof children === "string" ? <T>{children}</T> : children}
  </P>
);
const H = ({ children }) => <T c="title">{children}</T>;
const Hint = ({ children }) => <T c="muted">{children}</T>;
const Link = ({ children, on }) => (
  <P on={on} c="row lime bold">
    <T>{children}</T>
  </P>
);
const Section = ({ children, right }) => (
  <V c="row spread section">
    <T c="subtitle">{children}</T>
    {right}
  </V>
);
const Item = ({ icon: I, title, sub, on }) => (
  <P c="row card" on={on}>
    <V c="circle avatar">
      <I size={20} />
    </V>
    <V c="flex">
      <T c="bold">{title}</T>
      <Hint>{sub}</Hint>
    </V>
    <ChevronRight size={17} />
  </P>
);
const Chips = ({ options, value, on }) => (
  <V c="row">
    {options.map((x) => (
      <B key={x} primary={x === value} c="chip" on={() => on(x)}>
        <T>{x}</T>
      </B>
    ))}
  </V>
);
const Input = ({ value, on, label }) => (
  <TextInput
    dataSet={C("input")}
    accessibilityLabel={label}
    placeholder={label}
    placeholderTextColor="#a4aea5"
    maxLength={24}
    value={value}
    onChangeText={on}
  />
);
const original = () =>
  JSON.parse(localStorage.getItem("movecrew-v1") || "null") || {
    key: Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join(""),
    name: "Mover",
    goal: "Feel better",
    pref: "Walking",
    time: "Evening",
    weekly: 3,
    log: [],
    rest: [],
  };
function init() {
  const user = { ...defaults, ...original() };
  if (user.running) {
    user.stops.push(user.running);
    delete user.running;
  }
  user.place = modeName(user.place);
  return user;
}
const tabs = [
  ["Today", House],
  ["Crew", Users],
  ["Journey", Map],
  ["Profile", UserRound],
];
const invite = new URLSearchParams(location.search).get("join") || "";
const points = (r) => r.members.reduce((n, p) => n + p.points, 0);
function Trail({ n, loc, setLoc, start, user }) {
  const zones = [
    "Base camp",
    "Pine forest",
    "Mirror lake",
    "High pass",
    "Summit",
    "Star valley",
    "Moon ridge",
    "Daybreak",
  ];
  const level = Math.floor(n / 3),
    base = Math.max(0, level - 2),
    pickIndex = loc ?? level;
  const name = (i) =>
    zones[i % zones.length] + (i >= 8 ? " " + (1 + Math.floor(i / 8)) : "");
  const activity = allowed(user)[(pickIndex * 5) % allowed(user).length];
  return (
    <>
      <V c="card map top" style={{ position: "relative" }}>
        <svg
          viewBox="0 0 300 320"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            left: 0,
            top: 0,
          }}
        >
          <path
            d="M48 35 Q235 53 155 98 T48 160 Q242 180 155 222 T48 288"
            stroke="#b7ff00"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5 6"
          />
        </svg>
        {Array.from({ length: 5 }, (_, i) => i + base).map((i, j) => (
          <P
            key={i}
            c={"row stop " + (i === pickIndex ? "today" : "")}
            style={{ marginLeft: j % 2 ? "30%" : "2%" }}
            on={() => setLoc(i)}
          >
            {n >= i * 3 ? (
              <Flag color="#b7ff00" size={16} />
            ) : (
              <Lock size={16} />
            )}
            <T c="bold">
              {name(i)} · {i * 3}
            </T>
          </P>
        ))}
      </V>
      <V c="card gap top">
        <T c="caps lime">
          {3 - (n % 3)} points to {name(level + 1)}
        </T>
        <V c="rail">
          <V c="fill" style={{ width: ((n % 3) / 3) * 100 + "%" }} />
        </V>
        <T c="subtitle">{name(pickIndex)}</T>
        {pickIndex > level ? (
          <Hint>{pickIndex * 3 - n} more points to reveal this mission.</Hint>
        ) : (
          <>
            <Hint>Unlocked activity · {missions[activity][0]}</Hint>
            <B on={() => start(activity)}>Try this mission</B>
          </>
        )}
      </V>
    </>
  );
}
function CrewMessages({ room, preferred, send }) {
  const [tone, setTone] = useState(preferred || "English");
  const [topic, setTopic] = useState("Invite");
  const [offset, rotate] = useState(0);
  const [selected, choose] = useState("");
  const lines = banter.messages(room.name, tone, topic);
  const reset = () => {
    choose("");
    rotate(0);
  };
  return (
    <V c="card gap">
      <Chips
        options={["English", "Hinglish", "Simple"]}
        value={tone}
        on={(v) => {
          reset();
          setTone(v);
        }}
      />
      <Chips
        options={["Invite", "Cheer", "Comeback"]}
        value={topic}
        on={(v) => {
          reset();
          setTopic(v);
        }}
      />
      <Hint>
        Choose a line to preview. Only {room.name} will see it when you send.
      </Hint>
      {[0, 1, 2]
        .map((i) => lines[(offset + i) % lines.length])
        .map((v) => (
          <B key={v} c={selected === v ? "today" : ""} on={() => choose(v)}>
            {v}
          </B>
        ))}
      {lines.length > 3 && (
        <Link
          on={() => {
            choose("");
            rotate((offset + 3) % lines.length);
          }}
        >
          More gym banter
        </Link>
      )}
      {selected && (
        <V c="gap">
          <T c="caps lime">Message preview</T>
          <T c="punch">{selected}</T>
          <B
            primary
            on={() => {
              send(selected);
              choose("");
            }}
          >
            Send to crew
          </B>
          <Link on={() => choose("")}>Cancel</Link>
        </V>
      )}
    </V>
  );
}
function App() {
  const [s, set] = useState(init),
    [page, setPage] = useState(invite ? "Join" : "Today"),
    [draft, D] = useState(s);
  const [net, N] = useState({ rooms: [], buddies: [], requests: [] }),
    [status, S] = useState("Connecting…");
  const [room, R] = useState(""),
    [type, Y] = useState("Duo"),
    [name, F] = useState(""),
    [code, K] = useState(invite);
  const [reason, A] = useState("Ready"),
    [minutes, M] = useState(5),
    [id, I] = useState(0),
    [msg, W] = useState("");
  const [left, L] = useState(0),
    [end, E] = useState(0),
    [goal, G] = useState(7),
    [from, U] = useState("");
  const timeout = useRef(),
    busy = useRef(false),
    version = useRef(0);
  const today = day(),
    days = [...new Set(s.log.map((x) => x.day))],
    active = days.includes(today),
    missed = gap(s.log),
    back = missed > 0;
  const count = week().filter((d) => days.includes(d)).length;
  const purse = React.useMemo(() => wallet(s), [s]);
  const before = useRef(purse);
  const [returnPage, backTo] = useState("Today");
  function rewards() {
    backTo(page);
    go("Rewards");
  }
  const current = net.rooms.find((x) => x.code === room) || net.rooms[0];
  const { advice, schedule } = React.useMemo(
    () => ({ advice: coach(s), schedule: plan(s) }),
    [s, today],
  );

  const trend = advice.trend;
  const support = React.useMemo(
    () => intervention(s, advice, today),
    [s, advice, today],
  );
  const [trial, setTrial] = useState(null);
  const [alternative, cycle] = useState(0);
  const [checkIn, openCheckIn] = useState(false);
  const strategy = support.options[alternative % support.options.length];
  const logTrial = (result) =>
    record(s, trial?.id === id && minutes === 2 ? trial : null, result, day());
  const initial = back
      ? "Returning"
      : advice.signal
        ? trend.priority === "swap"
          ? "Bored"
          : "Busy"
        : "Ready",
    duration = advice.length,
    rec = pick(s, initial, duration);
  const [filter, setFilter] = useState("All"),
    [loc, setLoc] = useState(null);
  const [quest, Q] = useState({ title: "", days: 7, target: 3 });
  const [sameOnly, limitBranch] = useState(false);
  const branchFilter = sameOnly && s.place === "Gym" && !!s.branch;
  const [override, overrideMode] = useState(null),
    [slot, chooseSlot] = useState(0),
    [gymOnly, filterGym] = useState(false);
  const session = override ? { ...s, ...override } : s;
  const steps = routine(session, id, minutes),
    step = stage(steps, minutes * 60 - left);
  const [reroll, another] = useState(0);
  const ctx = {
    s,
    today,
    active,
    back,
    count,
    target: trend.target,
    days: days.length,
    m: duration,
    move: missions[rec][0],
  };
  const kind = banter.homeKind(ctx, new Date().getHours());
  const line = (topic, plain, vars = {}, n = 0) =>
    banter.say(topic, { ...ctx, plain, ...vars }, n);
  const homeLine = line(
    kind,
    back
      ? "Your progress is safe. Start small."
      : active
        ? "Your point is in. Extra movement is optional."
        : s.rest.includes(today)
          ? "Enjoy your rest day."
          : "Small steps count. Go at your own pace.",
    {},
    reroll,
  );
  const inbox = (net.inbox || []).map((x) => (
    <V key={x.id} c="card top gap">
      <T c="caps lime">Private invitation</T>
      <T c="bold">{x.name} saved you a spot</T>
      <Hint>
        {line("invite", "Join me for two minutes whenever you’re ready.")}
      </Hint>
      <V c="row">
        {[
          ["Join", "yes"],
          ["In 1 hour", "later"],
          ["Pass", "pass"],
        ].map(([title, v]) => (
          <B
            key={v}
            c="flex"
            primary={v === "yes"}
            on={() => {
              sync("respond", x.id, v);
              if (v === "yes") {
                R(x.room);
                setup("Returning", 2);
              }
            }}
          >
            {title}
          </B>
        ))}
      </V>
    </V>
  ));
  function jump(id, length = duration) {
    setup(initial, length);
    I(id);
  }
  const planLink = (
    <V c="top">
      <Item
        icon={Footprints}
        title="My weekly plan"
        sub={
          schedule.filter((x) => x.type === "Planned").length +
          (schedule.filter((x) => x.type === "Planned").length === 1
            ? " session ahead · "
            : " sessions ahead · ") +
          missions.length +
          " activities"
        }
        on={() => go("Plan")}
      />
    </V>
  );
  function go(p) {
    setPage(p);
    window.scrollTo(0, 0);
  }
  function toast(t) {
    W(t);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => W(""), 3000);
  }
  function update(patch) {
    set((prev) => ({ ...prev, ...patch }));
  }
  async function sync(action, id, value) {
    if (busy.current) {
      if (action) toast("Please wait for the current change to finish.");
      return;
    }
    if (action) busy.current = true;
    const seq = ++version.current;
    try {
      const { name, time, pref, goal, key } = s;
      const res = await fetch("/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          id,
          value,
          key,
          profile: {
            slots: s.slots,
            level: s.level,
            vibe: s.vibe,
            support: s.support,
            place: s.place,
            focus: s.focus,
            branch: s.branch,
            animal: s.animal,
            color: s.color,
            pin: s.pin,
            available: !s.rest.includes(today) && !s.delays.includes(today),
            name,
            time,
            pref,
            goal,
            weekly: s.weekly,
            length: s.place === "Gym" ? s.gymTime : s.length,
            activity:
              s.place === "Gym"
                ? gymPlan(s).focus + " workout"
                : missions[pick(s, "Ready", s.length)][0],
          },
          dates: days,
        }),
        signal: AbortSignal.timeout(7000),
      });
      const data = await res.json();
      if (seq !== version.current) return;
      if (data.error) {
        toast(data.error);
        return;
      }
      N(data);
      S("Connected");
      if (["create", "join", "accept"].includes(action)) {
        const code = action === "join" ? id : data.rooms[0].code;
        R(code);
        G(data.rooms.find((x) => x.code === code).target);
        history.replaceState(null, "", "/");
        go("Room");
      }
      if (action === "challenge") {
        go("Room");
        toast("Challenge started");
      }
      if (action === "invite") toast("Private invitation sent");
      if (action === "ask") toast("Request sent");
      if (action === "wave") toast("Sent to your crew");
      if (action === "goal") toast("Crew goal updated");
      if (action === "leave") {
        R("");
        go("Crew");
      }
    } catch {
      S("Offline · reconnect to sync");
      if (action) toast("Crew server unavailable. Please retry.");
    } finally {
      if (action) busy.current = false;
    }
  }
  useEffect(() => {
    localStorage.setItem("movecrew-v1", JSON.stringify(s));
  }, [s]);
  useEffect(() => {
    sync();
    const poll = setInterval(() => {
      if (!document.hidden) {
        if (day() !== today) update({});
        else sync();
      }
    }, 6000);
    return () => clearInterval(poll);
  }, [
    s.log,
    s.rest,
    s.delays,
    s.name,
    s.place,
    s.focus,
    s.gymTime,
    s.branch,
    s.weekly,
    s.time,
    s.level,
    s.vibe,
    s.support,
    s.pref,
    s.goal,
    s.slots,
    s.animal,
    s.color,
    s.pin,
    s.length,
    today,
  ]);
  useEffect(() => {
    if (!end || page !== "Timer") return;
    let finished = false;
    function tick() {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      L(remaining);
      if (!remaining && !finished) {
        before.current = purse;
        finished = true;
        E(0);
        update({
          running: null,
          trials: logTrial("done"),
          rhythm: s.rhythm || count + (active ? 0 : 1) >= trend.target,
          log: [
            ...s.log,
            {
              day: day(),
              mode: session.place,
              backup: !!override?.backup,
              id,
              minutes,
              reason,
              comeback: gap(s.log) > 0,
              ramp: back ? advice.ramp : 0,
              hour: new Date().getHours(),
            },
          ],
        });
        go("Reward");
      }
    }
    const timer = setInterval(tick, 250);
    tick();
    return () => clearInterval(timer);
  }, [page, end, id]);
  const header = (text, prev = "Today") => (
    <V c="row spread header">
      <P accessibilityLabel="Back" c="circle" on={() => go(prev)}>
        <ArrowLeft size={20} />
      </P>
      <T c="subtitle">{text}</T>
      <V style={{ width: 41 }} />
    </V>
  );
  const edit = (where) => {
    D(s);
    U(where);
    go("Edit");
  };
  function personal(where) {
    D({ ...s, name: !s.profileReady && s.name === "Mover" ? "" : s.name });
    U(where);
    go("Personal");
  }
  const create = (t) => {
    F("");
    Y(t);
    go("Create");
  };
  const setup = (r = initial, m = duration, user = s, config = null) => {
    overrideMode(config);
    setTrial(null);
    A(r);
    M(m);
    I(pick(user, r, m));
    go("Check");
  };
  const weekCard = (
    <V c="card top">
      <V c="row spread">
        <T c="subtitle">This week</T>
        <T c="bold">
          <T c="lime">{count}</T> / {trend.target} days
        </T>
      </V>
      <V c="row spread top">
        {week().map((d, i) => (
          <V key={d} c="center">
            <T c="tiny muted">{"MTWTFSS"[i]}</T>
            <V
              c={
                "dot " +
                (days.includes(d) ? "done" : d === today ? "today" : "")
              }
            >
              {days.includes(d) ? (
                <Check size={17} />
              ) : s.rest.includes(d) ? (
                <Moon size={16} />
              ) : (
                <T>{+d.slice(-2)}</T>
              )}
            </V>
          </V>
        ))}
      </V>
    </V>
  );
  const finder = (
    <Item
      icon={UserRoundSearch}
      title="Find your buddy"
      sub="Match by activity, goal and schedule"
      on={() => go("Buddy")}
    />
  );
  const makers = (
    <V c="row">
      <B c="flex" on={() => create("Duo")}>
        <Plus size={16} />
        <T>Make duo</T>
      </B>
      <B c="flex" on={() => create("Squad")}>
        <Plus size={16} />
        <T>Make squad</T>
      </B>
    </V>
  );
  const rooms = net.rooms.map((r) => (
    <Item
      key={r.code}
      icon={Users}
      title={r.name}
      sub={
        r.members.length +
        " / " +
        (r.type === "Duo" ? 2 : 6) +
        " members · " +
        points(r) +
        " points"
      }
      on={() => {
        R(r.code);
        G(r.target);
        go("Room");
      }}
    />
  ));
  const stats = (...cells) => (
    <V c="row top">
      {cells.map(([v, n]) => (
        <V key={n} c="card flex">
          <T c="subtitle lime">{v}</T>
          <Hint>{n}</Hint>
        </V>
      ))}
    </V>
  );
  const fit = (p) => p.fit?.score || 0;
  const helpCard = support.show ? (
    <V c="card gap top lifeline">
      <V c="row spread">
        <T c="caps lime">Personal coach</T>
        <Link
          on={() => {
            update({ quiet: today });
            openCheckIn(false);
          }}
        >
          Not today
        </Link>
      </V>
      <T c="subtitle">{strategy.title} · 2 min</T>
      <Hint>
        {support.why} {strategy.copy}
      </Hint>
      {strategy.tries > 0 && (
        <T c="tiny lime">
          You finished {strategy.wins} of {strategy.tries}{" "}
          {strategy.tries === 1 ? "session" : "sessions"} with this approach.
        </T>
      )}
      <B
        primary
        on={() => {
          setup(strategy.reason, 2);
          I(strategy.id);
          setTrial({
            context: support.context,
            key: strategy.key,
            id: strategy.id,
          });
          cycle(0);
        }}
      >
        {"Try " + missions[strategy.id][0]}
      </B>
      <V c="row spread">
        <Link on={() => cycle((i) => i + 1)}>Another idea</Link>
        <Link
          on={() => {
            update({ rest: [...new Set([...s.rest, today])] });
            openCheckIn(false);
            toast("Rest saved. Your progress stays.");
          }}
        >
          Rest today
        </Link>
      </V>
      {current && (
        <Link
          on={() => {
            R(current.code);
            G(current.target);
            go("Room");
          }}
        >
          Ask my crew for company
        </Link>
      )}
    </V>
  ) : null;
  const coachCard = (
    <V c="card gap top">
      <V c="row spread">
        <T c="caps lime">Personal coach</T>
        <T c="bold">{trend.forecast}</T>
      </V>
      <T>{trend.insight}</T>
      <Hint>
        {trend.recent} active days in the last 7 · {trend.previous} the week
        before.{" "}
        {trend.best
          ? "Your most frequent session time is " +
            trend.best.toLowerCase() +
            "."
          : ""}
      </Hint>
      <Hint>
        {trend.learned
          ? "Personal forecast based on " +
            trend.windows +
            " past seven-day windows. Risk of a week away: " +
            trend.forecastBand.toLowerCase() +
            "."
          : "Using early signals until you have enough history."}{" "}
        This is an estimate, not a certainty. Only visible here.
      </Hint>
      {trend.usualGap && (
        <Hint>
          Your typical gap is {trend.usualGap}{" "}
          {trend.usualGap === 1 ? "day" : "days"} between active days.
        </Hint>
      )}
      <T c="bold">What helps you stay consistent?</T>
      <Hint>
        After you start a coach suggestion, your finishes, early stops and
        ratings help rank the next one. Private to this browser.
      </Hint>
      {support.options.map((x) => (
        <V key={x.key} c="row spread">
          <T>{x.title}</T>
          <Hint>
            {x.tries
              ? x.wins +
                " of " +
                x.tries +
                " finished" +
                (x.eligible
                  ? " · " +
                    x.followed +
                    "/" +
                    x.eligible +
                    " followed by a return within 7 days"
                  : "")
              : "Not tried yet"}
          </Hint>
        </V>
      ))}
      <B
        on={() => {
          update({ coaching: s.coaching === false });
          openCheckIn(false);
          cycle(0);
        }}
      >
        {s.coaching === false
          ? "Enable proactive support"
          : "Pause proactive support"}
      </B>
      <T c="bold">
        {trend.target} days this week · {duration} min next
      </T>
      <Hint>
        {s.adapt && s.coaching !== false
          ? "When sessions become hard to finish, your schedule can drop one day and shorten upcoming sessions. Your regular target stays at " +
            s.weekly +
            "."
          : "Your weekly target stays fixed. Shorter alternatives are still available."}
      </Hint>
      {s.coaching !== false && (
        <B on={() => update({ adapt: !s.adapt })}>
          {s.adapt ? "Keep weekly target fixed" : "Adapt my weekly target"}
        </B>
      )}
      {support.show && (
        <B primary on={() => setup(initial, 2)}>
          Try two minutes
        </B>
      )}
    </V>
  );
  const matchCard = (p) => (
    <V c="gap">
      <V c="row">
        <Portrait user={p} size={46} />
        <V c="flex">
          <T c="subtitle">
            {p.name} · {fit(p)}% match
          </T>
          <Hint>
            {p.pref} · {p.time} · {p.goal}
          </Hint>
        </V>
      </V>
      <V c="rail">
        <V c="fill" style={{ width: fit(p) + "%" }} />
      </V>
      <Hint>
        {p.fit?.common.length
          ? p.fit.common
              .map((i) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i])
              .join(", ") +
            " · " +
            (p.fit.time || "Different times")
          : "No common days · try asynchronous missions"}
      </Hint>
      <details className="breakdown">
        <summary>Why this match?</summary>
        {p.fit?.parts.map((f) => (
          <div key={f.label}>
            {f.label}
            <b>
              {f.points} / {f.max}
            </b>
          </div>
        ))}
        <p>
          Schedule points use common days divided by all selected days.
          Different times earn 40% of those points.
        </p>
      </details>
    </V>
  );
  const wardrobe = (
    <V c="card gap top">
      <V c="row">
        <Portrait user={s} size={74} />
        <V c="flex">
          <T c="subtitle">{s.name}</T>
          <Hint>
            {s.animal} · {s.pin} pin
          </Hint>
        </V>
      </V>
      <Chips
        options={["Fox", "Panda", "Cat"]}
        value={s.animal}
        on={(animal) => update({ animal })}
      />
      <Chips
        options={["Lime", "Sky", "Coral"]}
        value={s.color}
        on={(color) => update({ color })}
      />
      <T c="bold">
        Trail pins · {prizes.filter(([, n]) => days.length >= n).length}/
        {prizes.length}
      </T>
      <V c="row" style={{ flexWrap: "wrap" }}>
        {prizes.map(([pin, n]) => (
          <B
            key={pin}
            primary={pin === s.pin}
            on={() =>
              days.length >= n
                ? update({ pin })
                : toast("Unlock at " + n + " personal active days")
            }
          >
            {days.length >= n ? pin : pin + " · " + n + "d"}
          </B>
        ))}
      </V>
      <Hint>
        Tap an earned pin to wear it. Your avatar appears in crews and buddy
        requests.
      </Hint>
    </V>
  );
  const surpriseId = surprise(s, allowed(s), today);
  const [reveal, show] = useState(false);
  const daily = (
    <V c="card gap top">
      <V c="row">
        <Zap color="#b7ff00" size={18} />
        <T c="caps lime">Daily surprise</T>
      </V>
      {reveal ? (
        <>
          <T c="subtitle">{missions[surpriseId][0]}</T>
          <Hint>{missions[surpriseId][2]}</Hint>
          <B on={() => jump(surpriseId, 2)}>Try the 2-minute surprise</B>
        </>
      ) : (
        <>
          <T c="bold">A different way to move</T>
          <Hint>
            {line(
              "surprise",
              "One mystery activity each day, picked for your setting.",
            )}
          </Hint>
          <B on={() => show(true)}>Reveal mission</B>
        </>
      )}
    </V>
  );

  const last = s.log.at(-1);
  async function share() {
    const text = location.origin + "/?join=" + current.code;
    try {
      if (navigator.share)
        await navigator.share({ title: "Join my MoveTroop", url: text });
      else {
        await navigator.clipboard.writeText(text);
        toast("Invite link copied");
      }
    } catch {
      toast("Share the code shown above");
    }
  }
  let body;

  const gymDay =
    s.place === "Gym" &&
    !back &&
    !advice.remaining &&
    !advice.signal &&
    !support.show &&
    !s.rest.includes(today);
  function gymOpen(i = 0) {
    chooseSlot(i);
    go("Gym");
  }
  function buddies() {
    filterGym(true);
    go("Buddy");
  }
  function quick(place, gear, mid, m, why = "Ready", backup = false) {
    const config = { place, gear, pref: missions[mid][1], backup };
    setup(why, m, { ...s, ...config }, config);
    I(mid);
  }
  const fallback = (
    <div className="gym">
      <details open={support.show || back || !!advice.signal}>
        <summary>Need a backup today?</summary>
        <p>
          {s.place === "Gym" ? "Can’t make it to the gym? " : ""}Keep your usual
          plan. Every completed alternative counts toward today’s crew point.
          Rest keeps tomorrow open.
        </p>
        <button onClick={() => quick("Home", "None", 32, 15, "Ready", true)}>
          No gym · 15 min at home without equipment
        </button>
        <button onClick={() => quick("Anywhere", "None", 11, 2, "Busy", true)}>
          No time · 2 min anywhere
        </button>
        <button
          onClick={() => {
            if (!current) return go("Buddy");
            Q({ title: "Two minutes together", days: 3, target: 1 });
            go("Challenge");
          }}
        >
          Need motivation · Buddy challenge
        </button>
        <button
          onClick={() =>
            quick(
              "Anywhere",
              "None",
              12,
              advice.remaining ? duration : 2,
              "Returning",
              true,
            )
          }
        >
          Ease back in · {advice.remaining ? duration : 2} min
        </button>
        <button
          onClick={() => {
            update({ rest: [...new Set([...s.rest, today])] });
            go("Today");
            toast("Rest saved. No catch-up needed.");
          }}
        >
          Exhausted · Rest today
        </button>
      </details>
    </div>
  );
  function finishGym(g) {
    const id = g.sets[0].id,
      minutes = Number(g.actual);
    before.current = purse;
    setTrial(null);
    M(minutes);
    I(id);
    A("Ready");
    overrideMode(null);
    update({
      gymDraft: null,
      rhythm: s.rhythm || count + (active ? 0 : 1) >= trend.target,
      log: [
        ...s.log,
        {
          id,
          minutes,
          day: day(),
          sets: g.sets,
          focus: g.focus,
          mode: "Gym",
          reason: "Ready",
          comeback: back,
          ramp: back ? advice.ramp : 0,
          hour: new Date().getHours(),
        },
      ],
    });
    go("Reward");
  }
  const gymSlot = (x) =>
    schedule.filter((d) => d.type === "Planned" && d.d < x.d).length -
    Math.max(advice.remaining, advice.signal || support.show ? 1 : 0);
  const planned = (x) =>
    s.place === "Gym" && x.type === "Planned" && gymSlot(x) >= 0
      ? gymPlan(s, gymSlot(x))
      : null;
  switch (page) {
    case "Gym":
      body = (
        <>
          {header("Gym mode")}
          <GymStart
            {...{ s, update, go, buddies, Demo }}
            plan={gymPlan(s, slot)}
            begin={(plan) => {
              update({
                gymDraft: { ...plan, index: 0, sets: [], rest: 60, until: 0 },
              });
              go("Lifting");
            }}
          />
          {fallback}
          <B on={() => edit("Gym")}>Edit weekly routine</B>
          <B on={() => go("Plan")}>Weekly plan</B>
        </>
      );
      break;
    case "Lifting":
      body = (
        <Gym
          {...{ s, update, Demo, go }}
          finish={finishGym}
          backup={fallback}
        />
      );
      break;
    case "Strength":
      body = (
        <>
          {header("Progress")}
          <Progress log={s.log} />
        </>
      );
      break;
    case "Options":
      body = (
        <>
          {header(s.place + " mode")}
          <H>{s.place === "Home" ? "Train at home" : "Move anywhere"}</H>
          <V c="gap top">
            {s.place === "Home"
              ? homeChoices.map(([title, n, gear]) => (
                  <B key={n} on={() => quick("Home", gear, n, duration)}>
                    {title} · {missions[n][0]}
                  </B>
                ))
              : anywhereChoices.map(([title, n, m, gear]) => (
                  <B key={n} on={() => quick("Anywhere", gear, n, m)}>
                    {title} · {m} min
                  </B>
                ))}
            {fallback}
          </V>
        </>
      );
      break;

    case "Today":
      body = (
        <>
          <V c="row spread header">
            <V c="row">
              <svg width="35" height="29" viewBox="0 0 40 32">
                <path
                  fill="#b7ff00"
                  d="M0 28 12 4h8L8 28zm12 0L24 4h8L20 28zm12 0 9-18 5 9-5 9z"
                />
              </svg>
              <T c="logo">
                Move<T c="lime">Troop</T>
              </T>
            </V>
            <V c="row">
              <P
                c="row walletButton"
                accessibilityLabel="Open rewards"
                on={rewards}
              >
                <Coin />
                <T c="bold">{purse.balance}</T>
              </P>
              <P
                c="circle avatar"
                accessibilityLabel="View profile"
                on={() => go("Profile")}
              >
                <Portrait user={s} size={40} />
              </P>
            </V>
          </V>
          <T c="muted">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </T>
          <H>
            {back
              ? "Welcome back"
              : active
                ? "You showed up"
                : s.rest.includes(today)
                  ? "Rest easy"
                  : "Let’s move"}
            , <T c="lime">{s.name}</T>
          </H>
          <V c="row">
            <V c="flex">
              <T c="punch" accessibilityLiveRegion="polite">
                {homeLine}
              </T>
            </V>
            {s.tone !== "Simple" && (
              <P
                accessibilityLabel="Another joke"
                c="circle avatar"
                on={() => another((i) => i + 1)}
              >
                <Shuffle size={17} />
              </P>
            )}
          </V>
          {helpCard}
          {!s.profileReady && (
            <V c="top">
              <Item
                icon={UserRound}
                title="Set up your profile"
                sub="Choose a username and add personal details"
                on={() => personal("Today")}
              />
            </V>
          )}
          <Section>Fitness mode</Section>
          <Chips
            options={modes}
            value={s.place}
            on={(place) => {
              update({ place });
              place === "Gym" ? gymOpen() : go("Options");
            }}
          />
          <V c="gap top">
            <Link on={() => (s.place === "Gym" ? gymOpen() : go("Options"))}>
              Explore {s.place} workouts →
            </Link>
            {s.gymDraft && <B on={() => go("Lifting")}>Resume workout</B>}
          </V>
          {fallback}
          <V c="card hero">
            <V c="row pill">
              <Zap size={14} />
              <T c="caps">
                {back
                  ? "Comeback mission"
                  : active
                    ? "Bonus mission"
                    : "Today’s mission"}
              </T>
            </V>
            <T c="title mission">
              {gymDay ? gymPlan(s).focus + " workout" : missions[rec][0]}
            </T>
            <V c="row">
              <Clock3 size={15} />
              <T c="bold">
                {gymDay
                  ? gymPlan(s).length + " min · Gym"
                  : duration + " min · Easy"}
              </T>
            </V>
            <B
              primary={!support.show}
              c="launch"
              on={() =>
                gymDay
                  ? gymOpen()
                  : s.setup && !advice.review
                    ? setup()
                    : edit("Today")
              }
            >
              <T>
                {gymDay
                  ? "Plan gym session"
                  : advice.review
                    ? "Review my routine"
                    : s.setup
                      ? "Choose my mission"
                      : "Start my first mission"}
              </T>
              <ArrowRight size={19} />
            </B>
          </V>
          {!active && !s.rest.includes(today) && s.coaching !== false && (
            <V c="gap top">
              <Link on={() => openCheckIn(!checkIn)}>
                {checkIn ? "Close check-in" : "Thinking of skipping today?"}
              </Link>
              {checkIn && (
                <>
                  <Hint>
                    What’s getting in the way? You can also take a rest day.
                  </Hint>
                  <Chips
                    options={["No time", "Tired", "Bored"]}
                    value={null}
                    on={(label) => {
                      cycle(0);
                      openCheckIn(false);
                      update({
                        quiet: null,
                        delays: s.delays.filter((d) => d !== today),
                        barrier: {
                          day: today,
                          key: {
                            "No time": "move",
                            Tired: "energy",
                            Bored: "swap",
                          }[label],
                        },
                      });
                      window.scrollTo(0, 0);
                    }}
                  />
                  <Link
                    on={() => {
                      update({ rest: [...s.rest, today] });
                      openCheckIn(false);
                    }}
                  >
                    Take today off
                  </Link>
                </>
              )}
            </V>
          )}
          {inbox}
          {advice.message &&
            !active &&
            !s.rest.includes(today) &&
            s.quiet !== today &&
            (!support.show || advice.review) && (
              <V c="card top gap">
                <T c="caps lime">
                  {back ? "Your return plan" : "A lighter option"}
                </T>
                <T>{advice.message}</T>
                {trend.lighter && (
                  <Hint>
                    Adjusted to {trend.target} days this week. Change this in
                    Profile.
                  </Hint>
                )}
                <Link on={() => (advice.review ? edit("Today") : go("Plan"))}>
                  {advice.review ? "Review preferences" : "View adjusted plan"}
                </Link>
              </V>
            )}
          {weekCard}
          {planLink}
          {daily}
          <Section right={<Link on={() => go("Crew")}>See all →</Link>}>
            Your crew
          </Section>
          <V c="gap">
            {rooms[0] || finder}
            {makers}
          </V>
        </>
      );
      break;
    case "Personal":
      body = (
        <>
          {header("Edit profile", from)}
          <V c="gap">
            <PersonalFields draft={draft} setDraft={D} />
            <B
              primary
              on={() => {
                const details = readProfile(draft);
                if (!details) return;
                update(details);
                go(from);
                toast("Profile saved");
              }}
            >
              Save profile
            </B>
            <B on={() => go(from)}>Cancel</B>
          </V>
        </>
      );
      break;
    case "Edit":
      body = (
        <>
          {header("Your routine", from)}
          <H>What fits your life?</H>
          <Hint>Set a flexible goal. Change it anytime.</Hint>
          {!s.profileReady && (
            <V c="top">
              <PersonalFields draft={draft} setDraft={D} />
            </V>
          )}
          {[
            [
              "goal",
              "Your reason",
              ["Feel better", "Build a habit", "Stay active", "Build strength"],
            ],
            ["level", "Experience", ["New", "Some", "Regular"]],
            ["place", "Where do you move?", modes],
            ...(draft.place === "Gym"
              ? [
                  [
                    "focus",
                    "Weekly focus",
                    ["Balanced", "Legs", "Chest", "Back", "Shoulders", "Arms"],
                  ],
                  ["gymTime", "Gym minutes", [15, 30, 45]],
                ]
              : []),
            [
              "gear",
              "Available support or equipment",
              ["None", "Chair", "Wall", "Band", "Weights"],
            ],
            [
              "pref",
              "Favourite movement",
              ["Walking", "Mobility", "Dance", "Strength", "Cardio"],
            ],
            ["length", "Typical session · minutes", [2, 5, 10, 20]],
            ["time", "Usual time", ["Morning", "Afternoon", "Evening"]],
            ["weekly", "Active days per week", [1, 2, 3, 4, 5, 6, 7]],
            ["vibe", "Social style", ["Calm", "Chatty", "Playful"]],
            [
              "support",
              "What helps you return?",
              ["Cheers", "Reminders", "Team goals"],
            ],
          ].map(([k, label, options]) => (
            <V key={k}>
              <Section>{label}</Section>
              <Chips
                options={options}
                value={draft[k]}
                on={(v) => D({ ...draft, [k]: v })}
              />
            </V>
          ))}
          <Section>Available days</Section>
          <V c="row">
            {["M", "T", "W", "T", "F", "S", "S"].map((v, i) => (
              <B
                key={i}
                c="chip"
                primary={draft.slots.includes(i)}
                on={() => {
                  const slots = draft.slots.includes(i)
                    ? draft.slots.filter((x) => x !== i)
                    : [...draft.slots, i].sort();
                  if (slots.length) D({ ...draft, slots });
                }}
              >
                {v}
              </B>
            ))}
          </V>
          <Hint>
            Choose at least one day. Your weekly target is limited to available
            days. Buddy matches show shared days and preference scores.
          </Hint>
          <B
            primary
            c="top"
            on={() => {
              const details = s.profileReady ? {} : readProfile(draft);
              if (!details) return;
              const profile = {
                ...draft,
                ...details,
                weekly: Math.min(draft.weekly, draft.slots.length),
                setup: true,
                reviewed: today,
              };
              set(profile);
              if (from === "Today" && profile.place === "Gym" && !back)
                gymOpen();
              else if (from === "Today")
                setup(initial, coach(profile).length, profile);
              else go(from);
            }}
          >
            {from === "Today" ? "Choose my mission" : "Save changes"}
          </B>
        </>
      );
      break;

    case "Challenge":
      body = (
        <>
          {header("Custom challenge", "Room")}
          <H>One shared goal</H>
          <Input
            label="Challenge name"
            value={quest.title}
            on={(title) => Q({ ...quest, title })}
          />
          <Section>Duration in days</Section>
          <Chips
            options={[3, 7, 14]}
            value={quest.days}
            on={(days) =>
              Q({
                ...quest,
                days,
                target: Math.min(quest.target, days * current.members.length),
              })
            }
          />
          <Section>Active days across your crew</Section>
          <V c="row spread">
            <B
              on={() => Q({ ...quest, target: Math.max(1, quest.target - 1) })}
            >
              −
            </B>
            <H>{quest.target}</H>
            <B
              on={() =>
                Q({
                  ...quest,
                  target: Math.min(
                    quest.days * current.members.length,
                    quest.target + 1,
                  ),
                })
              }
            >
              +
            </B>
          </V>
          <Hint>
            Only new active days count. Existing points on your journey stay
            safe.{" "}
            {current.quest
              ? "Starting replaces the current challenge for everyone."
              : ""}
          </Hint>
          <B
            primary
            c="top"
            on={() =>
              quest.title.trim()
                ? sync("challenge", current.code, quest)
                : toast("Give your challenge a name")
            }
          >
            Start challenge
          </B>
        </>
      );
      break;
    case "Plan":
      body = (
        <>
          {header("My routine")}
          <H>This week</H>
          <Hint>
            {trend.target} active days · {s.time} · {s.level} · {s.place}
          </Hint>
          {coachCard}
          {advice.message && !s.rest.includes(today) && s.quiet !== today && (
            <V c="card top">
              <T>{advice.message}</T>
              {trend.lighter && (
                <Hint>
                  Adjusted to {trend.target} days this week. Change this in
                  Profile.
                </Hint>
              )}
            </V>
          )}
          <V c="gap top">
            {schedule.map((x) => (
              <V key={x.d} c="card row spread">
                <V c="flex">
                  <T c="caps lime">
                    {new Date(x.d + "T12:00:00").toLocaleDateString("en-US", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </T>
                  <T c="bold">
                    {x.type === "Planned"
                      ? planned(x)
                        ? planned(x).focus +
                          " · Gym · " +
                          planned(x).length +
                          " min"
                        : missions[x.id][0] + " · " + x.length + " min"
                      : x.type}
                  </T>
                </V>
                {x.type === "Planned" && (
                  <Link
                    on={() =>
                      planned(x) ? gymOpen(gymSlot(x)) : jump(x.id, x.length)
                    }
                  >
                    {x.d === today ? "Start" : "Try today"}
                  </Link>
                )}
              </V>
            ))}
            <Hint>
              Moving or resting redistributes open days. No double sessions to
              make up for a break.
            </Hint>
            <B primary on={() => go("Library")}>
              Explore activities
            </B>
            <B on={() => edit("Plan")}>Adjust routine</B>
          </V>
        </>
      );
      break;
    case "Library":
      body = (
        <>
          {header("Activity library", "Plan")}
          <H>Find a movement</H>
          <Hint>
            Filtered for {s.place.toLowerCase()} ·{" "}
            {s.gear === "None" ? "no equipment" : s.gear}. Change your routine
            to see other options.
          </Hint>
          <V c="gap top">
            {[
              ["All", "Walking", "Strength"],
              ["Mobility", "Dance", "Cardio"],
            ].map((opts) => (
              <Chips
                key={opts[0]}
                options={opts}
                value={filter}
                on={setFilter}
              />
            ))}
            {s.place === "Gym" &&
              ["All", "Strength"].includes(filter) &&
              equipment.slice(0, 6).map(([title, , hint], i) => (
                <V key={title} c="card gap">
                  <T c="bold">{title}</T>
                  <Demo id={26 + i} auto={false} />
                  <Hint>{hint}</Hint>
                  <Link on={() => gymOpen()}>Gym workouts</Link>
                </V>
              ))}
            {allowed(s)
              .filter((i) => filter === "All" || missions[i][1] === filter)
              .map((i) => (
                <V key={i} c="card row">
                  <Demo id={i} compact auto={false} />
                  <P c="flex" on={() => jump(i, minutes)}>
                    <T c="bold">{missions[i][0]}</T>
                    <Hint>{missions[i][2]}</Hint>
                  </P>
                  <P
                    accessibilityLabel={"Choose " + missions[i][0]}
                    on={() => jump(i, minutes)}
                  >
                    <ChevronRight size={18} />
                  </P>
                </V>
              ))}
          </V>
        </>
      );
      break;
    case "Check":
      body = (
        <>
          {header("Daily check-in")}
          {override && (
            <T c="lime">
              {session.place} ·{" "}
              {override.backup ? "Backup for today" : "One session"} ·{" "}
              {session.gear === "None" ? "No equipment" : session.gear}
            </T>
          )}
          <H>How’s today looking?</H>
          <Hint>
            {line(
              reason === "Ready" ? missions[id][1] : reason,
              "Pick what feels doable. A small start counts.",
              { move: missions[id][0], m: minutes },
              id,
            )}
          </Hint>
          <Section>What fits today?</Section>
          <V c="gap">
            {[
              ["Ready", "Busy", "Bored"],
              ["Low energy", "Returning", "Want company"],
            ].map((opts) => (
              <Chips
                key={opts[0]}
                options={opts}
                value={reason}
                on={(v) =>
                  setup(
                    v,
                    ["Busy", "Returning", "Low energy"].includes(v)
                      ? 2
                      : s.length,
                    session,
                    override,
                  )
                }
              />
            ))}
          </V>
          <Section>Minutes available</Section>
          <Chips
            options={[2, 5, 10, 15, 20]}
            value={minutes}
            on={(v) => M(v)}
          />
          <V c="card top">
            <V c="row spread">
              <T c="caps lime">{missions[id][1]}</T>
              <Link
                on={() =>
                  I(
                    allowed(session)[
                      (allowed(session).indexOf(id) + 1) %
                        allowed(session).length
                    ],
                  )
                }
              >
                ↻ Swap
              </Link>
            </V>
            <H>{missions[id][0]}</H>
            <Demo key={id} id={id} />
            <Hint>{missions[id][2]}</Hint>
            <T c="top">
              {{
                Busy: "A small break for a packed day.",
                Bored: "A little change of pace.",
                Returning: "No catch-up required.",
                "Low energy": "Take it gently. Rest is always okay.",
              }[reason] ||
                missions[id][3] ||
                "No equipment needed."}
            </T>
          </V>
          <Section right={<Link on={() => go("Library")}>Browse all</Link>}>
            Session outline
          </Section>
          <V c="gap">
            {steps
              .filter((b) => b.id !== null)
              .map((b, i) => (
                <RoundPreview
                  key={i + "-" + b.id}
                  block={b}
                  index={i}
                  rest={steps[1].seconds}
                />
              ))}
            <Hint>
              Move at a comfortable pace. Pause or stop if you feel discomfort.
            </Hint>
          </V>
          {reason === "Want company" && (
            <V c="top">
              <Item
                icon={Users}
                title="Invite a friend"
                sub="Leave a message in your crew"
                on={() => go("Crew")}
              />
            </V>
          )}
          <B
            c="top"
            primary
            on={() => {
              update({ running: today });
              L(minutes * 60);
              E(Date.now() + minutes * 60000);
              go("Timer");
            }}
          >
            <Play size={18} />
            <T>Start {minutes} minutes</T>
          </B>
          <B
            c="top"
            on={() => {
              update({ delays: [...new Set([...s.delays, today])] });
              go("Plan");
              toast("Plan adjusted. No catch-up sessions.");
            }}
          >
            Move to another day
          </B>
          <B
            c="top"
            on={() => {
              update({ rest: [...new Set([...s.rest, today])] });
              go("Today");
              toast("Rest is part of your routine.");
            }}
          >
            Take a rest day
          </B>
        </>
      );
      break;
    case "Timer":
      body = (
        <V c="center gap">
          <T c="caps lime top">{end ? "In progress" : "Paused"}</T>
          <T c="bold">
            Round {step.step} of {steps.length / 2} · {step.remaining}s left
          </T>
          <H>{step.id === null ? "Rest" : missions[step.id][0]}</H>
          {step.id !== null && (
            <Demo
              key={step.id + "-" + Boolean(end)}
              id={step.id}
              auto={!!end}
            />
          )}
          <Hint>
            {step.id === null
              ? "Relax and breathe comfortably."
              : missions[step.id][2]}
          </Hint>
          <V
            c="timer"
            style={{
              backgroundImage:
                "conic-gradient(#b7ff00 " +
                (100 - (left * 100) / (minutes * 60)) +
                "%, #22331c 0)",
            }}
          >
            <V c="clock">
              <T>
                {String(Math.floor(left / 60)).padStart(2, "0")}:
                {String(left % 60).padStart(2, "0")}
              </T>
            </V>
          </V>
          <Hint>Pause or stop whenever you need.</Hint>
          <V c="gap" style={{ width: "100%" }}>
            <B primary on={() => E(end ? 0 : Date.now() + left * 1000)}>
              {end ? "Pause" : "Resume"}
            </B>
            <B
              on={() => {
                setTrial(null);
                I(id === 11 ? 12 : 11);
              }}
            >
              Switch to gentle movement
            </B>
            <B
              on={() => {
                E(0);
                update({
                  running: null,
                  stops: [...s.stops, today],
                  trials: logTrial("stopped"),
                });
                go("Today");
                toast("You can start again whenever you like.");
              }}
            >
              Stop for now
            </B>
          </V>
        </V>
      );
      break;
    case "Rewards":
      body = (
        <>
          {header("Rewards", returnPage)}
          <V c="card gap bank">
            <T c="caps lime">Available coins</T>
            <V c="row">
              <Coin size={44} />
              <H>{purse.balance}</H>
            </V>
            <Hint>
              10 coins for each active day, plus a one-time bonus for each
              badge. Your crew still earns one point per active day.
            </Hint>
            <V c="row spread">
              <T>Activity +{purse.days * 10}</T>
              <T>Badges +{purse.bonus}</T>
              <T>Spent {purse.spent}</T>
            </V>
          </V>
          <Section>Avatar shop</Section>
          <Hint>
            Spend coins to unlock and wear a new look. Tap an owned look to
            equip it again.
          </Hint>
          <Store
            s={s}
            wallet={purse}
            buy={(color) => {
              set((prev) => equip(prev, color));
              toast(color + " equipped");
            }}
          />
          <Section>
            Badge collection · {purse.earned.length}/{purse.badges.length}
          </Section>
          <Hint>Tap a badge to see the goal and coin bonus.</Hint>
          <Gallery wallet={purse} />
          <Hint>
            Coins and unlocks are saved in this browser. They have no cash
            value.
          </Hint>
        </>
      );
      break;
    case "Reward":
      body = (
        <V c="gap pop">
          <Celebrate
            user={s}
            days={days.length}
            earned={s.log.filter((x) => x.day === last.day).length === 1}
          />
          <T c="caps lime">
            {last.comeback ? "Back in motion" : "Mission complete"}
          </T>
          <H>
            {s.log.filter((x) => x.day === last.day).length === 1
              ? "+1 crew point"
              : "Bonus movement"}
          </H>
          <T c="punch">
            {line(
              last.comeback
                ? "comeback"
                : count >= trend.target
                  ? "goal"
                  : "reward",
              "Every active day adds one point.",
              { move: missions[last.id][0], m: minutes },
              s.log.length,
            )}
          </T>
          <Hint>
            {minutes} {minutes === 1 ? "minute" : "minutes"} saved. One point
            per active day.
          </Hint>
          <P c="card gap" on={rewards}>
            <V c="row">
              <Coin />
              <T c="bold">
                {purse.balance > before.current.balance
                  ? "+" +
                    (purse.balance - before.current.balance) +
                    " coins earned"
                  : "Daily coins already earned"}
              </T>
              <T c="lime">Rewards</T>
            </V>
            {purse.earned
              .filter((b) => !before.current.badges[b.id].earned)
              .map((b) => (
                <V c="row" key={b.id}>
                  <MedalArt badge={b} size={65} />
                  <V c="flex">
                    <T c="caps lime">New badge</T>
                    <T c="bold">
                      {b.name} · +{b.bonus}
                    </T>
                  </V>
                </V>
              ))}
          </P>
          <Section>Would you do this again?</Section>
          <Chips
            options={["Yes", "Try another"]}
            value={
              last.rating === 1
                ? "Yes"
                : last.rating === -1
                  ? "Try another"
                  : ""
            }
            on={(v) =>
              update({
                ...(trial?.id === last.id && last.minutes === 2
                  ? {
                      trials: s.trials.map((t, i) =>
                        i === s.trials.length - 1
                          ? { ...t, feedback: v === "Yes" }
                          : t,
                      ),
                    }
                  : {}),
                log: [
                  ...s.log.slice(0, -1),
                  { ...last, rating: v === "Yes" ? 1 : -1 },
                ],
              })
            }
          />
          <Hint>
            Your rating helps personalize future missions on this device.
          </Hint>
          <B primary on={() => go("Journey")}>
            See my journey
          </B>
          <B on={() => go("Today")}>Back to today</B>
        </V>
      );
      break;
    case "Crew":
      body = (
        <>
          {header("Crew")}
          <H>Better together</H>
          <Hint>{status} · Duos of 2 or squads of up to 6.</Hint>
          <V c="top gap">
            {finder}
            {makers}
            <B on={() => go("Join")}>
              <Link2 size={18} />
              <T>Join with a code</T>
            </B>
          </V>
          {inbox}
          <Section>Your crews</Section>
          <V c="gap">
            {rooms.length ? (
              rooms
            ) : (
              <Hint>Start a crew, then share its private invite link.</Hint>
            )}
            {net.requests.length > 0 && (
              <Link on={() => go("Buddy")}>
                {net.requests.length} buddy requests →
              </Link>
            )}
          </V>
        </>
      );
      break;
    case "Create":
      body = (
        <>
          {header("Create a crew", "Crew")}
          <H>Make a {type.toLowerCase()}</H>
          <V c="gap top">
            <Chips options={["Duo", "Squad"]} value={type} on={Y} />
            <Input label="Crew name" value={name} on={F} />
            <Hint>
              {type === "Duo"
                ? "You and one friend."
                : "Invite up to five friends."}{" "}
              Train on your own schedules. Each person brings their active days
              to the shared trail.
            </Hint>
            <B
              primary
              on={() => sync("create", type, name.trim() || "My " + type)}
            >
              Create {type.toLowerCase()}
            </B>
          </V>
        </>
      );
      break;
    case "Join":
      body = (
        <>
          {header("Crew invitation", "Crew")}
          <H>Join your friends</H>
          <V c="gap top">
            <Input label="Invite code" value={code} on={K} />
            <Hint>
              Joining as {s.name}. Members see your username and total active
              days.
            </Hint>
            <Link on={() => personal("Join")}>Edit username</Link>
            <B primary on={() => sync("join", code.trim().toUpperCase())}>
              Join crew
            </B>
          </V>
        </>
      );
      break;
    case "Buddy":
      body = (
        <>
          {header("Find your buddy", "Crew")}
          <H>Find your pace</H>
          <Hint>
            {s.name} · {s.pref} · {s.time} · {s.goal}
          </Hint>
          <Link on={() => edit("Buddy")}>Edit matching preferences</Link>
          <V c="card gap top">
            <Hint>
              Share your avatar, username, activity, goal, preferred time,
              common days and compatibility breakdown with other users. Both
              people must agree to form a duo.
            </Hint>
            <B primary={!net.visible} on={() => sync("list", "", !net.visible)}>
              {net.visible ? "Hide my profile" : "Make me discoverable"}
            </B>
          </V>
          {net.requests.length > 0 && <Section>Requests</Section>}
          {net.requests.map((p) => (
            <V key={p.id} c="card gap">
              <T c="bold">
                {p.name} · {p.pref} · {p.time}
              </T>
              <V c="row">
                <B c="flex" primary on={() => sync("accept", p.id)}>
                  Accept duo
                </B>
                <B c="flex" on={() => sync("pass", p.id)}>
                  Pass
                </B>
              </V>
            </V>
          ))}
          <Branch
            s={s}
            update={(patch) => {
              limitBranch(!!patch.branch);
              update(patch);
            }}
          />
          <Section>Suggested buddies</Section>
          {s.branch && s.place === "Gym" && (
            <B primary={branchFilter} on={() => limitBranch(!sameOnly)}>
              {branchFilter ? "Clear branch filter" : "My gym branch only"}
            </B>
          )}
          {branchFilter && !net.buddies.some((p) => p.sameBranch) && (
            <Hint>No available buddies with your branch code yet.</Hint>
          )}
          <B
            on={() => {
              limitBranch(false);
              filterGym(branchFilter ? false : !gymOnly);
            }}
          >
            {gymOnly || branchFilter ? "Show everyone" : "Gym buddies only"}
          </B>
          {gymOnly && !branchFilter && (
            <Hint>
              Showing all gym branches.{" "}
              {net.buddies.some((p) => p.gym)
                ? ""
                : "No available gym buddies yet. Invite a friend below."}
            </Hint>
          )}
          <V c="gap">
            {!net.buddies.length && (
              <Hint>
                No available profiles yet. Invite a friend or check back later.
              </Hint>
            )}
            {net.buddies
              .filter((p) => (branchFilter ? p.sameBranch : !gymOnly || p.gym))
              .sort((a, b) => fit(b) - fit(a))
              .map((p) => (
                <V c="card gap" key={p.id}>
                  {matchCard(p)}
                  {p.gym && (
                    <T c="lime">
                      {p.sameBranch ? "Same gym code" : "Gym"} ·{" "}
                      {p.focus || "Balanced"}
                    </T>
                  )}
                  {p.sent ? (
                    <T c="lime">Request sent</T>
                  ) : (
                    <B on={() => sync("ask", p.id)}>Request duo</B>
                  )}
                </V>
              ))}
            <B on={() => create("Duo")}>Invite someone I know</B>
          </V>
        </>
      );
      break;
    case "Room":
      body = current ? (
        <>
          {header(current.type, "Crew")}
          <H>{current.name}</H>
          <V c="card gap">
            <T c="caps lime">Private invite code</T>
            <T c="subtitle" selectable>
              {current.code}
            </T>
            <B primary on={share}>
              Share invitation
            </B>
          </V>
          <Section right={<Link on={() => go("Journey")}>Trail →</Link>}>
            Team challenge
          </Section>
          <V c="card gap">
            <T c="subtitle">
              {points(current)} / {current.target} points{" "}
              {points(current) >= current.target ? "✓" : ""}
            </T>
            <Hint>
              One point per active day per member, including previous days.
              Adjust your shared milestone.
            </Hint>
            <Chips options={[7, 14, 30, 60]} value={goal} on={G} />
            <B on={() => sync("goal", current.code, goal)}>Save crew goal</B>
          </V>
          <Section>Shared mission</Section>
          <V c="card gap">
            {current.quest ? (
              <>
                <T c="caps lime">
                  {current.quest.auto
                    ? "Autopilot · adaptive mission"
                    : "Custom mission"}
                </T>
                <T c="subtitle">{current.quest.title}</T>
                {current.quest.score >= current.quest.target && (
                  <Celebrate user={s} days={days.length} earned={false} crew />
                )}
                <T>{current.quest.note}</T>
                {current.quest.auto && (
                  <Hint>
                    Target adjusts with availability, recent participation and
                    remaining days. A fresh mission opens after this round.
                  </Hint>
                )}
                <T c="lime bold">
                  {current.quest.score} / {current.quest.target} points ·{" "}
                  {current.quest.score >= current.quest.target
                    ? "Complete!"
                    : current.quest.daysLeft
                      ? current.quest.daysLeft + " days left"
                      : "Finished"}
                </T>
                <V c="rail">
                  <V
                    c="fill"
                    style={{
                      width:
                        Math.min(
                          100,
                          (100 * current.quest.score) / current.quest.target,
                        ) + "%",
                    }}
                  />
                </V>
                <Hint>
                  Suggested shares adapt to weekly goals and points earned. Any
                  member can contribute.
                </Hint>
                {current.quest.tasks.map((t) => (
                  <V key={t.id}>
                    <T c="bold">
                      {t.name} · {t.earned} earned
                    </T>
                    <Hint>
                      {t.assigned
                        ? t.assigned +
                          " more days · " +
                          t.minutes +
                          " min of " +
                          t.activity
                        : "No remaining commitment"}
                    </Hint>
                  </V>
                ))}
                <Hint>
                  Your pick today · {missions[rec][0]} · {duration} min. A
                  shorter version earns the same point.
                </Hint>
                <B primary on={() => setup()}>
                  Start my part
                </B>
              </>
            ) : (
              <Hint>
                Pick a deadline and a shared goal. Each member gets a personal
                routine at their own pace.
              </Hint>
            )}
            <B
              on={() => {
                Q({
                  title: "",
                  days: 7,
                  target: Math.min(7, current.members.length * 3),
                });
                go("Challenge");
              }}
            >
              {current.quest && !current.quest.auto
                ? "Replace challenge"
                : "Create challenge"}
            </B>
          </V>
          {current.quest && !current.quest.auto && (
            <B
              c="top"
              on={() => {
                if (
                  confirm(
                    "Replace this custom challenge with an adaptive crew mission?",
                  )
                )
                  sync("automatic", current.code);
              }}
            >
              Resume automatic challenges
            </B>
          )}
          <Section>Members</Section>
          {current.members.map((p) => (
            <V c="row spread" key={p.id}>
              <Portrait user={p} size={32} />
              <T c="flex">
                {p.name}
                {p.id === net.id ? " (you)" : ""}
              </T>
              <T c="lime">{p.points} pts</T>
              {p.id !== net.id && (
                <Link on={() => sync("invite", current.code, p.id)}>
                  Invite privately
                </Link>
              )}
            </V>
          ))}
          <Section>Leave a message</Section>
          <CrewMessages
            key={current.code}
            room={current}
            preferred={s.tone}
            send={(v) => sync("wave", current.code, v)}
          />
          <Section>Crew activity</Section>
          {current.events.map((e, i) => (
            <V key={i} c="card top">
              <T c="bold">{e.name}</T>
              <Hint>{e.message}</Hint>
            </V>
          ))}
          <B c="top" on={() => go("Leave")}>
            Leave crew
          </B>
        </>
      ) : (
        header("Crew", "Crew")
      );
      break;
    case "Leave":
      body = (
        <>
          {header("Leave crew", "Room")}
          <H>Leave {current?.name}?</H>
          <Hint>
            Your personal history stays with you. Your points will leave this
            crew.
          </Hint>
          <B c="top" on={() => sync("leave", current.code)}>
            Confirm leave
          </B>
        </>
      );
      break;
    case "Journey": {
      const n = current ? points(current) : days.length;
      body = (
        <>
          {header("Journey")}
          <T c="caps lime">{current?.name || "Personal trail"}</T>
          <H>Emerald Ridge</H>
          <Hint>One point per active day. Breaks never reset the trail.</Hint>
          <Valley n={n} user={s} members={current?.members || []} />
          {daily}
          <Trail n={n} loc={loc} setLoc={setLoc} start={jump} user={s} />
          {stats(
            [n, "Trail points"],
            [s.log.reduce((a, l) => a + l.minutes, 0), "Your minutes"],
          )}
          <Section right={<Link on={rewards}>View all</Link>}>
            Badges · {purse.earned.length}/{purse.badges.length}
          </Section>
          <Gallery wallet={purse} preview />
          <Section>Your activity</Section>
          {!s.log.length && <Hint>Your first mission will appear here.</Hint>}
          {s.log
            .slice()
            .reverse()
            .map((x, i) => (
              <V key={i} c="card top">
                <T c="bold">
                  {x.backup ? "Backup · " : ""}
                  {x.mode ? x.mode + " · " : ""}
                  {x.focus || missions[x.id][0]} · {x.minutes} min
                </T>
                <Hint>{x.day}</Hint>
              </V>
            ))}
        </>
      );
      break;
    }
    case "Profile":
      body = (
        <>
          {header("Profile")}
          <ProfileCard
            s={s}
            Portrait={Portrait}
            edit={() => personal("Profile")}
            routine={() => edit("Profile")}
          />
          {weekCard}
          {stats(
            [
              Math.min(100, Math.round((count * 100) / trend.target)) + "%",
              "Weekly goal",
            ],
            [days.length, "Active days"],
          )}
          {stats(
            [s.log.filter((x) => x.comeback).length, "Comebacks"],
            [s.log.length, "Missions"],
          )}
          <B c="top" on={() => go("Strength")}>
            Strength history
          </B>
          <Backup s={s} update={update} />
          {planLink}
          <Section>Coach messages</Section>
          <V c="card gap">
            <Chips
              options={["English", "Hinglish", "Simple"]}
              value={s.tone || "English"}
              on={(tone) => update({ tone })}
            />
            <Hint>
              {s.tone === "Simple"
                ? "Short, straightforward reminders."
                : "Tap shuffle on Today for another line. Exercise instructions stay in English."}
            </Hint>
            <T c="punch">{homeLine}</T>
          </V>
          <Section right={<Link on={rewards}>Open rewards</Link>}>
            My badges
          </Section>
          <Gallery wallet={purse} preview />
          <Section>My explorer</Section>
          {wardrobe}
          {coachCard}
        </>
      );
      break;
  }
  return (
    <V c="shell">
      <V key={page}>{body}</V>
      {tabs.some(([p]) => p === page) && (
        <V c="row nav">
          {tabs.map(([p, Icon]) => (
            <P
              key={p}
              c={"tab " + (p === page ? "lime" : "muted")}
              on={() => go(p)}
            >
              <Icon size={21} />
              <T>{p}</T>
            </P>
          ))}
        </V>
      )}
      {msg && (
        <V c="toast">
          <T>{msg}</T>
        </V>
      )}
    </V>
  );
}
AppRegistry.registerComponent("MoveTroop", () => App);
AppRegistry.runApplication("MoveTroop", {
  rootTag: document.getElementById("app"),
});
