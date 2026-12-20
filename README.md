# Lagos Run

Use Node 24 and run `npm ci`, `npm run prepare:delivery`, then `npm start`. The server listens on port 3000 or PORT. Run `npm test` for unit tests. The Blender gallery is a separate local development tool. Keep the Node server behind authenticated access because it includes development upload endpoints.

For standalone single-player hosting, run `npm run build:static` from a clean checkout and serve dist at the HTTPS origin root with JavaScript MIME types for .mjs. The static version omits phone pairing and crew sessions. Play directly on a phone in landscape or use a keyboard. Saves and diagnostic results are local to the browser and origin.

In gameplay, open Pause → Graphics on mobile or press T and select Graphics settings on desktop. Run the ten-minute test and return to Graphics to download the report.

## Offline play

On the HTTPS single-player site, choose **Play offline → Download game** before entering the city. Use Wi-Fi and keep the tab open until **Offline ready** appears. The complete pack takes about 150 MB plus browser overhead. Resume an interrupted download on the same device. Open the same address or installed app in the same browser profile to play. If your phone separates home-screen storage, download from the installed app.

The service worker uses the last fully verified pack when a navigation cannot reach the server. A new build offers an update and keeps the old copy until the replacement is ready. Allow room for both copies during updates. **Offline ready → Remove download** clears game assets without deleting saves. Clearing browser data can delete both. Browser storage eviction may require a fresh download. No offline multiplayer is included.

To verify from a clean static build, serve dist on localhost port 3033 and run `node tests/offline-browser.mjs`. The test pauses and resumes the pack, closes the page, disconnects Chromium, starts the game in a new tab, travels between districts and checks an audio range request.
