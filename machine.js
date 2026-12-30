const randomPrice = () => 100 + 25 * Math.floor(Math.random() * 19);
const catalog = [
  ["A1", "Classic Chips", randomPrice(), 7, "#ffbe14", "CHIPS", "chip"],
  ["A2", "Cheese Puffs", randomPrice(), 5, "#ff5932", "PUFFS", "puff"],
  ["A3", "Sea Salt Popcorn", randomPrice(), 4, "#44b6ed", "POP!", "pop"],
  ["A4", "Choco Bar", randomPrice(), 8, "#683838", "Choco", "bar"],
  ["A5", "Gummy Bears", randomPrice(), 3, "#ec4483", "GUMMY", "gum"],
  ["A6", "Trail Mix", randomPrice(), 6, "#209769", "TRAIL", "nut"],
  ["A7", "Oat Bar", randomPrice(), 4, "#ff9640", "OATS", "bar"],
  ["B1", "Mint Gum", randomPrice(), 0, "#14baae", "MINT", "bar"],
  ["B2", "Cookies", randomPrice(), 2, "#895ae4", "Cookies", "cookie"],
  ["B3", "Pretzels", randomPrice(), 4, "#ff783b", "Twist", "nut"],
  ["B4", "Sour Rings", randomPrice(), 7, "#85bb26", "SOUR", "gum"],
  ["B5", "Rice Crisps", randomPrice(), 2, "#278de2", "Crisp", "bar"],
  ["B6", "Peanuts", randomPrice(), 5, "#c43536", "NUTS", "nut"],
  ["B7", "Corn Chips", randomPrice(), 8, "#f4b817", "CORN", "chip"],
  ["C1", "Nacho Chips", randomPrice(), 3, "#e43424", "HEAT", "chip"],
  ["C2", "Wafer Bar", randomPrice(), 6, "#3461c9", "WAFER", "bar"],
  ["C3", "Fruit Chews", randomPrice(), 1, "#f04686", "Chews", "gum"],
  ["C4", "Kettle Corn", randomPrice(), 4, "#8853cb", "Kettle", "pop"],
  ["C5", "Almonds", randomPrice(), 7, "#288478", "Almond", "nut"],
  ["C6", "Brownie", randomPrice(), 2, "#824335", "Fudge", "bar"],
  ["C7", "BBQ Chips", randomPrice(), 5, "#e88424", "BBQ", "chip"],
  ["D1", "Granola", randomPrice(), 8, "#369fc5", "Grain", "nut"],
  ["D2", "Jelly Beans", randomPrice(), 3, "#a54cd1", "Jelly", "gum"],
  ["D3", "Caramel Bar", randomPrice(), 6, "#d5882a", "Gold", "bar"],
  ["D4", "Hot Puffs", randomPrice(), 1, "#fa463b", "FIRE", "puff"],
  ["D5", "Crackers", randomPrice(), 4, "#2067d4", "Snap", "chip"],
  ["D6", "Mints", randomPrice(), 7, "#04a691", "Fresh", "bar"],
  ["D7", "Choc Bites", randomPrice(), 2, "#793c35", "Bites", "cookie"],
  ["E1", "Berry Bar", randomPrice(), 5, "#d33a69", "Berry", "bar"],
  ["E2", "Veggie Chips", randomPrice(), 8, "#57a337", "Veg", "chip"],
  ["E3", "Honey Nuts", randomPrice(), 3, "#ffac22", "Honey", "nut"],
  ["E4", "Salt Popcorn", randomPrice(), 6, "#4679d7", "POP", "pop"],
  ["E5", "Peach Rings", randomPrice(), 1, "#f66f39", "Peach", "gum"],
  ["E6", "Cocoa Oats", randomPrice(), 4, "#8a5642", "Oats", "bar"],
  ["E7", "Shortbread", randomPrice(), 7, "#9e5ad6", "Butter", "cookie"],
];
const initial = () => ({
  slots: Object.fromEntries(
    catalog.map(([id, name, price, qty]) => [id, { name, price, qty }]),
  ),
  credit: 0,
  id: null,
  service: false,
  pending: null,
  events: [],
});
function state(m) {
  if (m.pending) return "Dispensing";
  if (m.service) return "Service";
  if (m.id) return m.credit >= m.slots[m.id].price ? "Ready" : "Selected";
  return m.credit ? "Funded" : "Idle";
}
const money = (c) => "$" + (c / 100).toFixed(2);
function act(m, type, id = null, value = null) {
  const from = state(m),
    slot = m.slots[id],
    current = m.slots[m.id];
  let message,
    amount = 0,
    returned = 0;
  const sensor = type === "buy" || type === "jam";
  if (m.pending && (!sensor || id !== m.id || value !== m.pending.attempt))
    return;
  if (sensor && !m.pending) return;
  if (m.service && !["exit", "save", "shuffle", "clear"].includes(type)) return;
  switch (type) {
    case "enter":
      if (from !== "Idle") return;
      m.service = true;
      message = "Entered service mode";
      break;
    case "exit":
      if (!m.service) return;
      m.service = false;
      message = "Closed service mode";
      break;
    case "shuffle":
      if (!m.service) return;
      message =
        "Randomized prices · " +
        Object.entries(m.slots)
          .map(
            ([code, s]) =>
              code +
              " " +
              money(s.price) +
              " → " +
              money((s.price = randomPrice())),
          )
          .join(", ");
      break;
    case "save":
      if (
        !slot ||
        !m.service ||
        !Number.isInteger(value.price) ||
        value.price < 100 ||
        value.price > 550 ||
        !Number.isInteger(value.qty) ||
        value.qty < slot.qty ||
        value.qty > 10
      )
        return;
      message =
        id +
        " · " +
        slot.qty +
        " → " +
        value.qty +
        " units, " +
        money(slot.price) +
        " → " +
        money(value.price);
      Object.assign(slot, { price: value.price, qty: value.qty });
      break;
    case "clear":
      if (!m.service || !slot?.jammed) return;
      delete slot.jammed;
      message = id + " · Jam cleared and slot reopened";
      break;
    case "pick":
      if (!slot?.qty || slot.jammed) return;
      m.id = id;
      message = "Selected " + id + " · " + slot.name;
      break;
    case "pay":
      if (![1, 5, 10, 25, 100, 500].includes(value) || m.credit + value > 1000)
        return;
      amount = value;
      m.credit += amount;
      message = "Inserted " + money(amount);
      break;
    case "cancel":
      if (from === "Idle") return;
      id = m.id;
      returned = m.credit;
      message = returned ? "Refunded " + money(returned) : "Selection cleared";
      m.credit = 0;
      m.id = null;
      break;
    case "dispense":
      if (from !== "Ready" || !current.qty || current.jammed) return;
      id = m.id;
      // Simulate an exit sensor after 2 seconds or a timeout after 5.
      m.pending = {
        attempt: m.events.length + 1,
        blocked: value === true,
        due: Date.now() + (value === true ? 5000 : 2000),
      };
      message = id + " · Dispensing " + current.name;
      break;
    case "jam":
      current.jammed = true;
      m.pending = null;
      returned = m.credit;
      m.credit = 0;
      m.id = null;
      message =
        id +
        " · Delivery timed out · Refunded " +
        money(returned) +
        " · Service required";
      break;
    case "buy":
      m.pending = null;
      id = m.id;
      amount = current.price;
      returned = m.credit - amount;
      current.qty--;
      message =
        "Dispensed " +
        current.name +
        " · " +
        money(amount) +
        " · Change " +
        money(returned);
      m.credit = 0;
      m.id = null;
      break;
    default:
      return;
  }
  const event = {
    time: new Date().toISOString(),
    type,
    id,
    amount,
    returned,
    from,
    to: state(m),
    credit: m.credit,
    message,
  };
  m.events.unshift(event);
  return event;
}

// The activity log persists across reloads, including sessions from older versions.
function cashSummary(m) {
  let inserted = 0,
    change = 0,
    refunds = 0,
    sales = 0;
  for (const event of m.events) {
    if (event.type === "pay") inserted += event.amount;
    if (event.type === "cancel" || event.type === "jam")
      refunds += event.returned;
    if (event.type === "buy") {
      sales += event.amount;
      change += event.returned;
    }
  }
  const balance = inserted - change - refunds;
  return { inserted, change, refunds, sales, credit: m.credit, balance };
}
