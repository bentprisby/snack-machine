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
for (const name of ["algorithm", "model", "stories"])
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
assert.match(docs.algorithm(), /325 cents/);
assert.match(docs.present(), /#algorithm/);
assert.ok(
  fs
    .readFileSync("README.md", "utf8")
    .includes(fs.readFileSync("vend.mmd", "utf8")),
);
const slot = m.slots.A1;
m.id = "A1";
slot.qty = 2;
for (let price = 100; price <= 550; price++) {
  slot.price = price;
  m.id = "A1";
  for (let credit = 0; credit <= 1000; credit++) {
    m.credit = credit;
    assert.equal(state(m), credit >= price ? "Ready" : "Selected");
  }
  for (const credit of [price - 1, price, price + 1, 1000]) {
    m.credit = credit;
    m.id = "A1";
    slot.qty = 2;
    const sale = doAction("buy");
    if (credit < price) {
      assert.equal(sale, undefined);
      assert.equal(slot.qty, 2);
      assert.equal(m.credit, credit);
    } else {
      assert.equal(sale.returned, credit - price);
      assert.equal(slot.qty, 1);
      assert.equal(m.credit, 0);
      assert.equal(m.id, null);
    }
  }
}
for (const n of [1, 5, 10, 25, 100, 500]) {
  m.credit = 1000 - n;
  doAction("pay", null, n);
  assert.equal(m.credit, 1000);
  const count = m.events.length;
  assert.equal(doAction("pay", null, n), undefined);
  assert.equal(m.events.length, count);
  assert.equal(doAction("cancel").returned, 1000);
}
slot.price = 325;
doAction("pick", "A1");
doAction("pay", null, 500);
doAction("pick", "A2");
assert.equal(m.credit, 500);
doAction("pick", "A1");
assert.equal(doAction("cancel").returned, 500);
doAction("pay", null, 500);
doAction("pick", "A1");
assert.equal(doAction("buy").returned, 175);
assert.equal(doAction("buy"), undefined);
assert.equal(doAction("pick", "A1"), undefined);
console.log("All checks passed");
