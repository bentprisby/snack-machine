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
    "\nthis.api={markets,priceFor,act,m,cashSummary,state,docs,initial,flows,flowPanel}",
  context,
);
const { act, m, state, docs } = context.api;
for (const hash of ["", "#simulator", "#simulator/cash"]) {
  context.location.hash = hash;
  context.render();
  assert.match(
    root.innerHTML,
    /class="log cash-button" onclick="popup\(cashPanel\(\)\)"/,
  );
}
context.location.hash = "";
assert.equal(docs.design, undefined);
assert.doesNotMatch(fs.readFileSync("index.html", "utf8"), /#design/);
assert.doesNotMatch(
  docs.model(),
  /Example purchase|Classic Chips|Before the purchase/,
);
for (const field of [
  "Snack slots",
  "Current session",
  "Activity history",
  "Remaining credit",
  "Previous state",
  "New state",
])
  assert.ok(docs.model().includes(field));
assert.match(docs.model(), /Live inventory/);
const examples = [
  ...docs.model().matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g),
].map(([, json]) => JSON.parse(json));
assert.equal(examples.length, 4);
const [slots, session, savedSale, cashExample] = examples;
const demo = { slots, ...session, events: [] };
assert.equal(state(demo), "Ready");
function complete(machine) {
  if (!act(machine, "dispense")) return;
  return act(machine, "buy", machine.id, machine.pending.attempt);
}
const saleExample = complete(demo);
assert.deepEqual({ ...saleExample, time: savedSale.time }, savedSale);
assert.equal(demo.slots.A2.qty, 4);
assert.equal(demo.id, null);
assert.equal(demo.credit, 0);
demo.events.push({ type: "pay", amount: 300 });
assert.deepEqual({ ...context.api.cashSummary(demo) }, cashExample);
const doAction = (...args) => act(m, ...args);
assert.equal(root.innerHTML.match(/class="slot"/g).length, 35);
for (const name of ["model", "stories"])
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
assert.equal(complete(m), undefined);
doAction("pay", null, 100);
assert.equal(state(m), "Ready");
assert.equal(complete(m).returned, 50);
assert.equal(m.slots.B1.qty, 0);
assert.equal(state(m), "Idle");
assert.equal(m.credit, 0);
assert.equal(m.events[0].type, "buy");
assert.match(docs.present(), /vend.svg/);
for (const view of [docs.states(), docs.present()]) {
  assert.doesNotMatch(
    view,
    /Explore nodes|state-map|<p>|Transaction rules|What each state means/,
  );
  assert.equal(view.match(/data-flow=/g).length, 8);
}
for (const key of Object.keys(context.api.flows)) {
  assert.doesNotMatch(context.api.flowPanel(key), /<p>|map-key/);
  const file = key === "vend" ? key : "charts/" + key;
  for (const ext of [".svg", ".mmd"]) {
    assert.ok(context.api.flowPanel(key).includes(file + ext));
    assert.ok(fs.existsSync(file + ext));
  }
}
require("node:vm").runInNewContext(
  fs.readFileSync("source.js", "utf8") +
    "\nthis.reader={guide,sections,chartSections}",
  context,
);
assert.match(docs.code(), /id="reader"/);
const raw = fs.readFileSync("machine.js", "utf8");
const parts = context.reader.sections(raw);
assert.equal(parts.length, 18);
assert.equal(parts.map((p) => p.text).join("\n"), raw);
const stories = docs.stories();
const edgeCases = stories.split("<h2>Edge cases</h2>")[1];
assert.equal(edgeCases.match(/<tr>/g).length, 3);
assert.match(edgeCases, /Payment exceeds the \$10 limit/);
assert.match(edgeCases, /Last item in a slot/);
const [customer, operator] = stories
  .split("<h2>Edge cases</h2>")[0]
  .split("<h2>Operator</h2>");
assert.equal(customer.match(/<tr>/g).length, 8);
assert.equal(operator.match(/<tr>/g).length, 5);
for (const goal of ["Refill a slot", "Change a snack’s price", "Activity log"])
  assert.ok(operator.includes(goal));
