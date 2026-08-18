# OKO Bills — desktop demo

A clean, Apple-style bill tracker that runs entirely in your browser. No install,
no server, no accounts. Sounds are synthesized live with the Web Audio API, so
there are **no audio files to download**.

## How to run (Windows PC)

**Easiest way:**
1. Open the `OKO_BillTracker` folder.
2. Double-click **`index.html`**.
3. It opens in your default browser (Chrome/Edge recommended). That's it.

> The first click anywhere on the page "unlocks" audio — that's a browser rule,
> not a bug. After that, the cha-ching plays every time you mark a bill paid.

**Optional — run it as a little local server** (nicer for some browsers):
```powershell
cd C:\Users\pc\.openclaw\workspace\OKO_BillTracker
python -m http.server 8000
```
Then open http://localhost:8000 in your browser.

## What you can do

| Action | How |
| --- | --- |
| **Mark a bill paid** | Click the round ✓ toggle on the card. Plays a *cha-ching* and darkens + strikes the text (still readable). |
| **Undo / rewind to unpaid** | Click the ↺ button (top-left of a paid card), or click the ✓ toggle again. |
| **Rename a bill** | Double-click the bill name, type, press **Enter** (Esc cancels). |
| **Add a bill** | Top-right **+ Add bill** — asks for name, due date, amount. |
| **Delete a bill** | Hover a card, click the **×** (top-right). |
| **Switch theme** | Top-right **Theme** dropdown: Light, Dark, Graphite, Mint, **Cabin** (mountain-photo background, frosted-glass cards), and **OKO (animated)** with a small pulsing corner eye mark. |
| **Keyboard** | Tab to a card, press **Space/Enter** to toggle paid. |
| **Bill icons** | Each bill gets a distinct, vibrant animated icon based on its category (house, car, phone, etc.). |
| **Due-date highlight** | Cards glow amber ("due soon") or red ("urgent") based on real days-until-due; clears automatically once paid. |
| **Confetti** | Marking a bill paid also fires a colorful confetti burst, plus a sound matched to that bill's category (doorbell for rent, engine blip for the car, etc). |
| **Payday bar** | Bottom bar counts down to the next payday (recurring Wednesdays, 7:00 PM) with a fill that tracks progress through the pay week. |

Everything (bills + chosen theme) is saved automatically in the browser's
`localStorage`, so it survives reloads.

## File layout (clean & modular)

```
OKO_BillTracker/
├── index.html   # markup + card template + OKO backdrop SVG
├── styles.css   # all themes as CSS variable blocks — add a theme = add one block
├── audio.js     # window.OKOAudio — synthesized cha-ching (Web Audio API)
└── app.js       # Store (state) + render + event wiring
```

## Extending it

- **New theme:** add a `[data-theme="yourname"] { --bg: ...; --accent: ...; }`
  block in `styles.css`, then add one `<option>` in `index.html`. No JS changes.
- **Different sound:** edit `chaChing()` in `audio.js` (frequencies/decay), or
  swap in an `<audio>` element — the rest of the app just calls
  `window.OKOAudio.chaChing()`.
- **Persist to a file / phone later:** `Store` in `app.js` is the single source
  of truth. Replace `localStorage` in `save()`/`load()` with your own backend
  and nothing else has to change.

## Notes

- Pure front-end demo — safe to run offline. Nothing is sent anywhere.
- Respects the OS "reduce motion" setting (the OKO animation calms down).
- Seeded with example bills on first run; delete or rename them freely.
