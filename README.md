# Kipas Football

An original, playable top-down football game for the browser.

## Play

Open `index.html` in a browser, or start a local server:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Controls

- Move: Arrow keys or WASD
- Sprint: Hold Shift or the on-screen Sprint button
- Switch controlled player: Q or the on-screen Switch button
- Pass: X (hold the on-screen button for a through pass; V on keyboard)
- Shoot: Hold C or the on-screen Shoot button to charge
- Tackle: Z
- Pause: P
- Debug terminal: Backtick (`) or the DBG button; commands: `help`, `status`, `clear`
- Mobile: On-screen joystick and action buttons
- Sound: Music-note button in the top bar

Choose Classic or Golden Goal mode and set the opponent to Easy, Normal, or Hard before kickoff. Classic matches last 30 seconds; Golden Goal ends after the first goal. Animated players, detailed pitch markings, goal nets, and a moving ball seam add visual polish. Goals trigger a celebration banner and sound effects. The game uses the original UF27 crest from `logo.svg` and requires no external dependencies.

Switching cycles through the outfield players. Passing targets the selected teammate when you switch away from the ball carrier; otherwise it looks for a forward option. Sprinting drains the selected player's stamina, which recovers when not sprinting. Teammates support attacks and chase loose balls while the opposing team presses in response to possession.

## Publishing

The repository includes a GitHub Actions workflow for GitHub Pages at
`.github/workflows/pages.yml`.

In the repository settings, open **Pages**, set **Source** to **GitHub Actions**,
and save. Pushes to `main` will then publish the game automatically.