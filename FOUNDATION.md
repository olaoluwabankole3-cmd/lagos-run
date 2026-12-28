# Lagos Run playable foundation

The first browser milestone takes place at the Lagos Island marina. It uses the existing Three.js renderer, Blender-authored GLB assets, and a 120 Hz movement simulation. Both characters and the existing vehicle and waterfront routes remain available in the same game.

## Playing on a phone

Open the game directly on your phone and turn it sideways. Enable auto-rotate if needed. In landscape, use your left thumb to move relative to the view. Swipe the scene to look around or double-tap to centre the camera. Tap **Talk** at the counter, then **Collect** for the papers. Walk back to the car and tap **Enter**. Steer with the stick and hold **Gas** or **Brake** on the right.

Tap **Pause** to change graphics, use full screen where supported, or return to your checkpoint. Turning back to portrait pauses play and clears held controls. **Pair phone** is only for controlling a separate screen.

### Phone graphics

Leave **Pause → Graphics** on **Automatic** to let the 3D resolution adjust to sustained frame times. **Performance** uses a smaller fixed buffer and shorter view distance. Both keep the controls and text at screen resolution, use contact shadows and skip the full reflection pass. **High detail** restores the more expensive lighting and rendering effects. Camera mode restores the full character meshes.

After replacing the character models, run `node tools/build-mobile-lod.mjs` to rebuild `public/models/actor-lod.bin` from their original vertices. The alternate triangle lists preserve the same skeleton and animation tracks. Run `node tests/mobile-render-browser.mjs` and `node tests/mobile-browser.mjs` against the local server to check rendering, graphics switching, movement and driving. Software-rendered test timings do not predict physical phone frame rates.

## Run and play

From this directory, run `npm start` and open `http://localhost:3000/` in a browser with WebGL 2. Install the locked dependencies with `npm ci` if needed. Keep the sibling `lagos-blender` and `harbour-drop` directories alongside the project. The existing preview routes and course data reference them.

Enter a name and choose **Start game**. Walk straight into the office, press **E** to speak to Kemi, then press **E** again to collect the papers. Return to the bridge, press **F** beside the car, and stop in the gold bay to earn ₦250. **Continue** restores your next objective. The browser holds one player profile and editing the name keeps its progress.

Follow the marker to the ferry for Sade’s fish run. Then meet Bisi on Broad Street and ride the BMX at Harbour Lookout. Press **M** or tap the minimap for your current objective and fast travel. Press **H** for controls. On a phone, tap **Pause** and select **Controls**. A trip in progress with Bisi restarts at Broad Street and an unfinished BMX run restarts at the lookout. Earlier saves use your completed deliveries and current pickups. Old launch links open the same title screen.

Run `node tests/journey-browser.mjs` against the local server for first launch, name validation, key prompts, objective checkpoints, payment and ferry arrival.

Use **WASD** to move or drive, **Shift** to sprint, and **Space** to jump on foot. Right-drag to orbit the camera, scroll to adjust its distance, and press **V** to centre it. Drag the world on a touch screen to look around. **T** opens the world clock, where **Wait 6 hours** lets you try the same district after dark.

## Code

- `public/foundation.mjs` holds the clock, camera sweep, versioned save schema and marina event transitions. Job events advance only in sequence, and the completion flag makes the reward idempotent.
- `public/daylight.js` turns simulation time into sky, sunlight, fog, and nearby light changes. The currently driven car or motorbike has a directional headlight during low light.
- `public/streets.js` indexes collision footprints. Camera sweeps use the height of solids and exclude water from wall collision.
- `public/marina-office.json` is shared by the office model and the browser’s landing, doorway and counter volumes. `public/marina-office.mjs` tests access to the room and the papers.
- `public/game.js` wires the feature systems into existing fixed-step movement, player interactions, routing and the HUD.

## Verification

Run `npm test` for the camera sweep, daylight curve, checkpoint transitions, save validation and replay-safe reward. Run `LAGOS_TEST_URL=http://127.0.0.1:3000 node tests/foundation-browser.mjs` with the server running for the in-engine checks. The browser test uses Chromium and checks actual input, rendered-loop state, reloads, and browser errors. Set `CHROMIUM` if the executable is in a different location. Set `SCREENSHOT_DIR` to capture the day/night and completion views.

The save covers the marina checkpoint, one reward and time of day. The camera uses collision footprints and deck surfaces, so intricate scenery still requires a scene-by-scene pass. Physical-device frame targets, map-wide collision coverage, new interiors and weather, and the full campaign and economy remain outside this milestone.

### Results for this milestone

- Five automated foundation tests passed, including the doorway, guardrail, and counter collision checks.
- Chromium completed the delivery using player inputs, resumed from the dispatch papers, vehicle pickup, and driving checkpoints, and restored the wallet after a fresh reload. Camera orbit, jumping, daylight changes and vehicle headlights were also verified.
- The shared-city browser regression passed for the BMX, motorbike, car selection, pedestrian dialogue and bridge collision probes.
- Android emulation operated the world clock and used touch to enter the office, talk to Kemi, reload the checkpoint, and take the papers. Physical phones and frame-rate targets were not tested.

The original marina garage and driving checkpoints still resume after the office update. Starting the delivery again restores the visible papers and leaves any prior payment in the wallet.

The browser watercraft regression passed for both the speedboat and the jet ski after the marina rail change.

## Dry and wet marina runs

While playing, open **World clock** with **T** or tap the clock. Select **Rain** or **Dry weather**, then close the clock. Let the rain build and watch for **Reduced grip** on the driving HUD. If you switch to dry weather, the rain tapers off first and the roads take longer to dry. The weather and the delivery checkpoint are saved together.

Run the existing browser acceptance test with `LAGOS_TEST_RAIN=1` to compare service braking from 50 km/h at the same location in the same car, then complete the delivery in the rain. The test verifies gradual onset, fog, wetness after reloading, and braking inside the bay. Road grip is game tuning for the player’s cars. Traffic, bicycles, motorbikes and watercraft retain their current movement models.

The clear-lane Chromium benchmark measured 9.41 metres dry and 14.26 metres wet from 50 km/h in the same Supra. The comparison uses the in-game vehicle controller, the same starting point on the marina bridge, and unchanged traffic positions. These are simulated distances.

The earlier weather build passed the full Chromium delivery in both dry and wet weather, plus all eight automated foundation and weather tests. Android emulation passed touch weather selection and the drying transition. A physical phone and frame-rate targets still need testing.

## Postcards from Lagos

While playing as Tare, press **B** or tap the camera. Drag to turn, scroll to zoom and use **Save photo** for a PNG without the interface. **Album** shows the outstanding shots. Escape or **Exit** returns to the same instant in the game.

1. Take a portrait of Tare near his starting point at Marina Dispatch.
2. Open the map with **M**, choose **Broad Street**, then photograph the car near the arrival point.
3. Choose **Old Marina** on the map. Follow the bridge to a speedboat or jet ski, board with **F**, then save a photo.

The three thumbnails stay in this browser. Completing the set adds ₦500 to the wallet once. Replacing a thumbnail preserves the reward. **T** opens the clock and wallet. Map travel exits the current delivery. Its last saved objective remains available through **Continue** after a reload.

Press **Z** to crouch or stand. Move while crouched to sneak. **X** switches walk and run. Hold **Shift** to sprint. **Space** jumps and **C** rolls. On a touchscreen, push the stick farther to run and past the ring to sprint.

Choose **Graphics** before playing or **Graphics settings** in the clock dialog. High detail uses shadows and a second camera pass for lagoon reflections. Performance mode reduces resolution and skips those passes during play. Photo mode raises rendering quality while the simulation is paused.

Run `npm test`, `node tests/locomotion-browser.mjs` and `node tests/postcards-browser.mjs` for the movement and album checks. The browser tests use a local game server on port 3000 by default. For the delivery test use `LAGOS_TEST_URL=http://127.0.0.1:3000 node tests/foundation-browser.mjs`.

## Walking review

The comparison at `/characters/tare` shows the previous and revised Tare clips on the same 0.5 m floor grid. Both characters cover 1.65 m/s. Each section plays three seconds in a fixed view.

The Blender walk lasts one second. The left foot lands at phase zero and the right foot at 0.5. Each ankle follows a heel pivot, flat support, toe roll and recovery. The game adds turn correction on top of this animation using the loaded ankle's world position, with easing during planting and release. Starting and stopping use a passing pose and a final settling step. The relaxed finger shape only runs on Tare.

With the game running on port 3000, run `node tests/walk-browser.mjs` for the walk, start, stop and turn measurements on both rigs. Run `node tests/locomotion-browser.mjs` to check the other transitions in the playable scene.

## After the rain

Choose **Broad Street** on the map to meet Bisi. Her first job starts on wet streets. Choose **Performance** in Graphics on a slow device. **High detail** prioritizes reflection and image resolution. Automatic quality can change internal resolution while driving.

### First trip

1. Press **F** to get out of the car by Marina Sound. When the door closes, press **E** to speak to Bisi.
2. Pick **1** to drive her to Àdùké Textiles or **2** for an express parcel. Press **F** to get back in. Both front doors operate during a passenger trip. The 25-second express timer includes boarding.
3. Drive along Broad Street and brake inside the yellow ring. Leave room at the passenger door. Base fares are ₦350 for the ride and ₦550 for the parcel. A late parcel still earns ₦175. A clean car earns an extra ₦100. Prior trust increases the next fare. Use **R** to abandon a trip or retry from Broad Street.
4. **G** opens the garage. A clean, on-time job unlocks the ₦300 sport tune. The tune increases acceleration by 16% and fuel consumption by 10%. Refuelling costs ₦50 through the garage or ₦25 with **E** at Lagoon Energy, left of the starting lane. A free reserve prevents stranding. An additional garage bay holds one registered street saloon or danfo. Stop in free roam, register the vehicle for ₦200, then select it in the garage to use it as a personal car. Switch to a different car before selling the registered one.
5. **T** opens weather, rest and driver settings. Expand the driver's profile to change outfit or switch leads while standing in free roam. Each lead remembers their last location during the session. Their outfits, stamina, reputation, training and delivery counts save locally. The wallet, garage and explored blocks are shared. **J** cycles two original synthesized stations and silence, including when walking or cycling. **M** shows explored blocks and the current shower band.

### What informed this build

