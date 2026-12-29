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
function chart() {
  return `<div class="chart"><img src="vend.svg?v=6" alt="Pick a snack and insert cash in either order. Once credit covers the price, buy to receive the snack and change. Cancel to return all credit.">
 <div class="notes"><p><b>Switch snacks</b>Keep credit and check the new price.</p><p><b>Cancel before buying</b>Return all credit and clear the selection.</p><p><b>Service</b>Only available when idle. Sales pause until exit.</p></div></div>`;
}
const docs = {
  code: () => `<h1>Code</h1><div id="reader"></div>`,
  present: () =>
    `<div class="heading"><h1>Checkout algorithm</h1><a href="#algorithm">Exit presentation</a></div>${chart()}<button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle full screen</button><a href="vend.mmd?v=6" download>Download Mermaid</a>`,
  algorithm:
    () => `<div class="heading"><h1>Algorithm</h1><a href="#present">Present diagram ↗</a></div>
 <p>Pick a snack and add cash in either order. Vend checks the balance after each choice or payment. Only pressing Buy completes the sale.</p>
 ${chart()}
 <h2>How checkout works</h2>
 ${table([
   ["Action", "Check", "Result"],
   [
     "Pick or switch",
     "The slot has stock.",
     "Select that slot and keep the current credit.",
   ],
   [
     "Add cash",
     "Accept 1¢, 5¢, 10¢, 25¢, $1 or $5 up to $10 total.",
     "Add the payment to credit. Reject the entire payment if it exceeds the limit.",
   ],
   [
     "Check balance",
     "Is a snack selected?",
     "If so, show the amount still due or the change due. Otherwise wait for a selection.",
   ],
   [
     "Buy",
     "A snack is selected, stock is available and credit covers the price.",
     "Subtract one item, return credit minus price and clear the order.",
   ],
   [
     "Cancel or refund",
     "A selection or credit exists.",
     "Return all credit and clear the order. Stock stays the same.",
   ],
 ])}
 <p><b>Example</b> · A $3.25 snack costs 325 cents. Paying $5 leaves 175 cents in change after Buy. Canceling before purchase returns the full $5.</p>
 <h2>Service and logging</h2>
 <p>With no selection or credit, open Service to refill slots up to 10 items, set a price from $1 to $5.50 or randomize all prices in 25¢ steps. Exit to resume sales.</p>
 <p>Vend logs each accepted action and saves the machine in this browser. Rejected actions leave the machine and log unchanged.</p>`,
  model:
    () => `<h1>Data model</h1><p>This browser stores one session, 35 slots and an activity log. Money is stored in cents.</p>${table(
      [
        ["Record", "Fields", "Rules"],
        [
          "Slot",
          "Code, snack, price, quantity",
          "A1–E7 · $1–$5.50 · 0–10 items",
        ],
        [
          "Session",
          "Selected code, credit, service mode",
          "Credit ≤ $10. The selected snack’s price and session fields determine whether Buy is enabled.",
        ],
        [
          "Event",
          "Time, action, slot, amount, cash returned, credit, state change, details",
          "One entry per accepted action.",
        ],
      ],
    )}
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
    location.hash === "#states"
      ? "algorithm"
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
