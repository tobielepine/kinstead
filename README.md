# Kinstead

A family-only city game for phones and tablets. Brother, Sister, Grandma, and Mom each run **their own Caesar-style city**. They can compete, trade, fight, conquer, and move people or goods. There is no public matchmaking, public chat, or stranger play.

## Run

From this folder:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on this computer, or `http://<this-device-ip>:4173` on an Android phone or tablet on the same network.

## How to play

1. Start a new family game.
2. Lay roads. Roads cost coins but no action.
3. Place housing lots, wells, wheat farms, granaries, and markets.
4. Houses evolve from tents toward palaces when services reach them.
5. Use Advise to set labor priority, wages, taxes, offerings, parties, and festivals.
6. Discover technology with ruins or study trivia.
7. Use Family to trade, send aid, move people, fight, or conquer.

Camera, location, Wi-Fi, and Bluetooth stay off.

## Tests

```bash
npm test
```
