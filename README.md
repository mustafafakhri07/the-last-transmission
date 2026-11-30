# THE LAST TRANSMISSION — haX.baby 404 Hackathon (Haunted World)

A missing page that is an abandoned shortwave station. Tune the receiver to **40.4 MHz**, recover the transmission, look under the red switch.

## Run
Requires Node 18+. No dependencies, nothing to install.
```
npm start      # http://localhost:3000 (set PORT to change)
npm test       # with the server running: checks status codes
```
## How the real 404 works
`server.js` serves `/` with **200**, files under `/assets/` with 200, and answers every other path with the same HTML and a genuine **HTTP 404** (no redirect to /404). Assets use absolute paths so deeply nested missing URLs still load CSS/JS. The lost pathname comes from `location.pathname` and is inserted with `textContent`.
```
curl -I localhost:3000/                 # 200
curl -I localhost:3000/ghost            # 404
curl -I localhost:3000/deep/lost/page   # 404
```
## Features
Slider/knob/keyboard/touch tuning (39.0–42.0 MHz, step 0.1), signal bars + VU + glow clues, discovery sequence, typewriter transcript with waveform and replay, red-switch compartment with copyable `HOME-404`, operator's log, localStorage guestbook (3–140 chars), Konami code, opt-in WebAudio ambience (off by default), reduced-motion support, RETURN HOME + Back (falls back to `/`).

## Deployment
Any Node host (Render, Railway, Fly.io, VPS): start command `npm start`; honours `PORT`. Static-only hosts can't return real 404s for arbitrary paths.

## AI tool disclosure
Designed and written with Claude (Anthropic) from the hackathon brief. The team should review everything before submitting.

## Credits
No third-party libraries, fonts, images or audio. Visuals are CSS/SVG/Canvas, sound is synthesized with Web Audio, fonts are system stacks.

## Not yet tested
Real-browser checks (console errors, 360px layout, keyboard/touch flow, screen reader) were not run.
