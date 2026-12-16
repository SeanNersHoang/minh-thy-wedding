# Working on this repo

This is Minh & Thy's wedding website (minhthywedding.com), served by GitHub Pages from `main`.

## How the owner wants every change delivered

The owner does not want to click anything. For every change, without asking first:

1. Make the change on a new branch.
2. Open a pull request against `main` (use the REST API: `gh api repos/SeanNersHoang/minh-thy-wedding/pulls ...`).
3. Merge the pull request yourself right away (squash merge via
   `gh api -X PUT repos/SeanNersHoang/minh-thy-wedding/pulls/<n>/merge -f merge_method=squash`).
   If merging is blocked, tell the owner immediately.
4. In your reply, give both:
   - the pull request link, and
   - a preview link for the merged commit:
     `https://raw.githack.com/SeanNersHoang/minh-thy-wedding/<full commit sha>/index.html`
     (add `#schedule` etc. to jump to the section that changed).

No workflow comments on PRs: the owner doesn't want any emails when PRs are opened or merged (the old `pr-preview.yml` bot comment triggered GitHub emails, so it was removed). Don't add PR comments, reviews, @mentions or workflows that post on PRs.

## Notes

- Site content (both English and Vietnamese) lives in `js/data.js`; rendering is in `js/app.js`; styles in `css/styles.css`.
- Keep English and Vietnamese text in sync when changing content.
- All asset paths are relative — keep them that way so the preview links work.

## Hà Giang sunset ride

- `ha-giang.html` + `js/ha-giang.js`: a watch-only 3D film (~2:40) of Minh & Thy riding a motorbike through Hà Giang at sunset. No controls besides pause; the camera directs itself in long 13–20 s shots (the owner wants it slow, no per-scene captions — only the opening title and end card, which follow `?lang=` / the site language).
- Phones held upright get their own framing for every shot (`state.tall`). `ha-giang-preview.html` plays the desktop and phone versions side by side.
- Thy drives the motorbike (she knows how to ride); Minh sits behind her, points at the view and cheers at the end.
- Vietnamese details along the route: locals on Honda Cubs in nón lá, Hmong villagers with baskets, kids who wave, a tea stall with plastic stools, km stones, goats, power poles, banana/bamboo, corn under the eaves, a Lũng Cú-style flag tower.
- Optional rendering upgrades via `?fx=` (comma list or `all`): `light` (baked mountain shadows + AO), `mist` (canyon haze), `smooth` (smooth terrain shading), `glow` (bloom + lens flare, needs the import map in ha-giang.html), `dusk` (sun sinks, stars at the end), `grain`. All are ON by default (owner chose "everything"); `?fx=none` gives the plain look. The preview page has a picker.
- Sound (`js/ha-giang-audio.js`, all synthesised, no files): an original D-major pentatonic score at 76 bpm (đàn tranh-like plucked arpeggios, bamboo-flute-like lead with slides and vibrato, pads, bass, shaker in the middle) that builds through the ride, lands on a big chord + zither glissando when the bike stops, then a slow outro under the end card; plus mountain wind, birds, the motorbike's putt-putt (louder when the camera is close), beep + whoosh for each passing Honda Cub, goats bleating, kids' "yay" when they wave, Minh's cheer. Scheduled from film time, so pause suspends it and replay restarts it. A start screen (▶ Play with sound / Watch without sound) appears only when the browser blocks sound; 🔊/🔇 chip in the top bar. `?sound=0` = silent (the preview page uses it). `window.__ride.soundCues()` lists cue times.
- It replaced the old Saigon scooter game; `game-3d.html` now redirects to it.
- Testing: `ha-giang.html?still=1` stops the clock, then `window.__ride.seek(seconds)` renders one frame (`window.__ride.shots` lists the shot times).

## Our Story film

