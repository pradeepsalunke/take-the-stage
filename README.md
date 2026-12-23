# Take the Stage

A concept redesign of [interactup.in](https://interactup.in) for the InteractUp Nexus National Hackathon, Round 1. It is not the official InteractUp website.

InteractUp is a public speaking community, so the site is a theatre, drawn as an architect's white scale model. You stand at the mic in front of 6,000 empty seats, one for each member, in 45 blocks that stand for the campuses. Speak and they fill up.

## What is inside

| Page | What it does |
|---|---|
| `index.html` | 3D theatre driven by your voice, four visitor journeys, live competitions, circle matcher |
| `arena.html` | Timed speaking practice (impromptu, turncoat, pitch) in front of a crowd that reacts, with a report on pace, pauses and fillers |
| `chapter.html` | Twelve-week chapter plan for colleges, ready for WhatsApp or PDF |
| `brief.html` | Project brief and job size calculator for companies |

## Run it

```bash
npm install
npm run dev      # local site
npm test         # unit tests for speech analysis and planning
SITE_URL=https://your-address/ npm run build    # static files in dist/
npx impeccable detect http://localhost:5173    # design check, while npm run dev is running
```

The design rules live in [DESIGN.md](DESIGN.md), based on the visual language of [impeccable.style](https://impeccable.style).

## How it works

- Vite, plain JavaScript and Three.js. No framework and no backend.
- The crowd is instanced geometry with custom shaders. Loudness is kept as a short history, so sound travels outwards through the rows.
- Loudness is measured on the device. Word counts use the browser's speech recognition, which may send audio to the browser maker's service. Visitors can turn the transcript off.
- Rehearsal history stays in the visitor's own browser.
- Works without a microphone, without WebGL and with reduced motion.

Facts and links come from interactup.in, read on 23 December 2026. Built with Claude Code (Claude Opus 5.6).
