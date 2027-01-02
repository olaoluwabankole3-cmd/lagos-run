# Lagos Run

Use Node 24 and run `npm ci`, `npm run prepare:delivery`, then `npm start`. The server listens on port 3000 or PORT. Run `npm test` for unit tests. The Blender gallery is a separate local development tool. Keep the Node server behind authenticated access because it includes development upload endpoints.

For standalone single-player hosting, run `npm run build:static` from a clean checkout and serve dist at the HTTPS origin root with JavaScript MIME types for .mjs. The static version omits phone pairing and crew sessions. Play directly on a phone in landscape or use a keyboard. Saves and diagnostic results are local to the browser and origin.

In gameplay, open Pause → Graphics on mobile or press T and select Graphics settings on desktop. Run the ten-minute test and return to Graphics to download the report.

## Offline play

On the HTTPS single-player site, choose **Play offline → Download game** before entering the city. Use Wi-Fi and keep the tab open until **Offline ready** appears. The complete pack takes about 150 MB plus browser overhead. Resume an interrupted download on the same device. Open the same address or installed app in the same browser profile to play. If your phone separates home-screen storage, download from the installed app.

The service worker uses the last fully verified pack when a navigation cannot reach the server. A new build offers an update and keeps the old copy until the replacement is ready. Allow room for both copies during updates. **Offline ready → Remove download** clears game assets without deleting saves. Clearing browser data can delete both. Browser storage eviction may require a fresh download. No offline multiplayer is included.

To verify from a clean static build, serve dist on localhost port 3033 and run `node tests/offline-browser.mjs`. The test pauses and resumes the pack, closes the page, disconnects Chromium, starts the game in a new tab, travels between districts and checks an audio range request.

### Automatic offline updates

After the initial download, opening the game online checks the release list. The app also checks when connectivity returns. It skips automatic transfers when the browser reports a cellular connection or Data Saver. Some browsers do not expose these settings. A manual check is available in the offline dialog. Downloads run while the page is open. A paused or interrupted update resumes at file boundaries on request or the next online launch.

The updater compares SHA-256 fingerprints, including a one-time local check for older files without digest headers. It copies matching files locally and requests only changed or missing pack files, including the versioned launch page. Normal site visits and update checks may still use data. Changed files transfer in full. Each release stages a separate cache, so allow free space for one extra game copy. Once verified, the new release becomes the default for the next launch. Choose **Update ready → Launch update** to reopen immediately. The updater never writes to game saves.

Run `node tests/updates-browser.mjs` after building to simulate a damaged update, disconnected launch, automatic retry, and activation of the new version.

## Storm recovery

In free roam, choose **Map → Flood warning · Àjàlá Quay**. Stay through the emergency response. After the water recedes, choose either location in **Map → Public works**. Approach a yellow board and press **E** or tap **Works** for a site update.

The quay and Broad Street have separate work orders. Crews work 07:00–12:00 and 13:00–18:00. Rescue operations, standing water or an occupied work area can delay them. The quay needs 23 working hours and Broad Street needs 25½. Jobs continue during travel and saved progress survives reloading in the same browser. Time stops when the game is closed. Use **World clock → Wait until tomorrow · 09:30** to see the next shift.

For a regression check, serve the static build on localhost port 3000 and run `node tests/public-works-browser.mjs`, then `TOUCH=1 node tests/public-works-browser.mjs`. Run `node tests/flood-browser.mjs` to compare driving on damaged, resurfaced and flooded roads.

## Mainland development

In free roam, open **Map → Mainland development** and select **Sabo Bakehouse** in Yaba or **Stadium Sports Hall** in Surulere. Press **E** or tap **Visit** at the gate. Pick **Find Sabo Bakery** or **Find Stadium Sports**, collect a shipment at the original stall, then bring it across Market Road. Each branch accepts one delivery per game day. Yaba pays ₦65 and Surulere pays ₦85.

Crews build from 07:00 to 12:00 and 13:00 to 18:00. Each delivery saves up to 150 work minutes during construction. Buying from the original stall also helps. **World clock → Wait until tomorrow · 09:30** lets you see the next day. Development follows in-game time and saves in the current browser.

