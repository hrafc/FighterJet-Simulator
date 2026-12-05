# SKY DOMINANCE

A standalone, single-player, non-combat jet flight game built with HTML, CSS, ES modules, WebGL and Three.js r160. Seven original GLB airframes, a mouse-aim flight model, eight mission modes, local progression, generated terrain, a 3D hangar and a PWA service worker are included.

## Run locally (Windows / macOS / Linux)

1. Extract the entire ZIP into one folder. Keep `assets/` and `vendor/` next to `index.html`.
2. In that folder, open a terminal. If Python 3 is installed, run `python -m http.server 8000` (on Windows, `py -m http.server 8000` also works).
3. Open `http://localhost:8000` in Chrome, Edge or Firefox. Do not double-click `index.html`: modules, GLB fetching and PWA caching require an HTTP origin.
4. First launch requires internet to retrieve Three.js from the pinned CDN unless you install the local dependency below. Wait for the game to reach the hangar; service worker caching begins automatically. For offline play, reload once online, then use the same origin. On localhost, the local HTTP server must still be running unless the browser serves the cached app.

### Optional: make the project self-contained for its first launch

If Node.js is installed, run these two commands in the project folder while connected to the internet:

```sh
npm install
npm run setup
```

This copies the official MIT-licensed Three.js module and its license into `vendor/`. There is no build step. The game then prefers `vendor/three.module.js`. You can also use `npm start` to start a development server (requires npm to acquire http-server on the first run). No API key, account or backend is needed. The Three.js module itself could not be downloaded in the authoring environment and is **not included** in the ZIP.

### GitHub Pages

Create a repository, upload the contents of the extracted project folder (not the enclosing ZIP), and use Settings → Pages → Deploy from a branch → `main` / `(root)`. The files use relative paths. For robust offline use, optionally run the vendor setup above and commit `vendor/three.module.js` and `vendor/THREE-LICENSE.txt`; do not commit `node_modules/`. Open the Pages URL once online. The install button appears when supported by the browser and when the PWA is eligible; Chrome/Edge may also offer installation from the address bar. Safari/Firefox PWA support differs.

## Flight quick start

- Select **PLAY** then **Free Flight** to start with the free Hawk T1.
- Hold **Shift** until throttle is at 100%; keep the cursor near the center while accelerating down the runway. Aim slightly above center around 175 km/h to lift off.
- Return the mouse close to center for roughly level flight. Move it left/right to bank and turn; above/below center to climb/dive. Avoid full deflections near the ground.
- **Shift / Ctrl:** increase/decrease throttle. **Space:** hold afterburner (not available on the real-world-inspired Hawk T1). **G:** gear. **F:** cycle up/takeoff/landing flaps. **B:** hold airbrake. **C:** cycle chase, cockpit-view, free-look, orbit, wing and flyby. **Esc:** pause. Drag in free-look to orbit the aircraft.
- **Mouse wheel:** scroll up to zoom in, down to zoom out. Chase, free-look and orbit cameras use fixed aircraft-relative distance, independent of speed and afterburner; cockpit, wing and flyby use manual optical zoom. Flyby intentionally watches from a fixed point until the next pass. Zoom carries over between camera modes and sorties during the session. Terrain avoidance may move the camera near the ground.
- **Z:** toggle trick mode while airborne. Move the mouse up/down for continuous local pitch and left/right for continuous local roll. Combine both axes for freestyle maneuvers; return the cursor to the center to stop rotating. There are no preset trick keybinds. Start high above the ground with enough energy. Press Z again for normal assisted flight and smooth attitude recovery. Trick mode uses an arcade approximation of inertia and high-angle-of-attack flight, not validated real-world aerobatics. Turn it off before landing.
- Landing: line up with the long north–south runway (visible on the minimap), extend gear and landing flaps, reduce power, keep wings nearly level, descend gently and aim to touch down below roughly 1.9 × stall speed. The carrier is marked in amber on the map when near it; carrier mode starts on approach.
- Credits: +100 per active airborne minute, +150 takeoff, +350 landing, +250 first Mach 1 crossing per flight, and the rewards listed on each mission. Aircraft purchases are permanent. Activity expires after 45 seconds without input; switching away pauses the flight. Progress is stored locally in the browser, per origin. Settings includes JSON save export and reset. The game is not multiplayer and has no server-side anti-cheat.

## Included and limitations

- Seven original **stylized** GLB aircraft (not certified or photorealistic CAD assets). The models are generated from aircraft-inspired proportions with sculpted sections, canopy, engines, landing gear, flaps, rudder meshes and moving F-14 wings. `assets/generate_models.py` is optional source for regenerating them (requires NumPy); the GLBs are already built.
- Flight is a tuned simcade energy/lift approximation, not an engineering-validated simulator. Aircraft vary in max speed, stall speed, thrust response, turn rate, roll and thrust vectoring. The Hawk does not have an afterburner and cannot go supersonic in normal flight.
- The world includes a main island/airbase, procedural islands and terrain, trees, a small city, a moving simplified carrier, water shading, cloud sprites, day/night, rain, storms and fog. There is one detailed land runway. Clouds are sprite-based, water reflection is approximated by a shader, and the cockpit camera has a simple HUD/frame rather than a fully modeled instrument cabin. AI uses scripted paths. Engine, wind, music and alarms are synthesized; no recorded radio communications are included.
- PBR materials, ACES tone mapping, real-time shadows, instanced scenery, dynamic terrain chunks, additive exhaust, simple vapor and crash sparks are implemented. True screen-space AO, postprocess bloom, full motion blur, volumetric clouds, high-resolution scanned textures, physical heat distortion, detailed destruction, and a certified 60 FPS guarantee are not included. No claim of commercial AAA fidelity is made.
- Static syntax and GLB structure were checked. Full rendering, playability, offline behavior, and frame rate were not verified in the authoring environment because it could not retrieve the Three.js dependency. If the game reports a missing dependency or file, use the local vendor setup or retry online.

## Files

`index.html` — screen and HUD structure; `style.css` — presentation; `game.js` — game loop, physics, HUD, menus and persistence; `aircraft.js` — aircraft data and GLB loading/animation; `world.js` — terrain, scenery, hangar and carrier; `audio.js` — Web Audio; `sw.js` / `manifest.json` — PWA; `assets/` — seven original GLB models and icons; `setup-vendor.mjs` — optional local dependency setup.

Three.js is MIT licensed, copyright Three.js authors; project code and original assets are supplied for personal use and modification. Aircraft names are used descriptively. No War Thunder, Ace Combat, or Microsoft Flight Simulator assets are included.

## v1.2 rendering update

- G-force remains on the HUD and in the flight simulation, but never darkens the screen.
- World-space water waves are filtered by pixel footprint and viewing distance to reduce shimmering and moiré. Water and terrain share logarithmic depth precision and distance fog.
- Terrain tiles use a fixed grid, matching edge normals, smooth biome coloration, a wider streamed horizon, and bounded per-frame tile creation. Shadow positions are stabilized to reduce shimmering.
- The service-worker cache is upgraded to v3. If an older installed build remains visible after updating, reload once after the new worker activates. Existing local saves are preserved on the same origin.
- Manual wheel zoom and Z mouse-controlled trick mode from v1.1 are unchanged.
