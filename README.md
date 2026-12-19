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
2. Clear bush so the land can be built on. Some land starts empty. Brother's city is on a river, Sister's is by the sea, and Grandma's is inland.
3. Open Build and use the construction panel: tap a group, then a building, then the map.
4. Lay roads. Roads cost coins but no action, and they clear the tile.
5. Place housing lots, wells, wheat farms, granaries, markets, factories, gardens, and civic buildings.
6. Houses evolve from tents toward palaces when services reach them.
7. Use Advise for graphs and stats on education, health, jobs, water, food, industry, farming, trade, workshops, taxes, shows, building, fire, luxury, poverty, gods, and housing.
8. Discover technology with ruins or study trivia.
9. Use World to march along trade and attack routes, meet other players, and go attack another city such as Mom's. Inland cities trade with the empire through a camel yard.
10. Use Family to trade with other family cities or with computer empire cities, send aid, and move people.
11. Tax discontent depends on the tax rate and unemployment. At 6% unemployment, high tax (12%) turns people against the city. At 24% unemployment, normal tax (7%) already does.
12. Taxes cut output. Food choices change attraction. Advisors show GDP, GDP per person, food and goods per person, output rate, and attraction.

Camera, location, Wi-Fi, and Bluetooth stay off.

## Android beta

Build a sideload APK with the Android SDK (`platforms;android-34`, `build-tools;35.0.0`):

```bash
npm run android
```

The package is written to `dist/kinstead-beta.apk`. It opens in landscape and loads the game from inside the app. A public GitHub release still needs a GitHub repository for this game.

## Tests

```bash
npm test
```