The three supplied recordings were reviewed using local speech recognition and timestamped frame samples. The references combine narrated claims, diagrams, promotional material and speculation. Their descriptions are design prompts for this original game. They do not verify another game's engine or performance.

| Recording and approximate position | Lagos Run implementation | Limits |
| --- | --- | --- |
| Every Major Graphics Technique, 00:00–03:13 | Rasterized geometry, depth testing, a light-space stabilized shadow map and lit pump canopy | Single local shadow map |
| 03:13–04:52 | Eight jitter positions, depth-tested history, neighborhood clipping and reprojection including the player car's previous transform | Other moving objects rely on camera motion and history rejection |
| 04:52–07:45 | Short depth-buffer reflection rays on wet streets, with a wider mirrored view of roads and the lagoon | Planar and screen-space methods can miss geometry |
| 07:45–11:22 | Nearby surface color, sign spill, vehicle tint, ambient shading, temporal reconstruction, sharpening and automatic resolution adjustments | Approximate lighting and reconstruction. No hardware ray tracing or proprietary upscaler |
| The Tech Behind It, 01:02–02:19 | Skin sheen follows exertion and rain. Fine clothing and hair motion, rim response and visible seated passengers | Shader effects on rigged meshes. No strand or full cloth solver |
| 02:19–04:19 | Secondary joint springs influenced by speed, stride and contact. Adaptive image quality | Procedural reactions over animation. No proprietary body simulator or guaranteed frame rate |
| Everything You Need to Know, 00:36–09:57 | Explore to uncover the map, talk to a resident, choose a partner trip, earn trust and switch drivers on foot. Reputation responds to deliveries, vehicle takeovers and pedestrian impacts | One partner encounter with two options. No branching story campaign |
| 09:57–16:36 | Route choices, time pressure, paid deliveries and a wallet shared with existing activities | No heist or fencing network |
| 16:36–20:41 | Existing pursuit and free-roam systems retained | Combat and safehouse overhaul outside this pass |
| 20:41–26:46 | Personal vehicle registration, one extra bay, resale, tuning, repairs and fuel | No impound, vehicle delivery app or scheduled passenger service |
| 26:46–29:37 | 80-minute days, local showers with a map overlay, wave response and upwind shelter, sprint training, rest and clothing | Approximate shore shelter. No full fluid simulation or gym |
| 29:37–32:30 | Original radio, reactions from locals, lagoon terns that lift away from boats | No social feed, podcasts or extensive wildlife simulation |

Run `npm test` for isolated rules and `node tests/island-browser.mjs` against the local server for both delivery options, passenger boarding, fuel, tuning, map, switching, registration and reload checks. The browser test uses the game simulation at fixed timesteps. It moves the car to the pump for the service check and selects an existing traffic vehicle for the registration check. Separate boarding and collision tests cover occupied vehicles, bicycles, boats, the jet ski and the motorbike.

## Phase 1 · Àjàlá Quay

The fictional district shares Lagos Run’s scene, drivers, world clock and wallet. From free roam use **M → Ferry stop** or walk to the bend on the Marina bridge. Press **E** on the pontoon and choose the free ferry. The ferry leaves each end every 36 seconds of simulation time. The wait option skips directly to boarding.

Walk straight ahead from the market start to Sade's counter. **E** opens the conversation and **E** or **Escape** dismisses it. Pick up the cooler at Kunle's blue canopy and carry it back for ₦250 and three reputation points. A meal restores the current lead's stamina. Ayo sells a reusable indigo adire outfit, available under **T → Driver profile** after purchase. Quay Bank moves ₦50 at a time between the wallet and savings. Closing shutters and counter availability follow the clock. Use the door prompt to wait for the next opening.

Press **I** or tap the phone icon for the directory, waypoints, work and the ferry schedule. **Pair phone** still connects a separate controller. Calls are scripted. Six neighbourhood residents have daytime and evening routes. The three shops have interiors, while the surrounding residential buildings are scenery.

The browser ledger at `lagos-run:island:1` stores job stage, sales, outfit unlock, savings and completed crossings under `district`. Saves from before the quay initialise these fields on load. Locations, personal pins and trips in progress are temporary. See `public/quay.mjs` for rules, `public/quay.js` for the scene, and `public/district.js` for interactions. Run `npm test` for state checks and `node tests/quay-browser.mjs` against the running server for the route, conversations, purchases, ferry, hours and reload checks.

## Phase 2 · The quay stories

After delivering the first cooler, read Nneka’s message at Sade’s counter or open **Island phone → Àjàlá Quay → The second copy**. The map and gold marker lead to the current stop. If you are on the mainland, take the ferry from Old Marina. Closed shops offer a wait option at the door. Choose **Return to main route** to pause the story. The phone keeps your next step.

- In **The second copy**, compare Nneka’s ledger with Kunle’s receipts. The public correction pays ₦250 and earns more trust. A private settlement pays ₦400 and costs Sade’s trust and driver reputation.
- In **Opening night**, print the awning at Ayo Adire, pick up Sade’s menu and open Jetty Market. Stamp when the white line enters the gold band. Three or more hits earn ₦20 per hit. You can repeat the workshop independently.
- Visit **People of the island** for each contact’s benefits. Sade and Nneka lower the purchase price. Kunle increases sales. Ayo pays a bonus after three successful prints. The drivers share contacts and property. Each has an individual reputation.
- Buy Jetty Market at its counter for ₦500–₦650. The awning colour and sign change in the world. Each completed fish delivery or successful print adds to the till. Return to the counter to transfer sales into the wallet. Ownership, unclaimed sales, cash and story progress share one local browser save.

### Pursuits

Two patrols drive mapped routes and follow traffic lights. Blue patrol markers turn red during pursuit. Nearby adults can report a serious collision, a vehicle takeover or a disturbance. The HUD names the caller. Police can also respond directly. An occupied vehicle’s displaced driver can report the takeover. Empty vehicles remain available without a chase.

Five stars change patrol speed, sight range and search time. Up to four patrol cars can respond. Air support arrives at level three. The patrol searches the last reported position when contact breaks. Continued sightings raise heat, while a completed search removes one level. Active missions resume after escape. In free roam, reach Eko Garage to finish the getaway.

Arrest costs ₦50 per level. **Island phone → Surrender** costs ₦25 per level. Both deduct two reputation points, and the fine is capped at the cash on hand. A checkpoint reset during pursuit also counts as surrender. Fast travel and the garage are unavailable during pursuit.

### Play together

On two devices with access to the same game server, open **Island phone → Play together**. One player creates a session and gives the other the ten-character code. The second player enters it and taps **Join a friend**. Closing the phone keeps the connection open. **Leave session** stops sharing. Ending the host session expires its code. The code only grants access to a room within the game. Private preview access is separate.

The WebSocket relay accepts names, lead selections, travel modes and transforms. A turquoise marker tracks the other player. Nearby characters and vehicles use local models, with a generic car and a marker for the ferry. Exact clothing, vehicle trim, collisions between players, world time, traffic, missions, police and finances are independent. Rooms are temporary and the server does not validate gameplay progression.

Run `node tests/dispatch-browser.mjs` for roaming patrols, a witness call, nearby backup, five stars and surrender. Run `npm test` for rules, migration, purchase accounting, pursuit timers and relay checks. With the local server running, `node tests/phase2-browser.mjs` walks the market route and checks reload and collection. `node tests/pursuit-browser.mjs` exercises searches, sight recovery and arrest with controlled positions. `node tests/crew-browser.mjs` connects two browser profiles and varies the travel mode reported by the guest to check the host’s renderer.

## Phase 2 · Dead Air and Palm Court

Finish **Opening night** to unlock **Island phone → Àjàlá Quay → Dead Air**. Buying the stall is optional. Choose the ferry shortcut on the map if you are on the mainland. The west and east alleys run around the shops to the residential lane. Follow the gold line on the minimap to the next bend. Look for Fola under the Night Market awning west of Quay Bank and Efe by the Quay FM sign east of Ayo Adire.

Use **E** or **Talk**. The camera cuts to the actual characters, with subtitles and selectable replies. Tap a reply or use number keys. Closing the conversation leaves the latest confirmed step saved. Dialogue is scripted text. The tape desk plays musical cues for the clips. It does not use voice recordings.

At the Quay FM desk, arrange the three excerpts in chronological order. You can retry a bad edit at no cost. Selecting a destination marks the map. Handing over the tape commits the choice. Fola offers ₦900, or ₦1,000 if you negotiate. The deal costs five reputation points. Efe pays ₦700 and awards seven reputation points and a ₦200 discount on the apartment. Your chosen contact then offers **Last dispatch**, a repeatable 28-second run to the mixing desk. The first run earns ₦100 and subsequent payouts rise by ₦10 up to ₦150. A missed or interrupted run can be restarted at the contact.

**Palm Court, Flat 3** costs ₦850 before discounts. Buy it at the front door and walk in to choose one of three textile sets. Sleeping advances the clock eight hours and restores the current driver's stamina. **Wake up here** selects the home on the next load. An unfinished fish delivery takes priority. The home and contact are shared by the two leads on this browser. Reputation remains individual.

The existing island ledger stores the new chapter under `air`. A live courier timer is temporary. `public/dead-air.mjs` defines the rules. `public/air-scenes.js` handles conversations, camera work, the tape desk and apartment interactions. `public/quay.js` builds the spaces and their collision geometry. Run `npm test` for both endings and transaction rules. Run `node tests/dead-air-browser.mjs` with a local server for the full mobile route, starting from a completed Opening night save.

## Phase 5 — Road vehicle damage

The collision solver passes absorbed work to the car body and four wheel mounts. Local contact distance sets damage per wheel. Front impacts affect steering, rear impacts reduce lateral grip and both increase drag. The weather response still applies. Traffic and pursuit cars slow down as their engines deteriorate and stop driving when disabled. Momentum can still move a wreck.

The body uses damped pitch and roll with wheel height compensation. The handbrake locks the rear wheels. Rubber streaks use a single instanced mesh with a 320-segment limit. Severe deformation can break glazing and scatter fragments. The in-game thresholds are tuned for play.

The garage shows affected corners and repairs the current road vehicle for ₦75. Damage is session state and resets when the world or vehicle selection resets. The system does not simulate independent tyre pressure, structural soft bodies or permanent insurance records.

