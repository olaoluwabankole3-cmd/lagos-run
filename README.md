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
