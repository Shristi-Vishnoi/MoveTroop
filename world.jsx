import React from "react";
import { prizes } from "./insights";
const colors = {
  Lime: "#b7ff00",
  Coral: "#ff966d",
  Sky: "#80dbff",
  Gold: "#ffd34f",
  Orchid: "#ce8bff",
  Glacier: "#42ffda",
  Sunset: "#ff5393",
};
function Head({ user }) {
  const panda = user.animal === "Panda",
    fox = !panda && user.animal !== "Cat";
  const accent = colors[user.color] || colors.Lime;
  const black = "#101b1e",
    cream = "#ffefcd",
    fur = panda ? cream : fox ? "#f38845" : "#8bb4cd";
  return (
    <g>
      <circle
        r="30"
        cx="32"
        cy="32"
        fill="#102220"
        stroke={accent}
        strokeWidth="2"
      />
      {[1, -1].map((i) => (
        <g key={i} transform={i === 1 ? "" : "translate(64 0) scale(-1 1)"}>
          {panda ? (
            <circle cx="16" cy="18" r="9" fill="#303943" />
          ) : (
            <>
              <path d="M13 29L11 8L29 19" fill={fur} />
              <path d="M16 23L15 14L23 19" fill="#703931" />
            </>
          )}
        </g>
      ))}
      <path
        d="M32 15 Q51 15 54 38 Q45 52 32 52 Q19 52 10 38 Q13 15 32 15"
        fill={fur}
      />
      {fox && <path fill={cream} d="M10 36Q20 28 32 41Q44 28 54 36L32 54Z" />}
      {[23, 41].map((cx) => (
        <g key={cx}>
          {panda && <ellipse cx={cx} cy="32" rx="7" ry="8" fill={black} />}
          <circle cx={cx} cy="31" r="3.3" fill={black} />
          <circle cx={cx + 1} cy="30" r="1.2" fill="white" />
        </g>
      ))}
      <path
        d="M28 38Q32 36 36 38L32 42Z M15 46L32 51L49 46L47 52L32 58L17 52Z"
        fill={black}
      />
      <path d="M14 45L32 50L50 45L47 51L32 56L17 51Z" fill={accent} />
      {["Gold", "Orchid", "Glacier", "Sunset"].includes(user.color) && (
        <g fill={accent} stroke="#16201d" strokeWidth="1.2">
          {user.color === "Gold" ? (
            <path d="M20 9L27 14L32 5L37 14L44 9L42 19H22Z" />
          ) : user.color === "Orchid" ? (
            <path d="M18 18L10 12V24L18 20L26 24V12Z" />
          ) : user.color === "Glacier" ? (
            <path d="M12 20Q32 9 52 20L51 25Q32 17 13 25Z" />
          ) : (
            <path d="M14 19Q30 -3 46 17L55 20H14Z" />
          )}
        </g>
      )}
      <circle
        cx="51"
        cy="49"
        r="10"
        fill={black}
        stroke={accent}
        strokeWidth="1.5"
      />
      <path
        transform="translate(51 49)"
        fill={accent}
        d={
          {
            Ember: "M0 -7Q9 4 0 6Q-8 5 -2 -4L-2 0Z",
            Crystal: "M0 -7L6 0L0 7L-6 0Z",
            Crown: "M-7 -4L-3 0L0 -6L3 0L7 -4L5 5H-5Z",
            Comet: "M6 -6L2 4Q-3 9 -6 3Q-7 -2 -2 -3Z",
            Aurora: "M-7 1L-4 -5L-1 1L2 -6L6 1L5 6L2 0L-1 6L-4 0L-6 5Z",
          }[user.pin] || "M0 6V0Q-7 1 -7 -5Q-1 -5 0 -1Q1 -6 7 -6Q6 0 1 1V6Z"
        }
      />
    </g>
  );
}
export function Portrait({ user, size }) {
  return (
    <svg
      role="img"
      aria-label={(user.animal || "Fox") + " wearing " + (user.pin || "Sprout")}
      width={size}
      height={size}
      viewBox="0 0 64 64"
    >
      <Head user={user} />
    </svg>
  );
}
const places = [
  "Meadow",
  "Lantern grove",
  "Lake camp",
  "Observatory",
  "Aurora peaks",
];
export function Valley({ n, user, members }) {
  const phase = Math.min(4, Math.floor(n / 3));
  const crew = members.length ? members : [user];
  return (
    <div className="valley">
      <svg
        aria-label={
          places[phase] + " at " + n + (n === 1 ? " point" : " points")
        }
        role="img"
        viewBox="0 0 350 208"
        width="100%"
      >
        <defs>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop
              stopColor={
                ["#174444", "#205553", "#1c3453", "#201e4a", "#181839"][phase]
              }
            />
            <stop
              offset=".7"
              stopColor={
                ["#ffc788", "#efbd83", "#90d7d3", "#8990d3", "#69eaa3"][phase]
              }
            />
          </linearGradient>
        </defs>
        <rect width="350" height="210" fill="url(#dusk)" />
        {phase >= 4 && (
          <path
            className="aurora"
            d="M-10 44Q64 3 125 40T350 16L350 34Q180 92 100 50T0 63Z"
            fill="#a5ff66"
            opacity=".45"
          />
        )}
        {Array.from({ length: Math.min(n * 2 + 5, 50) }, (_, i) => (
          <circle
            key={i}
            cx={(19 + i * 53) % 345}
            cy={(7 + i * 23) % 74}
            r={i % 3 === 0 ? 1.5 : 0.7}
            fill="white"
            opacity=".7"
          />
        ))}
        <circle cx="247" cy={70 - phase * 10} r="26" fill="#faffc7" />
        <path
          d="M0 103L58 55 92 81 153 33 188 69 203 59 249 97 309 54 350 92V183H0"
          fill="#406460"
        />
        <path
          d="M116 62l37-29 35 36-24-14-6 5-7-12-16 15 3-9Z"
          fill="#baddcd"
        />
        <path d="M0 76L132 133 200 98 236 116 350 70V211H0" fill="#183b36" />
        {phase >= 2 && <path d="M0 117H350V171H0" fill="#548e8a" />}
        <path d="M0 136Q110 165 210 142T350 147V210H0" fill="#1a3225" />
        <path
          d="M88 150Q200 139 143 163T199 209H255Q105 174 162 162T88 150"
          fill="#9bb957"
        />
        {Array.from({ length: Math.min(3 + n, 21) }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              (i % 2 ? 350 - i * 4 : i * 4) +
              " " +
              (149 + (i % 4) * 7) +
              ") scale(" +
              (1 - (i % 4) * 0.11) +
              ")"
            }
            d="M0 -84L-16 -48H-9L-24 -25H-13L-31 0H30L12 -25H23L8 -48H16Z"
            fill={i % 3 ? "#0b2520" : "#285340"}
          />
        ))}
        {phase >= 1 && (
          <g>
            <path d="M42 148L64 115L89 148Z" fill="#ffbf60" />
            <path d="M64 115L92 115L113 148H89Z" fill="#d17643" />
            <path d="M54 148L64 130L74 148Z" fill="#422b2c" />
          </g>
        )}
        {phase >= 3 && (
          <g fill="#c1dac7">
            <path d="M245 139V99H284V139Z" />
            <path d="M240 99a25 25 0 0 1 50 0Z" fill="#5788a1" />
            <path d="M269 83L296 58" stroke="#cce2da" strokeWidth="10" />
            <rect x="257" y="111" width="12" height="28" fill="#314474" />
          </g>
        )}
        {crew.map((m, i) => (
          <g
            key={m.id || i}
            transform={
              "translate(" +
              (175 - crew.length * 20 + i * 40) +
              " 155) scale(.6)"
            }
          >
            <Head user={m} />
          </g>
        ))}
      </svg>
      <div>
        <b>{places[phase]}</b>
        <span>
          {phase < 4
            ? 3 - (n % 3) + " pts to " + places[phase + 1]
            : n + " trail points"}
        </span>
      </div>
    </div>
  );
}
export function Celebrate({ user, days, earned, crew = false }) {
  const pin = earned && prizes.find(([, v]) => v === days);
  return (
    <div className="celebrate">
      <Portrait user={{ ...user, pin: pin ? pin[0] : user.pin }} size={102} />
      <strong>
        {crew
          ? "Crew milestone unlocked"
          : pin
            ? pin[0] + " pin unlocked"
            : earned && days % 3 === 0
              ? "New trail milestone"
              : "You showed up"}
      </strong>
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 47) % 100) + "%",
            background: ["#b7ff00", "#79dbff", "#ff9a67"][i % 3],
            animationDelay: (i % 7) * 0.09 + "s",
          }}
        />
      ))}
    </div>
  );
}
