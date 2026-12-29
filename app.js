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
function run(type, id, value) {
  const e = act(m, type, id, value);
  if (!e) return;
  localStorage.setItem(key, JSON.stringify(m));
  dialog.close();
  render();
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
    `<h2>${id} · ${s.name}</h2><form onsubmit="event.preventDefault();run('save','${id}',{price:Math.round(this.price.value*100),qty:+this.qty.value})"><label>Price in dollars<input required name="price" type="number" min="1" max="5.50" step=".01" value="${(s.price / 100).toFixed(2)}"></label><label>Stock after refill (up to 10)<input required name="qty" type="number" min="${s.qty}" max="10" value="${s.qty}"></label><button class="primary">Save changes</button></form>`,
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
function simulator() {
  const s = m.slots[m.id],
    st = state(m),
    idle = st === "Idle";
  const hint = !s
    ? "Choose a snack"
    : st === "Ready"
      ? "Change " + money(m.credit - s.price)
      : money(s.price - m.credit) + " still due";
  return `<div class="heading"><h1>${m.service ? "Manage stock" : "Choose a snack"}</h1>
 <button onclick="run('${m.service ? "exit" : "enter"}')" ${!idle && !m.service ? 'disabled title="Buy or cancel first"' : ""}>${icon("tool")}${m.service ? "Done" : "Service"}</button></div>
 <div class="layout"><section class="grid" aria-label="Snacks">${catalog
   .map((row) => {
     const [id, name] = row,
       { qty, price } = m.slots[id];
     return `<button class="slot" onclick="pick('${id}')" aria-pressed="${id === m.id}" ${!qty && !m.service ? "disabled" : ""} title="${name} · ${qty} left"><small>${id}</small>${pack(row)}<span>${name}</span><b>${m.service ? qty + " / 10" : qty ? money(price) : "Sold out"}</b></button>`;
   })
   .join("")}</section>
 <aside><section class="till">${
   m.service
     ? `<h2>Service</h2><p>Select a slot to refill it or set its price.</p><p>Randomize all prices from $1 to $5.50 in 25¢ steps.</p><button class="primary" onclick="if(confirm('Replace all current prices?'))run('shuffle')">Randomize prices</button>`
     : `<div class="balance" aria-live="polite"><small>Credit</small><strong>${money(m.credit)}</strong></div>
 <div class="selection">${s ? `<b>${m.id} &nbsp; ${s.name}</b><b>${money(s.price)}</b>` : "No selection"}</div>
 <div class="hint" role="status">${s || m.credit ? hint : "Pick a snack or add cash."}</div>
 <div class="row"><b>Add cash</b><small>$10 limit</small></div>
 <div class="coins">${[25, 100, 500, 1, 5, 10].map((n) => `<button onclick="run('pay',null,${n})" ${m.credit + n > 1000 ? "disabled" : ""}>${n < 100 ? n + "¢" : "$" + n / 100}</button>`).join("")}</div>
 <div class="actions"><button class="primary" onclick="run('buy')" ${st !== "Ready" ? "disabled" : ""}>Buy ${s ? money(s.price) : "snack"} ${icon("arrow")}</button>
 <button class="refund" onclick="run('cancel')" ${idle ? "disabled" : ""}>${m.credit ? "Refund " + money(m.credit) : "Cancel"}</button></div>`
 }</section>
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
  ],
  ["Idle", "Funded", "Selected", "—", "—", "Service", "—", "—"],
  ["Funded", "Funded", "Check", "—", "Idle", "—", "—", "—"],
  ["Selected", "Check", "Check", "—", "Idle", "—", "—", "—"],
  ["Ready", "Ready", "Check", "Idle", "Idle", "—", "—", "—"],
  ["Service", "—", "—", "—", "—", "—", "Service", "Idle"],
];
function chart() {
  return `<div class="chart"><img src="vend.svg?v=7" alt="A new session starts in Idle. Paying first leads to Funded. Picking first leads to Selected. Covering the selected price leads to Ready. Buy or cancel returns to Idle. Enter service from Idle and exit back to Idle.">
 <div class="notes"><p><b>Pick</b>Choose or switch to a stocked snack. Keep the credit.</p><p><b>Short</b>Credit is below the selected price after the action.</p><p><b>Covered</b>Credit equals or exceeds the price. Press Buy to dispense.</p></div></div>`;
}
function dataModel() {
  return `<section class="model">
    <h1>Data model</h1>
    <p>The machine tracks what’s in each slot, what the customer chooses and what happens after each action.</p>
    <h2>Example purchase</h2>
    <div class="model-grid">
      <section>
        <h3><span>1</span> Before the purchase</h3>
        <dl>
          <div><dt>Slot A1</dt><dd>Classic Chips</dd></div>
          <div><dt>Price per bag</dt><dd>$2.00</dd></div>
          <div><dt>Bags in stock</dt><dd>7</dd></div>
        </dl>
      </section>
      <section>
        <h3><span>2</span> Customer choice &amp; payment</h3>
        <dl>
          <div><dt>Selected slot</dt><dd>A1</dd></div>
          <div><dt>Money inserted</dt><dd>$3.00</dd></div>
          <div><dt>Machine status</dt><dd>Ready to buy</dd></div>
        </dl>
      </section>
      <section>
        <h3><span>3</span> After the purchase</h3>
        <dl>
          <div><dt>Dispensed</dt><dd>1 bag</dd></div>
          <div><dt>Change returned</dt><dd>$1.00</dd></div>
          <div><dt>Bags left in A1</dt><dd>6</dd></div>
        </dl>
      </section>
    </div>
    <p class="model-log"><strong>Activity log</strong> The machine records the selection, each payment and the sale. It then clears the selection and resets the balance to $0.00.</p>
  </section>`;
}
const docs = {
  design: () => `<section class="model design">
    <h1>System design</h1>
    <p>The simulator runs in your browser. It checks each request and saves accepted changes. The dotted arrow shows how it restores saved data when you reload.</p>
    <picture>
      <source media="(max-width: 760px)" srcset="system-mobile.svg">
      <img src="system.svg" alt="Customers and operators use the machine controls. The machine checks service mode, stock and balance, then updates the screen and saves accepted changes in the browser. Reloading restores the saved machine.">
    </picture>
    <h2>Example purchase</h2>
    <div class="model-grid">
      <section><h3><span>1</span> Request</h3><p>The customer selects A1, inserts $3.00 and presses Buy.</p></section>
      <section><h3><span>2</span> Decision</h3><p>A1 has 7 bags of chips. The machine checks that sales are open and $3.00 covers the $2.00 price.</p></section>
      <section><h3><span>3</span> Result</h3><p>The machine dispenses one bag and returns $1.00. It records the sale and updates A1 from 7 bags to 6.</p></section>
    </div>
    <p class="model-log"><strong>If the customer inserts only $1.00</strong> Buy stays disabled. The customer can add another $1.00 or cancel for a refund. All 7 bags stay in stock.</p>
  </section>`,
  code: () => `<h1>Code</h1><div id="reader"></div>`,
  present: () =>
    `<div class="heading"><h1>Vend state model</h1><a href="#states">Exit presentation</a></div>${chart()}<button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle full screen</button><a href="vend.mmd?v=7" download>Download Mermaid</a>`,
  states:
    () => `<div class="heading"><h1>State model</h1><a href="#present">Present diagram ↗</a></div>
 <p>Current state · <strong>${state(m)}</strong>. A new session starts in Idle. Reloading restores the saved session.</p>
 ${chart()}
 <h2>What each state means</h2>
 ${table([
   ["State", "Selection", "Credit", "What you can do"],
   ["Idle", "None", "$0", "Pick a snack, add cash or enter service."],
   [
     "Funded",
     "None",
     "Above $0",
     "Pick a snack, add cash within the limit or cancel.",
   ],
   [
     "Selected",
     "Stocked snack",
     "Below price, including $0",
     "Add cash, switch snacks or cancel.",
   ],
   [
     "Ready",
     "Stocked snack",
     "At least the price",
     "Buy, add cash within the limit, switch snacks or cancel.",
   ],
   [
     "Service",
     "None",
     "$0",
     "Refill, edit or randomize prices, or exit. Sales are paused.",
   ],
 ])}
 <h2>Transition matrix</h2>
 <p>Read across from the current state. <b>Check</b> means Selected if short or Ready if covered. A dash means the action is blocked.</p>
 ${table(transitions)}
 <p><b>Example</b> · Pay $3 and pick a $2 snack to reach Ready. Switch to a $3.25 snack to return to Selected. Add 25¢ to reach Ready again.</p>
 <h2>Transaction rules</h2>
 <p><b>Pay</b> · Accept 1¢, 5¢, 10¢, 25¢, $1 or $5. Reject any payment that would take credit above $10.</p>
 <p><b>Buy</b> · Dispense one item, reduce stock by one and return credit minus price. <b>Cancel</b> returns all credit without changing stock. Both clear the selection and credit.</p>
 <p><b>Service</b> · Refill up to 10 items per slot, set a price from $1 to $5.50 or randomize all prices in 25¢ steps.</p>
 <p>Only accepted actions appear in the log. A loop means the state name stays the same, even if credit, stock or price changes.</p>`,
  model: () => `${dataModel()}
 <h2>Live inventory</h2>${table([
   ["Row", 1, 2, 3, 4, 5, 6, 7],
   ...Array.from("ABCDE", (r) => [
     r,
     ...Array.from("1234567", (c) => {
       const s = m.slots[r + c];
       return money(s.price) + "<br>" + s.qty + " left";
     }),
   ]),
 ])}
 <p>Cash is simulated. Change is unlimited and service mode is open to everyone.</p>`,
  stories: () =>
    `<h1>User stories</h1>${table([
      ["Role", "Goal", "Acceptance criteria"],
      [
        "Customer",
        "Compare snacks and prices",
        "Each slot shows its code, name and price or sold-out status.",
      ],
      [
        "Customer",
        "Pay in either order",
        "Add cash before or after picking. See the amount still due.",
      ],
      [
        "Customer",
        "Switch snacks without losing credit",
        "Keep the credit and check whether it covers the new snack.",
      ],
      [
        "Customer",
        "Buy a snack and get change",
        "Dispense one item, return excess cash and reset credit.",
      ],
      [
        "Customer",
        "Cancel for a full refund",
        "Return all credit and leave stock unchanged.",
      ],
      [
        "Operator",
        "Refill a slot",
        "Each slot holds up to 10 items. Sales pause during service.",
      ],
      [
        "Operator",
        "Set prices",
        "Save one price or randomize all 35 between $1 and $5.50.",
      ],
      [
        "Operator",
        "Review transactions",
        "The log shows the latest actions first.",
      ],
    ])}
    <h2>Edge cases and scalability</h2>
    <p>These three stories describe proposed features beyond the current demo.</p>
    ${table([
      ["Role", "Goal", "Acceptance criteria"],
      [
        "Customer",
        "Avoid overpaying when change runs out",
        "If the machine can’t make change, block the sale and offer a full refund or a different snack. Allow exact payment.",
      ],
      [
        "Customer",
        "Get my money back if a snack gets stuck",
        "If the delivery sensor detects a jam, refund the full payment once, disable the slot and alert the operator.",
      ],
      [
        "Operator",
        "Find low stock across 1,000 machines",
        "One dashboard lists every slot with two or fewer items by machine ID, location and slot code. Refilling above two removes it from the list.",
      ],
    ])}`,
};
const active = "active";
function render() {
  const page =
    location.hash === "#algorithm"
      ? "states"
      : location.hash.slice(1) || "simulator";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle(active, a.hash === "#" + page));
  app.innerHTML = Object.hasOwn(docs, page)
    ? "<article>" + docs[page]() + "</article>"
    : simulator();
  if (page === "code") openReader(document.getElementById("reader"));
}
onhashchange = () => {
  render();
  scrollTo(0, 0);
};
render();
