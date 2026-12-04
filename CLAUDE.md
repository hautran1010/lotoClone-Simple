# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A browser-based Vietnamese lô tô (loto) caller: it shuffles 1–90, plays a voice clip per number, and marks the number on a board. Plain static site — HTML, CSS, jQuery 3.5.1 (from Google CDN). No package.json, no build, no linter, no tests. UI text and code comments are in Vietnamese; the user communicates in Vietnamese.

## Commands

- Run locally: `python -m http.server 8000` from the repo root, then open `http://localhost:8000`. Opening `index.html` via `file://` mostly works but some browsers restrict audio/localStorage there.
- Syntax check JS: `node --check assets/js/main.js`
- Headless visual check (Chrome is installed at `C:/Program Files/Google/Chrome/Application/chrome.exe`): `chrome --headless=new --screenshot=<png> --virtual-time-budget=3000 <url>`. Headless Chrome won't autoplay audio, so the call → `ended` → next-number flow must be tested in a real browser.

## Architecture

All logic is in `assets/js/main.js` (single jQuery `$(function(){...})` closure); `index.html` is a shell with an empty `#board` that JS fills with 90 `.cell[data-number]` elements.

- **Game state** is `state = { sequence, current }`: `sequence` is the shuffled 1–90 order for the whole game; `current` is how many numbers have *finished* being called. Called numbers are always derived as `sequence.slice(0, current)` — there is no separate list.
- **Call flow**: `callNumber(n)` sets `#caller` audio src to `assets/audio/<n>.webm` and plays. A number counts as called only on the audio `ended` event (`markCalled` → `current++` → `saveState` → next `callNumber`). This is deliberate: the clips are rhymes that may reveal the number at the end, so display/board/Kinh check must not reveal it earlier.
- **Persistence**: state is saved to `localStorage['loto-state']` after each number; `loadState` only restores a game in progress (0 < current < 90). On restore, `markCalled(n, false)` re-marks cells without animation and the start button becomes "Tiếp tục ván cũ".
- **Buttons**: visibility is computed centrally in `updateButtons()` from `state.current`, `isPlaying`, and whether audio has a src (paused vs. idle). Change button behaviour there rather than toggling buttons in handlers.
- **Kinh! dialog**: native `<dialog>`; opening it pauses the game. `checkTicket` validates 5 distinct numbers against `calledNumbers()`.
- **CSS** (`assets/css/style.css`): Tết theme (đỏ son / vàng kim / kem); colors are CSS variables in `:root` — gold text on red must use `--color-gold-text` (plain `--color-gold` fails contrast). `.called` = permanently red, `.flip-it` = temporary flip/zoom, removed per cell after `HIGHLIGHT_MS`. Playfair Display numbers need `font-variant-numeric: lining-nums`.
- **Decorations**: `.deco` elements in `index.html` (CSS lanterns, `assets/img/hoa-mai.svg` / `hoa-dao.svg` branches, falling `.petal`s) are `aria-hidden`, `pointer-events: none`, z-index 0 under content; all motion is disabled under `prefers-reduced-motion`.

Tunables (`TOTAL_NUMBERS`, `HIGHLIGHT_MS`, `RECENT_COUNT`, `AUDIO_DIR`, `STORAGE_KEY`) are constants at the top of `main.js`. Audio files must stay named `<N>.webm` (1–90).

## Deployment

GitHub Pages via `.github/workflows/pages.yml` (static upload of the repo root, no Jekyll — branch-based Jekyll builds failed for this repo). Every push to `main` deploys; Pages Source must be set to "GitHub Actions". `.nojekyll` is kept for safety. The user commits directly to `main`.

## Roadmap (agreed with the user)

Phase 1 (done): big current number, recent/history, saved progress, Kinh check. Next: Phase 2 — generate printable tickets (tờ dò: 9 columns × 3 rows, 5 numbers per row, column k holds its decade) with a ticket code so Kinh can be checked by code; then on-phone tickets. Phase 3 — online multiplayer rooms (points only, no real money). When Phase 2 starts, consider moving off jQuery to modules (game/ticket/audio/ui) with Vite, and add tests for ticket generation and win checking.
