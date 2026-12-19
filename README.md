# Kinstead

A family-only city game for phones and tablets. Up to 10 family members each run **their own Caesar-style city**. They can compete, trade, fight, conquer, and move people or goods. There is no public matchmaking, public chat, or stranger play. Same-Wi-Fi multiplayer is the next networking goal and will stay on a private family network only.

## Run

From this folder:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on this computer, or `http://<this-device-ip>:4173` on an Android phone or tablet on the same network.

## How to play

1. Start a new family game and choose 2 to 10 players.
2. Clear bush so the land can be built on.
3. Lay roads. Roads cost coins but no action, and they clear the tile.
4. Place housing lots, wells, wheat farms, granaries, markets, factories, gardens, and civic buildings.
4. Houses evolve from tents toward palaces when services reach them.
5. Use Advise for graphs and stats on education, health, jobs, water, food, industry, farming, trade, workshops, taxes, shows, building, fire, luxury, poverty, gods, and housing.
6. Discover technology with ruins or study trivia.
7. Use Family to trade with other family cities or with computer empire cities, send aid, move people, fight, or conquer.

Camera, location, Wi-Fi, and Bluetooth stay off.

## Tests

```bash
npm test
```
