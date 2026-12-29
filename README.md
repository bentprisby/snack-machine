# Vend

[Try the machine](https://bentprisby.github.io/snack-machine/) · [Present the logic](https://bentprisby.github.io/snack-machine/#present) · [Edit the Mermaid chart](vend.mmd)

Pick a snack and add cash in either order. Switch snacks to check a new price or cancel for a full refund. Open Service while idle to refill a slot or change prices.

## How it works

```mermaid
flowchart LR
    I([Idle]) -->|Pick snack| S[Selected]
    I -->|Insert cash| F[Funded]
    F -->|Pick snack| Q{Enough credit?}
    S -->|Add cash| Q
    Q -->|No| S
    Q -->|Yes| R[Ready]
    R -->|Buy| D[Dispense snack<br/>Return change]
    D --> Z([Idle])
    I -->|Enter service| O[Service]
    O --> E[Refill or<br/>change prices]
    E -->|Exit| Z
    C[Funded, Selected or Ready] -->|Cancel| X[Return all credit] --> Z
    
    classDef idle fill:#24251f,color:#fff,stroke:#24251f
    classDef ready fill:#ff5729,color:#161712,stroke:#ff5729
    classDef service fill:#e0e7da,stroke:#74806d
    class I,Z idle
    class R ready
    class O,E service
```

The [transition matrix](https://bentprisby.github.io/snack-machine/#states) covers repeat payments and selection changes. Prices start between $1 and $5.50 in 25¢ steps. Each browser stores its own inventory, credit and log.

## Run locally

Run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://localhost:8080. Test with `node test.cjs`.