Once the shutters open, walk inside and use **Visit** at the counter. The bakehouse sells Agege bread from 07:00 to 20:00. The sports hall sells jersey packs from 09:00 to 21:00. Customers buy stock by the hour, busy periods vary by shop and shipments replenish the shelves. Sales fund extra capacity, a drinks counter or team orders, and eventually flagship prices. Yesterday’s footfall increases today's price for freight sold in that neighbourhood. Check the quote before crossing on the M1.

For regression checks, run `npm test` and serve the static build on port 3000. Run `node tests/growth-browser.mjs` and `TOUCH=1 node tests/growth-browser.mjs` for desktop and touch flows.

## Property market

Open the **Island phone** with **I** or the phone icon. Choose **Property market** to compare seven homes and three businesses. A deed bought in person and one bought by phone carry the same rights and price. Use **Owned** to collect earnings, read income statements or review a sale. Old deeds still work. On older saves without a receipt, invested capital starts at the original list price.

- **Rentals.** Pick a home, review the purchase, then select **List for rent**. A lower asking rent usually fills a vacancy sooner. A tenant pays after the first full day in residence, with service fees deducted. Each lease lasts seven game days. Renewals depend on rent and condition. Use **End after this lease** to reclaim a home. You cannot rest in a listed home or sell during a tenancy. Listing Eko House clears its wake-up point.
- **Operations.** Sabo Bakehouse and Stadium Sports Hall become available when construction finishes. Staff coverage changes sales capacity and hourly payroll. Suppliers charge for units sold. Express shipments have a separate courier fee. Losses carry forward. Lagoon Records keeps its existing active-play sales schedule and six-record capacity.
- **Investments.** The charts show neighbourhood price movements, while individual valuations also reflect wear, renovations and business expansion. The first partial game day holds launch prices. Regional activity, local demand and the market cycle affect later closes. Sale proceeds include settled and pending income, costs and a 4% agent fee. Missing Lagoon Records stock is deducted at replacement cost.

These are simulated prices and compressed lease terms for the in-game wallet. The city advances during play and when using **World clock → Wait until tomorrow**, with no wall-clock earnings while closed. The portfolio is local to the current browser save.

Run `npm test` and serve the static build on port 3000. Then run `node tests/property-browser.mjs`, `TOUCH=1 node tests/property-browser.mjs` and `node tests/property-scene-browser.mjs`. The browser tests use an isolated funded save.

## Quay Bank

Open **Island phone → Quay Bank** with **I** or the phone icon. Nneka also offers banking services at the quay. Your existing savings, wallet and deeds carry over. This is a fictional economy using the game clock. Closing the game pauses all loan deadlines and interest. The accounts belong to the current browser save.

**Borrowing.** Compare a personal loan of ₦200, ₦400 or ₦700 over two or four game weeks. For housing, choose **Mortgages → Sabo Court → Explore a mortgage** or select any available home. You can put down 20%, 35% or 50% from your wallet and repay over six or ten weeks. The bank pays the balance directly to the seller. Shops remain cash purchases. Selling a mortgaged home settles its debt before you collect the proceeds.

**Rates and credit.** New offers track the weekly base rate, deposit, term and credit score. Signed rates stay fixed. Interest accrues daily on unpaid principal. **Payment schedule** shows every instalment including the smaller final payment where applicable. The bank checks weekly commitments against your credit and recent property income. You can have one personal loan and two mortgages. **Credit report** explains recent score changes. Paying on time improves your score. Missed payments, collections and repossessions lower it. Staying debt-free helps rebuild poor credit.

**Repaying.** Open an active loan to pay from your wallet or savings. Fees and interest are paid before principal. Extra payments lower interest without moving your next due date. Optional **Rent to savings** transfers new net rent before **Savings autopay** runs at midnight. Autopay uses only available savings, starting with mortgages. Cover any unpaid remainder manually. Open **Activity** for the last 48 events.