assert.doesNotMatch(stories, /proposed features|1,000 machines/);
for (const topic of [
  "Compare prices",
  "adding cash",
  "Switch snacks",
  "Buy",
  "full refund",
])
  assert.ok(stories.includes(topic));
assert.doesNotMatch(docs.states(), /Transition matrix|<table>/);
assert.match(docs.present(), /#states/);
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
    const sale = complete(m);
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
assert.equal(complete(m).returned, 175);
assert.equal(complete(m), undefined);
assert.equal(doAction("pick", "A1"), undefined);

// Exercise each matrix cell with real actions, including both price outcomes.
const { initial } = context.api;
const transitions = [
  [
    "From",
    "Pay",
    "Pick / switch",
    "Buy",
    "Cancel",
    "Enter service",
    "Save / randomize",
    "Exit",
    "Delivered",
    "Timeout",
  ],
  ["Idle", "Funded", "Selected", "—", "—", "Service", "—", "—", "—", "—"],
  ["Funded", "Funded", "Check", "—", "Idle", "—", "—", "—", "—", "—"],
  ["Selected", "Check", "Check", "—", "Idle", "—", "—", "—", "—", "—"],
  ["Ready", "Ready", "Check", "Dispensing", "Idle", "—", "—", "—", "—", "—"],
  ["Service", "—", "—", "—", "—", "—", "Service", "Idle", "—", "—"],
  ["Dispensing", "—", "—", "—", "—", "—", "—", "—", "Idle", "Idle"],
];
const samples = {
  Idle: [null, 0],
  Funded: [null, 200],
  Selected: ["A2", 200],
  Ready: ["A1", 200],
  Service: [null, 0],
  Dispensing: ["A1", 200],
};
const actions = [
  [
    ["pay", null, 1],
    ["pay", null, 100],
  ],
  [
    ["pick", "A1"],
    ["pick", "A2"],
  ],
  [["dispense"]],
  [["cancel"]],
  [["enter"]],
  [["save", "A1", { qty: 10, price: 350 }], ["shuffle"]],
  [["exit"]],
  [["buy", "A1", 1]],
  [["jam", "A1", 1]],
];
const observed = new Set();
for (const [from, ...cells] of transitions.slice(1)) {
  assert.equal(cells.length, actions.length);
  cells.forEach((cell, i) => {
    const destinations = new Set();
    for (const args of actions[i]) {
      const machine = initial();
      machine.slots.A1.price = 200;
      machine.slots.A2.price = 300;
      [machine.id, machine.credit] = samples[from];
      machine.service = from === "Service";
      if (from === "Dispensing") machine.pending = { attempt: 1 };
      assert.equal(state(machine), from);
      const before = JSON.stringify(machine);
      const event = act(machine, ...args);
      if (cell === "—") {
        assert.equal(event, undefined);
        assert.equal(JSON.stringify(machine), before);
      } else {
        assert.equal(event.from, from);
        assert.equal(event.to, state(machine));
        assert.equal(machine.events.length, 1);
        destinations.add(event.to);
        observed.add(from + " --> " + event.to);
      }
    }
    assert.deepEqual(
      destinations,
      new Set(
        cell === "Check" ? ["Selected", "Ready"] : cell === "—" ? [] : [cell],
      ),
      from + " " + transitions[0][i + 1],
    );
  });
}
const diagram = fs.readFileSync("vend.mmd", "utf8");
assert.match(diagram, /\[\*\] --> Idle/);
assert.deepEqual(new Set(diagram.match(/\w+ --> \w+/g)), observed);
console.log(
  "All checks passed: 54 matrix cells and " +
    observed.size +
    " distinct state pairs.",
);

for (const key of Object.keys(context.api.flows)) {
  const prefix = context.reader.chartSections[key][0];
  assert.ok(context.reader.guide.some(([name]) => name === prefix));
  if (key !== "vend") assert.ok(fs.existsSync("charts/" + key + "-mobile.svg"));
}
const boundary = initial();
function blocked(...args) {
  const before = JSON.stringify(boundary);
  assert.equal(act(boundary, ...args), undefined);
  assert.equal(JSON.stringify(boundary), before);
}
blocked("pay", null, 50);
blocked("pick", "Z9");
act(boundary, "pick", "A1");
assert.equal(act(boundary, "cancel").returned, 0);
act(boundary, "enter");
for (const edit of [
  { qty: 6, price: 200 },
  { qty: 8.5, price: 200 },
  { qty: 10, price: 99 },
  { qty: 10, price: 551 },
  { qty: 10, price: 100.5 },
])
  blocked("save", "A1", edit);
blocked("save", "Z9", { qty: 10, price: 200 });
assert.ok(act(boundary, "save", "A1", { qty: 7, price: 100 }));
assert.ok(act(boundary, "save", "A1", { qty: 10, price: 550 }));
act(boundary, "exit");
act(boundary, "pick", "A1");
act(boundary, "pay", null, 500);
act(boundary, "pay", null, 100);
boundary.slots.A1.qty = 0;
blocked("dispense");
assert.equal(act(boundary, "cancel").returned, 600);

const cashMachine = initial();
cashMachine.slots.A1.price = 225;
function checkCash(expected) {
  const cash = context.api.cashSummary(cashMachine);
  assert.equal(cash.balance, expected);
  assert.equal(cash.balance, cash.sales + cashMachine.credit);
  assert.deepEqual(
    { ...context.api.cashSummary(JSON.parse(JSON.stringify(cashMachine))) },
    { ...cash },
  );
}
checkCash(0);
act(cashMachine, "pay", null, 500);
act(cashMachine, "pick", "A1");
checkCash(500);
complete(cashMachine);
checkCash(225);
act(cashMachine, "pay", null, 100);
checkCash(325);
act(cashMachine, "cancel");
complete(cashMachine);
act(cashMachine, "enter");
act(cashMachine, "shuffle");
act(cashMachine, "exit");
checkCash(225);
cashMachine.slots.A1.price = 100;
act(cashMachine, "pay", null, 100);
act(cashMachine, "pick", "A1");
complete(cashMachine);
checkCash(325);
assert.deepEqual(
  { ...context.api.cashSummary(cashMachine) },
  {
    inserted: 700,
    change: 275,
    refunds: 100,
    sales: 325,
    credit: 0,
    balance: 325,
  },
);

const jammed = initial();
act(jammed, "pay", null, 500);
jammed.slots.A1.price = 225;
act(jammed, "pick", "A1");
act(jammed, "dispense", null, true);
const restored = JSON.parse(JSON.stringify(jammed));
const attempt = restored.pending.attempt;
assert.equal(state(restored), "Dispensing");
assert.equal(act(restored, "buy", "A1", attempt + 1), undefined);
assert.equal(act(restored, "jam", "A2", attempt), undefined);
assert.equal(act(restored, "jam", "A1", attempt).returned, 500);
assert.equal(act(restored, "buy", "A1", attempt), undefined);
assert.equal(act(restored, "jam", "A1", attempt), undefined);
assert.equal(restored.slots.A1.qty, 7);
assert.equal(restored.slots.A1.jammed, true);
assert.equal(context.api.cashSummary(restored).balance, 0);
assert.equal(context.api.cashSummary(restored).refunds, 500);
assert.equal(act(restored, "pick", "A1"), undefined);
assert.equal(act(restored, "clear", "A1"), undefined);
act(restored, "enter");
act(restored, "clear", "A1");
act(restored, "exit");
assert.ok(act(restored, "pick", "A1"));
assert.equal(
  context.api.markets.reduce((sum, r) => sum + r.count, 0),
  1000,
);
assert.equal(context.api.priceFor(context.api.markets[0], 40).price, 200);
assert.equal(context.api.priceFor(context.api.markets[2], 40).price, 225);
assert.match(docs.features(), /Additional Feature Implementation/);