Run `npm test`, then `node tests/chassis-browser.mjs` and `node tests/impacts-browser.mjs` with the local server running. The chassis test applies repeatable wheel contacts on six vehicles. The impact test drives through materials and compares impact speed, damage, movement, breakage and recovery.

## Phase 6 — Lagoon Records

Open the Island phone, choose Lagoon Records and track the counter. Ride Quay Line 01 from Old Marina and follow the gold marker around the east end of the arcade. The shop opens at 09:00 and closes at 22:00. Use E or the touch button by a shelf for a 12-second preview. Dami sells the record for ₦60 and the business for ₦750. The music is synthesised in the browser. Use the phone or cycle the radio after purchase.

The business starts with six copies. Each 45 seconds of active trading time moves one copy from the shelf and ₦45 into the till. Dami sells only during opening hours. Collect proceeds at the counter and order batches of three for ₦60. The browser save records ownership, stock, till, sales, timing and music access. Offline time does not earn income.

Run `npm test` for transaction and audio rules, then `node tests/records-browser.mjs` with the server running for the landscape mobile route, shop controls, opening hours and reload. The browser test seeds funds and advances trading time for repeatability.

## Phase 6 — Eko House

Track Eko House from the island phone. The free tour starts west of Quay FM. A confirmed ₦1,500 purchase unlocks the bedroom, home selection and three optional furnishings for both characters on the current browser save. Furniture and collision bounds use the same installation state. Selecting Palm Court clears the Eko House starting location and vice versa. An unfinished first delivery or a pending market order takes precedence over waking in the bedroom.

With the game running on port 3000, run `node tests/suite-browser.mjs` for landscape mobile emulation and `DESKTOP=1 node tests/suite-browser.mjs` for desktop. Both start at the ferry landing, walk the tracked route, cancel once, purchase and furnish the home, check sofa collision, sleep across midnight and reload in the bedroom.

## Phase 6 — Quay Fresh and Sade’s Kitchen

The Island phone’s Food bag tracks both businesses. Quay Fresh is east of Lagoon Records and trades from 07:00 to 22:00. Approach either wall to browse groceries. Bisi takes payment at the rear counter. The basket remains unpaid until checkout and resets on reload. The shared eight-item bag saves paid items in the local browser. Consuming one restores the current character’s stamina, capped at full. At full stamina the item stays in the bag.

Sade serves jollof and plantain immediately and sells moi moi and grilled croaker as takeaway from 06:00 to 23:00. Yemi browses and pays at Quay Fresh. Titi collects takeaway and pauses at a table. Their routines use local simulation time and do not spend the player's money.

Run `npm test` for payment, save and capacity rules. With the server on port 3000, run `node tests/food-browser.mjs` and `DESKTOP=1 node tests/food-browser.mjs` to check the trip from the ferry, both purchases, consumption, closing time, NPC purchases and phone access after reload.

## Phase 6 — Broad Street motor row

Choose Motor row on the city map and drive straight ahead. Stop next to the red Lagoon Energy pump. E or Fuel fills the tank for ₦25. Open Garage while stopped at the pump for a ₦7 quarter tank when at least 25% is empty. The free emergency reserve remains available when cash and fuel are low.

Continue through the lane to Eko Motor Works. Stop under the sign and press E or tap Service. The repair quote is ₦15 plus up to ₦50 based on damage. A full repair clears the existing crash simulation’s deformation, glass, steering, wheel and engine damage. Street vehicles can be repaired. Register them and select their garage slot before painting. Five finishes cost ₦90 per change and returning to factory paint is free. Paint is saved per garage slot on this browser. The existing remote repair option costs ₦75.

Run `npm test` and, with the game on port 3000, `node tests/motor-browser.mjs` and `DESKTOP=1 node tests/motor-browser.mjs`. The browser test checks clearance for six vehicle shapes, drives the Supra, injects a front impact through the crash system, pays for the repair and paint, then checks the finish after reload.

## Phase 7.1 — Lekki waterfront and bridge

Use the minimap or M, then choose Lekki–Ikoyi Bridge. The shortcut places you on the existing island approach facing the new road. Drive past the tower and along the main boulevard. Stop within five metres of the gold ring at Palm Exchange to earn ₦300 once per browser save. After delivery you can drive back, walk the waterfront or explore the side streets. The delivery checkpoints are session-only. Selecting the bridge again starts another attempt if the reward is unpaid.

The compressed crossing and street grid are fictional. They share the original simulation and save. The bridge, waterfront and four groups of buildings create their render batches on approach, then retain them for repeat visits. Collision outlines remain active independently of rendering. The deck is low and blocks boats. The two outer streets carry local traffic. The building fronts are exterior scenery.

Run `node --test tests/*.test.mjs` for checkpoint, payout and traffic rules. With the server on port 3000 use `node tests/link-browser.mjs` and `DESKTOP=1 node tests/link-browser.mjs`. The browser tests use a completed dispatch fixture, check both lanes with six vehicle shapes, drive a Supra across and back with fixed simulation steps, check exit and re-entry, and verify the payment after reloading. Landscape emulation does not measure sustained performance on phone hardware.

## Phase 7.1 — Life on Admiralty

Cross the Lekki–Ikoyi Bridge from the map. At the Palm Exchange delivery circle, leave the vehicle and use Island phone → Lekki · Admiralty. The gold marker tracks the selected counter or gate. Press E or tap the contextual action when close.

Palm Exchange has a grocery counter and an Adire Studio. They use the existing food bag and wardrobe. Across the boulevard, Ember Grill serves suya and corn for ₦45. Accept a takeaway delivery at the counter and hand it over at the marked gate. The first job pays ₦160 at Coral Court, the second pays ₦130 at Palm Grove, and subsequent jobs alternate. Pending orders persist and can be returned to the restaurant without payment.

Request a free tour at either gate on foot. Wait for the gate to slide open and enter the villa. From the lounge, review the purchase and confirm or cancel. Coral Court costs ₦1,800 and Palm Grove costs ₦2,200. Both characters share the deeds in this browser save. Owners can sleep for eight hours to restore stamina and the gate opens automatically on approach. These villas do not change the selected starting home.

Run `node --test tests/*.test.mjs` for transaction and save tests. With the server on port 3000, run `node tests/lekki-browser.mjs` and `DESKTOP=1 node tests/lekki-browser.mjs` for simulated walking, checkout, delivery, tour, purchase, sleep, reload, and gate checks. The test uses a funded browser fixture, places the player on the boulevard, and walks from there. The separate link-browser test covers the crossing.

## Phase 7.2 — Ikoyi waterfront

Use Map → Ikoyi Marina or turn east at the sign on the bridge. This is a compact fictional layout. Open Island phone → Ikoyi · Marina and select an address to mark its desk. Enter on foot from Hotel Row. Use E or the touch action at the desk.

A stay at The Oryx costs ₦120 and Lagoon Pearl costs ₦180. Each check-in advances eight hours, restores energy and grants permanent boat club membership. Both hotels use their lobbies for check-in. Iroko House costs ₦2,400 and Cove Residence costs ₦3,000. Buying either home grants the same marina access and free rest there. Ownership and membership persist in the browser save. Neither changes the spawn point.

Walk south along either pier. Use F or the touch action to board the western launch or eastern jet ski. Turn east into the channel before reaching the Lekki seawall. Slow down alongside a landing to disembark.

Run `node --test tests/*.test.mjs` and, with the server on port 3000, `node tests/ikoyi-browser.mjs` and `DESKTOP=1 node tests/ikoyi-browser.mjs`. The funded fixture checks the map shortcut and junction clearance, places the player outside each venue and walks inside, tests transactions and both vessels, checks traffic progress and reloads the save.

## Phase 7.3 — Victoria Island

Drive east from the Lekki delivery boulevard, or choose Map → Victoria Island. This compact fictional district has six accessible ground floors. The upper office floors form the skyline. Pick a door from Island phone → Victoria Island, walk inside and use E or the touch action at the counter.

* Atlantic Exchange alternates signed contracts between Pepper Yard and Tide Kitchen. Each handoff pays ₦140. Unfinished contracts persist. The restaurants serve Ofada rice with ayamase for ₦35 and prawns with plantain for ₦55.
* Arc Motors and Crest Performance provide permanent valet access to existing garage vehicles. The Supra costs ₦300 to enrol and the Mustang GTD costs ₦420. Collection replaces the parked personal vehicle. Leave through the front door, turn left and enter the car in the marked bay with F or the touch action.
* Pulse VI runs from 20:00 to 04:00. Wait at the booth if needed. Tap on the flash or press Space following two count-in tones. Score at least 9 of 12 to claim ₦200 once per browser save. A high score persists across sessions.
* Five vehicles circulate along Exchange Boulevard. Traffic responds to alternating crossing lights, queues and nearby pedestrians. The side streets have no through route.

Run `node --test tests/*.test.mjs`, then `node tests/victoria-browser.mjs` and `DESKTOP=1 node tests/victoria-browser.mjs` with the server on port 3000. The funded browser fixture checks junction clearance, stages the player outside each address, walks to its desk, drives the valet entry and exit animations, tests transactions, sends timed taps to Pulse VI and checks progress after a reload. Device emulation does not establish phone performance or speaker latency.

## Phase 7.4 — Mainland markets and the M1

Take the west end of the Lekki boulevard or choose Map → Mainland. Yaba is first, then Surulere. The geography and M1 line are fictional. The phone’s Mainland directory marks each of eight interactions. Use E on foot or tap the contextual action.

* Tejuosho Textiles sells an adire bundle for ₦60. Sell it at Stadium Sports for ₦155. Buy jerseys there for ₦80 and sell at Tejuosho for ₦190. One freight slot is separate from the food bag. Purchases, handoffs and the trade count persist. Either direction can start the loop.
* Walk between the market awnings to the M1. Each ride costs ₦10. The shuttle comes to your platform first if it is at the other end. A crossing takes 15 simulation seconds, with a maximum wait of another 15. Your parked vehicle stays behind. The combined return trade earns ₦185 after fares.
* Sabo Bakery sells Agege bread and Mama T’s Kitchen sells moi moi. Use the food bag to eat. Across the boulevard, enter the central flat in each court. Sabo Court costs ₦1,250 and Bode Thomas Court costs ₦1,450. Confirming the purchase unlocks eight-hour rest for both leads in this browser save. Neither flat changes the spawn location.