**If you fall behind.** Bills fall due every seven game days. The bank gives two days of grace, then charges 2% of the unpaid instalment, rounded up, once per missed bill. **Request more time** offers a single rescheduling per loan and shows the revised cost. The world clock and phone show deadlines. A payment 14 days overdue sends an unsecured loan to collections with interest frozen. A mortgage that far overdue costs you the pledged home. Existing tenants keep the rest of their lease. The bank sells at 90% of current value, deducts a 4% sale fee, adds uncollected rent and settles the debt. Surplus goes to savings. Any shortfall must be paid before borrowing again.

Run `npm test` and `npm run build:static`. With the build served on localhost port 3000, run `node tests/bank-browser.mjs`, `TOUCH=1 node tests/bank-browser.mjs`, `node tests/property-scene-browser.mjs` and `GAME_URL=http://127.0.0.1:3000/ node tests/offline-browser.mjs`.

## Employment at Àjàlá Quay

Open **Island phone → Careers** with **I** or tap the phone icon. You can interview on the phone or talk to a manager at the counter. Your answers, past work and reputation affect the decision. Review the offer before accepting. One employment contract is shared across both characters in the same browser save. The calendar advances in the game, including when you sleep or wait. Closing the game does not advance your shifts.

| Employer | Monday to Friday | Starting role | First promotion | Senior role |
| --- | --- | --- | --- | --- |
| Sade’s Kitchen | 10:00–16:00 | Kitchen assistant ₦600 | Prep cook ₦825 | Kitchen supervisor ₦1,150 |
| Quay Fresh | 11:00–17:00 | Stock assistant ₦550 | Till operator ₦800 | Floor manager ₦1,125 |
| Ayo Adire | 10:00–16:00 | Studio apprentice ₦650 | Textile printer ₦925 | Studio lead ₦1,275 |

These are five-shift base salaries in the fictional game economy. Choose **Go to** in **My job** and follow the gold marker to the counter. Use **E** or **Talk** to clock in, help a colleague, complete a ticket at the marked station and return for handover. Each step advances the shift. Check a delivery at Kunle’s stall, stock the shelves or stamp cloth at the rack. Promotions change the assignment. A supervisor checks invoices, a floor manager audits stock and a studio lead checks longer patterns.

**Pay and progression.** Quay Bank deposits earnings and team bonuses into savings at the end of Friday before Saturday loan payments. **Payslips** shows each shift and its bonus. A recent payslip from your current job can increase your borrowing limit. Earn three strong shifts for the first review and five more for the second. Each promotion requires 65 manager trust, 55 teamwork and a clean attendance and performance record. Meet the manager in person to accept a raise.

**Working relationships.** Help a colleague to build teamwork. At 55 they can double-check an order. At 60 they can cover at short notice. At 65 a promoted worker can delegate a handover. One unpaid shift off per week is available through **Arrange time off**. There is a 15-minute grace period. Arriving later reduces pay, and clock-in closes after 90 minutes.

**Warnings and leaving.** Discuss an incident with the manager and follow through. Two reliable shifts clear one warning. Uncovered absences, repeated mistakes and hiding problems can lead to coaching, a final warning and dismissal. Emergency closures excuse attendance. Resignation or dismissal settles earned pay immediately. Managers and colleagues remember the working relationship if you return.

Run `node --test tests/career.test.mjs` for the rules. With the static build served on localhost port 3000, run `node tests/career-walk-browser.mjs` to walk the three routes, then `node tests/career-browser.mjs` and `TOUCH=1 node tests/career-browser.mjs` for the interview, shifts, promotion, pay, reload and manager conversation. The offline launch test also starts a phone interview disconnected from the server.

## Running a business

Press **I** or use the phone icon and choose **My businesses**. First-time owners see the market. Buy Lagoon Records at Àjàlá Quay, Sabo Bakehouse in Yaba or Stadium Sports Hall in Surulere. The two mainland shops become available once construction finishes. After purchase, choose **Run business** from the deed or visit the shop in person. The same books open from the phone. Staff, payroll and stock persist with the deed on this browser.

