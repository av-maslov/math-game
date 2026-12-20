# Orbit Math project memory

Read this document when resuming work. Update it after changes, verification, releases, or decisions. Keep it short and current. This repository is public. Do not store credentials, player records, private conversations, or signing material.

## Product decisions

- Browser game for a ten-year-old, optimized for touch on a Lenovo tablet. English by default, Russian toggle. Preserve language switching during exercises.
- Five division lessons use energy crystals and drones. Use Divide, Pause and Resume for playback. Use `/` for division in both languages, including saved problems and worked examples. Show one large equation above the action. Keep the source tray fixed during movement and place crystals directly into stable positions.
- Missions use exactly three on-screen choices. Never require typed answers. Use the Lessons visual style everywhere, including flights and dialogs. Share the deep violet background, turquoise highlights, gold accents and spacecraft photography. The earlier five-color retro direction has been retired. Keep stars moving across tasks in both modes and respect reduced motion.
- Solve an unlock puzzle and clear the obstacle at the same stop. Fly automatically only after clearing the obstacle. Stops 3, 6 and 9 require three hits. Ten flights lead from Pluto to Earth via Neptune, Uranus, Saturn, Jupiter, Ceres, Mars, Mercury, Venus and the Moon. Normal flights show Eros and Ida crossing the windshield. Short flights and reduced motion skip the flybys.
- Android requests sensorLandscape for either horizontal orientation. Browser orientation remains flexible. trajectory.js precomputes idealized two-body elliptical transfers for the cockpit. Speed and elapsed days are simulated, with solar legs using mean orbital radii and the final Moon leg targeting a 400 km Earth orbit.
- Keep web and Android gameplay identical, offline-capable and lightweight. Prefer modular JavaScript without a framework.

## Current release

Version 2.9.0, Android version code 12, web cache orbit-v27. The footer displays the running JavaScript version and fixed UTC build time in both modes. [Play](https://av-maslov.github.io/math-game/) · [Repository](https://github.com/av-maslov/math-game)

- Modes include Campaign, Survival, Time Attack, Training and Daily Mission. Modes → Flight log provides replay, equipment and short flights. Parent dashboard shows local results.
- Eight formats cover basic operations, remainders, missing numbers, comparison and correcting an error. Two misses reveal an animated grouping diagram. Review intervals are three minutes, one day and four days. Mastery tracks separate operations and individual facts.
- Planet challenges share the three-choice interface. Equipment changes star bonuses. Secret raids depend on streaks. Best ratings persist across replays.
- Progress is local to the browser or installation. Preserve existing saves when updating the schema. No cloud synchronization.

## Code map

- app.js handles navigation and dialogs. language.js translates text nodes. lessons.js and missions.js own their screens.
- exercises.js generates tasks. progress.js handles scoring and progression. storage.js persists orbitProgress. guide.js renders worked examples.
- clock.js pauses scheduled events for menus and background tabs. flight.js, effects.js and audio.js handle cockpit transitions and feedback.
- worlds/ contains local WebP photos and source credits. Keep flight.js and sw.js aligned with filenames. The offline builder embeds these images and credits.
- index.html loads space.css and academy.css. sw.js caches versioned assets. Keep module imports, stylesheet references and service worker versions synchronized.
- build_offline.py inlines modules in dependency order. Register new modules there and in sw.js. Use single-line imports and supported exports. Avoid duplicate top-level names in the combined script.

## Build and verification

1. Run npm ci and npm test with Node 22 or later.
2. For each new release bump package and Android versions and cache keys, then run python3 build_offline.py --stamp once to update app.js. For repeat builds run python3 build_offline.py and commit the regenerated orbit.html. Never hand-edit it.
3. Install Python Playwright and its Chromium browser, then run python3 tests/browser.py from the repository root. Set CHROMIUM to a system Chromium path if needed. Set GAME_URL to the deployed URL with trailing slash for live checks.
4. For Android run npm run build:android followed by ./gradlew assembleDebug inside android with JDK 21 and Android SDK 35. Verify with apksigner and compare assets/public/index.html in the APK with orbit.html. Debug builds may use different keys across machines.
5. For authorized releases push main and main:gh-pages together. Check Pages, Game tests and Android APK workflows. Verify the deployed version before reporting success.

## Validation and open work

- Local tests passed for math generation, balanced ranks, review persistence, campaign progression, replay and repetition. Chromium completed both the modular web and bundled offline campaigns, including lesson pause, resume, check and restart, campaign reload, timer pause and Russian training.
- Local debug APK signature verified. The embedded HTML matched orbit.html byte for byte.
- Russian layouts inspected at 1024 × 600 and 320 × 700. A short cloud Chromium sample at 1280 × 800 averaged about 60 fps. Physical Lenovo device performance and Android installation remain unverified.
- Compared Lessons, answer targets, travel and mode selection in Chromium at 1024 × 600 for the shared Academy theme.
- Checked the animated Pluto to Neptune transfer and arrival in Chromium at 1024 × 600. Unit checks cover all ten arcs, angular momentum at the endpoints and final transfer duration.