Run `node --test tests/*.test.mjs`. With the preview running, use `node tests/mainland-browser.mjs` and `DESKTOP=1 node tests/mainland-browser.mjs`. The funded fixture checks the shortcut, samples the connecting lanes, stages a pedestrian at Yaba, walks to both markets, rides the M1, stages the player at the food stands and courtyards, checks local traffic, reloads the save and requests a train from the opposite station. These checks use Chromium, not a physical phone.

## Phase 7.5 — Ikeja and Airport Road

Continue west from Surulere and turn right for the terminals. Alternatively, Map → Ikeja Airport places a personal car facing the Palm Lodge bay. This compressed fictional layout includes two walk-in terminal halls, two hotel lobbies, Computer Village, Allen Avenue, a control tower and a fenced runway. Aircraft are parked scenery.

Stop in the marked lane facing the arrow. Press E or tap Pick up. Hold still while the passenger approaches and gets in. Drive to the marked destination, stop facing the same direction, and leave the passenger side clear. The driver receives payment when the passenger has stepped away. Resetting or entering a pursuit cancels the trip. Fares do not resume after a reload.

| Passenger | Pickup | Destination | Direction | Base |
| --- | --- | --- | --- | --- |
| Amaka | Palm Lodge | Domestic Terminal | North | ₦210 |
| Femi | International Terminal | GRA Suites | South | ₦240 |

Avoid new car damage for an extra ₦60. A permanent ₦350 driver pass from Computer Village adds ₦40 to every completed trip. The airport directory on the phone tracks either pickup and all six desks. At Palm Lodge or GRA Suites, pay ₦85 or ₦125 for eight hours of rest. Buy grilled croaker at Allen Avenue for ₦36. The food bag, wallet, driver pass, hotel stays, fare and clean trip totals persist in the browser save.

Use `node --test tests/*.test.mjs`, `node tests/ikeja-browser.mjs` and `DESKTOP=1 node tests/ikeja-browser.mjs` with the game server on port 3000. Browser tests use a funded save and accelerate simulation with fixed steps. They check the map shortcut, controls, cancellation, road clearance, walks from each entrance, both complete passenger drives from their pickup bays and reload persistence.

## Phase 7.6 — Flights from Ikeja

Select Map → Flight desk or walk to either terminal desk and interact. Choose a flight, review the briefing and press Start flight. The desk transfers the pilot to the runway or helipad. Returning puts the player back at the desk. The airport apron also has two static display aircraft.

| Flight | Gates | Reward | Finish |
| --- | --- | --- | --- |
| Lagoon patrol | 3 | ₦380 | Hover inside the H and descend |
| Island charter | 6 | ₦650 | Land northbound on runway 36 and brake |

* Hold W and Space to launch the jet. Release W after rotation to cruise. Follow the gold rings and match the indicated heights using Space and Shift. After the last ring, release power and hold Shift for descent. Hold S after touchdown to brake before the end of the runway.
* Hold Space for helicopter lift, W to move forward and S for reverse. Release W over the pad, then descend with Shift. Aim for a sink rate below 4 m/s and horizontal speed below 3 m/s at touchdown.
* A and D turn. E toggles assist. Assisted flight steers toward the active gate and levels a held climb or descent near the indicated altitude. Manual flight allows independent steering and altitude changes. Phone controls support simultaneous touch. The upward arrow shows target bearing relative to the aircraft.
* Use Retry or T after a result, or Terminal or R to return. Aborted, crashed and incomplete flights earn nothing. Completed flights save payment and the flight count. Journeys in progress do not resume after a reload.

Aircraft handling is scaled for the compact map. The routes use approximate building envelopes, aircraft contact points and airfield boundaries. The passenger charter is a piloting mission with no cabin simulation.

Run `node --test tests/*.test.mjs`, `node tests/flight-browser.mjs` and `DESKTOP=1 node tests/flight-browser.mjs` with the game on port 3000. The browser tests use a deliberate runway overrun and retry, keyboard or multi-touch takeoff, fixed-step control inputs to complete both routes, and save reload checks.

### Ikeja passenger service

Use Map → Flight desk or walk to either terminal on Airport Road. Choose **Check in · Island shuttle**. This free sightseeing flight runs from Domestic to International arrivals or the reverse, using one stand at Ikeja. The pilot missions are still available at either desk.

1. Take the tagged case to Bag drop, 11 metres north of the desk. Use E or tap Tag bag.
2. Follow the marker to Gate A1 or B2, 13 metres south of the desk. Scan the pass. Boarding advances the schedule to the next departure.
3. Watch the apron loading, pushback, takeoff, circuit, landing and unloading from the external camera. The trip lasts about 115 simulation seconds. Transfers between gate and apron are automatic.
4. Walk north to Carousel 01 and match the tag to your receipt. Open the pass from any service station if needed. A wrong tag leaves the bag available.

The pass, checked luggage and completed trip count save locally. Reloading in flight restores the gate step. Map → Flight desk selects the relevant terminal. Cancel an unused ticket at the departure desk. The NPC shuttle follows a timed route and holds at its stand during player flights. Through traffic circles above the player altitude limit.

Run the game on port 3000, then run `node tests/terminal-browser.mjs` and `DESKTOP=1 node tests/terminal-browser.mjs`. These use accelerated simulation steps between player inputs and verify order enforcement, drop-off, boarding, landing, a wrong tag, reloading and collection.

### Performance diagnostics

Press **F3** during play or open **Graphics → Live performance monitor → Apply settings**. On touch screens use Pause → Graphics. On desktop use the clock → Graphics settings. Monitoring starts off each visit. Turn it off before comparing normal play. Captures are held in memory and never sent to a server.

The overlay refreshes twice per second. It reports roughly the last 15 seconds of active play (up to 3,600 frames), with the most recent 120 intervals plotted. The horizontal line marks 33.3 ms, the budget for 30 FPS. Aim for 16.7 ms at 60 FPS. P95 means 95% of sampled frames took that long or less. Check the peak and count over 50 ms to find hitches that the average hides.

* **Frame** uses actual callback intervals, including browser scheduling and stalls before the next frame. Opening a menu, hiding the page or using photo mode breaks the interval. Physics timestep caps do not cap measurements.
* **CPU times** are elapsed milliseconds per rendered frame across all fixed steps. Physics covers player movement, coasting, impacts and reactions. Crowd includes street AI and vehicle scanning. Traffic includes driving logic and patrols. Other simulation covers remaining tick work. Scene includes camera, district updates, NPCs outside the street system, animation and HUD. Render measures CPU submission including stalls during reflections, film and scene rendering. These durations do not reveal true GPU execution time.
* **Draws and triangles** sum all passes, including repeated geometry. NPC and traffic counts are snapshots of enabled civilian actors and non-parked traffic models, including off-camera actors. NPC updates in the report count street AI routine updates per rendered frame.
* **JS heap** is a browser estimate, shown only where available. It excludes graphics memory. Export includes the drawing buffer size and Three.js texture and geometry counts.

For comparable captures, let the scene settle, use **Reset sample**, resume the same route for 15 seconds, then open Graphics → **Export JSON**. Export before disabling or re-enabling the monitor. Keep location, camera, weather, device and display settings consistent. Capture first-load stalls in a separate run.

Run `node tests/monitor-browser.mjs` for touch controls and `DESKTOP=1 node tests/monitor-browser.mjs` for keyboard and mouse. Add `DRIVE=1` to include a short Broad Street drive. The automated checks use Chromium software rendering. Compare workload counts across scenes, and use real phones for hardware performance targets.

### Adaptive graphics

Use **Graphics → Automatic** for live adjustments. The 3D drawing buffer changes independently of the interface. **Performance** fixes a lower resolution and shorter view distance, while **High detail** keeps full effects. Photo mode requests at least 1.2× CSS resolution and enables shadows, then restores the gameplay settings.

The performance monitor shows the current preset. Automatic moves through four levels. The exported tier is 0 for Auto full, 1 for Balanced, 2 for Reduced and 3 for Economy. These labels are relative to the device. Automatic mobile and software rendering start without the extra film, shadow and planar reflection passes. Hardware desktop rendering scales post-processing and reflections first, then disables those passes and sun shadows under heavier load.

Each sample window spans at least 10 rendered frames and half a second. The controller discounts the largest stall, reduces quality above 37 ms on phones or 22 ms on desktop, and can drop two levels above 55 ms. It requires seven consecutive windows with spare time to step back up. Opening a menu clears partial timing history. Simulation tick rate, driving physics and collision shapes stay independent of display quality.

Static service buildings instance repeated boxes. Rigid bicycle parts share geometry batches within their parent transforms. District props and palms use spatial batches. Compact rendering tests static prop boxes against the main camera, and restores visibility for multi-pass and photo rendering. Offscreen market actors keep their schedules and positions while skipping skeletal animation work.

Verify with `node --test tests/*.test.mjs`, `node tests/mobile-render-browser.mjs` and `DRIVE=1 node tests/monitor-browser.mjs`. Use the same display resolution, route and graphics setting when comparing devices. Cloud software rendering figures are diagnostic samples only.

### World streaming

Lagos Island uses a permanent base model and 24 independently fetched detail tiles. The base keeps roads, water, building shells, all district primitives and all triangles touching the first 3.6 metres of the trim and frontage layers. Impact and street prop indexing run against this base. If the core fails to load, the game attempts the original island instead. Marina and Broad Street mission models remain resident.

Run `node tools/build-world.mjs` after replacing the island GLB. The builder partitions the quantized primitives without simplifying them, writes the generated GLBs to `public/models/world/` and publishes their horizontal bounds in `public/world-index.mjs`. It reads back the output and compares triangle totals with the source. Restart the server after regenerating the index because the model route allowlist uses it.

* The scheduler predicts up to 2.5 seconds or 105 metres ahead, with up to two outstanding fetches. It prefers the current view and leaves a buffer before unloading to avoid repeated reloads at boundaries. Late decodes are discarded. Failed requests wait eight seconds before retrying, and a 15-second deadline cancels stalled transfers during play.
* The link bridge, airport and other procedural sections keep packed building instructions and permanent collision outlines. The game rebuilds nearby geometry and signs, releases distant instance buffers and signage, and retains shared materials. Immediate ground within 65 metres is built synchronously after fast travel. One additional section can be built per frame. The flight camera requests a wider radius.
* The live monitor shows loaded file tiles, procedural zones and loading work. The JSON export separates file and zone counters. Tile bytes measure compressed GLB sizes for resident tiles, not total device memory. Browser caching can avoid transferring the same body twice.
* This phase limits scenery residency. Actors, vehicles, collision data, terrain, some vegetation and story assets still occupy memory outside their districts. Streaming reduces the initial island transfer. Visiting all districts may transfer more than the original combined model.