**Hiring.** Interview the three applicants at each shop. Choose a rate and a six-hour opening or closing shift. Two hires can supplement Dami or the agency staff. Each worker has a weekly rest day. A low offer can be declined. Once an employee starts work, rota changes take effect the following day. A sales assistant handles queues, a stock clerk helps with stock and a shift lead helps with service. At the record shop each role also affects browsing speed. Check in at the counter, give raises or pay for training. Poor morale reduces the benefit.

**Cash and payroll.** Employees earn wages for each completed scheduled game hour. Payroll reserves their earnings from withdrawals. At Friday close, automatic pay uses settled shop cash. If there is a shortfall, review the amount in **Payroll** and choose whether to cover it from your wallet. Pay manually before Friday closes if you turn automatic payments off. Employees can resign after three days of late pay. They keep their claim to final wages. Paying staff clears the liability once, and a sale deducts any remaining wages from the proceeds.

**Inventory.** Mainland deliveries arrive at opening. Standard deliveries use the original supplier allocation. Filling the shelves incurs extra freight. Suppliers charge for sold goods, and surplus bread may go stale at closing. Couriers and emergency stock orders use the wallet. Lagoon Records keeps its active-play sales rules. A regular distributor order costs ₦60 from the till for three records when space and unreserved cash permit. Game time skips advance scheduled pay but do not generate extra listening sessions.

**Service and profit.** Adjust walk-in prices, check for lost orders and answer complaints by the next evening. Staff, queues, empty shelves and pricing affect satisfaction and future demand. Use **Profit & loss** for today’s running totals, a seven-day comparison and fourteen daily statements. Net income includes inventory costs, cover, wages earned and direct expenses. Shop cash also reflects withdrawals, payment dates and the timing of settlement. The property statement shows the return since purchase. Figures are in fictional game naira.

Run `node --test tests/business.test.mjs` for the simulation. With the static build on port 3000, run `node tests/business-browser.mjs` and `TOUCH=1 node tests/business-browser.mjs` to check ownership, interviews, staffing at all three locations, stock, complaints, payroll, reports and persistence on an isolated funded save.

## Phase 13 lighting and materials

