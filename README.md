# Lagos Run

Use Node 24 and run `npm ci`, `npm run prepare:delivery`, then `npm start`. The server listens on port 3000 or PORT. Run `npm test` for unit tests. The Blender gallery is a separate local development tool. Keep the Node server behind authenticated access because it includes development upload endpoints.

For standalone single-player hosting, run `npm run build:static` from a clean checkout and serve dist at the HTTPS origin root with JavaScript MIME types for .mjs. The static version omits phone pairing and crew sessions. Play directly on a phone in landscape or use a keyboard. Saves and diagnostic results are local to the browser and origin.

In gameplay, open Pause → Graphics on mobile or press T and select Graphics settings on desktop. Run the ten-minute test and return to Graphics to download the report.
