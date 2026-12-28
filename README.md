# A Brave New World

A grand strategy game for phones and desktops, set on 1 January 2027 and modelled on the systems of *Hearts of Iron IV*. It runs entirely in the browser. There is no backend, no build step and no tracking.

## Put it on GitHub Pages

1. Create a repository and upload everything in this folder, keeping the folders as they are. `index.html` must sit at the top level.
2. Open **Settings, Pages**. Under **Build and deployment** choose **Deploy from a branch**, then `main` and `/ (root)`. Save.
3. After a minute or two the game is live at `https://<user>.github.io/<repository>/`.

On a phone, use **Add to Home Screen** to get a full-screen app that also works offline.

`.nojekyll` is a hidden file. If your upload skips it the game still works.

## Run it on your computer

Browsers block data files opened straight from disk, so use a small server:

```
python3 -m http.server 8080
```

Then open `http://localhost:8080`. With Node installed, `npm start` does the same.

## Checks

```
npm test
```

This runs 24 checks in Node 18 or newer with no packages to install: tick progression, political power, production efficiency, resource and power shortages, the 15-factory limit, ahead-of-time research, supply bottlenecks, railway cuts, combat width, hits, forts, a full battle, screening, nuclear strikes, declarations of war, save and load, citation integrity and a 60-day run of the whole world. The same checks run in the game under **Game, Checks**. Add `?dev=1` to the address to expose the live state as `window.ABNW` in the console.

## File structure

```
index.html               page shell
css/app.css              all styles
manifest.webmanifest     install details
sw.js                    offline support
icons/
data/
  sources.json           VERIFIED: country figures, leaders, codex notes, citations
  scenario.json          VERIFIED: wars, factions, occupied areas, each with a citation
  world.json             VERIFIED geometry: provinces, states, railways, ports, sea zones
js/
  core.js                shared state and helpers
  data/tuning.js         TUNING: constants and conversion formulas
  data/units.js          TUNING: equipment, ships, battalions, designer modules
  data/rules.js          TUNING: technologies, laws, advisers, doctrines, decisions
  data/focus.js          TUNING: national focus trees
  sim/                   the simulation, with no page code in it
    tick.js              clock, saving, loading
    economy.js           factories, power, resources, trade, research, projects
    politics.js          focuses, laws, elections, decisions, balance of power
    diplo.js             factions, war goals, peace, occupation, espionage
    land.js              divisions, supply, fronts, battles, invasions
    airsea.js            wings, fleets, convoys, missiles, nuclear weapons
    ai.js  setup.js  country.js
  ui/                    map, panels, input, start screen
tests/                   checks.js (shared) and sim.test.js (Node runner)
tools/                   Python scripts that built data/ (not needed to play; set RAW to a folder of raw downloads)
```

## Sourced data and tuning

The game keeps two layers apart.

**Verified data** lives in `data/`. Each value carries a reference to an entry with a `sourceType` (`government`, `scholarly`, `wikipedia` or `game_mechanic`), title, author, year and URL. There are 3,551 fields and 217 references.

**Tuning** lives in `js/data/`. Factory counts, division strength, focus effects, stability, world tension and every combat constant are game design, not claims about the world. The formulas that turn sourced figures into game values are listed under **Sources, Method**.

Open the **Sources** panel to audit any country. The Coverage tab lists the countries with the most missing fields first. Anything without a confirmed source reads `UNVERIFIED - NEEDS CITATION`.

What to know before you rely on it:

- The CIA closed The World Factbook in February 2026. Country figures come from its public-domain archive, so many are for 2024 or earlier.
- SIPRI spending figures were read through the Wikipedia table that reproduces them.
- Equipment counts are dated, mostly 2020, and predate losses since 2022.
- Rubber output is unverified for every producer.
- Where a country's mines and oilfields sit inside its borders is approximate.
- Houthi-held Yemen and RSF-held Sudan are separate players with estimated shares of the national figures.
- Ten microstates are not on the map.
- Borders follow Natural Earth's de facto lines and take no position on sovereignty.
- Focus trees are alternate-history choices for play, not predictions. Nineteen countries have their own branches. The rest share a common tree.

## Updating a figure

Edit the field in `data/sources.json`, point `ref` at an entry in `refs` (add one if needed) and run `npm test`. The checks fail if a field has no reference or a reference has no URL.

## Credits

Map geometry from Natural Earth (public domain). Country figures from the archived CIA World Factbook (public domain), Our World in Data (CC BY 4.0), V-Dem, SIPRI, the U.S. Geological Survey and Wikipedia (CC BY-SA 4.0). Terrain classes sampled from NASA imagery. *Hearts of Iron* is a trademark of Paradox Interactive. This is an independent project and uses none of its code, art or text.