Compare eight matched in-game views at [/realism/](https://lagos-run-ebon.vercel.app/realism/). Drag the divider or use the arrow keys. The static build keeps these comparison images out of the offline game download.

Run `node tools/bake-island-light.mjs` after changing the island buildings or roads. This generates the height, sky visibility and kerb data used for nearby reflections and street shading. Moving traffic is absent from the height map. Run `node tools/bake-contact-light.mjs` after changing a character or vehicle mesh. Full and compact versions share the shading data and must keep the same vertex order. Both generated files are checked in.

Run `npm test` and `npm run build:static`, then serve `dist` on port 3000. Run `node tests/realism-browser.mjs` for the game and `node tests/realism-gallery-browser.mjs` for the comparisons. Use `SHOTS=./capture` to save images. For the game test, `TOUCH=1` exercises compact rendering and `PBR=1` forces the hardware shading path in software Chromium. `BENCH=1` records five synchronous render times per view, which include GPU readback and do not measure gameplay frame rate.

## Phase 13.1 character detail

[Meet the cast](https://lagos-run-ebon.vercel.app/faces/) renders the same character loader, materials and facial rigs as the game. Drag to turn, choose Portrait or Outfit, or select Before & after. Tare uses the existing temporary voice track. Other speaking and listening demonstrations use silent cues. The studio and comparisons are separate from the offline game package.

The eleven uploaded models use eye and lip measurements in bind space. The two older rigs have separate eye meshes. Run `node tools/bake-groom.mjs` when the uploaded meshes, skeletons, textures or landmarks change. Check hats, head wraps, eyelid closure and beard alignment from the front and side. Keep the root data in head-bone space. The compact renderer draws a subset of the fibres close to the camera.

Run `npm test`, build with `npm run build:static`, and serve `dist` on port 3000. Run `node tests/closeups-browser.mjs` and repeat with `MOBILE=1` for compact portraits. Use `POSES=natural,side,cloth,smile,talk,blink SHOTS=./portrait` to capture six views per model. Run `node tests/studio-browser.mjs` for the live controls and before-and-after comparisons. Run `node tests/tare-dialogue-browser.mjs` for the story conversation.

## Phase 13.2 movement

[Inspect movement](https://lagos-run-ebon.vercel.app/faces/?motion#tare) uses the game's animation mixer, gestures and contact solver for all 13 models. Drag to orbit, pause to hold a pose or select half speed. The slider under Before & after compares the earlier portrait releases.

The shared body layer fits footwear once per mesh. A packed vertex attribute drives soft tissue changes from the active pose. Phase 13.3 adds a separate finger skeleton at each wrist. The leg solver samples four points on each shoe, keeps contact through the weighted part of a step and releases the heel as the foot rolls forward. Street pedestrians beyond 22 metres continue using their scaled clips without ground sampling.

After changing footwear or a skeleton, serve the static build on port 3000, run `node tools/fit-shoes.mjs`, check the updated sole measurements and rebuild. Run `node tests/body-browser.mjs` and repeat with `MOBILE=1` to check the actual skin on level ground and 7.5% grades. Use `node tests/walk-browser.mjs` for turning and gait changes, `node tests/gestures-browser.mjs` for partner contact, and `node tests/studio-browser.mjs` for the cast viewer.

## Phase 13.3 hands and object contact

[Inspect hands](https://lagos-run-ebon.vercel.app/faces/?hands#tare) on Tare or any other cast member. Drag the model to rotate the view. Try Bottle, Phone, Umbrella, Point or Fist at normal or half speed. Choose **Pose** to curl each digit independently, open or close the hand, and switch sides.

The original character files stay intact. At load time, `hand-mesh.js` fits a pair of skinned hands to each model. Each finger has three joints, including the thumb’s base joint for opposition. Each actor has its own joint transforms. Both hands share one draw call, and distant characters use a simpler mesh. The body layer blends the skin colour at the wrist.

`hands.js` blends gestures with movement. Each digit closes at its own speed. Cylindrical grips use the radius of the handle, while phones, banknotes, sleeves and carried boxes use separate poses. For a fixed object, give `reachFor` the world contact point and grip type. For a portable object, `holdProp` places its origin at the moving palm. A new prop needs its dimensions, contact point and orientation set up. The solver approximates soft contact and can clip during transitions.

Serve `npm run build:static` output on port 3000. Run `node tests/hands-browser.mjs` and `MOBILE=1 node tests/hands-browser.mjs` to test the skinned fingertips, independent rigs, bottle and umbrella clearance, food and drink alignment, moving steering wheels and the market handoff. Run `node tests/hand-studio-browser.mjs` to exercise the touch controls and switch characters and tabs.

## Phase 13.4 fabric, muscle movement and perspiration

[Inspect fabric on the cast](https://lagos-run-ebon.vercel.app/faces/?fabric#tare). Choose **Sprint** for 10–15 seconds and switch between **Skin** and **Outfit**. Sweat builds on the skin before it shows through the shirt. Select **Rest** and **Wind**, then compare Tare’s fitted vest with Kunle’s kaftan. Try **Rain** followed by **Shelter** to watch the wet material cling and gradually dry. Drag to rotate, pause or slow the motion. This viewer runs the game’s character code independently of your save.

The 13 outfits have individual sleeve, waist, hem, stretch and absorption settings in `public/fabric.mjs`. Each actor retains its own momentum, effort and moisture. Damped springs respond to starts, turns, stops, landings and wind. Rain reaches the shoulders first while surface water wets the legs. Umbrellas limit exposure above the waist. The skin, upper garment and lower garment dry at different rates.

`public/fabric-surface.js` packs four bytes per vertex on the original skinned meshes. The shader moves loose areas before skinning and adds folds at the elbows, waist and knees. Muscle definition follows joint bend, load and the phase of each step. Distant actors can skip spring integration. This lightweight approach approximates contact with the body. Extreme poses can still produce clipping because the clothes share the character mesh.

Run `npm test` for motion and moisture checks. Serve the static build on port 3000 and run `node tests/fabric-browser.mjs` and `MOBILE=1 node tests/fabric-browser.mjs` for WebGL checks across the full cast. Run `node tests/fabric-studio-browser.mjs` for the touch controls and layout in both orientations.