Run `node --test tests/*.test.mjs`, then `node tests/world-browser.mjs` and `DESKTOP=1 node tests/world-browser.mjs` against port 3000. The desktop repeatability test fixes Performance mode because automatic quality changes the streaming radius. The browser tests visit Broad Street and Ikeja twice, verify unloading and reloading, and check that the original monolithic model was never requested.

### Phase 4 — Model and texture budgets

Touch devices start with smaller character and island textures. Select High detail and reload to use the full texture set. The mobile island groups dense opaque details into 42 metre cells for camera culling. This can increase draw calls. The packed actor detail table preserves the original index order.

All five vehicles retain their full geometry up close. At medium distance the renderer temporarily uses simplified indices for intact parts and restores the geometry after drawing. Damaged panels keep their own geometry. The original assets remain available for fallback.

After actor source changes run `node tools/build-mobile-lod.mjs`. After island changes run `node tools/build-world.mjs`. Then run `node tools/build-performance.mjs` for either change or any fleet update. Restart with `node server.mjs` on port 3000. Run `node --test tests/*.test.mjs`, `node tests/asset-browser.mjs`, `FLEET=1 node tests/boarding-browser.mjs` and the world checks above.

The mobile startup subset covering Tare, the resident, island core, actor indices, sedan, bus and boat including their medium indices fell from 29,732,556 to 20,445,712 bytes. These are file sizes. Actual transfers depend on cache and route. A 57-frame Broad Street driving sample in Chromium with software rendering averaged 520,722 triangles before and 402,346 after. Draw calls rose from 482 to 496 and FPS went from 6.25 to 6.13. This short sample shows no frame rate gain. Repeat on physical phones before setting performance targets.

### Phase 5 — Simulation workload

Player physics, active crash reactions and police retain their 120 Hz simulation ticks. Ordinary moving traffic uses 120 Hz inside 45 metres, 60 Hz up to 95 metres and 30 Hz beyond. The existing district sleep rules still apply. A fixed grid narrows breakable prop checks while retaining the original six metre test and live damage flags.

Pedestrians run at 120 Hz inside 18 metres, 40 Hz up to 45 metres, 12 Hz up to 100 metres and 7.5 Hz farther away. Conversations, incident notifications and active dodges or escapes get priority. Each actor accumulates simulation time between scheduled updates. The scheduler staggers the work by actor index. Mobile airport guests update their idle poses once per rendered frame while active fare timers continue every tick.

Run `node --test tests/*.test.mjs` and start the server on port 3000. Run `node tests/simulation-browser.mjs` alone for a CPU comparison. The test visits the quay, airport and Broad Street in mobile Chromium. At each stop it warms up for four simulated seconds and reports median wall time in milliseconds for nine batches of 240 simulation ticks each. Rendering is excluded from the timed loop. Compare on the same machine under similar load. Use the live monitor on physical devices to assess actual frame pacing.

Browser regression scripts in `tests/` include `traffic-browser.mjs`, `street-traffic-browser.mjs`, `neighbours-browser.mjs`, `impacts-browser.mjs` and `terminal-browser.mjs`.

### Phase 6 — Camera visibility and GPU workload

Compact rendering now clips fixed scenery to the camera. Quay and district prop batches and palm rows keep their source transforms and colors in a weak cache. Visible instances stay in source order. A stationary view skips redundant instance buffer updates. High detail and photo views restore the full batches for secondary cameras. Keep animated objects and editable paint swatches outside the fixed batches.

Static city meshes use world bounds in addition to the renderer's default sphere test. On the compact asset pack, dense opaque building meshes also test consecutive groups of 32 triangles. Visible groups reuse the original vertex data and share a single draw per primitive. This spends CPU time and index memory to reduce GPU work. The temporary geometry is removed after rendering, including after exceptions. Fractured meshes retain their own editable index buffers.

With port 3000 running, use `node tests/gpu-browser.mjs` to compare the same frame with and without these optimizations. The test draws twice and reads the framebuffer synchronously, so use it for geometry counts and visual checks only. It flags RGB channel differences above two levels and requires fewer than 0.05% changed pixels. Run `node tests/mobile-render-browser.mjs` for quality switching and `node tests/world-browser.mjs` for district re-entry. Use the live monitor on physical hardware for frame rate and thermal testing.

### Phase 7 — Long-session memory

Personal cars are built lazily and reused by style across garage changes. A street registration can reuse the equivalent personal model. Traffic keeps its own vehicles. A downloaded model can replace a procedural fallback. Resets still repair the old car and restore doors, steering and the selected finish. Keeping a small set of models resident avoids rebuilding them and releasing geometry or textures shared with other vehicles.

After 32 metres of travel, the game retires cosmetic debris, smoke and impact decals beyond the camera range plus 48 metres. This can remove distant marks when you return. Broken panels, collision outlines and vehicle wear keep their gameplay state until repaired or reset. Portrait and cinematic buffers release when disabled. Lagoon reflections retain their buffer across brief camera turns and release it after three inactive seconds during rendering.

Enable the performance monitor with F3 or Display settings. The JSON export includes a resources series with up to 180 samples at least five seconds apart. Geometry, texture and shader program values are object counts. Heap values depend on browser support. Tile bytes count resident file payloads. None of these values represents total GPU or system memory.

For validation, run the server on port 3000 and run these commands separately.

* `node tests/memory-browser.mjs` cycles through six cars five times, repeats five impact and travel loops between Broad Street and Ikeja, then accelerates 72,000 fixed simulation steps. Set `TRIPS=20` for more travel loops. Chromium garbage collection runs at sampling points in the test only. The reported MiB combines JavaScript heap usage and backing storage after collection.
* `node tests/targets-browser.mjs` checks WebGL texture release and reuse over five cycles with different resolutions. The reflection delay uses a controlled clock.
* `node tests/chassis-browser.mjs`, `node tests/mobile-render-browser.mjs`, `node tests/monitor-browser.mjs` and `node --test tests/*.test.mjs` cover vehicle repair, mode changes, diagnostics and unit checks.

For a device soak test, repeat the route while driving, turning the camera, visiting the garage and taking photos. Export diagnostics at intervals. Compare equivalent locations after warm-up. Accelerated simulation omits most rendered frames and cannot establish long-term thermal performance.

### Phase 8 — Device profiles and playable benchmark

Automatic graphics selects an initial workload using coarse-pointer input, software renderer detection, logical processors, browser memory hints, WebGL texture limits and floating-point color support. These are estimates. Missing hints default to a balanced profile unless another signal suggests limited capacity. Light phones and PCs start at tier two. Enhanced phones and PCs start at tier zero with a higher pixel budget. Automatic mode keeps adjusting to sustained frame times. A 30 or 60 FPS aim is a tuning target, not a guarantee. Performance and High detail remain manual overrides.

During gameplay, open Graphics from the pause menu on touch devices or the clock menu on desktop. Choose **Apply & test for 30 seconds**. After two warm-up seconds the test records animation frame intervals during gameplay. Menus, photo mode and hidden tabs pause sampling. Applying new settings cancels a test. Return to Graphics to read or download the latest result. The JSON includes the profile, scene and rendering state at each end, average FPS, 95th percentile frame time, worst interval and count above 50 ms. The browser keeps one result locally if storage is available. No device identifier, player name or raw GPU string is exported.

For comparable tests, drive the same route on Broad Street twice with Automatic selected, once from a cold launch and again after 15 minutes. Repeat with Performance. Use the same orientation and display refresh setting. Record the device and browser separately. A result under 27 FPS or with a 95th percentile interval above 55 ms triggers a suggestion to try Performance. The test never changes a saved quality selection on its own.

Run `node --test tests/*.test.mjs`, `node tests/profile-browser.mjs`, `node tests/mobile-render-browser.mjs`, `node tests/device-browser.mjs` and `DESKTOP=1 node tests/device-browser.mjs` with port 3000 running. Profile tests supply synthetic hardware hints. The timed browser checks use software rendering and verify the interface, pausing and download. Physical hardware testing is still required to assess frame rate, battery and thermal behavior.

### Phase 9 — Startup and mobile data

Run `npm run prepare:delivery` after rebuilding models or changing the client, then `npm start`. The server can also create compressed variants on the first request. The local `.delivery/` directory contains reproducible Brotli and gzip files keyed by content digest. It can be deleted while the server is stopped. For a clean deployment, build it again from the shipped sources. No source model or texture is reduced by HTTP compression.

The opening page is never stored in the HTTP cache. The server shares its generated HTML for one second, including the import map and version map for game assets. Only a URL matching the current content digest receives a long private cache lifetime. Other static requests revalidate with representation-specific ETags. Original responses remain available when compression is unsupported. The audio range endpoint and upload, pairing and API paths retain their own handlers. Returning players still need a connection. Browsers can evict data at any time.

The title screen counts completed loading groups, including fallback attempts. These vary in size. Run `THROTTLE=1 node tests/startup-browser.mjs` against port 3000 to time a clean mobile opening and a second navigation in the same Chromium session. The test simulates 10 Mbps down, 4 Mbps up and 80 ms latency. It samples Navigation and Resource Timing through Start availability and verifies entry into gameplay. It omits later streaming and in-flight downloads. Use `DESKTOP=1 node tests/startup-browser.mjs` for desktop. Run `node --test tests/*.test.mjs` for encoding, validator and invalidation tests. The asset and world browser tests check vehicle detail, model selection and repeated district travel.

In one mobile comparison at those connection settings, with the same preload hints and differing server delivery, first launch changed from 41.23 MB in 35.2 seconds to 23.95 MB in 21.9 seconds. Repeat navigation went from 17.00 MB in 16.0 seconds to about 13 KB in 3.3 seconds. These are browser-reported estimates from the cloud test environment. They do not include a mobile carrier or intermediary proxies.

### Phase 10 — Session recovery and stress testing

After launch, the loaded city stays playable during a network interruption. The world tile scheduler pauses new detail requests while the browser reports offline, releases stalled slots, and rejects late results from abandoned requests. A reconnect makes nearby tiles eligible again. Launch, new assets and online features still require service. A disconnected phone retries with the same code while the host is available. When the host reconnects it receives a new private pairing code, so scan again. Private crew sessions still require manual rejoining.