- `our-story.html` + `js/our-story.js` (camera, sky, storybook map, beat timeline, narration, subtitles, UI) + `js/our-story-chapters.js` (the 15 island dioramas, each with named camera `shots`) + `js/our-story-script.js` (the `SCRIPT`: ~56 fast beats, about 3.5 min, from the MC script's "Life Story Until Now" tab).
- Style (owner's reference: an Instagram story reel): quick 2-5 s beats, typewriter cards on black ("The year is 1996…"), a paper storybook map with pins and a dotted plane route for every move, light-leak cuts between islands, Animal-Crossing-like toon look (`toonify` in engine-3d.js), and real photos as taped polaroids now and then.
- Beat kinds: `card` (typewriter text), `map` (routes between `PLACES`), `scene` (island + shot). Each beat has `say:{en,vi}` and optional `photo`.
- Narration: English browser voice (Web Speech API), EN + VI subtitles. A beat waits for the narrator to finish (max +4 s). `forVoice()` in the script fixes name pronunciation (Thy→Tee, Minh→Ming…). Recorded voice could replace it later. The start screen offers "Play with sound" / "Watch without sound"; `?captions=off` hides subtitles.
- Photos: `assets/story/*.jpg` (900 px, taken from the MC script docx), mostly just the two of them; they are public on the site.
- Testing: `?still=1` + `window.__story.seek(seconds)`; `window.__story.beats()` lists beat times. `ha-giang-preview.html?film=our-story` shows desktop and phone side by side.

## Mini-game rendering

- One look only: Storybook (owner's pick; the old Saigon Sunset look and the arcade's look switch were removed). `getGameStyle()` always returns `'cozy'`, so `isCozy()` is always true and `?style=` is ignored. Sunset-only code paths in engine-3d.js are now unused.
- The Storybook look keeps the polish from the old Sunset look, tuned to suit it: depth haze at 0.85× each game's fog density (was 0.55×) in the pale storybook fog colour, contact shading (GTAO) at 0.72 on computers, bloom 0.24 (threshold 0.95), sharper soft shadows, paper grain, and a soft warm page-edge vignette (`addPaperGrain`).

- `installPostFX` in `js/engine-3d.js` (called by both game shells) adds the Hà Giang film's polish to every mini-game: soft glow (bloom), contact shading (GTAO, computers only) and sharper shadows. Materials get `FX_DISPLAY` defines so colours match the plain render exactly. Pages need the `three/addons/` import map (game.html, playtest.html). `?fx=none` turns it off. See-through things (sprites, points, transparent cards) are hidden during the GTAO pass, otherwise they get a dark box around them.

## No pop-up text in the games (owner's rule: show, don't tell)

- Games start straight away (no start screen, no 3-2-1 countdown); the end screen stays. `showBanner` is a no-op in both shells — don't add floating/pop-up text, in-scene text sprites or words on the control buttons (use arrows/emoji; the button names live in `aria-label`).
- Sound: every game sound is synthesised by `makeSoundKit` in engine-3d.js (Web Audio tones + filtered noise, no files): shared `go`, `finish(win)` jingle at the end of every round, and per game — Timber! `chop`, `whoosh`, `bonk`, `rustle`, `chime`; garden `boing` (leap), `land`/`thud`, `scratch` (digging), `squeak`+`pop` (shoo), `clang`+`clatter` (armour hit), `harvest`, `crunch` (bed wrecked), tank `engine` loop, `boom` (cannon), `crash` (fence), `explosion`, `chitter` (cheering squirrels); His & Hers `swish` + `heart` / `oops`; crossing `step`, `zoom` (bike passing close), `screech`+`honk`+`poof` (hit), `cheer`+`chime` (across); Swing `kick`/`hat`/`clap` groove under the melody, `sparkle`, `cheer` at 10/20/30 combos. Background loops via `shell.fx.loop(name)`: `birds` (Timber!), `yard` (garden), `waves` + gulls (His & Hers), `traffic` + horns (crossing), `crowd` (Swing); loops stop when the round ends. Gains start at 0 before each envelope (otherwise every sound starts with a click).
- Feedback comes from `installShellFx` (engine-3d.js, exposed as `shell.fx`): sounds (`go, bonk, chime(level), thud, ting, drum, cheer, honk, sparkle, miss, poof`), `setIcon(emoji, level)` / `pulseIcon(emoji)` next to the score, `flash(color)`, `tint(color)`, `shake(ms)`; plus `makeDizzyStars()`.
- Timber!: bonk = dizzy stars + wobble + bonk sound; streak = axe glows orange (2x) / bright (3x), sparks, 🔥 icon grows, rising chime. Garden: first armored = heavy landing, shield glint, ting, 🛡️ icon; army = war drums, dust cloud behind the house, orange tint; horde = drums + cheering. Crossing: traffic lights by the kerb go green → yellow → blinking red with honks; hit = honk, smoke, spin, then dazed at the curb; across = confetti over GEM Center, happy jumps, cheer. Swing: perfect = big gold sparkle + popping star; good = small white sparkle; miss = ring flashes grey and wobbles; streak = rings glow brighter.

## Timber! axe swing (both versions)

- `makeAxeSwing(lumber, axePivot, body)` in js/games-3d-adventures.js: wind-up (axe back over the shoulder, lean back, crouch) → strike (eased-in whip down into the trunk, body twists/leans in, white swoosh arc `trail`) → impact callback (trunk shudders: v1 `treeGroup`, v2 the current tree's logs; tiny camera shake) → recoil (bounce off the wood, settle). Tapping during a swing skips most of the wind-up so it never lags behind fast taps.

## Minh's mood in Timber! (both versions)

- `makeMinhMood(chibi, axe, opts)` in js/games-3d-adventures.js. Minh gets happier the more logs he chops: 0–5 a slight closed smile, 6–13 a bigger smile, 14–21 an open smile, 22–29 a big grin with teeth and sparkles popping around his head. A bonk shows a frown for 0.7 s. At `TRANSFORM_AT` = 30 logs he transforms (flash, burst, shake, chime + cheer; the axe stops following the streak glow).
- **Chosen look: `berserk`** (owner: "berserk yes that's right"). It's the default in both versions; the others stay available via `?tf=` only for comparison.
- Berserk builds up in phases (owner: "the transformation seems a bit sudden", then "let the first phase be nonchalant, so shift everything right a bit"), driven by `RAMP_AT` = [26, 28, 30, 32, 42] in makeMinhMood (the berserk rig `buildRig`/`updateRig` is built hidden at the start and eased toward each phase's targets in `PHASES`): faces 0–5 nonchalant (flat "-_-" eyes and a flat mouth), 6–10 slight smile, 11–15 smile, 16–20 open smile, 21–25 big grin + sparkles; **26** a twitch (first wisp of steam from his ears, faint flush, occasional twitch, `ting`); **28** losing it (manic grin replaces his mouth, brows half-slanted, first hair spikes, `drum`); **30** about to blow (eyes snap open and glow with a flicker, brows fully angry, more hair, the aura flickers on and off, the axe starts glowing red — streak glow off — heartbeat double `drum`, small jolt); **32** BERSERK: a 0.8 s charge-up (shaking, hair shoots up with overshoot, aura swells, whoosh + rising drums) and then the transform moment (flash, chips, giggle, orange tint); **42** overdrive (taller red aura, stronger steam, white-hot axe, embers, `boom`, orange flash + stronger tint). The game reacts through `opts.onStage(stage)` (`rageStage` in both games). Other `?tf=` looks still transform instantly at 30.
- Demon phases after overdrive (owner: "he'll turn into a demon with wings and use his claws instead to chop the wood"); `RAMP_AT` is now [26, 28, 30, 32, 42, 48, 54, 62]: **48** possessed (horns push up through his hair and a tail grows, skin and shirt redden — materials cloned per chibi — eyes turn red, crimson aura, `drum` + `boom`, red tint); **54** DEMON (bat wings burst open from his back and beat, he flings the axe spinning into the forest and chops with a clawed hand on the swing pivot (`rig.claw`, `mood.claws`): the swoosh becomes three red claw marks and the chop sound becomes `swish` + `crunch`; dark red flash, `explosion` + `cackle`, deeper tint); **62** inferno (he hovers on faster wingbeats via `chibi.userData.lift`, read by the swing, flames lick around his feet, more embers, orange flash, `boom` + `cackle`, the reddest tint).
- Unstoppable (owner: "when he went berserk, nothing can stop him. Even the branches, they'll break when they get to him"): once transformed (`mood.unstoppable`), a branch that would bonk him snaps off instead (`smashBranch` in both games: branch parts are tagged `userData.branchPart`, detached and flung away with leaves and chips, `crash` + `rustle`, a jolt, +25), and he keeps chopping without a stun.
- Manic looks (owner: "manic is the right word"). Still Minh, just far too happy: `manicFace()` hides his happy eyes/mouth and adds an ear-to-ear grin with two rows of teeth; `frenzy` wide eyes with jittering pinprick pupils, raised brows, hair on end (`frazzle`), sweat drops, ghost afterimage axes; `spiral` spinning spiral eyes, tongue out, a whirlwind of sawdust, ghost axes; `unhinged` one huge eye and one squint, crooked brows, head twitches (`chibi.userData.twitch`, read by the swing), sweat, a red heartbeat pulse at the screen edge; `berserk` glowing white eyes, angry brows, red flush, steam from his ears and head, twitches, a hot aura and orange tint. Transform moment: white flash, jolt, chip burst, chime and a manic `giggle` (new in makeSoundKit).
- Evil looks (owner asked for "something more evil" first): `demon` Demon Lumberjack (horns, tail, reddish skin, fire aura, embers, black axe with a red-hot edge), `darklord` Dark Lord (hooded purple-black cloak, ghostly skin, green eyes, purple wisps, reaper blade), `chainsaw` Chainsaw Maniac (wild hair, red goggles, red flannel, a rattling chainsaw + `engine` loop), `vampire` Count Minh (pale skin, widow's peak, red-lined cape and collar, bats). Each gets `evilFace()` (angry brows, glowing eye slits, fanged zigzag grin; no frown on bonks) and the evil turn: dark red flash, lasting gloomy tint, dimmer reddish lights and fog, thunder (`boom` + `drum`) and a cartoon villain `cackle` (new in makeSoundKit).
- The earlier friendly looks still work with `?tf=`: `golden` Super Lumberjack (spiky glowing gold hair, gold aura + sparks, gold axe), `bunyan` Paul Bunyan (1.32× bigger, red flannel, beard, toque, giant double-bit axe, Babe the blue ox trotting behind), `forest` Forest Guardian (branch antlers with leaves, mossy cape, green aura, orbiting leaves, crystal axe), `groom` Groom Mode (tuxedo, bow tie, rose, gold axe with a ribbon, orbiting hearts). Test hooks with `?debug=1`: `window.__timber1.mood(n)` / `.transform(kind)` (v1), `window.__timber2.mood(n)` / `.transform(kind)` (v2).

## Timber! (tree to tree) — the default version

- Owner: "use the v2 version as the default, store v1 as a legacy and put it away on the admin page". `runWoodChop3DV2` in js/games-3d-adventures.js is now Timber!: the arcade tile `woodChop3d` runs it (old `?game=woodChop3dV2` links still work). The original single-tree game (`runWoodChop3D`) is legacy: `?game=woodChop3dLegacy`, linked only from the admin pages (admin/index.html and admin-cb5d9a.html), not in the arcade or its Next Game cycle.
- Fell a tree, then Minh runs down the trail to the next one (trees every 8.5 along x; the camera, sun/shadows and far mountains follow). When the last log is cut the crown topples back into the forest (crash, dust, leaves, shake) and Minh sets off 0.32 s later; taps are ignored while he runs. Every tree is a different kind and harder: birch (6 logs) → pine (8) → oak (9) → autumn maple (10) → redwood (12) → giant sequoia (14), then redwood/sequoia alternating with +2 logs each. Branch chance 0.32 + 0.08/tree (max 0.8), same-side repeats more likely, and from the 3rd tree knots (dark burls) that take two chops. First two logs of every tree are branch-free; never opposite branches back to back. Scoring: 25/log × streak (2x at 8, 3x at 16), +100 × tree number per tree felled, −50 per bonk. 22 s round. HUD stat = trees felled (🌲). Test hook: `?debug=1` → `window.__timber2.state()` / `.auto()`.

## Game names (owner's picks)

- Timber! (wood chopper), Thy's Garden Defense (garden vs. squirrels), His & Hers (flowers for Thy / chocolate for Minh), Rush Hour Crossing / Qua Đường Giờ Cao Điểm (street crossing), Swing Into It / Nhảy Swing Thôi! (dance rhythm). No "3D" in names.

## His & Hers

- Backdrop (owner's pick): a Crissy Field picnic: lawn, a strip of sand, the bay, sailboats, windswept cypresses, gingham picnic cloth, and the Golden Gate Bridge big and close (`addGoldenGate` / `ggVariant` in js/games-3d-romance.js). No terrace, railing, string lights or lanterns.
- Buttons read "⬅️ Thy" and "Minh ➡️" (owner's pick; the only words allowed on game buttons, since the names are the same in both languages).
- Other designs kept for comparison via `?gg=classic` (straight-on bridge, terracotta terrace), `postcard` (diagonal view, SF skyline, pale stone terrace), `fog` (towers above a sea of fog). Non-classic water keeps its blue in the cozy look (`userData.cozy`).

## Garden game (Thy's Garden Defense)

- 36 s round (was 20) with a ramp over the whole round: plain squirrels only at first (one every ~3 s → 1.2 s); at 13 s the first armored scout ("An armored squirrel! Tap it 3×!"); armored ones then come more and more often (every ~4 s → 0.35 s); at 24 s "Here comes the squirrel army!" (plain squirrels stop); with 5 s left "They just keep coming!", two at a time, and once every bed is taken extra squirrels pile up cheering on the back fence (`spawnCheerer`, can't be tapped). It's meant to feel hopeless at the end. Squirrels speed up and armored ones dig faster as the round goes on.
- A ripe plant that a squirrel is coming for (any state but fleeing/victory) doesn't auto-harvest: it trembles and waits until the squirrel is shooed, then gets picked. (Before, plants ripened during the long approach and vanished right as the squirrel arrived.)
- Every squirrel starts far back by the house (`approach`), scurries to the back fence, leaps over it in an arc (`leap`), lands with a squash and runs for a bed.
- The ending: with 11 s left a squirrel tank (olive, tracks, turret with a squirrel commander in a helmet, acorn emblems) rolls out from behind the house, smashes a gap through the back fence (`backPickets` / `railBits` fly off via `knockOff`), then drives slowly down the middle column flattening those beds (squashed, can't regrow). It takes `TANK_HP` = 100 taps to destroy: a wordless health bar over it (green → yellow → red), the paint scorches darker (`scorchTank`, works in both looks), the emblems fly off at 75, the barrel bends at 50, wheels fly off at 25, it smokes and then burns, and the commander panics. At 0 it explodes (flash, shake, turret flies off, burnt wreck) and every squirrel runs away; no more come. Destroying it = "Garden Saved!" (+500); otherwise "The Squirrels Win!" ("They brought a tank!"). Test hook: `?debug=1` then `window.__garden.hitTank(n)`.
- Each armored squirrel takes 3 taps: the shield flies off, then the helmet/plume/breastplate, then the plain squirrel runs. Hits stun, squash and knock it back. The game clock follows animation time (`playTime`) so slow phones stay fair.

- Plants grow in natural stages (`buildPlant` returns `update(g)`, g 0→1): seedling leaves, stem lengthening, leaves unfurling at their nodes as the stem passes them, a bud that faces the sky and turns to the camera as the petals open; tomatoes appear green and ripen red; carrot tops swell out of the soil; lettuce is an open rosette (dark outer leaves → light inner → pale heart). Test hook: `?debug=1` then `window.__garden.show(kind, [9 growth values])`.
- Phones held upright (`TALL`): columns closer (2.15) and rows further apart (3.45), a higher camera whose FOV is fitted each frame so the 3 columns fill the width, plants 1.2x, bigger squirrel hit spheres, and tapping the bed a squirrel is raiding also counts as a hit.

## Crossing game (Rush Hour Crossing)

- Progressively harder: `difficulty` goes 0→1 over the round (+0.15 per crossing). Traffic speed goes from 0.62x to 1.5x, and extra bikes/cars (bike lanes 2→5, car lanes 1→3) drive in from off-screen. Banners at 0.4 ("Rush hour is building!") and 0.8 ("Peak rush hour!"). No pickups (the iced coffee was removed so players focus). Getting hit by any vehicle sends the player back to the starting curb (no point penalty; rows already walked that pass don't score again). Reception `par` is 800.
- Setting (owner's reference photo: an old Saigon apartment street): `buildAlleyBackdrop` in js/games-3d-pack.js, static parts batched into one mesh per colour via `makeBatcher`. Weathered chung cư blocks on the left, right and far side (`facade()`: balconies with coloured railings, some caged, laundry, AC units, pot plants and pink bougainvillea, corrugated/tarp awnings, stains, drain pipes, rooftop water tanks), ground-floor shops with awnings and signs, passages through the side blocks where the lanes run (vehicles wrap at `LANE_END` inside them), sagging wire bundles, string lights and a laundry line overhead, motorbikes parked along the walls, a coffee umbrella with plastic stools, a bánh mì cart, a clothes rack, potted trees, a pale daytime sky with towers behind. The finish is a flower gate (cổng hoa) with a red carpet at GEM Center's door (no Minh & Thy figures there: the owner removed the dancing couple). Traffic is `makeAlleyVehicle`: Honda Cubs/scooters (helmets or nón lá, passengers, delivery boxes, flower baskets) and xe ba gác cargo tricycles in the busy lanes. The player is a wedding guest in a green suit (not Minh). Everything stays outside the walking lane and traffic lanes.
- Smoggy street haze (owner: "like smoke, that's how Vietnamese streets are"): fog density 0.032 in a warm grey (`scene.userData.cozyFog = 0xd9d2c4`, which `cozifyScene` uses instead of the storybook mint), every vehicle puffs exhaust from its tailpipe (`makeStreetSmoke`: a pool of soft sprites, thicker as rush hour builds, bigger for the xe ba gác) and 18 low banks of smog drift slowly along the street.

## Dance game (Swing Into It)

- Every setting has a floor (guests used to float in the cozy look, which swaps the night sky for a pale one). Setting: `ballroom` is the default (owner's pick); others via `?dance=` for comparison: `classic` (night sky, wood floor, emerald runway, string lights + lanterns). `ballroom` = (parquet, cream walls, gold pilasters, tall windows, chandeliers, flower wall), `garden` (lawn, fairy-lit trees, hedges, plank runway, flower pergola), `swing` (1940s club: red velvet curtains, checkerboard runway, globe pendants, big band on an art-deco bandstand). `buildDanceSetting` / `runwayMaterial` in js/games-3d-pack.js.
- Crowd: random (seeded) mix of men and women in both rows, each with own outfit/colours/hair. Guest chibis support `outfit` (dress | gown | aodai with cream trousers / shirt | suit with tie | suspenders with bow tie), `hairStyle` (long | bob | bun | ponytail / short | crop | quiff), `hair`, `skin`, `accent`, `sweep`, `glasses`, `flower` (makeChibi in engine-3d.js; defaults unchanged for other scenes).

## Reception game (hidden until Dec 26, 2026)

- `game.html` (guest phones), `host.html` (projector: QR + live leaderboard), `js/game.js`, `js/host.js`, `js/live-sync.js` (Firebase Realtime DB, falls back to local multi-tab mode), `js/games-3d-pack.js` (the 2 show mini-games, EN/VI text via `ctx.lang`).
- Self-paced: each guest starts their own ~5 min run (12 questions + 2 x 20s mini-games); score = accuracy + speed. Rooms starting with `TEST` are practice rooms (replays allowed).
- The navbar "Games" link appears automatically from Dec 26 (Vietnam time); preview with `index.html?showgames=1`.
- Private admin page (not linked, noindex): `admin-cb5d9a.html` — hosting links, test play, room manager, high scores.
