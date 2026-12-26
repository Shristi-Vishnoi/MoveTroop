const assert = require("node:assert/strict"),
  update = require("./crew.cjs");
const db = { people: {}, rooms: {} };
let n = 0;
const call = (i, branch, visible = true) =>
  update(
    db,
    {
      key: String(i).repeat(48),
      profile: { place: "Gym", branch },
      action: "list",
      value: visible,
    },
    () => String(++n),
  );
call(1, "TEST123");
call(2, "TEST456");
let result = call(3, "TEST123");
assert.equal(result.buddies.length, 2);
assert.equal(result.buddies.filter((x) => x.sameBranch).length, 1);
assert(!JSON.stringify(result).includes("TEST123"));
call(1, "TEST123", false);
assert.equal(call(3, "TEST123").buddies.filter((x) => x.sameBranch).length, 0);
console.log("Branch isolation and privacy passed");
