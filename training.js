// IDs 0–25 are permanent. Keep logged workouts readable across app versions.
export const equipment = [
  [
    "Chest press",
    "Strength",
    "Set the seat so the handles line up with your mid-chest. Keep your back supported. Press forward, then slowly return.",
    "Gym",
  ],
  [
    "Seated cable row",
    "Strength",
    "Sit tall with your feet braced. Pull the handle toward your ribs with your elbows close. Return without leaning.",
    "Gym",
  ],
  [
    "Leg extension",
    "Strength",
    "Align the machine pivot with your knee and the pad above your ankles. Straighten your legs smoothly without locking your knees, then lower.",
    "Gym",
  ],
  [
    "Lat pulldown",
    "Strength",
    "Set the thigh pad snugly. Pull the bar toward your upper chest, keeping it in front of you. Return slowly.",
    "Gym",
  ],
  [
    "Shoulder press",
    "Strength",
    "Set handles near shoulder height. Keep your back supported and ribs down. Press up within a comfortable range, then return.",
    "Gym",
  ],
  [
    "Cable curl",
    "Strength",
    "Face a low pulley with elbows by your sides. Curl the handle toward your shoulders without swinging, then lower it.",
    "Gym",
  ],
  [
    "Bodyweight squat",
    "Strength",
    "Stand with feet comfortably apart. Send your hips back and bend your knees a little, then stand tall. Keep your heels down.",
  ],
  [
    "Band curl",
    "Strength",
    "Stand on the middle of an intact light band with both feet. Hold one end in each hand. Curl slowly, then release with control.",
    "Band",
  ],
  [
    "Dumbbell press",
    "Strength",
    "Hold light weights beside your shoulders. Stand tall, press up without arching your back, then lower gently.",
    "Weights",
  ],
];
export const modes = ["Gym", "Home", "Anywhere"];
export const modeName = (place) => (place === "Outdoors" ? "Anywhere" : place);
export const groups = {
  "Full body": [28, 26, 27, 30, 31],
  Chest: [26, 6, 30],
  Back: [27, 29, 23],
  Legs: [28, 32, 8],
  Shoulders: [30, 34, 11],
  Arms: [31, 10, 33],
};
export const swaps = {
  26: [6],
  27: [23, 29],
  28: [32, 7],
  29: [27, 23],
  30: [34, 22],
  31: [10, 33],
  6: [26],
  23: [27],
  32: [28, 7],
  8: [32],
  34: [30],
  11: [30],
  10: [31, 33],
  33: [10, 31],
  7: [32],
  22: [30],
};
export function gymPlan(s, slot = 0) {
  const rotation =
    s.focus && s.focus !== "Balanced"
      ? [s.focus, "Legs", "Back", "Chest", "Shoulders", "Arms"].filter(
          (g, i, a) => a.indexOf(g) === i,
        )
      : s.level === "New"
        ? ["Full body", "Legs", "Back", "Chest", "Shoulders", "Arms"]
        : ["Chest", "Legs", "Back", "Shoulders", "Arms", "Full body"];
  const completed = new Set(
    s.log.filter((x) => x.sets?.length).map((x) => x.day),
  ).size;
  const focus = rotation[(completed + slot) % rotation.length];
  return {
    focus,
    length: s.gymTime || 45,
    rounds: s.level === "New" ? 1 : s.level === "Some" ? 2 : 3,
    ids: groups[focus].slice(
      0,
      s.gymTime === 15 ? 2 : s.gymTime === 30 ? 3 : 5,
    ),
  };
}
export function historyFor(log, id) {
  return log.flatMap((entry) => {
    const sets = (entry.sets || []).filter((row) => row.id === id);
    if (!sets.length) return [];
    return [
      {
        day: entry.day,
        sets,
        best: Math.max(...sets.map((row) => row.kg)),
        reps: sets.reduce((n, x) => n + x.reps, 0),
        volume: sets.reduce((n, x) => n + x.reps * x.kg, 0),
      },
    ];
  });
}
export function validSet(reps, kg) {
  return (
    /^\d{1,3}$/.test(String(reps)) &&
    Number(reps) > 0 &&
    /^\d{1,3}(\.\d{1,2})?$/.test(String(kg))
  );
}
export const confidence = [
  "Find the machine and compare its setup diagram with the demo.",
  "Ask a gym instructor to check the seat, pads and starting position.",
  "Practise a comfortable movement with the lightest suitable resistance.",
];
export const homeChoices = [
  ["Bodyweight", 32, "None"],
  ["Small space", 14, "None"],
  ["Resistance band", 33, "Band"],
  ["Dumbbells", 10, "Weights"],
  ["Chair exercises", 7, "Chair"],
];
export const anywhereChoices = [
  ["Outdoor walking challenge", 19, 10, "None"],
  ["Two-minute reset", 11, 2, "None"],
  ["Desk break", 4, 5, "Chair"],
  ["Stretch & mobility", 13, 5, "None"],
  ["Low-energy alternative", 12, 2, "None"],
];
