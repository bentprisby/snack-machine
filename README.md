# Snacklab

[Launch the vending simulator](https://bentprisby.github.io/snack-machine/)

Choose any stocked slot in the 5 × 7 matrix, insert simulated money, then buy or cancel. Try refilling B1 in Service mode. Prices start at random quarter-dollar increments from $1 through $5.50. Inventory, credit, prices and events persist in local storage per browser and origin.

The other tabs show the state transitions, live data model and user stories. The demo assumes unlimited change, instant dispensing and open operator access.

## Local development

Run `python3 -m http.server 8080 --bind 127.0.0.1` here and visit http://localhost:8080. Run `node test.cjs` for rendering and transaction checks.
