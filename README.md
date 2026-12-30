# Vend

[Try the machine](https://bentprisby.github.io/snack-machine/) · [Present the logic](https://bentprisby.github.io/snack-machine/#present) · [Edit the Mermaid chart](vend.mmd)

Pick a snack and add cash in either order. Switch snacks to check a new price or cancel for a full refund. Open Service while idle to refill a slot or change prices.

## How it works

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Idle
    Idle --> Service : Enter service
    Service --> Service : Save or randomize
    Service --> Idle : Exit
    Idle --> Funded : Pay
    Funded --> Funded : Pay
    Funded --> Idle : Cancel
    Idle --> Selected : Pick
    Funded --> Selected : Pick · short
    Funded --> Ready : Pick · covered
    Selected --> Selected : Pay or pick · short
    Selected --> Ready : Pay or pick · covered
    Ready --> Ready : Pay or pick · covered
    Ready --> Selected : Pick · short
    Selected --> Idle : Cancel
    Ready --> Idle : Buy or cancel
    classDef dark fill:#24251f,color:#fff,stroke:#24251f
    classDef buy fill:#ff5729,color:#161712,stroke:#ff5729
    class Idle dark
    class Ready buy
```

Pick includes switching snacks. Short means credit is below the selected price. Covered means credit meets or exceeds it.

The [state model](https://bentprisby.github.io/snack-machine/#states) covers repeat payments and selection changes. Prices start between $1 and $5.50 in 25¢ steps. The demo uses browser storage per site origin. It assumes unlimited change and successful dispensing. Service is open to everyone.

## Detailed charts

The State model and presentation views share the [overview](vend.mmd) and six Mermaid decision charts for [startup](charts/start.mmd), [payment](charts/pay.mmd), [selection](charts/pick.mmd), [purchase](charts/buy.mmd), [cancellation](charts/cancel.mmd) and [service](charts/service.mmd). Each chart links to the corresponding section of the running machine code.

The site serves pre-rendered SVGs. After editing a chart, render its Mermaid source with Mermaid 12.4.1 and save the SVG alongside it. For the mobile version, change the flow direction from `LR` to `TB` before rendering and use the suffix `-mobile.svg`.

## Run locally

Run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://localhost:8080. Test with `node test.cjs`.

## Cash in machine

Open **Cash in machine** beside the simulator or **View live cash balance** in Data model. Starting from zero, accepted payments increase the balance. Change and refunds reduce it. The balance equals completed sales plus refundable customer credit. The simulator uses the activity log saved in this browser and assumes unlimited change. It tracks total value, with no denomination inventory or operator withdrawals.
