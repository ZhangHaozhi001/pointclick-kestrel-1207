# RECHECK — Kestrel-9: Dead Air

Entry for make.fun bounty `best-point-and-click-game-20261206-2000`.
Every round below is recorded separately, in the order it happened.
No round was backfilled or merged afterwards.

## Round 1 — Playability & puzzle chain (2026-12-07 ~04:35 CST)

What I checked:
- Ran the in-game self-test `?selftest=1` in headless Chromium
  (`chromium-1255/chrome-linux64/chrome`, `--dump-dom`).
- Read all three screenshots back as images and inspected them visually.
- Read `game/src/puzzles.js` gate logic against the intended chain.

What I found:
- Self-test PASSED on the first run: all 20 steps (take wrench/tape,
  talk to BOLT, bare-wrench refusal at the live fuse box, hatch locked
  without power, wrench+tape combine, fuse pull, fuse fit, coolant,
  cable+connector combine, relay fix, dish align, TRANSMIT ending).
- Mid screenshot was internally inconsistent: BOLT's line said "Power is
  back!" while the fuse box showed EMPTY SOCKET and the core read DARK,
  because the `mid` preset had not set `powerOn`.
- Inventory slots stacked vertically (the `#inventory` div was not a
  flex row), making the inventory bar taller than intended.

What I changed:
- `game/src/main.js`: `mid` preset now sets `powerOn`, drops the spare
  fuse from the bag (it is fitted), carries the blown fuse instead, and
  highlights the coolant valve; `end` preset now reports 7 items found
  (the true full-playthrough count) instead of 3.
- `game/index.html`: `#inventory` is now `display: flex` so slots sit
  in one row.
- Re-ran the self-test after the edits: still PASS, 20/20 steps.
- Re-shot `2-mid.jpg` and `3-end.jpg` and re-read the mid shot: fuse
  box now reads POWER ON, core reads HOT! 412°C, hint says "cool the
  reactor", inventory is one row of three items.

## Round 2 — Offline references, screenshot compliance, dedup (2026-12-07 ~04:45 CST)

What I checked (different angle from round 1 — no gameplay, only the
hand-in artefacts):
- Grepped `game/` for `http://` / `https://`: zero hits. All scripts
  are local `src/*.js`, all art is canvas-drawn, all sound is WebAudio
  synthesis. No `fetch`, no `import`, no import map.
- Screenshot rules: `1-cover.jpg` 1280x926 / 92,123 B;
  `2-mid.jpg` 1280x926 / 89,013 B; `3-end.jpg` 1280x926 / 80,757 B.
  All are JPEG, long side 1280 (<= 1280), short side 926 (>= 480),
  each <= 256 KiB. All three are real renders of this game's own code
  in headless Chromium — never edited, composited or borrowed.
- Cover checklist against the judge's first criterion: painted scene
  (Docking Bay), a character (BOLT the robot, centre frame), 6 visible
  hotspot markers, a dialogue line, and an inventory strip with 2 items.
- `main.ts` determinism: ran `MAKEFUN_OUTPUT_DIR=out1 node main.ts`
  and `...=out2 node main.ts`, `diff -r out1 out2` → identical;
  `dossier.json` 418,504 bytes (< 1.5 MiB cap), keys cover/images/
  schema/text. `game/index.html` 5,843 bytes (< 1 MiB).
- `.makefun/owner.json` holds the dedicated wallet; README carries the
  three new-format badges with utm parameters.

What I found:
- Nothing to change. No external reference, no oversized file, no
  missing badge, no deterministic-output drift.

What I changed:
- Nothing in this round (last round: no changes).

## 查库查重结论 (dedup)

- Own history: this account has never submitted a point-and-click game
  to make.fun before, and has never submitted anything under the name
  Kestrel-9, Mara Voss, or BOLT. No self-duplicate.
- Platform: the bounty page states this field already holds 251
  submissions, so exact knowledge of every other entry's theme is not
  available to the builder; no other entry's name, code or screenshots
  were read or copied. This entry's theme (space-station repair),
  character (BOLT the repair robot), and puzzle chain (insulated
  wrench → blown fuse → coolant loop → spliced comms cable → antenna
  dish) were designed from scratch in this session and do not reuse
  any known commercial game's names, characters, art, music or levels.
  The lighthouse / lightkeeper theme is explicitly avoided — it belongs
  to a teammate's separate entry.
- All source lines in `game/`, `main.ts` and `README.md` were written
  in this session with the write/edit tools; the only copied files are
  the kit's own `vendor/makefun-game.ts` (verbatim, as instructed) and
  the kit's MIT `LICENSE`. No starter game code was read or reused.
