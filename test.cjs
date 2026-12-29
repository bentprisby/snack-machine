const assert = require("node:assert/strict");
const fs = require("node:fs");
const root = {};
const context = {
  localStorage: {
    getItem() {
      return null;
    },
    setItem() {},
  },
  document: { querySelector: () => root, querySelectorAll: () => [] },
  location: { hash: "" },
};
require("node:vm").runInNewContext(
  fs.readFileSync("machine.js", "utf8") +
    "\n" +
    fs.readFileSync("app.js", "utf8") +
    "\nthis.api={act,m,state,docs}",
  context,
);
const { act, m, state, docs } = context.api;
const doAction = (...args) => act(m, ...args);
assert.equal(root.innerHTML.match(/class="slot"/g).length, 35);
for (const name of ["states", "model", "stories"])
  assert.ok(docs[name]().includes("<table>"));
for (const row of "ABCDE")
  for (const col of "1234567") {
    const s = m.slots[row + col];
    assert.ok(s.price >= 100 && s.price <= 550 && s.price % 25 === 0);
  }
assert.equal(doAction("pick", "B1"), undefined);
doAction("pay", null, 500);
assert.equal(state(m), "Funded");
assert.equal(doAction("enter"), undefined);
assert.equal(doAction("cancel").returned, 500);
doAction("enter");
doAction("shuffle");
assert.equal(doAction("pay", null, 500), undefined);
assert.equal(doAction("save", "B1", { qty: 11, price: 550 }), undefined);
doAction("save", "B1", { qty: 1, price: 550 });
doAction("exit");
doAction("pick", "B1");
doAction("pay", null, 500);
assert.equal(doAction("buy"), undefined);
doAction("pay", null, 100);
assert.equal(state(m), "Ready");
assert.equal(doAction("buy").returned, 50);
assert.equal(m.slots.B1.qty, 0);
assert.equal(state(m), "Idle");
assert.equal(m.credit, 0);
assert.equal(m.events[0].type, "buy");
assert.match(docs.present(), /vend.svg/);
require("node:vm").runInNewContext(
  fs.readFileSync("source.js", "utf8") + "\nthis.reader={guide,sections}",
  context,
);
assert.match(docs.code(), /id="reader"/);
const raw = fs.readFileSync("machine.js", "utf8");
const parts = context.reader.sections(raw);
assert.equal(parts.length, 14);
assert.equal(parts.map((p) => p.text).join("\n"), raw);
const stories = docs.stories();
assert.equal((stories.match(/<tr>/g) || []).length, 13);
for (const topic of ["change runs out", "snack gets stuck", "1,000 machines"])
  assert.ok(stories.includes(topic));
console.log("All checks passed");
