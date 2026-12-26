// Original in-app copy. Private check-in answers stay on the device.
const waves = [
  "Five minutes together?",
  "Cheering you on!",
  "Join when you’re ready",
  "Gym chaloge? I’ll do the counting. Poorly.",
  "Roll call! Dumbbells present. Who’s joining?",
  "Aaj ka plan: less typing, more triceps 💪",
  "Group project where everyone gets a point? I’m in.",
  "Two-minute walk? I have premium gossip.",
  "Bring your water bottle. I’m bringing the drama.",
  "Your hype squad has clocked in 🫡",
  "Walk and talk? Voice notes have gone too far.",
  "Gym buddies by choice. Playlist critics by birth.",
];
const lines = {
  morning: [
    "Your alarm did five sets of snooze. Your turn?",
    "Freshly brewed: one {m}-minute mission. Zero delivery fee.",
    "The early bird can keep the worm. We’re here for the playlist.",
  ],
  afternoon: [
    "Your chair has had a very productive day. Give it a break?",
    "Breaking news: a {m}-minute slot just escaped your calendar.",
    "A quick movement break, before the next ‘quick call’ eats the afternoon.",
  ],
  evening: [
    "Your sofa called dibs. We negotiated {m} minutes.",
    "Tonight’s special: {m} minutes of movement, served with your favourite song.",
    "Your shoes are at the door. They’re terrible at taking hints.",
  ],
  night: [
    "The moon is doing a full orbit. A tiny stretch or a good sleep works for us.",
    "Late shift? The dumbbells can wait till tomorrow.",
    "Your pillow has a strong case tonight. Rest is on the menu.",
  ],
  home: [
    "The commute to your home gym is suspiciously short.",
    "Your living room has a vacancy for one fitness legend.",
    "Gym membership: free. Dress code: whatever you’re wearing.",
  ],
  gym: [
    "Your gym bag wants a career beyond carrying deodorant.",
    "Your playlist is warmed up. It’s been doing remixes.",
    "The dumbbells are still single. Pick up a pair?",
  ],
  outdoors: [
    "Fresh air is on a 100% discount today.",
    "The neighbourhood dogs would like to know your walking route.",
    "Your trainers have requested a field trip.",
  ],
  return: [
    "Your {days} active days are safe. We kept your spot, not a list of excuses.",
    "The sequel is here. Same hero, shorter workout, no recap required.",
    "You pressed pause. Nobody deleted your save file.",
    "Your sneakers missed you. They’ve agreed to skip the emotional speech.",
  ],
  rest: [
    "Today’s workout: one deep sigh and absolutely no guilt.",
    "Your muscles filed for paid leave. Approved.",
    "Your rest day has been confirmed. No OTP required.",
    "Recovery mode on. Even your alarm gets a day off.",
  ],
  done: [
    "Point delivered. Please rate your delivery hero: you.",
    "You moved. The group chat may now refer to you as ‘the athletic one’.",
    "Today’s point is yours. Any extra reps are bonus footage.",
  ],
  goal: [
    "Weekly goal delivered, {name}. No tracking link needed.",
    "{count} active days this week. Your calendar is asking for an autograph.",
    "Weekly goal unlocked. Somewhere, a tiny crowd is going wild.",
  ],
  close: [
    "One more active day to hit your weekly goal. Cue the dramatic music.",
    "Your weekly goal is one active day away. No need for a training montage.",
  ],
  Busy: [
    "{m} minutes. Shorter than deciding what to order.",
    "This mission fits between ‘joining in a minute’ and actually joining.",
    "A {m}-minute meeting with yourself. No slides, no follow-up email.",
  ],
  Bored: [
    "Plot twist! Today’s episode is called {move}.",
    "Routine getting stale? We’ve changed the channel.",
    "Your workout requested a remix. Hit Swap to audition another one.",
  ],
  Returning: [
    "No late fees. No backlog. Just {m} minutes if you’re up for it.",
    "Welcome to season two, {name}. We skipped the awkward recap.",
    "The only thing we’re catching up on is gossip.",
  ],
  "Low energy": [
    "Battery saver mode. Even the warm-up is speaking softly.",
    "Low battery? You can always plug into the sofa today.",
    "A little movement or a proper rest. Both pass the vibe check.",
  ],
  "Want company": [
    "Send the invite. It’s harder to ignore a gym buddy than a group project.",
    "One buddy, two playlists, endless negotiations.",
    "A {m}-minute mission with a friend counts as a social life.",
  ],
  Walking: [
    "{m} minutes of walking. Your thoughts can come along for free.",
    "Give your shoes some work experience.",
    "Your phone has been scrolling. Time to let your feet do it.",
  ],
  Mobility: [
    "Your shoulders have been trying to become earrings. Let them relax.",
    "Your joints are asking for a little elbow room.",
    "Unfold gently, {name}. You’ve been in laptop mode.",
  ],
  Strength: [
    "Today’s special: {move}. Served one rep at a time.",
    "Training for the day all the grocery bags come home in one trip.",
    "Your future pickle jars are getting nervous.",
  ],
  Dance: [
    "Your living room tour starts in three, two…",
    "No judges. No choreography. Just outstanding confidence.",
    "Your playlist finally gets a backup dancer.",
  ],
  Cardio: [
    "A little cardio, minus the panic of chasing a bus.",
    "Today’s warm-up act is you. Also the headliner.",
    "Your feet have entered the chat.",
  ],
  reward: [
    "{m} minutes delivered. Your {animal} is doing a victory lap.",
    "{name}, you gave {move} a very convincing performance.",
    "{m} minutes in the bank. Interest paid in bragging rights.",
  ],
  comeback: [
    "That comeback deserves a slow-motion entrance, {name}.",
    "Look who’s back! Your {animal} has been rehearsing this applause.",
    "You came back. That’s the plot twist we were rooting for.",
  ],
  surprise: [
    "Mystery mission for {name}. Side effects may include a better playlist.",
    "Your {animal} picked this one. Complaints go to the forest department.",
    "Today’s lucky dip has zero burpees hiding in it.",
  ],
  invite: [
    "Two minutes together? Your shoes can meet my shoes.",
    "Join me for two minutes whenever you like. I’ve saved you the good imaginary treadmill.",
    "Two-minute gym date? No dress code, no pressure.",
  ],
};
const hindi = {
  start: [
    "{name}, gym chalein? Bas {m} minute. Auto bhi nahi bulana padega.",
    "Aaj ka special: {m} minute movement, guilt bilkul free.",
    "{name}, playlist toh ready hai. Bas hero ki entry baaki hai.",
    "Kal se pakka? Aaj trailer hi sahi.",
  ],
  return: [
    "Arre {name}, welcome back! Purane points safe hain, attendance ka viva nahi hai.",
    "Picture abhi baaki hai, {name}. Aaj sirf chhota sa scene.",
  ],
  rest: [
    "Aaj muscles ki chhutti hai. Leave application approved.",
    "Aaj ka target: aaraam. Koi jugaad nahi chahiye.",
  ],
  reward: [
    "{name}, {m} minute done! Taaliyan toh banti hain.",
    "Kya baat hai, {name}! Aaj ka scene sorted.",
  ],
  Busy: [
    "Bas {m} minute. ‘Kya khaayein?’ decide karne mein zyada lagta hai.",
    "Calendar full hai? Mini mission ko thodi si jagah de do.",
  ],
  Bored: [
    "Roz roz wahi? Aaj workout mein thoda tadka.",
    "Bore ho gaye? Swap dabao, scene badlo.",
  ],
  "Low energy": [
    "Aaj battery low hai? Halka sa stretch ya seedha rest.",
    "Aaj slow chalega, {name}. Koi race nahi hai.",
  ],
  "Want company": [
    "Dost ko bulao. Gossip ke saath movement free.",
    "Gym partner chahiye? Crew mein awaaz lagao.",
  ],
  goal: [
    "{count} din active! Ab toh calendar bhi fan hai, {name}.",
    "Weekly target poora. Taaliyan kidhar hain?",
  ],
  done: [
    "Aaj ka point mil gaya. Ab chill bhi ek skill hai.",
    "Workout ho gaya, {name}. Ab playlist pe debate karein?",
  ],
  invite: [
    "Do minute saath chalein? Gossip meri taraf se.",
    "Mini workout karein? Jab mann ho, tab join karo.",
  ],
  surprise: [
    "Aaj dabbe mein kya hai? Surprise mission!",
    "Ek chhota sa surprise, {name}. Khol ke dekho.",
  ],
};
function say(kind, ctx, index = 0) {
  const { s, today } = ctx;
  if (s.tone === "Simple") return ctx.plain;
  let key = kind;
  if (s.tone === "Hinglish")
    key =
      { Returning: "return", comeback: "return", close: "start" }[key] || key;
  const pool =
    s.tone === "Hinglish"
      ? hindi[key] || hindi.start
      : lines[key] || lines.home;
  const seed = [...(s.key + kind)].reduce(
    (a, c) => (a * 31 + c.charCodeAt(0)) >>> 0,
    0,
  );
  const choice =
    (seed + Math.floor(Date.parse(today) / 86400000) + index) % pool.length;
  return pool[choice].replace(
    /\{(\w+)\}/g,
    (_, k) => ({ name: s.name, animal: s.animal, ...ctx })[k],
  );
}
function homeKind(ctx, hour) {
  const { s, today, active, back, count, target } = ctx;
  if (s.rest.includes(today)) return "rest";
  if (active) return count >= target ? "goal" : "done";
  if (back) return "return";
  if (count && count === target - 1) return "close";
  if (hour >= 22 || hour < 5) return "night";
  if ((Number(today.slice(-2)) + s.log.length) % 2)
    return s.place.toLowerCase();
  return hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
}
const crewLines = {
  English: {
    Invite: [
      waves[0],
      waves[7],
      "{crew}, quick gym date? I’ve already done the hardest part. Found both socks.",
      waves[10],
      waves[8],
      waves[4],
    ],
    Cheer: [
      waves[1],
      waves[9],
      "{crew}, I’d give you a standing ovation but yesterday was leg day.",
      waves[6],
      "Our group chat just developed calves.",
      "Someone get {crew} a trophy. Preferably one with a bottle holder.",
    ],
    Comeback: [
      waves[2],
      "{crew}, shall we restart? I’ve forgotten my gym playlist but remembered the gossip.",
      "No reunion speeches. Just a walk whenever you fancy it.",
      "Saved you a spot. The dumbbells have agreed to act normal.",
      "Two minutes together? No catch-up homework.",
      "Welcome back! We kept your spot and absolutely none of the attendance records.",
    ],
  },
  Hinglish: {
    Invite: [
      "{crew}, gym chalein? Gossip ka pre-workout ready hai.",
      waves[3],
      waves[5],
      "Bas do minute walk? Chai ki tapri tak toh banta hai.",
      "Gym ka plan Goa wale plan jaisa mat banana. Aaj kaun aa raha hai?",
      "Playlist ready hai. Tum bas aa jao, DJ ki fees ek high-five hai!",
    ],
    Cheer: [
      "{crew}, kya baat hai! Aaj toh dumbbells bhi impressed hain.",
      "Taaliyan bajao, team! Meri toh arm day ke baad baj nahi rahi.",
      "Apni squad ka alag hi scene hai. Reps bhi, bakbak bhi.",
      "{crew} ki hype team reporting for duty 🫡",
      "Chhota workout, badiya effort. Full marks, boss!",
      "Aaj ka pump dekh ke mirror bhi bola, wah!",
    ],
    Comeback: [
      "{crew}, comeback karein? Koi viva nahi, bas thodi walk.",
      "Arre welcome back! Gym mein late fees nahi lagti.",
      "Jab mann ho, aa jaana. Tumhari jagah aur meri bakbak dono ready hain.",
      "Break ke baad entry toh hero wali honi chahiye. Slow motion bhi chalega.",
      "Kal se pakka? Aaj bas trailer kar lein?",
      "Hisaab kitaab chhodo, do minute saath chalein?",
    ],
  },
  Simple: {
    Invite: [
      "{crew}, who’s free for a short walk?",
      waves[0],
      "Anyone up for a stretch?",
    ],
    Cheer: [
      waves[1],
      "Nice work, {crew}. Every effort counts.",
      "Thanks for showing up together.",
    ],
    Comeback: [
      waves[2],
      "Welcome back, {crew}. Let’s take it easy.",
      "Happy to start small together.",
    ],
  },
};
function messages(name, tone, topic) {
  const group = Object.hasOwn(crewLines, tone)
    ? crewLines[tone]
    : crewLines.English;
  return (Object.hasOwn(group, topic) ? group[topic] : []).map((t) =>
    t.replace("{crew}", () => name),
  );
}
function validWave(name, text) {
  return (
    waves.includes(text) ||
    Object.keys(crewLines).some((t) =>
      Object.keys(crewLines[t]).some((k) =>
        messages(name, t, k).includes(text),
      ),
    )
  );
}
module.exports = { waves, say, homeKind, messages, validWave };
