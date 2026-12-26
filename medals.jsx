import React from "react";
import {
  Footprints,
  Feather,
  Flame,
  AudioLines,
  Compass,
  Shuffle,
  Timer,
  MountainSnow,
  Orbit,
  Trophy,
  Trees,
  Star,
  LockKeyhole,
  Check,
} from "lucide-react";
import { Portrait } from "./world";
import { shop } from "./rewards";
const symbols = [
  Footprints,
  Feather,
  Flame,
  AudioLines,
  Compass,
  Shuffle,
  Timer,
  MountainSnow,
  Orbit,
  Trophy,
  Trees,
  Star,
];
const gems = [
  "#bbff23",
  "#5deacc",
  "#ff9950",
  "#b8a1ff",
  "#77dbff",
  "#ff95ae",
  "#ffce47",
  "#8bbaff",
  "#c1a2ff",
  "#ffc54d",
  "#60efa3",
  "#fce88b",
];
export function Coin({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="21" r="18" fill="#9a5a0c" />
      <circle
        cx="20"
        cy="18"
        r="17"
        fill="#ffd24d"
        stroke="#fff1a9"
        strokeWidth="2"
      />
      <circle
        cx="20"
        cy="18"
        r="13"
        fill="#efac24"
        stroke="#d88b15"
        strokeWidth="1.4"
      />
      <path d="M21 6L11 20H18L16 30L29 15H22L25 6Z" fill="#fff5bc" />
    </svg>
  );
}
export function MedalArt({ badge: b, size = 86 }) {
  const Icon = symbols[b.id],
    c = gems[b.id],
    key = "metal" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const path = [
    "M50 4L85 17L89 48Q86 77 50 94Q14 77 11 48L15 17Z",
    "M50 4L89 26V72L50 95L11 72V26Z",
    "M50 3L62 12L78 12L83 28L94 40L89 55L89 70L73 78L64 90L50 87L36 90L27 78L11 70L11 55L6 40L17 28L22 12L38 12Z",
  ][b.id % 3];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 105"
      className={b.earned ? "won" : "waiting"}
      role="img"
      aria-label={b.name + (b.earned ? " earned" : " locked")}
    >
      <defs>
        <linearGradient id={key} x2=".55" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".32" stopColor={c} />
          <stop offset=".64" stopColor={c} />
          <stop offset="1" stopColor="#182119" />
        </linearGradient>
      </defs>
      <path
        d={path}
        transform="translate(0 4)"
        fill="#080f0b"
        stroke={c}
        strokeWidth="2"
      />
      <path d={path} fill={"url(#" + key + ")"} />
      <path d={path} transform="translate(5 5) scale(.9)" fill="#101e19" />
      <circle cx="50" cy="45" r="29" fill={c} opacity=".14" />
      <circle
        cx="50"
        cy="45"
        r="27"
        fill="none"
        stroke={c}
        strokeWidth="1.3"
        strokeDasharray="2 3"
      />
      <Icon
        x="32"
        y="27"
        width="36"
        height="36"
        size={36}
        strokeWidth={2.2}
        color={c}
      />
      <path d="M12 64L35 71H65L88 64L84 77L50 88L16 77Z" fill={c} />
      <path d="M26 72L39 76M74 72L61 76" stroke="#142118" strokeWidth="2" />
      <circle
        cx="50"
        cy="77"
        r="11"
        fill="#0c1411"
        stroke={c}
        strokeWidth="2"
      />
      {b.earned ? (
        <Check x="43" y="70" size={14} strokeWidth={3} color={c} />
      ) : (
        <LockKeyhole x="44" y="71" size={12} color="white" />
      )}
    </svg>
  );
}
export function Gallery({ wallet, preview = false }) {
  const [selected, select] = React.useState(null);
  const list = preview
    ? [...wallet.earned, ...wallet.badges.filter((b) => !b.earned)].slice(0, 3)
    : wallet.badges;
  return (
    <div className="medals">
      {list.map((b) => (
        <React.Fragment key={b.id}>
          <button
            type="button"
            aria-expanded={selected === b.id}
            className={"badge " + (selected === b.id ? "picked" : "")}
            onClick={() => select(selected === b.id ? null : b.id)}
          >
            <MedalArt badge={b} />
            <strong>{b.name}</strong>
            <span>{b.earned ? "Earned" : b.value + " / " + b.total}</span>
            <progress max={b.total} value={b.value} aria-label={b.goal} />
          </button>
          {selected === b.id && (
            <div className="badgeInfo" role="status">
              <b>{b.goal}</b>
              <span>
                <Coin size={18} />
                {b.bonus} coins {b.earned ? "earned" : "on unlock"}
              </span>
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
export function Store({ s, wallet, buy }) {
  return (
    <div className="goods">
      {shop.map((item) => {
        const owned = s.owned?.includes(item.color),
          wear = s.color === item.color,
          need = item.cost - wallet.balance;
        return (
          <button
            key={item.color}
            disabled={wear || (!owned && need > 0)}
            onClick={() => buy(item.color)}
          >
            <Portrait size={68} user={{ ...s, color: item.color }} />
            <strong>{item.color}</strong>
            <span>
              {wear ? (
                "Equipped"
              ) : owned ? (
                "Equip"
              ) : (
                <>
                  Buy · <Coin size={18} />
                  {item.cost}
                </>
              )}
            </span>
            {!owned && need > 0 && <small>{need} more needed</small>}
          </button>
        );
      })}
    </div>
  );
}