WebGL context loss pauses simulation, clears held inputs and attempts a checkpoint. On restoration the game resets its frame clock and image history before continuing. A fatal frame exception stops the loop and offers a manual reload. A browser process crash requires reopening the page. Reload uses saved progression and can lose action since the last save.

The foundation and island records each have a best-effort backup in the same browser storage. Missing records stay missing to respect intentional deletion. The two records are independent and clearing site data removes both copies. A failed autosave retries at the next save event or normal 25-second interval. Hiding the page also requests a save.

Run these checks against the server on port 3000.

- `node --test tests/*.test.mjs` covers quota failures, corruption, streaming cancellation and late decodes.
- `node tests/recovery-browser.mjs` disconnects the phone and host separately, forces a WebGL loss and restore, blocks storage, injects a fatal render error and checks a reload with damaged progress.
- `TRIPS=8 node tests/memory-browser.mjs` swaps vehicles 30 times, repeats crash and travel cycles, then runs 72,000 fixed physics steps. This accelerates ten minutes of simulation. The test samples heap after garbage collection and checks renderer resource counts. Run a separate real-time device soak to assess sustained frame rate, heat and battery drain.

### Phase 11 — Sustained device diagnostics

Enter gameplay and open Graphics from the pause menu or World clock (T). Choose the 10-minute test, then play across different districts. The quick 30-second test is still available. Both apply the current settings, allow two seconds of warm-up and exclude menus and hidden tabs. The last completed report replaces the previous report on this browser. Use Share report where available or Download last test before starting another run. No report is uploaded automatically.

Game ready time runs from navigation start to the enabled Start button. The report includes presentation intervals, frames longer than 50 ms, the 95th percentile frame time, and per-minute snapshots of the render buffer, rendering tier, renderer counters, district and travel mode. Heap readings are browser estimates of JavaScript memory and may be unavailable. Counters are snapshots, not measured GPU time. A change between first and last minute can reflect scene complexity as well as device load. It cannot diagnose overheating. The recommendation favors Performance below 27 average FPS, above 55 ms p95 or below 25 FPS in the last interval. Otherwise a decline of at least 20 percent suggests Automatic. The player can apply a different suggested preset in Graphics. Automatic continues to adapt during play.

Run node tests/device-browser.mjs for a real-time quick check in Chromium. EXTENDED=1 injects synthetic frame intervals through the same sampler to exercise the ten-minute report, download and preset button. DESKTOP=1 uses desktop controls. For a physical device run, compare the same route and settings and share the JSON together with the device model and browser.

### Phase 12.1 — Sun, shadow and coastal atmosphere

The daylight rig varies direct sun, skylight, ground bounce, fog colour, exposure and shadow softness with time and rain. The sky blends into the same horizon colour as the scene. Shop lighting shares the existing pool of local lights, with a twilight transition for lamps and headlights.

With shadow maps disabled, contact planes project soft vehicle and pedestrian shapes along the ground opposite the sun. These are approximations on horizontal ground. They do not follow every limb or cast onto walls. Nearby street pedestrians share a batch of up to 48 projections. With full shadow maps, the directional extension is disabled so only contact darkening remains beneath the model.

Run `npm run build:static`, serve dist on localhost port 3033 and run `node tests/lighting-browser.mjs`. The test drives the lighting rig through morning, noon, afternoon, heavy rain, twilight and night, and switches between Automatic, Performance and High Detail. SHOTS can point to an existing directory for frame captures.

### Phase 12.2 — Character close-ups

Tare and ten citizen meshes use per-model eye positions in pre-animation mesh coordinates. The portrait shader uses the texture already on each mesh for gaze and lid motion, with separate responses to light and rain for exposed skin, hair and clothing. Fine detail fades between 2.8 and 7 metres of view depth. Tomi and Resident retain their separate eye materials and eyelid morphs. Civilian copies share geometry and textures but have individual blink, breathing and idle glance timing.

These are approximations. Baked shadows and texture resolution still affect the result, especially on compact assets. Recalibrate landmarks if a model is replaced or its local coordinates change.

Build and serve as for 12.1. Run `SHOTS=docs/cast node tests/portraits-browser.mjs` and repeat with `MOBILE=1 SHOTS=docs/mobile`. The [day](docs/cast-day.png) and [rainy night](docs/cast-night.png) sheets use controlled lighting with the gameplay character loader. They are excluded from the game download.

### Phase 12.3 — Dialogue and reactions

Tare's existing Dead Air recording drives jaw opening, lip rounding, width and tooth visibility from aligned phoneme cues. The game uses the audio playback clock and carries some lip shape across short word boundaries. The [review clip](docs/tare-dialogue.mp4) uses the game rig under controlled lighting at 30 fps. The clip is separate from the offline download.

Street conversations and unvoiced Dead Air exchanges estimate speech poses from subtitle spelling. Punctuation adds pauses, and questions, warnings and relationship status influence brows, cheeks, nods and mouth corners. Listeners react silently. These estimates cannot recover exact pronunciation or timing. Replace them with aligned cues when actors record those lines. Mouth interiors use surface shading and the existing mesh, so side views and exaggerated poses remain approximate.

Run the 12.2 portrait checks with SPEECH=1 for open and rounded poses. Run tests/social-browser.mjs and tests/tare-dialogue-browser.mjs against a fresh Node server via LAGOS_TEST_URL, including the trailing slash. The latter checks a recorded exchange and interruption. The former checks a vendor's speech and the player's listening state.

### Phase 12.4 — Conversation movement and contact

Street speakers and listeners use the same partner-aware idle overlay as Dead Air and the walking residents at Àjàlá Quay. The mixer restores the previous bone rotations before each update. Spine, neck, shoulder, elbow and wrist motion responds to speech timing, questions, warnings, personal space and the partner’s height. Nearby pedestrians glance briefly and then resume looking along their route.

On foot, ask a familiar or trusted adult how their day is going. A greeting can become a right-handed handshake after both partners turn, with about 0.77–1.06 m between their origins on level ground. A midpoint clearance check rejects blocked reaches. Otherwise they acknowledge each other from a distance. The wrists use a shared contact target with two-bone inverse kinematics. Finger placement uses existing hand shapes and can overlap. The [silent review clip](docs/greeting.mp4) uses the game rigs under controlled lighting and stays outside the offline bundle.

Build and serve as for 12.2. Run `node tests/gestures-browser.mjs` and repeat with MOBILE=1. The tests pair Tare with each of the 12 other base models, verify wrist separation during contact, test a blocked and a distant exchange, then check release. Test street check-ins and story dialogue using the 12.3 browser checks.

### Phase 12.5 — Daily life

During opening hours at Sade’s Kitchen (06:00–23:00), the window table at Àjàlá Quay seats two diners. Their 82-second routine advances when the player is nearby. They alternate food and drink, chat in turns and take turns getting up to answer a phone. The occupied chairs and table use the existing shop collision bounds. The stand transition moves the hips over planted feet and blends back onto the seat.

Street residents take short breaks during suitable stops and longer ones at lunchtime. A witness reporting an incident lifts a phone. Dami and Kunle take daytime calls between customers. The street water vendor and customer exchange lines when they meet. Ambient conversations yield to player dialogue. Speech is animated without new voice recordings. The hand props share geometry and materials. Fixed finger poses can clip into a prop.

Serve the static build on port 3033 and run `node tests/daily-browser.mjs` with and without MOBILE=1. The test checks seated positions, food and phone handling, the standing transition, alternating speakers and interruption. The [silent clip](docs/daily-life.mp4) shows selected moments with the kitchen and gameplay rigs under review lighting, including a staged phone close-up. It is excluded from the offline download.

## Phase 12.6 — Broad Street market
Visit Iya Bola between 06:00 and 20:00. Step up to her free side and talk to buy water when you need energy. A close, clear approach allows a handoff. From farther away the player goes straight to drinking. The existing price, discount and trust rules apply.

Within 42 metres, three shoppers take turns ordering, collecting bottles and leaving the counter. Three friends nearby follow the current speaker. Addressing a participant or witnessing danger interrupts the exchange. Crowds anticipate other walkers and yield space, with immediate priority for dodging vehicles. Closing time or stall damage cancels the queue. These are recurring local routines with captioned lines and procedural gestures. Only player transactions debit a wallet. Fingers can intersect bottles, and obstacles can delay the queue.

Run tests/market-browser.mjs against the static build on port 3033 for the 75-second crowd simulation. Run tests/neighbours-browser.mjs with LAGOS_TEST_URL set to the game server for the integrated sale, interruption and closing checks. The [silent review clip](docs/market.mp4) uses staged cameras and lighting with the street models and gameplay animation routines. It stays outside the offline download.

## Phase 12.7 — Friendships and emotional memory
On a new relationship history, watch Kemi, Obi and Funmi near Iya Bola during trading hours. Once the last line of the dispute finishes, speak to Kemi or Obi and choose **Talk it out**. Left alone, the group tries to make up after a pause. Later visits reflect the outcome. The [silent staged preview](docs/friendships.mp4) uses the game rigs and captioned dispute with a review camera. It is excluded from the offline pack.

Four temperament profiles influence greetings, willingness to approach, pauses, personal space and recovery after danger. One nearby pair of free adult street residents can stop to chat at a time. Their history is stored per protagonist in local browser storage. The group at the stall follows a separate authored sequence. Interruptions release the current pair without awarding a completed meeting. After an apology, use **Are we okay?** during trading hours to rebuild confidence. Reserved residents need check-ins across two different shifts.

Run npm test for encounter, interruption, recovery and persistence checks. Run node tests/friendships-browser.mjs with LAGOS_TEST_URL pointing at the game server to exercise mediation and reload.

## Phase 12.8 — Rain on Broad Street
Open World clock and select Rain or Local showers. Visit Iya Bola while the market is open. Watch the onset for several seconds, then select Dry weather. Passing pedestrians react at different times. Umbrella rigs use right-hand reach and allow conversation gestures with the free arm. Uncovered walkers can hurry and shield their faces. Sales, danger and direct interaction take priority. The street crowd and each protagonist have separate moisture levels that outlast the rain within a session.

