# Marina Pixel Streaming pilot

The owner-only browser preview is served at `/unreal`. With cloud services absent, it shows the marina render, links to the playable browser build, and uses scripted text for Kemi.

## GPU stream

1. Set up an authorized AWS GPU machine with a supported NVIDIA driver and a matching Unreal Engine and Pixel Streaming Infrastructure release. Open the marina asset pack in Unreal, build the first playable level, and package it for the GPU host's operating system.
2. Enable Pixel Streaming 2 in the Unreal project. Start the matching Epic signalling server with its player frontend. Unreal connects to its streamer endpoint, for example `-PixelStreamingURL=ws://127.0.0.1:8888` when the signaller uses that port on the same machine.
3. Serve the Epic player over authenticated HTTPS and enable framing by the Lagos Run site. Ensure its WebSocket uses WSS externally. Set `PIXEL_STREAM_URL` on the web service to that player URL. Test keyboard and touch control on a real connection. Add TURN when the network tests show a relay is required.
4. Restrict this pilot to a single authorized playtester at a time. The current wrapper has no session allocator. Use a private authenticated ingress for the web service and the Epic player before enabling any paid provider.

## Kemi dialogue

Package `npc-lambda.mjs` and `dialogue.mjs` at the Lambda bundle root with the Polly and Secrets Manager AWS SDK dependencies from this project. Use a supported Node.js Lambda runtime and set its handler to `npc-lambda.handler`. This function is invoked through AWS IAM. It needs no public Function URL.

Set `OPENAI_SECRET_ID` to a Secrets Manager secret containing only the OpenAI API key, `OPENAI_MODEL` to an enabled Responses API model, and `POLLY_VOICE_ID` to a voice supported by the chosen region and engine. `POLLY_ENGINE` defaults to `neural`. Give the Lambda role read access to that one secret and permission to synthesize speech. If the secret uses a customer-managed KMS key, grant decrypt access for that key. Allow outbound HTTPS to OpenAI.

Set `NPC_LAMBDA_NAME` on the web service and grant its role `lambda:InvokeFunction` for that function. Use the standard AWS region configuration. The browser only calls the web service. Start with one GPU session, one typed dialogue turn at a time, and a test budget before expanding access.

For the initial acceptance pass, open the preview on a real phone, verify video and input through the marina drive, and submit a question to Kemi. Record input latency, stream bitrate, connection stalls, and the time to speech from the intended player network. Verify that the browser receives no provider credentials. Shut down the GPU host when the scheduled test finishes.

- Epic Pixel Streaming Infrastructure: https://github.com/EpicGamesExt/PixelStreamingInfrastructure
- Epic Pixel Streaming documentation: https://dev.epicgames.com/documentation/en-us/unreal-engine/pixel-streaming-in-unreal-engine
