const guide = [
  [
    "const randomPrice",
    "Starting prices",
    "Choose one of 19 prices in cents. A random integer from 0 to 18 sets the number of quarters above $1.",
  ],
  [
    "const catalog",
    "Snack catalog",
    "Each row gives a slot code, name, price, stock, package color, label and illustration type. A1 through E7 fill the five rows.",
  ],
  [
    "const initial",
    "New session",
    "Index the slots by code so a selection like B1 finds its snack directly. Start in Idle with no credit, selection or events. The interface calls this only when there is no saved session to restore.",
  ],
  [
    "function state",
    "Current state",
    "Pending delivery takes priority. Service pauses purchases. With a snack selected, enough credit means Ready. Otherwise the machine is Selected. Without a snack, credit means Funded and zero means Idle.",
  ],
  [
    "const money",
    "Display prices",
    "Divide cents by 100 and show two decimal places. Credit and change use whole cents.",
  ],
  [
    "function act",
    "Route an action",
    "Remember the starting state and look up both the requested and selected slots. During Service, only editing slots, clearing jams, randomizing prices and exiting are allowed. Rejected actions return before the log is updated.",
  ],
  [
    'case "enter"',
    "Service access",
    "Only Idle can enter Service. An active selection or any credit blocks entry. Done exits Service and returns the machine to Idle.",
  ],
  [
    'case "shuffle"',
    "Randomize prices",
    "After confirmation, set each slot to a random price in 25¢ steps from $1 to $5.50. Stock stays unchanged. Declining the prompt skips this action.",
  ],
  [
    'case "save"',
    "Restock and edit",
    "Save both fields together for an existing slot. The price must be 100 to 550 whole cents. Stock must be a whole number between the current count and 10. An invalid field blocks the entire save.",
  ],
  [
    'case "clear"',
    "Reopen a jammed slot",
    "Only an operator in Service can clear a jam. Check the count and return the stuck item to its slot first.",
  ],
  [
    'case "pick"',
    "Choose a snack",
    "Reject missing, jammed or sold-out slots without losing the previous choice. A valid pick keeps all credit. The selected price determines whether the machine is Selected or Ready.",
  ],
  [
    'case "pay"',
    "Accept cash",
    "Accept 1¢, 5¢, 10¢, 25¢, $1 or $5. Exactly $10 is allowed. Reject the entire payment above that limit. Credit alone means Funded. With a snack selected, compare the new total with its price.",
  ],
  [
    'case "cancel"',
    "Refund",
    "Cancel clears a selection even at zero credit. Refund returns all credit. Both return to Idle without changing stock. Idle, Service and Dispensing block cancellation.",
  ],
  [
    'case "dispense"',
    "Start dispensing",
    "Buy starts a pending attempt. The simulator waits two seconds for a drop or five seconds for a timeout. The selection and credit remain locked.",
  ],
  [
    'case "jam"',
    "Sensor timeout",
    "Return the entire credit, mark the slot as jammed and record no sale. Clearing the pending attempt prevents duplicate refunds.",
  ],
  [
    'case "buy"',
    "Complete a purchase",
    "Only a matching delivery confirmation can complete the pending attempt. Dispense one item, return any excess credit and clear the selection and balance. Exact payment returns zero. The last item leaves the slot sold out.",
  ],
  [
    "const event =",
    "Log the result",
    "Save the action, time, amounts and state change. Accepted actions are logged even when the state stays the same. The newest entry comes first.",
  ],
  [
    "function cashSummary",
    "Cash in machine",
    "Add accepted payments, then subtract change and refunds. A purchase converts credit to sales. Counting the sale as another payment would double-count the cash.",
  ],
];
function sections(text) {
  const lines = text.split("\n");
  let last = -1;
  const parts = guide.map(([prefix, title, note]) => {
    const start = lines.findIndex(
      (line, i) => i > last && line.trimStart().startsWith(prefix),
    );
    if (start < 0) throw Error("Missing section: " + title);
    last = start;
    return { title, note, start };
  });
  return parts.map((part, i) => {
    const end = parts[i + 1]?.start ?? lines.length;
    return { ...part, text: lines.slice(part.start, end).join("\n") };
  });
}
// The first section for each chart is the entry point from the state model.
const chartSections = {
  vend: [
    "function state",
    "function act",
    "const event =",
    "const money",
    "function cashSummary",
  ],
  start: ["const initial", "const randomPrice", "const catalog"],
  service: ['case "enter"', 'case "clear"', 'case "shuffle"', 'case "save"'],
  pick: ['case "pick"'],
  pay: ['case "pay"'],
  cancel: ['case "cancel"'],
  buy: ['case "dispense"'],
  delivery: ['case "jam"', 'case "buy"'],
};
async function openReader(reader, chart) {
  reader.innerHTML = `<div class="reader-tools">
    <label>Section<select disabled></select></label>
    <a href="https://github.com/bentprisby/snack-machine/blob/main/machine.js">View machine.js on GitHub ↗</a>
  </div><div class="excerpt" aria-live="polite">Loading…</div>`;
  const part = reader.querySelector("select");
  const area = reader.querySelector(".excerpt");
  try {
    const res = await fetch("machine.js?v=5");
    if (!res.ok) throw Error();
    const text = await res.text();
    const parts = sections(text);
    parts.forEach(({ title }, i) => part.add(new Option(i + 1 + ". " + title)));
    part.add(new Option("Full file"));
    const prefix = Object.hasOwn(chartSections, chart)
      ? chartSections[chart][0]
      : "function state";
    part.selectedIndex = guide.findIndex(([name]) => name === prefix);
    part.disabled = false;
    part.onchange = () => showSource(area, part, parts, text);
    part.onchange();
  } catch {
    area.textContent =
      "Couldn’t load machine.js. Open it on GitHub or reload the page.";
  }
}
function showSource(area, part, parts, text) {
  const i = part.selectedIndex;
  const item = parts[i] ?? {
    start: 0,
    text,
    note: "Complete file, as served by this site.",
  };
  const first = item.start + 1;
  const last = first + item.text.trimEnd().split("\n").length - 1;
  const chart =
    Object.keys(chartSections).find((key) =>
      chartSections[key].includes(guide[i]?.[0]),
    ) ?? "vend";
  area.innerHTML = `<a class="chart-back" href="#states/${chart}">View ${flows[chart][0]} chart ↗</a><p></p><div class="source-bar"><span>${first === last ? "Line " + first : "Lines " + first + "–" + last}</span><button ${i === 0 ? "disabled" : ""}>← Previous</button><button ${i === parts.length ? "disabled" : ""}>${i === parts.length - 1 ? "Full file" : "Next"} →</button></div><pre tabindex="0"><code></code></pre>`;
  area.querySelector("p").textContent = item.note;
  area.querySelector("code").textContent = item.text;
  area.querySelectorAll("button").forEach(
    (button, n) =>
      (button.onclick = () => {
        part.selectedIndex = i + (n ? 1 : -1);
        part.onchange();
      }),
  );
}