Road wetness changes the area of puddles. Fresh drops create rings, while streetlamp reflections track the active lights through dusk. The rain field masks the marina office and up to six nearby open umbrellas. This is local visual coverage, without a citywide roof simulation or physical canopy collisions. The [silent review clip](docs/rain.mp4) uses a staged camera, accelerated dusk and supplemental lighting on the gameplay rigs. It stays outside the offline pack.

Run npm test and set LAGOS_TEST_URL for node tests/rain-browser.mjs. This Chromium test uses a landscape phone viewport and checks the market during rain, emergency response, lamp activation and drying.

## Phase 12.9 — Driving in rain
Choose Rain or Local showers in World clock. Drive at dusk and orbit the camera toward the windscreen. Automatic wipers run on the player’s car and nearby powered traffic. Parked glass collects rain. The glass shader draws the blades and their clearing arcs directly on the pane using measured profiles for each body. Wipers have no separate physical collision shape. Wipe intervals respond to rainfall and speed, and blades return to their parked position after showers.

The player’s beams turn with steering and body pitch. Nearby vehicles use emissive lenses. The reduced lighting path uses a single beam. Spray uses a bounded particle pool on the player’s wheels. Four samples of road height and a small procedural surface variation feed sprung body motion and hub travel, including the existing damage offsets. This is an approximation of suspension over the height field.

The [silent review clip](docs/motoring.mp4) shows the Range Rover on a staged wet test strip with supplemental lighting and scripted acceleration. It stays outside the offline download. Run npm test, then serve the static build on port 3033 and run node tests/motoring-browser.mjs with and without MOBILE=1 to exercise seven styles with the desktop and compact render paths.

## Phase 12.10 – Driver view

Press V while driving a road vehicle or choose Driver view from the phone pause menu. Repeat to return to chase view. The camera follows the steering column with a small shift under steering and braking. Boarding, exiting and photography suspend it. Both wrists target the rotating rim through the existing arm solver. Finger curls are fixed.

The seven vehicle styles share a dashboard layout with individual instrument themes. Speed uses longitudinal velocity, the clock follows city time and fuel appears for owned vehicles. The tachometer and gear display estimate an automatic transmission from speed. The live centre mirror renders a reversed 384 × 112 view up to 100 m behind the car, capped at about 13 updates per second or 7 on compact and software renderers. Side mirrors are cosmetic.

Serve the static build on port 3033 and run node tests/cockpit-browser.mjs with and without PHONE=1. The [silent driving clip](docs/cockpit.mp4) uses scripted inputs with the in-game renderer and excludes the HTML overlays. It stays outside the offline download.

## Phase 12.11 – Vehicle sound and feedback

Hold H in a car or hold the phone Horn button. Use ? for help while driving. Switch between driver and chase views with V or the pause menu to hear the change in insulation. Reduced motion or turning off lens effects disables acceleration and shift camera motion.

The seven road vehicle profiles use synthesized four-stroke cycles, idle variations, intake and exhaust layers, paired horn tones and distinct cabin filtering. The automatic gear model drives both the instruments and audio. Gear ratios, revs, exhaust and clutch timing are approximations and do not change the existing acceleration curves. Sport profiles can burble on a loaded shift or lift. The Danfo emits a small exhaust puff on gear changes. Drifting, braking, lateral slip and wetness control tread and tyre sounds. To bound mobile audio work, the nearest moving traffic vehicle within 33 metres has a directional engine with Doppler shift. Exterior filtering includes traffic, engine, tyres, horn, weather and collision sounds. The radio stays separate.

[Engine comparison](docs/engine-preview.mp3) uses scripted inputs rendered with Web Audio and 5 dB of preview gain. Each seven-second segment includes acceleration, braking, a short skid, cabin entry and a horn. The order is Supra, GTD, Danfo, Range Rover, G 63, Camry and patrol. The preview is excluded from the game download.

Run npm test, build the static site and serve dist on port 3033. Run node tests/road-audio-browser.mjs to check levels, insulation and stereo placement. Set PCM to an output file for raw 44.1 kHz mono signed 16-bit little-endian samples. Run node tests/cockpit-browser.mjs with and without PHONE=1 for the in-game controls.

## Phase 12.12 – Listening to Lagos

[Listen to a scripted sound check](docs/city-sound.mp3). The 32-second stereo mix uses the game mixer with scripted positions, dialogue and a test horn. It stays outside the offline download. Gameplay uses local clips and makes no speech generation requests.

Visit Iya Bola on Broad Street between 06:00 and 20:00. Nearby purchases and the friends’ ferry dispute use timed speech with facial motion scaled to clip length. Up to two exchanges can play together. Player dialogue ducks the street mix. The seven voiced characters have 35 selected cues, with other dialogue still captioned. Rain, market hours, traffic, proximity to open water, interiors and time of day affect the mix. Heavy rain can trigger a soft flash and thunder delayed by simulated distance. Reduced motion suppresses the flash.

The raised service bridge runs from the back of Àjàlá Quay to the mainland. Take a boat east or west through the channel behind the quay to hear the four filtered reflections. The low marina decks stay solid. For performance the mixer evaluates its surroundings about nine times a second. The reflections approximate the space and do not trace sound rays.

Serve the static build on port 3033 and run node tests/city-sound-browser.mjs, node tests/channel-browser.mjs and node tests/market-browser.mjs. Run tests/friendships-browser.mjs with LAGOS_TEST_URL set to the same origin. The first script accepts PCM for a raw 24 kHz stereo preview.

## Phase 12.13 — Wind, water and impacts

On the marina road, watch the palm tips and grass beside the planters as showers approach. A shared wind direction and travelling gusts drive the leaves, wet fabric, rain and airborne particles. Clothing uses small vertex offsets on the existing character rigs. Planter grass responds to the local player. Skids on dry roads lift more dust than ordinary driving, and standing water suppresses road dust.

Take the speedboat near floating leaves, bottles and scraps of wood. The local simulation recycles up to 54 pieces within 44 metres, or 27 on compact settings. It checks the water outline and deck footprints. The wake uses boat proximity and speed. Broken wood and fallen leaves landing on open water join the same pool.

Hit a freestanding wood, sheet metal or brick partition lightly to displace the struck section. Repeated knocks reduce its remaining strength. A hard impact releases the parts with different drag, bounce and slide. Solid city buildings remain in place. Restarting restores the barriers.

Serve dist on port 3033 and run node tests/environment-browser.mjs. Set CAPTURE to an existing directory to render the staged impact at 15 frames per second with a fixed roadside camera and paused background traffic. The test adds a masonry partition to the road for repeatable impacts. The separate review movie is excluded from offline downloads.

## Phase 12.14 — Coastal light

The island keeps its 80-minute game day. Direct light fades at the horizon before the shadow camera changes direction. An opposing moon supplies a softer cool light at night. The sky panorama drifts over the day, windows light up at different thresholds, and a shallow mist layer thickens at dawn near water. Rain weakens direct lighting and increases haze. Vehicle paint, glazing and water share a sky reflection calculation. Wet roads use a cheaper directional sky tint when scene reflections are disabled.

High quality uses the shadow map and planar reflections where supported. Compact settings retain projected contact shadows. The moon is an artistic approximation with no calendar cycle. Fog is calculated at mesh vertices and the surface reflections cannot capture everything beyond the camera.

Serve the static build on port 3033 and run node tests/lighting-browser.mjs. Set SHOTS to an existing directory for the in-game captures. The comparison at /light/ uses the same Broad Street camera in mobile Chromium, with Auto settings (Low at noon) and High. The road starts wet in every capture. The gallery stays outside the offline manifest.

## Phase 12.15 — Camera movement and exposure

In Graphics, speed zoom and shake, motion blur and depth of field can be switched off separately. The system reduced-motion preference suppresses speed zoom, extra camera motion and blur. High detail enables the enhanced lens. Automatic uses it on supported desktop profiles while Performance skips the extra rendering passes.

The follow camera eases its aim toward the direction of movement. Steering and changes in velocity drive the bank and pitch. Foot contacts, landings and impacts supply separate short impulses. Focus changes interpolate in inverse metres toward the tracked subject, with stronger background softness during conversations and boarding. Cockpit instruments stay in focus. Fast camera cuts clear the previous view.

On enhanced graphics a 5 by 5 luminance sample of the rendered world drives gradual exposure changes. Compact profiles use room and overhead cover checks, including the harbour cycle deck, workshop and fuel canopy. The system responds to dark passages where they exist. This phase adds no tunnel geometry. Blur uses camera and tracked vehicle motion, so independently moving objects have no per-object velocity buffer.

Run npm test, then serve dist on port 3033 and run node tests/optics-browser.mjs and node tests/cinematic-browser.mjs. The first checks pixel brightness and edge contrast on a controlled scene. The second exercises the settings, a moving car and reduced motion in the actual game.

## Phase 12.16 — Exertion, impacts and recovery

Sprint on Broad Street, ease down to a walk and watch the chest and shoulders settle. Exertion builds more quickly than it clears. The player hears filtered breath sounds tied to the same inhale and release cycle. The stamina bar now distinguishes fatigue, stumbling, injury, knockdown and getting up. Each character has a separate short-term condition. Rest is more effective than continuing to run. Restart clears short-term injuries. The existing save still holds stamina.

Moving traffic can knock a lead off balance. Closing speed and the side of contact affect the reaction. A heavy knock launches the body, transfers impulses through ten limited spring joints and blends into a prone animation on contact. The actor waits for clearance before pushing up, kneeling and standing. This is a hybrid of animation and physics with a shared body collider. Individual limbs do not have independent rigid-body collisions. Road impacts, sudden braking on foot on a slippery surface when tired, and hard landings also affect movement.

Serve dist on port 3033. Run npm test and node tests/recovery-motion-browser.mjs. The latter applies a vehicle contact to Tare at 1.8, 8 and 12 metres per second, holds a car across the recovery path in the middle test, and verifies movement and reset afterwards. CAPTURE can point to an existing directory for 12 fps frames of the last reaction. The silent review clip starts at the impulse, with the striking vehicle hidden so the motion is visible. It stays outside the offline download.

## Phase 12.17 — Close combat and weapon handling

Stand facing an adult street pedestrian within roughly one metre. Tap K to jab, then tap K again as the arm returns for a cross. Hold U before the counter lands to guard. Press O to step right or hold A and press O to step left. A dodge moves the body through the usual collision checks. A blocked escape can leave the player within reach. Q or a left click draws and fires the pistol. Y reloads. Firing on an empty magazine starts a reload. The magazine holds ten rounds and reserve magazines are unlimited. On a phone, tap Fight to switch the action buttons, then Move to restore them.

