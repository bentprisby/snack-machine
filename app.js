const key = "snacklab35-v1";
let m = JSON.parse(localStorage.getItem(key)) || initial();
const app = document.querySelector("main"),
  dialog = document.querySelector("dialog");
const icons = {
  tool: "M14 6a5 5 0 0 0-6 6l-6 6 4 4 6-6a5 5 0 0 0 6-6l-3 3-4-4z",
  back: "M4 11a8 8 0 1 1 2 7M4 5v6h6",
  bag: "M4 8h16l1 13H3zM9 10V6a3 3 0 0 1 6 0v4",
  log: "M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4 0v5l3 2",
  arrow: "M4 12h16m-6-6 6 6-6 6",
};
const icon = (k) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
function pack([id, , , qty, c, label, k]) {
  const bar = k === "bar",
    cookie = k === "cookie";
  const shape = bar
    ? "M3 20H77L75 37 77 54H3L5 37Z"
    : "M13 3H67Q63 34 68 69H12Q17 34 13 3";
  const piece = {
    chip: '<ellipse rx="10" ry="6" fill="#ffe578" stroke="#d89031"/><path d="M-7 0Q0 5 7-1" fill="none" stroke="#fff4bb"/>',
    puff: '<path d="M-6 2Q0-6 6 0" stroke="#ffca42" stroke-width="7" fill="none" stroke-linecap="round"/>',
    gum: '<circle r="6" stroke="#ffe863" stroke-width="5" fill="none"/>',
    pop: '<path fill="#ffffdb" d="M-7 0Q-10-7-3-6Q2-12 5-5Q13 0 6 4Q2 10-2 5Q-9 7-7 0"/>',
    nut: '<ellipse rx="8" ry="5" fill="#ffcf86" stroke="#ad622a"/>',
    cookie:
      '<circle r="11" fill="#efa958" stroke="#8a4728"/><path stroke="#673224" stroke-width="4" d="M-4-4h3M2 3h3M-4 5h2M4-5h2"/>',
  }[k];
  return `<svg class="pack" viewBox="0 0 80 74" aria-hidden="true"><defs><linearGradient id="g${id}"><stop stop-opacity=".25"/><stop offset=".19" stop-color="white" stop-opacity=".3"/><stop offset=".35" stop-color="white" stop-opacity="0"/><stop offset=".78" stop-opacity="0"/><stop offset="1" stop-opacity=".29"/></linearGradient></defs>
 <g transform="rotate(${bar ? -12 : -5} 40 36)"><path d="${shape}" fill="${c}"/><path d="${shape}" fill="url(#g${id})"/>
 <path stroke="white" opacity=".45" stroke-width="4" stroke-dasharray="1 2" d="${bar ? "M6 21v32M74 21v32" : "M14 6h52M14 66h52"}"/>
 ${bar ? "" : `<path d="M16 42Q35 49 65 35L66 61H14Z" fill="white" opacity=".18"/><ellipse cx="40" cy="16" rx="9" ry="3" fill="#fff6bb"/>` + [0, 1, 2].map((i) => `<g transform="translate(${29 + 11 * i} ${i === 1 ? 54 : 48}) rotate(${i * 48 - 28})">${piece}</g>`).join("")}
 <text x="40" y="${bar ? 43 : 34}" fill="white" stroke="#322135" stroke-width="2.5" paint-order="stroke" text-anchor="middle" font-family="Arial" font-size="17" font-weight="1000" font-style="italic" textLength="${bar ? 51 : 44}" lengthAdjust="spacingAndGlyphs">${label}</text></g></svg>`;
}
let deliveryTimer;
function scheduleDelivery() {
  if (deliveryTimer) clearTimeout(deliveryTimer);
  if (!m.pending) return;
  const { attempt, blocked, due } = m.pending;
  const id = m.id;
  deliveryTimer = setTimeout(
    () => {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.pending?.attempt !== attempt || saved.pending.due !== due) {
        if (saved) m = saved;
        render();
        return;
      }
      run(blocked ? "jam" : "buy", id, attempt);
    },
    Math.max(0, due - Date.now()),
  );
}
function run(type, id, value) {
  const e = act(m, type, id, value);
  if (!e) return;
  localStorage.setItem(key, JSON.stringify(m));
  dialog.close();
  render();
  if (type === "dispense") scheduleDelivery();
  if (type === "jam")
    popup(
      `<h2>Snack stuck in ${e.id}</h2><p>The exit sensor did not detect delivery. Your full <b>${money(e.returned)}</b> was refunded. This slot is unavailable until it is checked.</p>`,
    );
  if (type === "buy" || (type === "cancel" && e.returned))
    popup(
      `<h2>${type === "buy" ? "Enjoy your " + m.slots[e.id].name + "!" : "Money returned"}</h2>${type === "buy" ? pack(catalog.find((r) => r[0] === e.id)) : ""}<p>${type === "buy" ? "Change" : "Refund"} returned <b>${money(e.returned)}</b></p>`,
    );
}
function popup(html) {
  document.querySelector("#modal").innerHTML = html;
  dialog.showModal();
}
function pick(id) {
  if (!m.service) return run("pick", id);
  const s = m.slots[id];
  popup(
    `<h2>${id} · ${s.name}</h2>${s.jammed ? `<p>Remove the obstruction and verify the item is back in stock before reopening.</p><button class="primary" onclick="run('clear','${id}')">Clear jam and reopen</button>` : ""}<form onsubmit="event.preventDefault();run('save','${id}',{price:Math.round(this.price.value*100),qty:+this.qty.value})"><label>Price in dollars<input required name="price" type="number" min="1" max="5.50" step=".01" value="${(s.price / 100).toFixed(2)}"></label><label>Stock after refill (up to 10)<input required name="qty" type="number" min="${s.qty}" max="10" value="${s.qty}"></label><button class="primary">Save changes</button></form>`,
  );
}
function historyList(events) {
  return (
    events
      .map(
        (e) =>
          `<div class="event"><time>${new Date(e.time).toLocaleString()}</time>${e.message}<small>${e.from} → ${e.to}</small></div>`,
      )
      .join("") || "<p>No activity yet.</p>"
  );
}
localStorage.setItem(key, JSON.stringify(m));
function cashPanel() {
  const cash = cashSummary(m);
  return `<section class="cash-panel">
    <h2>Cash in machine</h2>
    <strong class="cash-total">${money(cash.balance)}</strong>
    <dl>
      <div><dt>Cash inserted</dt><dd>${money(cash.inserted)}</dd></div>
      <div><dt>Change returned</dt><dd>−${money(cash.change)}</dd></div>
      <div><dt>Refunds paid</dt><dd>−${money(cash.refunds)}</dd></div>
    </dl>
    <h3>What’s in the balance?</h3>
    <dl>
      <div><dt>Completed sales</dt><dd>${money(cash.sales)}</dd></div>
      <div><dt>Customer credit</dt><dd>${money(cash.credit)}</dd></div>
    </dl>
    <p>Credit is held until delivery. A timeout returns it in full. Totals include all activity saved in this browser.</p>
  </section>`;
}
function simulator() {
  const s = m.slots[m.id],
    st = state(m),
    idle = st === "Idle";
  const hint = !s
    ? "Choose a snack"
    : st === "Ready"
      ? "Change " + money(m.credit - s.price)
      : money(s.price - m.credit) + " still due";
  return `<div class="heading"><h1>${m.pending ? "Dispensing" : m.service ? "Manage stock" : "Choose a snack"}</h1>
 <button onclick="run('${m.service ? "exit" : "enter"}')" ${!idle && !m.service ? 'disabled title="Buy or cancel first"' : ""}>${icon("tool")}${m.service ? "Done" : "Service"}</button></div>
 <div class="layout"><section class="grid" aria-label="Snacks">${catalog
   .map((row) => {
     const [id, name] = row,
       { qty, price, jammed } = m.slots[id];
     return `<button class="slot" onclick="pick('${id}')" aria-pressed="${id === m.id}" ${m.pending || ((!qty || jammed) && !m.service) ? "disabled" : ""} title="${name} · ${qty} left"><small>${id}</small>${pack(row)}<span>${name}</span><b>${jammed ? "Jammed" : m.service ? qty + " / 10" : qty ? money(price) : "Sold out"}</b></button>`;
   })
   .join("")}</section>
 <aside><section class="till">${
   m.pending
     ? `<h2 role="status">Dispensing · ${m.id}</h2><p>${s.name} · ${money(m.credit)} held</p><p>Waiting for the exit sensor…</p><progress aria-label="Waiting for delivery"></progress>`
     : m.service
       ? `<h2>Service</h2><p>Select a slot to refill it, set its price or clear a jam.</p><p>Randomize all prices from $1 to $5.50 in 25¢ steps.</p><button class="primary" onclick="if(confirm('Replace all current prices?'))run('shuffle')">Randomize prices</button>`
       : `<div class="balance" aria-live="polite"><small>Credit</small><strong>${money(m.credit)}</strong></div>
 <div class="selection">${s ? `<b>${m.id} &nbsp; ${s.name}</b><b>${money(s.price)}</b>` : "No selection"}</div>
 <div class="hint" role="status">${s || m.credit ? hint : "Pick a snack or add cash."}</div>
 <div class="row"><b>Add cash</b><small>$10 limit</small></div>
 <div class="coins">${[25, 100, 500, 1, 5, 10].map((n) => `<button onclick="run('pay',null,${n})" ${m.credit + n > 1000 ? "disabled" : ""}>${n < 100 ? n + "¢" : "$" + n / 100}</button>`).join("")}</div>
 <div class="actions"><button class="primary" onclick="run('dispense',null,document.querySelector('#jam-test').checked)" ${st !== "Ready" ? "disabled" : ""}>Buy ${s ? money(s.price) : "snack"} ${icon("arrow")}</button>
 <button class="refund" onclick="run('cancel')" ${idle ? "disabled" : ""}>${m.credit ? "Refund " + money(m.credit) : "Cancel"}</button></div>
 <label class="jam-test" ${st === "Ready" ? "" : "hidden"}><input id="jam-test" type="checkbox"> Simulate a jam on this purchase</label>`
 }</section>
 <button class="log cash-button" onclick="popup(cashPanel())">Cash in machine <strong>${money(cashSummary(m).balance)}</strong>${icon("arrow")}</button>
 <button class="log" onclick="popup('<h2>Activity log</h2>'+historyList(m.events))">${icon("log")} Activity log ${icon("arrow")}</button></aside></div>`;
}
function table(rows) {
  return (
    '<div class="scroll"><table>' +
    rows
      .map(
        (r, i) =>
          "<tr>" +
          r
            .map((v) => (i ? "<td>" + v + "</td>" : "<th>" + v + "</th>"))
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table></div>"
  );
}
const flows = {
  vend: [
    "Overview",
    "All six states",
    "Start in Idle. Follow an arrow for each accepted action. A loop means the state stays the same.",
  ],
  start: [
    "Start & reload",
    "Where does the machine start?",
    "A new session starts in Idle. Reloading restores the last saved session in this browser.",
  ],
  pay: [
    "Add cash",
    "Can the machine accept this payment?",
    "Pay before or after choosing a snack. Check the total credit after adding the new coin or bill.",
  ],
  pick: [
    "Pick or switch",
    "Is the snack available and affordable?",
    "A new choice replaces the previous selection without spending any credit.",
  ],
  buy: [
    "Buy",
    "Can the sale go through?",
    "Only Ready can enter Dispensing. Stock and credit stay unchanged until delivery is confirmed.",
  ],
  delivery: [
    "Dispensing",
    "Did the snack reach the tray?",
    "A confirmed drop completes the sale. A timeout refunds the full credit and locks the slot.",
  ],
  cancel: [
    "Cancel or refund",
    "What does the customer get back?",
    "Cancellation never changes inventory. The button says Refund when there is credit to return.",
  ],
  service: [
    "Service",
    "When can stock and prices change?",
    "Enter Service only from Idle. Save as many edits as needed, then choose Done to resume sales.",
  ],
};
function flowPanel(key) {
  const [label, title, summary] = flows[key];
  const file = key === "vend" ? "vend" : "charts/" + key;
  return `<div class="flow-heading"><h2>${title}</h2>
    <div class="flow-tools"><button onclick="zoomFlow(-1)" aria-label="Zoom out" disabled>−</button><button onclick="zoomFlow(0)">Reset zoom</button><button onclick="zoomFlow(1)" aria-label="Zoom in">+</button>
    <a href="#code/${key}">View code ↗</a><a href="${file}.mmd" download>Download Mermaid</a></div></div>
    <div class="flow-scroll" tabindex="0" aria-label="${label} diagram"><picture>${key === "vend" ? "" : `<source media="(max-width: 700px)" srcset="${file}-mobile.svg?v=21">`}<img src="${file}.svg?v=21" alt="${title} ${summary}"></picture></div>`;
}
function zoomFlow(step) {
  const frame = app.querySelector(".flow-scroll");
  const level = step
    ? Math.max(0, Math.min(6, Number(frame.dataset.zoom || 0) + step))
    : 0;
  frame.dataset.zoom = level;
  frame.style.setProperty("--zoom", 1 + level * 0.25);
  app.querySelector('[aria-label="Zoom out"]').disabled = level === 0;
  app.querySelector('[aria-label="Zoom in"]').disabled = level === 6;
}
function selectFlow(button) {
  const page =
    location.hash.slice(1).split("/")[0] === "present" ? "present" : "states";
  history.replaceState(null, "", "#" + page + "/" + button.dataset.flow);
  app.querySelector(".heading a").hash =
    (page === "present" ? "states" : "present") + "/" + button.dataset.flow;
  button.parentElement
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", b === button));
  app.querySelector(".flow-panel").innerHTML = flowPanel(button.dataset.flow);
}
function chart(key = "vend") {
  return `<div class="flow-tabs" role="group" aria-label="Explore the state model">
    ${Object.keys(flows)
      .map(
        (name) =>
          `<button data-flow="${name}" aria-pressed="${key === name}" onclick="selectFlow(this)">${flows[name][0]}</button>`,
      )
      .join("")}
    </div><section class="flow-panel">${flowPanel(key)}</section>`;
}
function dataModel() {
  const records = [
    [
      "Snack slots",
      "One record for each of the 35 slots.",
      [
        ["Slot code", "The location of the snack, from A1 to E7."],
        ["Snack name", "The product assigned to the slot."],
        ["Price", "The cost of one item."],
        ["Quantity", "How many items are left, from 0 to 10."],
        ["Jammed", "A blocked slot stays unavailable until service clears it."],
      ],
      "m.slots",
      { A2: { name: "Cheese Puffs", price: 225, qty: 5 } },
      "A2 is the slot code. Before the sale, it holds 5 bags at $2.25 each.",
    ],
    [
      "Current session",
      "What the machine remembers right now.",
      [
        ["Selection", "The chosen slot code, or no selection."],
        ["Credit", "Money available to spend, up to $10."],
        [
          "Pending delivery",
          "Attempt number, simulated blockage and sensor deadline. Empty when no item is moving.",
        ],
        ["Service mode", "Whether sales are paused for maintenance."],
        [
          "Machine state",
          "Calculated from the session and the selected price.",
        ],
      ],
      "m",
      { id: "A2", credit: 300, service: false, pending: null },
      "With $3.00 in credit and a $2.25 selection, <code>state(m)</code> returns <b>Ready</b>. The machine calculates this each time. A cleared selection is stored as <code>null</code>.",
    ],
    [
      "Activity history",
      "One record for each accepted action.",
      [
        ["Time", "When the action happened."],
        ["Action", "What the customer or operator did."],
        ["Slot code", "Which slot was involved, if any."],
        ["Amount", "Money inserted or the price paid."],
        ["Money returned", "Change or a refund."],
        ["Remaining credit", "Balance after the action."],
        ["Previous state", "Machine state before the action."],
        ["New state", "Machine state after the action."],
        ["Description", "A short summary of what happened."],
      ],
      "m.events[0]",
      {
        time: "2026-12-29T15:30:00.000Z",
        type: "buy",
        id: "A2",
        amount: 225,
        returned: 75,
        from: "Dispensing",
        to: "Idle",
        credit: 0,
        message: "Dispensed Cheese Puffs · $2.25 · Change $0.75",
      },
      "The newest action is first. After the sale, the customer gets 75¢ back, credit resets to $0 and A2 has 4 bags left.",
    ],
    [
      "Cash in machine",
      "Calculated from saved transactions and current credit. The machine starts with $0.",
      [
        ["Cash inserted", "Total of all accepted payments."],
        ["Change returned", "Excess money given back after purchases."],
        [
          "Refunds paid",
          "Credit returned on cancellation or a delivery timeout.",
        ],
        ["Completed sales", "Total price of all snacks sold."],
        ["Customer credit", "Money still available to spend or refund."],
        ["Cash balance", "Cash inserted minus change and refunds."],
      ],
      "cashSummary(m)",
      {
        inserted: 300,
        change: 75,
        refunds: 0,
        sales: 225,
        credit: 0,
        balance: 225,
      },
      "After this first sale, $3.00 inserted minus $0.75 in change leaves $2.25. The sale moves money from customer credit to sales without counting it twice.",
    ],
  ];
  return `<section class="records">
    <h1>Data model</h1>
    <p>The browser saves one machine record as JSON in local storage. The examples show one transaction and the cash totals calculated from it. All money amounts are in cents.</p>
    <button class="live-cash" onclick="popup(cashPanel())">View live cash balance <strong>${money(cashSummary(m).balance)}</strong>${icon("arrow")}</button>
    <div class="record-grid">${records
      .map(
        ([title, summary, fields, path, example, note]) => `
      <section><h2>${title}</h2><p>${summary}</p>
      <dl>${fields.map(([name, description]) => `<div><dt>${name}</dt><dd>${description}</dd></div>`).join("")}</dl>
      <details class="record-example" open>
        <summary>JSON example <code>${path}</code></summary>
        <pre><code>${JSON.stringify(example, null, 2)}</code></pre>
        <p>${note}</p>
      </details>
      </section>`,
      )
      .join("")}</div>
  </section>`;
}
// Illustrative data only. Fleet prices never overwrite the working machine.
const markets = [
  { city: "Detroit", count: 320, cost: 120, offers: [175, 200, 200, 225, 250] },
  { city: "Chicago", count: 280, cost: 145, offers: [225, 250, 250, 275, 300] },
  {
    city: "Columbus",
    count: 240,
    cost: 135,
    offers: [175, 175, 200, 200, 225],
  },
  {
    city: "Grand Rapids",
    count: 160,
    cost: 110,
    offers: [150, 175, 175, 200, 225],
  },
];
function priceFor(market, margin) {
  const sorted = [...market.offers].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const floor = Math.ceil((market.cost * 100) / ((100 - margin) * 25)) * 25;
  return { median, floor, price: Math.max(median, floor) };
}
function pricingExample(index, margin) {
  const region = markets[index];
  const { median, floor, price } = priceFor(region, margin);
  return `<div class="price-result"><span>Suggested price</span><strong>${money(price)}</strong><span>${region.city} · ${region.count} machines</span></div>
    <dl>${[
      ["Cost per bag", region.cost],
      ["Local median", median],
      ["Minimum at " + margin + "% margin", floor],
    ]
      .map(
        ([label, value]) =>
          `<div><dt>${label}</dt><dd>${money(value)}</dd></div>`,
      )
      .join("")}</dl>
    <p>Five comparable prices in ${region.city} range from ${money(region.offers[0])} to ${money(region.offers.at(-1))}. ${floor > median ? "The local median falls below the required margin, so the minimum price wins." : "The local median meets the margin target."}</p>`;
}
function updatePrice(form) {
  document.getElementById("regional-price").innerHTML = pricingExample(
    +form.region.value,
    +form.margin.value,
  );
}
function featurePage() {
  return `<section class="features">
    <h1>Additional Feature Implementation</h1>
    <h2><span>01</span> Scaling to 1,000 machines</h2>
    <div class="feature-grid">
      <section class="fleet-info">
        <h3>One fleet, 35,000 slots</h3>
        <p>Give each machine a unique ID. Slot A2 at Detroit’s DET-001 and slot A2 at Chicago’s CHI-001 can then hold different products, prices and quantities.</p>
        <dl>
          <div><dt>Machine</dt><dd>Machine ID, site address, city, region, venue type and last sync time.</dd></div>
          <div><dt>Inventory</dt><dd>Machine ID + slot code, product ID, quantity, jam status and refill threshold.</dd></div>
          <div><dt>Pricing</dt><dd>Unit cost, local comparison prices, target margin and effective date.</dd></div>
          <div><dt>Operations</dt><dd>Sales, cash, refunds and jams by machine. Each event gets a unique ID to avoid duplicate entries after reconnecting.</dd></div>
        </dl>
        <p>Each machine would save events locally and sync to a central dashboard. Operators could prioritize jammed slots and plan refills by location.</p>
      </section>
      <section class="price-card"><h3>Regional pricing</h3>
        <p>Classic Chips · Office vending · Sample data</p>
        <form onchange="updatePrice(this)"><label>Market<select name="region">${markets.map((r, i) => `<option value="${i}">${r.city}</option>`).join("")}</select></label>
        <label>Target margin<select name="margin">${[30, 35, 40, 45, 50].map((n) => `<option value="${n}" ${n === 40 ? "selected" : ""}>${n}%</option>`).join("")}</select></label></form>
        <div id="regional-price" aria-live="polite">${pricingExample(0, 40)}</div>
        <details><summary>How we set the price</summary><p>Compare the same snack and package size at similar venues. Divide unit cost by one minus the target margin, then round up to the next quarter. Use the higher of that minimum and the local median.</p>
        <p>Use <a href="https://www.bls.gov/cpi/questions-and-answers.htm">CPI</a> to monitor inflation over time. If local observations are scarce, <a href="https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area">regional price parities</a> provide a broader comparison across markets. An operator reviews the recommendation before changing prices.</p></details>
      </section>
    </div>
    <h2><span>02</span> Detecting a stuck snack</h2>
    <p>Pressing Buy starts <b>Dispensing</b>. A sensor at the tray exit must confirm the item passed all the way through. Until then, the machine holds the credit and blocks other transactions.</p>
    <div class="sensor-box">
      <div><h3>Try the sensor</h3><p>Sample purchase · $3.00 inserted · $2.25 snack · 5 in stock</p>
      <div class="sensor-buttons"><button onclick="testSensor(false)">Simulate delivery</button><button onclick="testSensor(true)">Simulate jam</button></div></div>
      <div id="sensor-result" role="status"><b>Ready</b><p>Choose a test. Your machine’s stock and cash stay unchanged.</p></div>
    </div>
    <div class="flow-scroll" tabindex="0"><picture><source media="(max-width:700px)" srcset="charts/delivery-mobile.svg"><img src="charts/delivery.svg" alt="A complete drop finalizes the sale. A timeout refunds all credit and blocks the slot until service."></picture></div>
    <p>On the <a href="#simulator">Machine</a> tab, select a snack and add enough credit. Check <b>Simulate a jam</b> before buying to test a full refund in the simulator. In Service, select the jammed slot, return the item to stock and clear the jam.</p>
    <a href="#states/delivery">Open the Dispensing chart ↗</a>
  </section>`;
}
function testSensor(blocked) {
  const output = document.getElementById("sensor-result");
  const buttons = app.querySelectorAll(".sensor-buttons button");
  buttons.forEach((b) => (b.disabled = true));
  const sample = initial();
  Object.assign(sample.slots.A2, { qty: 5, price: 225 });
  act(sample, "pick", "A2");
  for (let i = 0; i < 3; i++) act(sample, "pay", null, 100);
  act(sample, "dispense", null, blocked);
  output.innerHTML = `<b>${state(sample)}</b><p>Waiting for the exit sensor… ${money(sample.credit)} held.</p>`;
  const { attempt, due } = sample.pending;
  setTimeout(() => {
    const e = act(sample, blocked ? "jam" : "buy", "A2", attempt);
    output.innerHTML = `<b>${blocked ? "Timeout · Slot locked" : "Delivery confirmed"} → ${e.to}</b><p>${money(e.returned)} ${blocked ? "refunded" : "change"} · ${money(cashSummary(sample).sales)} in sales · ${sample.slots.A2.qty} in stock</p>`;
    buttons.forEach((b) => (b.disabled = false));
  }, due - Date.now());
}
const docs = {
  features: featurePage,
  code: () => `<h1>Code</h1><div id="reader"></div>`,
  present: (key) =>
    `<div class="heading"><h1>Vend state model</h1><a href="#states">Exit presentation</a></div>${chart(key)}<button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle full screen</button>`,
  states: (
    key,
  ) => `<div class="heading"><h1>State model</h1><a href="#present">Present charts ↗</a></div>
 <div>Machine state · <strong>${state(m)}</strong></div>
 ${chart(key)}`,
  model: () => `${dataModel()}
 <h2>Live inventory</h2>${table([
   ["Row", 1, 2, 3, 4, 5, 6, 7],
   ...Array.from("ABCDE", (r) => [
     r,
     ...Array.from("1234567", (c) => {
       const s = m.slots[r + c];
       return (
         money(s.price) +
         "<br>" +
         s.qty +
         " left" +
         (s.jammed ? "<br>Jammed" : "")
       );
     }),
   ]),
 ])}
 <p>Cash is simulated. Change is unlimited and service mode is open to everyone.</p>`,
  stories: () =>
    `<section class="stories">
    <h1>User stories</h1>
    <h2>Customer</h2>
    ${table([
      ["I want to…", "So I can…", "What that looks like"],
      [
        "Compare prices and availability",
        "Find a snack within my budget.",
        "Each slot shows its price, <b>Sold out</b> or <b>Jammed</b>. I can select only available snacks.",
      ],
      [
        "Choose a snack before or after adding cash",
        "Insert money while I’m still deciding.",
        "Whether I insert $1 first or pick a $2 snack first, I see <b>$1.00 still due</b> after both steps.",
      ],
      [
        "Check how much I still owe",
        "Add just enough to pay.",
        "With $1.75 toward a $2 snack, I see <b>$0.25 still due</b>. Adding a quarter enables <b>Buy</b>.",
      ],
      [
        "Switch snacks without losing credit",
        "Change my mind without starting over.",
        "With $2 in credit, I switch from a $2 snack to a $2.50 snack. My credit stays at $2 and the display shows <b>$0.50 still due</b>.",
      ],
      [
        "See my change before buying",
        "Decide whether to buy or request a refund.",
        "I put in $3 and choose a $2.25 snack. The display shows <b>Change $0.75</b> before I press Buy.",
      ],
      [
        "Buy the snack I selected",
        "Collect my snack and any change.",
        "I press <b>Buy $2.25</b>. Once the sensor confirms delivery, the screen shows my snack and $0.75 in change. My credit returns to $0.",
      ],
      [
        "Cancel or get a full refund",
        "Leave without spending anything.",
        "Before paying, I can press <b>Cancel</b> to clear my choice. With $3 inserted, <b>Refund $3.00</b> returns it all.",
      ],
    ])}
    <h2>Operator</h2>
    ${table([
      ["I want to…", "So I can…", "What that looks like"],
      [
        "Refill a slot",
        "Make a sold-out snack available again.",
        "With the machine idle, I open <b>Service</b>, select an empty slot and set its stock to 8. After <b>Save changes</b> and <b>Done</b>, customers can select it again.",
      ],
      [
        "Change a snack’s price",
        "Correct one price without affecting other snacks.",
        "In <b>Service</b>, I change one slot from $2 to $2.25 and save. After I press <b>Done</b>, the new price appears and the item count stays the same.",
      ],
      [
        "Check the cash in the machine",
        "Separate completed sales from refundable credit.",
        "I open <b>Cash in machine</b> to see payments, change and refunds. After a $3 payment and 75¢ change, the balance rises by $2.25.",
      ],
      [
        "Review recent transactions",
        "Check what was sold and how much change was returned.",
        "I open <b>Activity log</b>. The newest entry appears first. A sale shows the time, snack, price, change and the move from Dispensing to Idle.",
      ],
    ])}
    <h2>Edge cases</h2>
    ${table([
      ["Situation", "What I do", "What happens"],
      [
        "Payment exceeds the $10 limit",
        "I have $6 in credit and want to add another $5.",
        "The <b>$5</b> button is disabled. I keep my $6 and can add a smaller amount or request a refund.",
      ],
      [
        "Last item in a slot",
        "I buy the only snack left in a slot.",
        "I get my snack and any change. The slot shows <b>Sold out</b> until an operator refills it.",
      ],
    ])}</section>`,
};
const active = "active";
function render() {
  const page =
    location.hash === "#algorithm"
      ? "states"
      : location.hash.slice(1).split("/")[0] || "simulator";
  const detail = location.hash.split("/")[1];
  const key = Object.hasOwn(flows, detail) ? detail : "vend";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle(active, a.hash === "#" + page));
  app.innerHTML = Object.hasOwn(docs, page)
    ? "<article>" + docs[page](key) + "</article>"
    : simulator();
  if (page === "code") openReader(document.getElementById("reader"), key);
  if (page === "states" || page === "present")
    app.querySelector(".heading a").hash =
      (page === "present" ? "states" : "present") + "/" + key;
}
onhashchange = () => {
  render();
  scrollTo(0, 0);
};
render();

scheduleDelivery();
