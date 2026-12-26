process.env.PORT = "8821";
process.env.STORE = "test-" + Date.now() + ".json";
const server = require("./server.js");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const open = async () => {
      let p = await browser.newPage({ viewport: { width: 390, height: 844 } });
      p.setDefaultTimeout(10000);
      p.on("pageerror", (e) => console.log(e));
      await p.goto("http://127.0.0.1:8821");
      await p.waitForTimeout(700);
      return p;
    };
    let a = await open();

    const tap = (p, t) => p.getByText(t, { exact: true }).last().click();
    const p = await open();
    const requests = [];
    p.on("request", (r) => {
      if (r.url().endsWith("/sync")) requests.push(r.postData());
    });
    await tap(p, "Profile");
    await tap(p, "Set up profile");
    const field = (name) => p.getByLabel(name, { exact: true });
    await field("Username").fill("Ira");
    await field("Age").fill("250");
    await tap(p, "Save profile");
    await p.getByRole("alert").first().waitFor();
    await field("Age").fill("24");
    await field("Height").fill("168");
    await field("Weight").fill("62.5");
    await p.locator("textarea").fill("Run my first 5K with friends");
    const expand = (title) =>
      p.locator("summary").filter({ hasText: title }).click();
    await expand("About me");
    await field("First name").fill("Private test");
    await expand("Goals & measurements");
    await field("Target weight (kg)").fill("63");
    await expand("Daily targets");
    await field("Daily steps (steps)").fill("7500");
    await expand("Training & recovery");
    await field("Biggest obstacle").selectOption("Limited time");
    await field("Injuries, movement limits or exercises to avoid").fill(
      "Private test",
    );
    await tap(p, "Save profile");
    await p.getByText("Ira", { exact: true }).first().waitFor();
    await p.reload();
    await tap(p, "Profile");
    await p.getByText("Run my first 5K with friends").waitFor();
    await tap(p, "My details & targets");
    for (const value of ["63 kg", "7500 steps", "Limited time"])
      await p.getByText(value, { exact: true }).first().waitFor();
    await tap(p, "My details & targets");
    if (
      !requests.some((x) => x.includes("Ira")) ||
      requests.some((x) =>
        /"(age|height|weight|why|limits|usualBarrier|stepsGoal|targetWeight)"|Private test|Run my first/.test(
          x,
        ),
      )
    )
      throw Error("Profile sync failed");
    if (process.env.PROFILE_SHOT)
      await p.screenshot({ path: process.env.PROFILE_SHOT });
    await tap(p, "Edit profile");
    await field("Age").fill("30");
    await tap(p, "Cancel");
    await tap(p, "Edit profile");
    if ((await field("Age").inputValue()) !== "24")
      throw Error("Cancelled edit saved");
    await field("Weight").fill("");
    await tap(p, "Save profile");
    await tap(p, "Edit profile");
    if (await field("Weight").inputValue()) throw Error("Clear failed");
    await p.close();
    console.log(
      "Profile validation, persistence, privacy, cancel and clear passed",
    );

    const g = await open();
    await tap(g, "Gym");
    await tap(g, "Legs");
    await tap(g, "Start gym workout");
    await tap(g, "Equipment busy? Swap");
    if (await g.getByText(/Chair rise · Chair/).count())
      throw Error("Unavailable item");
    await tap(g, "Bodyweight squat · Bodyweight");
    await g.getByPlaceholder("Reps").fill("10");
    await g.getByPlaceholder("0 if none").fill("0");
    await tap(g, "Log set");
    await tap(g, "End rest");
    await g.reload();
    await tap(g, "Resume workout");
    await g.getByPlaceholder("Enter time spent").fill("4");
    await tap(g, "Finish & save workout");
    await tap(g, "Yes");
    await tap(g, "Back to today");
    await tap(g, "Need a backup today?");
    await tap(g, "No gym · 15 min at home without equipment");
    await tap(g, "Start 15 minutes");
    await g.evaluate(() => {
      const t = Date.now() + 901000;
      Date.now = () => t;
    });
    await g.getByText("Bonus movement", { exact: true }).waitFor();
    const state = await g.evaluate(() =>
      JSON.parse(localStorage["movecrew-v1"]),
    );
    if (
      state.place !== "Gym" ||
      state.log[0].sets[0].id !== 32 ||
      state.log[1].mode !== "Home" ||
      !state.log[1].backup
    )
      throw Error("Invalid log");
    await tap(g, "Yes");
    await tap(g, "Back to today");
    await tap(g, "Anywhere");
    await tap(g, "Outdoor walking challenge · 10 min");
    await g.getByText("Trail stroll", { exact: true }).first().waitFor();
    console.log(
      "Gym swap, rest, resume, backup, daily credit and Anywhere passed",
    );
    await tap(g, "15");
    await g.getByText("Start 15 minutes", { exact: true }).waitFor();
    await g.getByText("Trail stroll", { exact: true }).first().waitFor();
    await g.reload();
    await tap(g, "Profile");
    await tap(g, "Back up or restore workouts");
    const download = g.waitForEvent("download");
    await tap(g, "Download history");
    const path = await (await download).path();
    const fresh = await open();
    await tap(fresh, "Profile");
    await tap(fresh, "Back up or restore workouts");
    const file = fresh.locator("input[type=file]");
    await file.setInputFiles(path);
    await tap(fresh, "Merge history");
    await fresh.getByText("History restored.").waitFor();
    await file.setInputFiles(path);
    await fresh.getByText("No new workouts to add.").waitFor();
    await file.setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await fresh.getByText(/Invalid history file/).waitFor();
    await fresh.reload();
    const restored = await fresh.evaluate(() =>
      JSON.parse(localStorage["movecrew-v1"]),
    );
    if (
      restored.key === state.key ||
      restored.log.length !== 2 ||
      restored.log[0].sets[0].reps !== 10
    )
      throw Error("Invalid restore");
    await tap(fresh, "Home");
    await tap(fresh, "Resistance band · Band curl");
    await tap(fresh, "10");
    await fresh.getByText("Band curl", { exact: true }).first().waitFor();
    await fresh.reload();
    await tap(fresh, "Gym");
    await tap(fresh, "Find a gym buddy");
    await tap(fresh, "Match at my gym");
    await fresh.getByLabel("Gym branch code").fill("TEST123");
    await tap(fresh, "Save code and use Gym mode");
    await fresh.getByText("Clear branch filter").waitFor();
    await tap(fresh, "Remove branch code");
    await fresh.close();
    console.log(
      "Duration lock, restore, duplicate prevention, malformed file and branch UI passed",
    );

    await g.close();

    const coach = await open();
    await tap(coach, "Thinking of skipping today?");
    await tap(coach, "Tired");
    await coach.getByText("Take it easy · 2 min").waitFor();
    if (process.env.COACH_PREVIEW)
      await coach.screenshot({ path: process.env.COACH_PREVIEW });
    await coach.locator('[data-c~="lifeline"] [data-c~="primary"]').click();
    await tap(coach, "Start 2 minutes");
    await tap(coach, "Stop for now");
    await coach.getByText("Quick win · 2 min").waitFor();
    await coach.locator('[data-c~="lifeline"] [data-c~="primary"]').click();
    await tap(coach, "Start 2 minutes");
    await coach.evaluate(() => {
      const end = Date.now() + 122000;
      Date.now = () => end;
    });
    await tap(coach, "Yes");
    await tap(coach, "Back to today");
    await coach.reload();
    await tap(coach, "Profile");
    await coach.getByText("1 of 1 finished", { exact: true }).waitFor();
    await tap(coach, "Pause proactive support");
    await coach.close();
    console.log(
      "Private check-in, re-ranking, outcome persistence and opt-out passed",
    );
    await tap(a, "Start my first mission");
    await a.getByLabel("Username").fill("Aman");
    await a.getByLabel("Age", { exact: true }).fill("26");
    await a.getByLabel("Height", { exact: true }).fill("172");
    await a.getByLabel("Weight", { exact: true }).fill("69.5");
    await tap(a, "Choose my mission");
    await tap(a, "Busy");
    await a.locator('img[src$=".gif"]').first().waitFor();
    await tap(a, "Pause demo");
    await a.locator('img[src$=".png"]').first().waitFor();
    await tap(a, "Play demo");
    await tap(a, "View demo");
    await a.locator('img[src$=".gif"]').nth(1).waitFor();
    await tap(a, "Start 2 minutes");
    await a.locator('img[src$=".gif"]').first().waitFor();
    if (process.env.PREVIEW) await a.screenshot({ path: process.env.PREVIEW });
    await tap(a, "Pause");
    await tap(a, "Resume");
    await a.evaluate(() => {
      let t = Date.now();
      Date.now = () => t + 122000;
    });
    await tap(a, "Yes");
    await tap(a, "Back to today");
    await a.getByLabel("Open rewards").click();
    await a.getByText("First steps", { exact: true }).click();
    await a.getByText("Finish your first mission", { exact: true }).waitFor();
    await a.getByText("First steps", { exact: true }).click();
    if (process.env.REWARDS)
      await a.screenshot({ path: process.env.REWARDS, fullPage: true });
    await tap(a, "Gold");
    await a.getByText("Spent 25").waitFor();
    await a.reload();
    await a.getByLabel("Open rewards").click();
    await a.getByText("Equipped", { exact: true }).waitFor();
    await a.getByLabel("Back", { exact: true }).click();
    console.log("Badge reveal, purchase and persistence passed");
    await tap(a, "Profile");
    await tap(a, "Hinglish");
    await tap(a, "Today");
    const copy = a.locator('[data-c="punch"]').first();
    const prev = await copy.innerText();
    await a.getByLabel("Another joke").click();
    if (prev === (await copy.innerText()))
      throw Error("Shuffle did not rotate");
    await tap(a, "Profile");
    await tap(a, "Simple");
    await tap(a, "English");
    await tap(a, "Panda");
    await tap(a, "Sky");
    await tap(a, "Ember");
    await tap(a, "Keep weekly target fixed");
    await tap(a, "Adapt my weekly target");
    await tap(a, "Journey");
    await a.getByLabel("Meadow at 1 point").waitFor();
    await tap(a, "Reveal mission");
    await a.getByText("Try the 2-minute surprise").waitFor();
    if (process.env.SCENES)
      await a.screenshot({ path: "../outputs/Journey.png" });
    await tap(a, "Today");
    await tap(a, "Make squad");
    await tap(a, "Create squad");
    await a.getByText("Private invite code").waitFor();
    const code = await a
      .getByText(/^[0-9A-F]{10}$/)
      .first()
      .textContent();
    let b = await open();
    await tap(b, "Crew");
    await tap(b, "Join with a code");
    await b.getByLabel("Invite code").fill(code);
    await tap(b, "Join crew");
    await b.getByText("Aman", { exact: true }).waitFor();
    console.log("Timer, completion and two-session squad passed");
    await b.getByText(/adaptive mission/).waitFor();
    await tap(b, "Create challenge");
    await b.getByLabel("Challenge name").fill("Three peaks");
    await tap(b, "Start challenge");
    await b.getByText("Three peaks", { exact: true }).waitFor();
    await tap(b, "Invite privately");
    await a.reload();
    await a.getByText("Private invitation", { exact: true }).waitFor();
    await tap(a, "Join");
    await tap(a, "Start 2 minutes");
    await tap(a, "Stop for now");
    await tap(a, "My weekly plan");
    await tap(a, "Explore activities");
    await tap(a, "Strength");
    await a.getByText("Standing heel lift").waitFor();
    await a.getByLabel("Play demo for Standing heel lift").click();
    await a.locator('img[src="/move-08.gif"]').waitFor();
    console.log(
      "Challenge, private invite, return, plan, strength library passed",
    );
    await tap(b, "Cheer");
    await tap(b, "Cheering you on!");
    await tap(b, "Cancel");
    await tap(b, "Hinglish");
    await tap(b, "Comeback");
    await tap(b, "More gym banter");
    await tap(b, "Kal se pakka? Aaj bas trailer kar lein?");
    await tap(b, "Send to crew");
    await b
      .getByText("Kal se pakka? Aaj bas trailer kar lein?", { exact: true })
      .nth(1)
      .waitFor();
    console.log(
      "Crew tone, category, rotation, preview, cancel and send passed",
    );
    await b.getByLabel("Back").click();
    await tap(b, "Find your buddy");
    await tap(b, "Make me discoverable");
    await a.reload();
    await tap(a, "Crew");
    await tap(a, "Find your buddy");
    await tap(a, "Why this match?");
    await a
      .locator("details[open] > div")
      .filter({ hasText: "Schedule" })
      .waitFor();
    if (process.env.SCENES)
      await a.screenshot({ path: "../outputs/Matching.png", fullPage: true });
    await tap(a, "Request duo");
    await tap(b, "Accept duo");
    await b.getByText("Private invite code").waitFor();
    console.log("Duo match passed");
    await a.evaluate(() => {
      const p = JSON.parse(localStorage["movecrew-v1"]);
      p.log[0].day = "2020-01-01";
      localStorage["movecrew-v1"] = JSON.stringify(p);
    });
    await a.reload();
    await a.getByText("Comeback mission", { exact: true }).waitFor();
    console.log("Comeback passed");
  } finally {
    await browser.close();
    server.close();
    require("node:fs").rmSync(process.env.STORE, { force: true });
  }
})().catch((e) => {
  console.log(e);
  process.exitCode = 1;
});
