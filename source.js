const guide = {
  "machine.js": [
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
      "Index the slots by code so a selection like B1 finds its snack directly. Start with no credit, selection or events.",
    ],
    [
      "function state",
      "Current state",
      "Service pauses purchases. With a snack selected, enough credit means Ready. Otherwise the machine is Selected. Without a snack, credit means Funded and zero means Idle.",
    ],
    [
      "const money",
      "Display prices",
      "Divide cents by 100 and show two decimal places. All calculations use whole cents.",
    ],
    [
      "function act",
      "Route an action",
      "Remember the starting state and look up both the requested and selected slots. During service, only edits and exit are allowed.",
    ],
    [
      'case "enter"',
      "Service access",
      "Operators can enter only when the machine is idle. Exiting reopens sales.",
    ],
    [
      'case "shuffle"',
      "Randomize prices",
      "Assign a new random price to each slot and record each price change.",
    ],
    [
      'case "save"',
      "Restock and edit",
      "Validate the price and stock before saving. Refills can only increase stock up to 10. Prices must stay between $1 and $5.50.",
    ],
    [
      'case "pick"',
      "Choose a snack",
      "Reject empty slots. Switching snacks changes the selected code and keeps the credit.",
    ],
    [
      'case "pay"',
      "Accept cash",
      "Accept six denominations. Reject a payment if it would raise the balance above $10.",
    ],
    [
      'case "cancel"',
      "Refund",
      "Return all credit and clear the selection. Inventory stays the same.",
    ],
    [
      'case "buy"',
      "Complete a purchase",
      "Only Ready can dispense. Subtract the price from credit to get change, remove one item and reset the session.",
    ],
    [
      "const event =",
      "Log the result",
      "Save the action, time, amounts and state change. Insert the event first so the log shows the latest action at the top.",
    ],
  ],
  "app.js": [
    [
      "const key",
      "Restore the session",
      "Load the saved machine from this browser or start fresh.",
    ],
    ["const icons", "Interface icons", "Draw the controls with SVG paths."],
    [
      "function pack",
      "Snack artwork",
      "Use the catalog color, label and shape to draw each wrapper.",
    ],
    [
      "function run",
      "Apply an action",
      "Call the machine logic. After an accepted action, save the result locally, refresh the screen and show any receipt.",
    ],
    [
      "function popup",
      "Selection and service",
      "A customer selects a snack. An operator opens a form to change its price or quantity.",
    ],
    [
      "function historyList",
      "Activity log",
      "Show each action with its time and state change.",
    ],
    [
      "function simulator",
      "Machine view",
      "Build the 35 buttons and checkout controls. The current credit and selection determine the amount due and whether Buy is available.",
    ],
    [
      "function table",
      "Tables and chart",
      "Turn rows into tables and show the exported Mermaid diagram with short notes.",
    ],
    [
      "const docs",
      "Guide pages",
      "Define the code page, presentation and state transitions. Each matrix cell shows what happens after one action.",
    ],
    [
      "model:",
      "Inventory view",
      "Read live prices and quantities by combining a row letter with a column number.",
    ],
    [
      "stories:",
      "User stories",
      "List customer and operator goals with a way to check each one.",
    ],
    [
      "const active",
      "Navigation",
      "Use the URL fragment to select a tab. Load source files only when Code opens.",
    ],
  ],
  "index.html": [
    ["<!doctype", "Page setup", "Set the title, mobile layout and stylesheet."],
    [
      "<header",
      "Navigation",
      "The logo and links switch views by changing the URL fragment.",
    ],
    [
      "<main",
      "Content and scripts",
      "The main area holds the active view. A shared dialog handles receipts and forms. The logic and reader load before the interface.",
    ],
  ],
  "style.css": [
    [
      "* {",
      "Layout and type",
      "Set the palette, typography, navigation and button styles.",
    ],
    [
      ".layout {",
      "Snack grid",
      "Place checkout beside seven columns of snacks. Distinguish selected and sold-out items.",
    ],
    [
      "aside {",
      "Checkout",
      "Keep credit and payment controls visible while scrolling.",
    ],
    [
      "dialog {",
      "Dialogs and logs",
      "Style service forms, receipts and event history.",
    ],
    [
      "article {",
      "Reference pages",
      "Format the tables, diagram and full-screen presentation.",
    ],
    [
      "@media",
      "Small screens",
      "Move checkout below the grid and reduce spacing on narrow screens.",
    ],
    [
      ".reader-tools {",
      "Code view",
      "Arrange the file and section controls and wrap long lines inside the code panel.",
    ],
  ],
  "vend.mmd": [
    [
      "flowchart",
      "Purchase path",
      "Read left to right. Both payment orders reach the same credit check. A purchase returns the machine to Idle.",
    ],
    [
      "I -->|Enter",
      "Service and refunds",
      "Service pauses sales. Cancel returns the full credit from any active customer state.",
    ],
    [
      "classDef",
      "Diagram colors",
      "Highlight Ready in orange and group the service steps in green.",
    ],
  ],
  "test.cjs": [
    [
      "const assert",
      "Test setup",
      "Run the scripts in Node with stand-ins for browser storage and the page.",
    ],
    [
      "assert.equal(root",
      "Machine checks",
      "Check the grid, price range, refunds, service rules, change and final inventory.",
    ],
    [
      "for (const [file",
      "Reader checks",
      "Check that every section is present and that joining the excerpts reproduces the original file exactly.",
    ],
  ],
  "source.js": [
    [
      "const guide",
      "Section guide",
      "Each entry pairs a line prefix with a heading and explanation.",
    ],
    [
      "function sections",
      "Split the file",
      "Find each heading’s first line in order. Keep the original spacing and line numbers.",
    ],
    [
      "function openReader",
      "File controls",
      "Load a local file from the fixed list. Ignore late responses if the reader has switched files.",
    ],
    [
      "function showSource",
      "Read the code",
      "Show one section or the complete file as plain text so the browser never runs the displayed code.",
    ],
  ],
};
function sections(file, text) {
  const lines = text.split("\n");
  let last = -1;
  const parts = guide[file].map(([prefix, title, note]) => {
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
function openReader(reader) {
  reader.innerHTML = `<div class="reader-tools"><label>File<select>${Object.keys(
    guide,
  )
    .map((name) => `<option>${name}</option>`)
    .join(
      "",
    )}</select></label><label>Section<select></select></label><a>View on GitHub ↗</a></div><div class="excerpt" aria-live="polite"></div>`;
  const [file, part] = reader.querySelectorAll("select"),
    area = reader.querySelector(".excerpt");
  let version = 0;
  file.onchange = async () => {
    const request = ++version;
    const name = file.value;
    reader.querySelector("a").href =
      "https://github.com/bentprisby/snack-machine/blob/main/" + name;
    area.textContent = "Loading…";
    part.disabled = true;
    part.replaceChildren();
    try {
      const res = await fetch(name + "?v=3");
      if (!res.ok) throw Error();
      const text = await res.text();
      if (request !== version) return;
      const parts = sections(name, text);
      parts.forEach(({ title }, i) =>
        part.add(new Option(i + 1 + ". " + title)),
      );
      part.add(new Option("Full file"));
      part.disabled = false;
      part.onchange = () => showSource(area, part, parts, text);
      part.onchange();
    } catch {
      if (request === version)
        area.textContent =
          "Couldn’t load this file. Open it on GitHub or reload the page.";
    }
  };
  file.onchange();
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
  area.innerHTML = `<p></p><div class="source-bar"><span>${first === last ? "Line " + first : "Lines " + first + "–" + last}</span><button ${i === 0 ? "disabled" : ""}>← Previous</button><button ${i === parts.length ? "disabled" : ""}>${i === parts.length - 1 ? "Full file" : "Next"} →</button></div><pre tabindex="0"><code></code></pre>`;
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
