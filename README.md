# Kêu Loto — Loto Caller (jQuery)

A simple browser-based **loto number caller**. It draws the numbers 1–90 in random order, plays a recorded voice call for each number, and flips the matching tile on the 90-number board so players can follow along.

No build step and no server code: just HTML, CSS and jQuery.

## Features

- Shuffles all 90 numbers once per game (Fisher–Yates), so no number is called twice.
- Shows the last called number in large type, the 5 numbers before it, a counter ("Đã kêu N/90") and the full call order.
- Saves progress in `localStorage`: reloading the page keeps the game, and **Tiếp tục ván cũ** carries on from where it stopped.
- **Kinh!** pauses the game and opens a ticket check: enter the 5 numbers of the winning row and it confirms the win or lists the numbers not called yet. A number counts as called once its clip has finished playing.
- Plays a Vietnamese voice clip (`assets/audio/<N>.webm`) for each number.
- Highlights each called number on the board with a flip animation; called numbers stay red.
- Calls the next number automatically when the current clip finishes.
- Controls:
  | Button | Meaning | Action |
  |---|---|---|
  | **Bắt đầu** | Start | Begins calling numbers |
  | **Tạm dừng** | Pause | Pauses the current clip |
  | **Tiếp tục** | Continue | Resumes playback |
  | **Kinh!** | Bingo! | Pauses and opens the ticket check |
  | **Chơi lại** | Play again | Asks for confirmation, then discards the saved game and starts a new one |

## Getting started

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd lotoClone-Simple
   ```
2. Serve the folder with any static file server, for example:
   ```bash
   npx serve .
   # or
   python -m http.server 8000
   ```
3. Open the printed URL (e.g. `http://localhost:8000`) and press **Bắt đầu**.

You can also open `index.html` directly in a browser, but some browsers restrict audio playback from `file://` URLs, so a local server is recommended.

> An internet connection is needed on first load: jQuery 3.5.1 and the Open Sans font are loaded from Google's CDN.

## Project structure

```
.
├── index.html            # Page shell: title, control buttons, audio element, empty #board
├── README.md
└── assets/
    ├── css/
    │   └── style.css     # Colors (CSS variables), board grid, flip animation
    ├── js/
    │   └── main.js       # Game logic: builds the board, shuffles, plays audio, handles buttons
    └── audio/
        └── 1.webm … 90.webm   # One voice clip per number
```

## How it works

- `main.js` renders 90 `.cell` elements into `#board`, each with a `data-number` attribute.
- It builds a shuffled sequence of 1–90.
- **Bắt đầu** plays `assets/audio/<N>.webm` for the current number.
- On the audio `ended` event, the matching cell gets the `called` and `flip-it` classes (`flip-it` is removed after 7 seconds), then the next number is played.

## Customizing

- **Voice clips:** replace the files in `assets/audio/`, keeping the `<N>.webm` naming.
- **Colors:** edit the CSS variables at the top of `assets/css/style.css`. The theme is based on [this CodePen](https://codepen.io/hautran1010/pen/bGRGYKE).
- **Highlight duration / recent list size / audio folder:** change `HIGHLIGHT_MS`, `RECENT_COUNT` or `AUDIO_DIR` at the top of `assets/js/main.js`.