The simulation resolves melee contact at extension. Facing, separation, elevation and obstacles determine whether a strike connects. A late second tap can queue a cross. Stamina, reaction delays, guard direction and interrupted actions affect the result. A near miss can startle a witness. Some adult residents defend and counter, others shield themselves and retreat. Children, seated pedestrians, passengers and dedicated mission actors are excluded from the street fighting system. A disturbance uses the existing witnesses and police reporting. Repeated impacts can trigger the existing knockdown and recovery.

Procedural upper-body poses and two-bone limb solves layer over the current rigs. Feet spread at rest, and hand targets follow the other character's height and distance. Contact uses gameplay volumes, so fingers and fabric can still clip. Shots follow the player's heading, with movement and residual recoil contributing to spread. The camera kick respects reduced motion. This pass covers one pistol. The review video is a silent, staged side view of two sequences from the game at 15 fps. It stays outside the offline download.

Run npm test and serve dist on port 3033. Run node tests/combat-browser.mjs for the keyboard and pose checks. Set LIVE=1 for the full simulation, TOUCH=1 for Chromium touch emulation, or CAPTURE=1 with an existing ../film17 directory for review frames.

## Phase 12.18 — Fighting styles, clinches and environmental contact

While standing on foot, use 4 to cycle styles. On a phone, tap Fight, then tap the current style. Boxing opens with a jab and follows with a cross. Pressure trades reach for a low body shot that can get under a raised guard, followed by a wider hook. Counter opens a 0.55 second window for a faster return strike after a successful block. Press K during that window. Style changes are locked during strikes and stuns. Restarting at a checkpoint restores Boxing.

Face an adult street pedestrian within about one metre. Press N or tap Grab. The game checks distance, elevation and intervening obstacles when the hands reach forward. A successful clinch ties the characters' poses together and drains stamina. K or Push shoves, O or Trip attempts a side takedown, and N or Let go releases the hold. Hold A or steer left to reverse the trip. The other character breaks free after about 1.5 seconds. A moving target can leave reach before contact.

Shoves check for obstacles in steps of up to 5.5 cm. Wet surfaces increase sliding distance. Walls and vehicles stop a shove, with remaining speed contributing to the injury response and impact sound. A nearby pedestrian can block the path. Insufficient space for a trip converts it to a shorter push. The transfer to the existing fall animation uses a body collider. Clothing, hands and individual limbs can still overlap. This interaction does not deform vehicles or damage buildings.

Run npm test and serve dist on port 3033. Run tests/combat-browser.mjs with Node and GRAPPLE=1 for the fighting styles, timeout, open shove, parked car and trip. BARRIER=1 covers a city wall, obstructed trip and a full simulation takedown. TOUCH=1 checks style switching, grab and release with emulated touch. FILM=1 writes staged side-view frames to an existing ../film18 directory. The silent 15 fps clip at /clinch.mp4 is excluded from the offline game download.

## Phase 12.19 — Group encounters and sparring

Stand outdoors on open ground in free roam. Press 5 or choose Fight and Spar to start a 30-second drill with three adult partners. Use the same control to finish early. Hold U or Block facing the baton carrier. Press N or tap Disarm when prompted, staying within reach until the action lands. S and O together give a backstep. On touch, pull the joystick back and tap Dodge. Side dodges and backsteps follow the normal collision rules. A narrowly missed attack can also create an opening. If the player moves too far away, the opportunity closes.

The drill uses the player's stamina, disables firing and replaces incoming strike injuries with balance loss. Participants are created locally and reused. The street and traffic stay active, so allow room away from cars. Nearby direct residents and friends can intervene in a regular street fight. Reserved residents, children, riders and vendors are excluded from recruitment. The group commits one attacker at a time, rotates the lead, circles, checks for obstructions and yields space to recovering partners. The baton can fall, bounce and settle before disappearing. This release supports disarming the baton only.

Relative speed, stamina, prior injury, guard direction and repeated hits affect fatigue, stumble and short-term injury. Contact and separation use simplified volumes. Arm positions, the dropped baton and fall animation remain procedural. There is no separate collider for every joint.

Run npm test and serve dist on port 3033. Run node tests/group-browser.mjs for the drill and a staged street encounter. TOUCH=1 exercises the touchscreen drill, block and disarm buttons. FILM=1 saves 15 fps side-view frames to an existing ../film19 folder. The silent /group.mp4 review is separate from the offline download.

## Phase 12.20 — Combat reactions and recovery

In free roam, use Boxing to see a head reaction or open with Pressure for a body shot. Guarded blows cause a smaller flinch. Face strikes leave temporary cheek marks. Body strikes and impacts against obstacles can scuff and fray the shirt. Changing outfits clears garment wear. These effects use surface shading and reset with the character's condition. They do not cut the mesh or persist in saved games. Sparring with 5 or Fight → Spar shows exertion without adding marks.

After several exchanges, stop moving and lower the guard. The character can protect sore ribs, let the shoulders drop and take deeper breaths. Sprinting slows recovery. Speech takes priority over mouth movement from breathing. Facial and hand detail varies with the model.

Run npm test, then serve the static build on port 3033. Run LIVE=1 node tests/combat-browser.mjs and node tests/aftermath-browser.mjs. MOBILE=1 checks the lighter models. FILM=1 renders 24 fps frames into an existing ../film20 folder. The silent staged close-up at /aftermath.mp4 uses the game rigs and is separate from the offline download.

## Phase 12.21 — Street furniture and breakable glass

Open the street map in free roam and look for pale blue bench symbols. Each marks an intact timber bench beside a glass screen. Approach within arm's reach, face the object and use K to strike or N to push. On touch, open Fight and use Punch or Push. Nearby eligible opponents take priority. Sparring leaves the street props alone.

Impact direction and accumulated wear affect breakage. Try two strikes against a screen, then walk through the opening. The crack starts at contact. When the screen fails the pane splits into 48 triangles and the frame falls apart. The bench deforms and releases its individual boards. Sprinting, combat shoves, shots and vehicles also interact with the screens. A shot above a bench clears it. Witnesses can report breakage.

Only registered street props and partitions participate. Ordinary building windows and indoor furniture remain fixed. Fragments are short-lived effects with ground and vehicle response. They do not form new pedestrian obstacles. Wear and broken states clear on world reset.

Run npm test, serve dist on port 3033 and run node tests/props-browser.mjs. CAPTURE=1 saves stills and FILM=1 records two staged interactions in an existing ../film21 directory at 15 fps. The silent /props.mp4 clip predates the final frame pieces and contact shadows. It is excluded from the offline game download.

## Phase 12.22 — Àjàlá Quay interiors

The sliding glass doors at Sade’s Kitchen, Ayo Adire, Quay Bank, Lagoon Records and Quay Fresh open on approach from either side. The moving gap controls player and camera collision. The existing after-hours shutters still protect the entrances. Players already inside can leave. The route planner recognises automatic entrances and respects locked shutters.

Use E or Lights at the wall switch just inside each entrance. Each switch fades the lamps and light sources in that business. Aisle runners soften footsteps. Face the loose timber chair within arm’s reach and press N or choose Fight → Push. It slides and slows within the side aisle, keeping the entrance and centre route clear. Use K or Punch to damage the chair or glass divider. Fragment collisions use the raised quay floor. Fixed fixtures, entrance doors and stock remain intact. Furniture positions, damage and switch settings are local to the current session and reset with the world.

Serve the static build on port 3000 and run npm test. Run GAME_URL=http://localhost:3000 node tests/interiors-browser.mjs for entry, exit, closing, switch, movement and breakage checks. CAPTURE=1 records staged in-engine views. Run tests/quay-browser.mjs, tests/records-browser.mjs and tests/food-browser.mjs with Node to exercise missions, shop transactions and reloads. These fixtures disable service workers to keep the test hooks available on reload.

## Phase 12.23 — Customers at Àjàlá Quay

Visit during shared opening hours (09:00–18:00). At Quay Fresh, watch from the left side of the main aisle. Two shoppers pick up packages on the right, inspect them and take turns at checkout. The clerk walks over to meet them. The next person advances after the current customer has cleared the register. At Sade’s Kitchen, Titi pays before taking the left window seat, eating and getting up. Lagoon Records, Ayo Adire and Quay Bank have a record buyer, a fabric shopper and a bank customer respectively.

These are ambient routines. They do not spend the player's money, change owned shop stock or require the player to queue. Items follow the shopper’s wrist. The note changes hands at the counter, and the transaction is counted once. A nearby impact in a business pauses its routine. Customers and staff turn or brace, then return to the interrupted action. The routines use fixed shop routes and reserved kitchen seating. They do not choose arbitrary chairs or find a new path around someone blocking an aisle.

Run npm test and serve the static build on port 3000. Run node tests/shopping-browser.mjs for repeated transactions, interruption, item tracking, head pose and seating checks. CAPTURE=1 saves staged in-engine stills in the parent directory. The review stills are separate from the offline game. Use the food, records, interiors and quay browser tests for player routes, purchases, interaction and reload coverage.

## Phase 12.27 • Police divisions

Choose Broad Street Police or Old Marina Police on the map in free roam. On foot, stand on the gold ring under either police marker and press E or tap Enter. Walk with WASD, arrows or the touch stick. E or the contextual button speaks to a staff member. Escape and Leave station return to the street.

Reception grants a visitor pass for the empty cell. The neighbouring cell stays locked. The interview room has a sliding door. A custody release starts in the open cell. These are instanced interiors with a common layout. Outside simulation pauses during the visit.

Driving a personal car at booking can send it to the local vehicle bay. Each division serves its oldest outstanding vehicle first. Up to five vehicles can be held at once, leaving a standard car for missions. Borrowed cars and bikes are excluded. Visit reception to verify ownership. The yard charges ₦50 for early pickup, waived after two real minutes from booking or by signing an ownership statement in Interview 01. Pickup uses the regular garage driving spawn. The game saves vehicle holds and paperwork with the island profile.

Run npm test, then npm run build:static. Serve dist on localhost port 3000 and run node tests/station-browser.mjs. Set TOUCH=1 to check the mobile layout and controls in Chromium.
