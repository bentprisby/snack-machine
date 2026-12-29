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
const stateInfo = {
  Idle: "No snack selected and no money inserted.",
  Funded: "Money inserted, but no snack selected.",
  Selected: "A snack is selected. More money is needed.",
  Ready: "The credit covers the selected snack.",
  Service: "Sales are paused for maintenance.",
};
// Each route gives the short arrow label and its explanation for the presenter.
const routes = {
  Idle: {
    Funded: ["Pay", "Insert money first."],
    Selected: ["Pick", "Choose a snack first."],
    Service: ["Service", "Open the service controls."],
  },
  Funded: {
    Ready: ["Pick · covered", "Choose a snack you can afford."],
    Selected: [
      "Pick · short",
      "Choose a snack that costs more than your credit.",
    ],
    Idle: ["Refund", "Get all your money back."],
    Funded: ["Add cash", "Insert more money without choosing a snack."],
  },
  Selected: {
    Ready: [
      "Pay / switch",
      "Add enough money or switch to a snack you can afford.",
    ],
    Idle: ["Cancel", "Cancel and get back any money you inserted."],
    Selected: [
      "Still short",
      "Add money or switch snacks and still owe money.",
    ],
  },
  Ready: {
    Idle: [
      "Buy / cancel",
      "Buy and collect change, or cancel for a full refund.",
    ],
    Selected: ["Switch", "Choose a snack that costs more than your credit."],
    Ready: ["Covered", "Add money or choose another snack you can afford."],
  },
  Service: {
    Idle: ["Done", "Close the service controls to resume sales."],
    Service: ["Edit", "Refill a slot, change a price or randomize prices."],
  },
};
function nodeMap(from, narrow) {
  const positions = narrow
    ? {
        Service: [160, 46],
        Idle: [160, 171],
        Funded: [49, 310],
        Selected: [271, 310],
        Ready: [160, 450],
      }
    : {
        Service: [85, 180],
        Idle: [325, 180],
        Funded: [580, 78],
        Selected: [580, 282],
        Ready: [875, 180],
      };
  const radius = narrow ? 40 : 57;
  const paths = [];
  const labels = [];
  const seen = new Set();
  // Draw shared links once, giving the highlighted direction priority.
  for (const start of [from, ...Object.keys(routes)]) {
    for (const [end, [label]] of Object.entries(routes[start])) {
      const pair = [start, end].sort().join("-");
      const active = start === from;
      if (start === end || seen.has(pair) || (!active && pair === "Idle-Ready"))
        continue;
      seen.add(pair);
      const [x, y] = positions[start],
        [u, v] = positions[end];
      const angle = Math.atan2(v - y, u - x);
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      const d = `M ${x + dx * radius} ${y + dy * radius} L ${u - dx * (radius + 5)} ${v - dy * (radius + 5)}`;
      const lx = (x + u) / 2,
        ly = (y + v) / 2;
      paths.push(
        `<path d="${d}" class="${active ? "outgoing" : "link"}" ${active ? `marker-end="url(#tip-${narrow})"` : ""}/>`,
      );
      if (active)
        labels.push(`<text class="route" x="${lx}" y="${ly}">${label}</text>`);
    }
  }
  return `<svg class="${narrow ? "portrait" : "landscape"}" viewBox="0 0 ${narrow ? "320 500" : "960 360"}" role="group" aria-label="Machine states">
    <defs><marker id="tip-${narrow}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path fill="#d83d14" d="M0 0L7 3.5L0 7Z"/></marker></defs>
    <g aria-hidden="true">${paths.join("")}${labels.join("")}</g>
    ${Object.entries(positions)
      .map(
        ([name, [x, y]]) =>
          `<g role="button" data-state="${name}" tabindex="0" aria-pressed="${name === from}" transform="translate(${x} ${y})"><circle r="${radius}"/><text>${name}</text></g>`,
      )
      .join("")}
  </svg>`;
}
function mapContent(from) {
  return `${nodeMap(from, false)}${nodeMap(from, true)}
  <div class="map-key" aria-live="polite">
    <p><strong>${from}</strong> ${stateInfo[from]}</p>
    <ul>${Object.entries(routes[from])
      .map(
        ([end, [, detail]]) =>
          `<li><b>${end === from ? "↻ Stay in " : "To "}${end}</b> ${detail}</li>`,
      )
      .join("")}</ul>
  </div>`;
}
function exploreState(event) {
  const node = event.target.closest("[data-state]");
  if (
    !node ||
    (event.type === "keydown" && !["Enter", " "].includes(event.key))
  )
    return;
  event.preventDefault();
  const name = node.dataset.state;
  const map = event.currentTarget;
  const layout = node.closest("svg").getAttribute("class");
  map.innerHTML = mapContent(name);
  map
    .querySelector(`.${layout} [data-state="${name}"]`)
    .focus({ preventScroll: true });
}
const flows = {
  vend: [
    "Overview",
    "All five states",
    "Start in Idle. Follow an arrow for each accepted action. A loop means the state stays the same.",
    [
      [
        "Pick",
        "Choose or switch to a stocked snack. Your credit carries over.",
      ],
      ["Short", "You still owe money. Add cash or choose a cheaper snack."],
      ["Covered", "You have enough credit. Press Buy to complete the sale."],
      [
        "Blocked actions",
        "Nothing changes and no entry is added to the activity log.",
      ],
    ],
  ],
  start: [
    "Start & reload",
    "Where does the machine start?",
    "A new session starts in Idle. Reloading restores the last saved session in this browser.",
    [
      [
        "First visit",
        "Set up 35 slots with starting stock and randomized prices. Start with no selection, credit or history.",
      ],
      [
        "No selection",
        "With no credit the machine is Idle. With money inserted it is Funded.",
      ],
      [
        "Snack selected",
        "Less than the price means Selected. Exact or excess credit means Ready.",
      ],
      [
        "Service mode",
        "A saved service session reopens in Service. Reloading does not add a log entry.",
      ],
    ],
  ],
  pay: [
    "Add cash",
    "Can the machine accept this payment?",
    "Pay before or after choosing a snack. Check the total credit after adding the new coin or bill.",
    [
      [
        "Accepted amounts",
        "Insert 1¢, 5¢, 10¢, 25¢, $1 or $5. Other amounts are rejected.",
      ],
      [
        "$10 limit",
        "Exactly $10 is allowed. If a payment would exceed $10, the entire payment is blocked.",
      ],
      [
        "Repeat payments",
        "With no snack selected, stay Funded. With a snack selected, stay Selected until you cover the price.",
      ],
      [
        "Already Ready",
        "Extra cash increases the change due. You stay Ready. Service mode blocks all payments.",
      ],
    ],
  ],
  pick: [
    "Pick or switch",
    "Is the snack available and affordable?",
    "A new choice replaces the previous selection without spending any credit.",
    [
      [
        "Missing or sold out",
        "Unavailable slots cannot be selected. Your previous choice and credit stay intact.",
      ],
      [
        "First pick",
        "Without credit, a stocked snack takes you to Selected. If you paid first, compare that credit with the price.",
      ],
      [
        "Switch or reselect",
        "Choose the same or another stocked snack. If it costs more than your credit, even Ready returns to Selected. Otherwise you are Ready.",
      ],
      [
        "During service",
        "Choosing a slot opens its editor, even at zero stock. It does not start a purchase.",
      ],
    ],
  ],
  buy: [
    "Buy",
    "Can the sale go through?",
    "Only Ready allows a purchase. The machine checks stock again before dispensing.",
    [
      [
        "Blocked",
        "No selection, too little credit, service mode or no stock prevents a sale. No money or stock is deducted.",
      ],
      [
        "Exact payment",
        "Dispense one item and return no change. Buying the last item marks the slot sold out.",
      ],
      [
        "Overpayment",
        "Return the full difference between credit and price. The simulator assumes unlimited change and successful delivery.",
      ],
      [
        "After the sale",
        "Record the price and change, clear the selection and credit, and return to Idle. A second Buy is blocked.",
      ],
    ],
  ],
  cancel: [
    "Cancel or refund",
    "What does the customer get back?",
    "Cancellation never changes inventory. The button says Refund when there is credit to return.",
    [
      [
        "Idle or Service",
        "There is no active purchase. Cancel is unavailable.",
      ],
      [
        "Selection only",
        "Clear the snack choice. No cash was inserted, so nothing is returned.",
      ],
      [
        "Any credit",
        "In Funded, Selected or Ready, refund all inserted money, even if the price was already covered.",
      ],
      [
        "After cancellation",
        "Clear the selection and credit. Return to Idle and log the action. A completed sale cannot be canceled.",
      ],
    ],
  ],
  service: [
    "Service",
    "When can stock and prices change?",
    "Enter Service only from Idle. Save as many edits as needed, then choose Done to resume sales.",
    [
      [
        "Entry and exit",
        "Buy or cancel an active purchase first. In Service, payment, purchase, refund and repeat entry are blocked. Only Service allows edits or exit.",
      ],
      [
        "Save a slot",
        "Choose an existing slot. Set $1.00–$5.50 in whole cents. Keep or raise stock to a whole number up to 10, including refilling an empty slot.",
      ],
      [
        "Invalid or canceled edit",
        "A missing slot, invalid price, fractional quantity, stock decrease or overfill blocks the entire save. Closing the editor discards unsaved changes.",
      ],
      [
        "Randomize",
        "Confirm to set all 35 prices from $1 to $5.50 in 25¢ steps. Stock stays unchanged. Decline to keep all prices.",
      ],
    ],
  ],
};
function flowPanel(key) {
  if (key === "nodes")
    return `<p>Choose a node to see where you can go next. Exploring leaves the machine unchanged.</p>
    <div class="state-map" onclick="exploreState(event)" onkeydown="exploreState(event)">${mapContent(state(m))}</div>`;
  const [label, title, summary, notes] = flows[key];
  const file = key === "vend" ? "vend" : "charts/" + key;
  return `<div class="flow-heading"><h2>${title}</h2>
    <div class="flow-tools"><button onclick="zoomFlow(-1)" aria-label="Zoom out" disabled>−</button><button onclick="zoomFlow(0)">Reset zoom</button><button onclick="zoomFlow(1)" aria-label="Zoom in">+</button>
    <a href="#code/${key}">View code ↗</a><a href="${file}.mmd" download>Download Mermaid</a></div></div>
    <p>${summary}</p>
    <div class="flow-scroll" tabindex="0" aria-label="${label} diagram"><picture>${key === "vend" ? "" : `<source media="(max-width: 700px)" srcset="${file}-mobile.svg">`}<img src="${file}.svg" alt="${title} ${summary} Details follow the diagram."></picture></div>
    <div class="map-key"><ul>${notes.map(([name, text]) => `<li><b>${name}</b> ${text}</li>`).join("")}</ul></div>`;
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
    ${[...Object.keys(flows), "nodes"].map((name) => `<button data-flow="${name}" aria-pressed="${key === name}" onclick="selectFlow(this)">${flows[name]?.[0] ?? "Explore nodes"}</button>`).join("")}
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
      ],
    ],
    [
      "Current session",
      "What the machine remembers right now.",
      [
        ["Selection", "The chosen slot code, or no selection."],
        ["Credit", "Money available to spend, up to $10."],
        ["Service mode", "Whether sales are paused for maintenance."],
        [
          "Machine state",
          "Calculated from the session and the selected price.",
        ],
      ],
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
    ],
  ];
  return `<section class="records">
    <h1>Data model</h1>
    <p>The browser saves three kinds of information. It stores money in cents and displays it in dollars.</p>
    <div class="record-grid">${records
      .map(
        ([title, summary, fields]) => `
      <section><h2>${title}</h2><p>${summary}</p>
      <dl>${fields.map(([name, description]) => `<div><dt>${name}</dt><dd>${description}</dd></div>`).join("")}</dl>
      </section>`,
      )
      .join("")}</div>
  </section>`;
}
const docs = {
  code: () => `<h1>Code</h1><div id="reader"></div>`,
  present: (key) =>
    `<div class="heading"><h1>Vend state model</h1><a href="#states">Exit presentation</a></div>${chart(key)}<button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">Toggle full screen</button>`,
  states: (
    key,
  ) => `<div class="heading"><h1>State model</h1><a href="#present">Present charts ↗</a></div>
 <p>Machine state · <strong>${state(m)}</strong>. A new session starts in Idle. Reloading restores the saved session.</p>
 ${chart(key)}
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
 <p>Only accepted actions appear in the log. An action can change the credit, stock or price without changing the state.</p>`,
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
      ["As a customer, I want to…", "So I can…"],
      [
        "Compare prices and see which snacks are sold out",
        "Find an available snack within my budget.",
      ],
      [
        "Pick a snack before or after adding cash",
        "Pay in the order that works for me.",
      ],
      [
        "Check my credit and the amount still due",
        "See how much more money to add.",
      ],
      [
        "Switch snacks without losing my credit",
        "Change my mind without starting over.",
      ],
      [
        "See my change before pressing Buy",
        "Know how much money I’ll get back.",
      ],
      ["Press Buy when I have enough credit", "Get my snack and any change."],
      [
        "Cancel my selection or request a full refund",
        "Walk away without spending anything.",
      ],
    ])}`,
};
const active = "active";
function render() {
  const page =
    location.hash === "#algorithm"
      ? "states"
      : location.hash.slice(1).split("/")[0] || "simulator";
  const detail = location.hash.split("/")[1];
  const key =
    Object.hasOwn(flows, detail) || detail === "nodes" ? detail : "vend";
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
