# Kestrel-9: Dead Air

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ZhangHaozhi001/pointclick-kestrel-1207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ZhangHaozhi001/pointclick-kestrel-1207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point & click adventure for the
[make.fun bounty “Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
Pure front-end, zero network requests, runs offline in any desktop browser.

## The story

You are **Mara Voss**, engineer of station **Kestrel-9**. A micrometeorite
storm has knocked out the power, the coolant loop and the comms relay.
With only **BOLT**, a round little repair robot, for company, you have one
shift to bring the station back to life — and call home before the air
runs thin.

## How to play

- **Click** the glowing markers: look at things, take things, talk to BOLT.
- **Inventory:** click an item to select it, then click something in the
  scene to use it. Click a second item to **combine** two items.
- **Double-click** an inventory item to examine it.
- **Your goal:** restore power, cool the reactor, fix the comms relay,
  align the antenna dish, and press TRANSMIT.

### The puzzle chain

1. Docking Bay: take the **wrench** and the **duct tape**, talk to BOLT.
2. Combine wrench + tape into an **insulated wrench** — the fuse box is live.
3. Reactor Bay: pull the **blown fuse**, fit the **spare fuse**, cool the
   reactor with the **coolant cell**. Power unlocks the command deck.
4. Command Deck: combine the **frayed cable** with the **connector**,
   plug the **patched cable** into the relay, align the dish with a wrench.
5. Press **TRANSMIT** — and watch the ending screen with your time and
   click count.

Three scenes, one NPC whose lines change as you progress, clue panels
that tell you the station's real status, and a hint line that always
says what to do next — so you are never stuck without a lead.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
```

Screenshot presets (deterministic states for the three screenshots):

- `?shot=cover` — Docking Bay, BOLT talking, wrench and tape in hand
- `?shot=mid` — Reactor Bay, power restored, reactor still hot
- `?shot=end` — the ending screen on the Command Deck

`?selftest=1` runs an automated playthrough of the whole puzzle chain
through the real click handlers and prints `SELFTEST PASS` / `FAIL`
into the page.

## Sound

All sound effects are synthesized with the Web Audio API — no audio
files. Toggle with the **Sound** button.

## Tech

- Canvas 2D scenes, hand-drawn in code — no images, no libraries.
- Split into single-purpose files: `state`, `scenes`, `inventory`,
  `dialogue`, `puzzles`, `render`, `audio`, `main`.
- `main.ts` (repo root) copies `game/` and `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` with
  make.fun's `vendor/makefun-game.ts`. Two runs are byte-identical.

## License

MIT — see [LICENSE](LICENSE). All art, names, story and code are
original, made for this bounty.
