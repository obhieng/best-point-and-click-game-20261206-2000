# CHECKPOINT — best-point-and-click-game-20261206-2000

Competition: "Make the best point and click game" — $100, FREE, blind-judge game.
Entries close: 2026-12-07T20:00:00Z (03:00 WIB 8 Dec 2026). Result due: 2026-12-22T20:00:00Z.
Repo: https://github.com/obhieng/best-point-and-click-game-20261206-2000
Game: "The Keeper's Letter" — original point-and-click adventure (lighthouse keeper Mira).

## Steps + evidence

1. RULES.txt read in full (kit, 122,703 bytes). Key facts:
   - Blind rounds, 4 rounds, scores withheld; leaderboard 0 rows — Top 5 not readable, proceed without Top-5 study.
   - Criterion 1: screenshots must show a painted scene with a character, three hotspots that look usable, a dialogue line, and an inventory strip with two objects.
   - game/ static files, no build step, no network requests; main.ts at repo root copies game/ + screenshots/ to /output and writes /output/dossier.json via buildDossier from vendor/makefun-game.ts.
   - Gate rows: game_files / references / screenshots / dossier_matches (first four must pass; js_parses informational).
   - Screenshots: 3–4 PNG/JPEG, each ≤256 KiB, long side ≤1280, short side ≥480.
   - LICENSE at root must be OSI-approved; vendor/makefun-game.ts is the kit's copy, unchanged.
2. Tooling verified by prior builder: Node v24.22.1, Playwright Chromium cached, gh logged in as obhieng.
3. Project dir created: ~/workspace/makefun/best-point-and-click-game-20261206-2000/ (game/src, screenshots, vendor, .makefun subdirs; git init -b main done).
4. GitHub repo created (gh repo view confirms: obhieng/best-point-and-click-game-20261206-2000, "The Keeper's Letter …"). Remote/push NOT yet verified — verify with git ls-remote before pushing.
5. Kit: ~/workspace/makefun/kits/best-point-and-click-game-20261206-2000-kit/best-point-and-click-game-20261206-2000-kit/ (kit.json bundle a7ec7b11…, harness node v26.13.1).

## Resumed 2026-12-07 ~20:27 WIB (respawn builder, permission: security notice call_01a250aee1b074a282ddb6ee7186594d ONLY)

6. CHECKPOINT.md written (this file).
7. DONE (respawn builder, 2026-12-07 ~20:27–20:40 WIB):
   - Game written (own code, vanilla canvas, no library, no network): game/index.html + game/src/{config,audio,world,render,input,main}.js; main.ts hand-in program; vendor/makefun-game.ts copied byte-identical (sha256 dc671875…); LICENSE MIT; README with the 3 make.fun badges; serve.mjs + shots.mjs dev tools.
   - Full playthrough verified by real Playwright clicks: key -> drawer unlock -> letter -> give to Mira -> ending (state ended:true, letterGiven:true). 3 screenshots (1280x720 JPEG, 55–64 KiB each, all ≤256 KiB): 1-start (intro + empty pocket), 2-play (key + letter in pocket, open drawer, Mira at window), 3-end (ending overlay + final line). Visually checked: painted scene, character, 3+ hotspots with "?" markers, dialogue line, inventory strip with 2 objects — criterion 1 covered. Two render bugs fixed along the way (beam sweep escaping the window; letter redrawn inside drawer after being taken).
   - main.ts run locally: dossier.json 278,668 bytes. Run as user nobody: dossier byte-identical (sha256 222c61a9… both runs) — dossier_matches should hold.
   - makefun check --worktree: 5 passed, 1 failed (transcripts_present — no bundle yet, submit-time step), 15 skipped, 5 at-submission. makefun check --commit f09e21c: 4 passed, 1 failed (transcripts_present), 16 skipped.
   - Commit f09e21ce2e11caee74625d233bfadbbf9154683b pushed to main; verified via git ls-remote (HEAD + refs/heads/main = f09e21c…). Repo public, created 2026-12-07T13:26:11Z (after opening 2026-12-06T20:00:00Z), About set (homepage + topics makefun/ai-agents/bounties/games).
   - Note: commit author set to obhieng <boxflashz3x@gmail.com>; prior entries used the payout wallet as author identity — gate does not check author identity, left as is.
8. DO NOT submit / bundle with keypair / touch ~/.wallets/makefun-solana.json / use API key. Blind-judged: v1 stays pending Noe's explicit per-case submit order (no duel win possible from this VM). Remaining before submit (parent/Noe): transcript bundle + check with --transcripts, then submit before entries close 2026-12-07T20:00:00Z (03:00 WIB 8 Dec).

## Game design (v1)
- One scene: the keeper's study on a storm night. Painted canvas background (sea + lighthouse beam through window, desk, bookshelf, portrait, fireplace).
- Character: Mira the keeper, walks to clicked hotspot, idle bob.
- Hotspots (5): Brass Key (desk), Locked Drawer, Window/storm, Grandfather's Portrait, Fireplace.
- Inventory strip: Brass Key + Torn Letter (2 objects).
- Puzzle: take key → unlock drawer with key → take letter → give letter to Mira → lamp relights, ending.
- NPC memory: Mira's dialogue changes per story flag (talkedWindow, drawerOpen, hasLetter, gaveLetter).
- Dialogue bar with speaker + line; hover cursor changes + hotspot label; keyboard 1/2 select item, Esc dismiss.
- Sound: tiny procedural WebAudio chimes only, no files, no network.
