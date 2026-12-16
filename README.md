# Kipas eFootball

A complete, playable top-down football game for the browser.

## Play

Open `index.html` in a browser, or start a local server:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Controls

- Move: Arrow keys or WASD
- Pass: X
- Shoot: C
- Tackle: Z
- Pause: P
- Debug terminal: Backtick (`) or the DBG button; commands: `help`, `status`, `clear`
- Mobile: On-screen joystick and pass/shoot buttons
- Sound: Music-note button in the top bar

Choose Classic or Golden Goal mode and set the opponent to Easy, Normal, or Hard before kickoff. Classic matches last 30 seconds; Golden Goal ends after the first goal. Animated players, detailed pitch markings, goal nets, and a moving ball seam add visual polish. Goals trigger a celebration banner and sound effects. The game uses the original UF27 crest from `logo.svg` and requires no external dependencies.

## Publishing

The repository includes a GitHub Actions workflow for GitHub Pages at
`.github/workflows/pages.yml`.

In the repository settings, open **Pages**, set **Source** to **GitHub Actions**,
and save. Pushes to `main` will then publish the game automatically.