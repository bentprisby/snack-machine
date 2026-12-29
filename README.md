# Vend

[Try the machine](https://bentprisby.github.io/snack-machine/) · [Present the logic](https://bentprisby.github.io/snack-machine/#present) · [Edit the Mermaid chart](vend.mmd)

Pick a snack and add cash in either order. Switch snacks to check a new price or cancel for a full refund. Open Service while idle to refill a slot or change prices.

## How it works

```mermaid
flowchart LR
    A([Customer action]) -->|Pick or switch| P[Select stocked snack]
    A -->|Add cash| C[Add accepted amount]
    P --> Q{Snack selected and<br/>credit covers price?}
    C --> Q
    Q -->|No| W[Wait for next action]
    Q -->|Yes| B[Enable Buy]
    B -->|Press Buy| D[Remove one item<br/>Return credit minus price]
    A -->|Cancel or refund| R[Return all credit]
    D --> Z([Clear credit<br/>and selection])
    R --> Z
    classDef dark fill:#24251f,color:#fff,stroke:#24251f
    classDef buy fill:#ff5729,color:#161712,stroke:#ff5729
    class A,Z dark
    class B buy
```

The [checkout algorithm](https://bentprisby.github.io/snack-machine/#algorithm) covers repeat payments and selection changes. Prices start between $1 and $5.50 in 25¢ steps. The demo uses browser storage per site origin. It assumes unlimited change and successful dispensing. Service is open to everyone.

## Run locally

Run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://localhost:8080. Test with `node test.cjs`.
