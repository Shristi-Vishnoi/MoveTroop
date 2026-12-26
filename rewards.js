import { missions } from "./logic";
export const shop = [
  { color: "Gold", cost: 25 },
  { color: "Orchid", cost: 50 },
  { color: "Glacier", cost: 80 },
  { color: "Sunset", cost: 120 },
];
export function wallet(s) {
  const days = new Set(s.log.map((l) => l.day)).size;
  const types = new Set(s.log.map((l) => missions[l.id]?.[1])).size;
  const minutes = s.log.reduce((n, l) => n + l.minutes, 0);
  const badges = [
    ["First steps", "Finish your first mission", days, 1, 15],
    [
      "Small steps",
      "Finish five missions of five minutes or less",
      s.log.filter((l) => l.minutes <= 5).length,
      5,
      15,
    ],
    [
      "Back in motion",
      "Complete a session after a break",
      Number(s.log.some((l) => l.comeback)),
      1,
      20,
    ],
    [
      "Finding my rhythm",
      "Meet your weekly activity goal",
      Number(!!s.rhythm),
      1,
      20,
    ],
    ["Trail scout", "Move on three different days", days, 3, 15],
    ["Mix master", "Try three activity categories", types, 3, 20],
    ["Half hour", "Log 30 minutes across your sessions", minutes, 30, 20],
    ["Seven summits", "Move on seven days, at any pace", days, 7, 30],
    ["All rounder", "Try all five activity categories", types, 5, 35],
    ["Century", "Accumulate 100 minutes of movement", minutes, 100, 40],
    ["Trailblazer", "Reach 15 active days", days, 15, 50],
    ["North star", "Reach 30 active days", days, 30, 75],
  ].map(([name, goal, value, total, bonus], id) => ({
    id,
    name,
    goal,
    value: Math.min(value, total),
    total,
    bonus,
    earned: value >= total,
  }));
  const earned = badges.filter((b) => b.earned);
  const bonus = earned.reduce((n, b) => n + b.bonus, 0);
  const spent = shop
    .filter((x) => s.owned?.includes(x.color))
    .reduce((n, x) => n + x.cost, 0);
  return {
    badges,
    earned,
    bonus,
    spent,
    days,
    balance: 10 * days + bonus - spent,
  };
}
export function equip(s, color) {
  const item = shop.find((x) => x.color === color);
  if (!item) return s;
  if (s.owned?.includes(color)) return { ...s, color };
  if (wallet(s).balance < item.cost) return s;
  return { ...s, color, owned: [...(s.owned || []), color] };
}
