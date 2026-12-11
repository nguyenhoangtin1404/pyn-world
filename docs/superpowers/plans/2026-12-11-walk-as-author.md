# Walk as the Author Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The stroll avatar is the author (the laptop-carrying figure on the NGHINH PHONG square) in every world; in a world with the author, they step out to stroll and their standing figure is hidden until the stroll ends.

**Architecture:** One `authorPerson()` builds the author's `Person` from a fixed rng (NGHINH PHONG's `host` stream), used by both `features/host.js` and the stroll. `Walker` accepts a ready-made `Person`. `src/app/walk.js` builds its avatar from it, hides `world.host.group` on enter and shows it on exit, and starts at the author's spot facing where they face.

**Tech Stack:** Three.js r186, Vite, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-walk-as-author-design.md`

## Global Constraints

- Golden (`tests/e2e/golden/*.json`, `*.png`) must not change for any world; never run `--update-snapshots`.
- Stroll code uses no world rng stream (a fresh `mulberry32` only).
- Hide the author with `host.group.visible = false` (src/app/host.js already ignores taps on a hidden author); don't remove them from the scene. The seal (`checkSeal`) is not involved.
- `// @ts-check` stays on every touched file; `npm run lint`, `npm run typecheck`, `npm test` clean.
- E2E in this container: prefix `PLAYWRIGHT_BROWSERS_PATH=/tmp/claude-0/s/952235373447/scratchpad/pw`; `visual.spec.js` fails here on any commit (software GL) — CI judges it.
- Commits: English Conventional Commits, ending with the session trailer lines.

## Review Focus

1. Switching world mid-stroll in NGHINH PHONG: the author must be visible again in NGHINH PHONG next time it opens (the world is rebuilt, but `leaveWalk()` must still restore before dispose) — Task 2 test.
2. Host card open when R is pressed: it closes (`hostCard.hide()` already runs in `toggleWalk`) and can't reopen while strolling (author hidden) — Task 2 test taps the author's spot while strolling.
3. Leaving the stroll by any exit (Esc, R, digit, V) shows the author again — Task 2 test covers Esc and a digit key.
4. The author's spot is inside something that blocks: the start falls back to the nearest standable point (`startPoint` spiral) — covered by using `startPoint` with the author's position as the first candidate; Task 2 asserts start within 2 × k of the author.
5. Worlds without the author (pyn…): same look, start unchanged — Task 2 test compares vertex colours across worlds.

---

### Task 1: One author look, and a Walker that takes a ready-made Person

**Files:**
- Modify: `src/World.js` (`rngFor`: move the id hash into an exported `featureRng`)
- Modify: `src/features/host.js` (export `AUTHOR_LOOK`, `authorPerson()`; build the host with it)
- Modify: `src/world/walker.js` (constructor option `person`)
- Test: `tests/unit/author.test.js` (new)

**Interfaces:**
- Produces: `featureRng(seed: number, id: string): () => number` in `src/World.js` — exactly what `rngFor({ id })` returns when `stream` is undefined (`mulberry32(seed ^ hash(id))`, same hash loop); `rngFor` calls it.
- Produces: `AUTHOR_LOOK = { kind: 'villager', carry: 'laptop', smile: true }` and `authorPerson(): Person` in `src/features/host.js` — `new Person(featureRng(1310, 'host'), AUTHOR_LOOK)` (1310 = NGHINH PHONG's seed: the look the author has always had there). The host feature builds `person = authorPerson()` instead of `new Person(rng, …)` (its `rng` is otherwise unused: remove it from the destructuring; a fresh, unshared stream, so nothing else shifts).
- Produces: `new Walker(rng, heightAt, { kind?, speed?, person?: Person })` — uses `person` when given, else `new Person(rng, { kind })` as now.

- [ ] **Step 1: Write the failing tests** in `tests/unit/author.test.js`:
  - `featureRng matches World.rngFor for an id`: 5 draws of `featureRng(1310, 'host')` equal 5 draws of `rngFor({ id: 'host' })` on an object with `cfg.seed = 1310` (call `World.prototype.rngFor.call({ cfg: { seed: 1310 }, streams: new Map() }, { id: 'host' })`).
  - `authorPerson is the same person every time`: two `authorPerson()` → `person.mesh.geometry.attributes.color.array` equal (`toEqual` on `Array.from`), `carry === 'laptop'`, `grin` defined.
  - `a Walker wears the person it is given`: `const p = authorPerson(); const w = new Walker(mulberry32(1), () => 0, { person: p });` → `w.person === p`, `w.group === p.group`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/author.test.js` — expect FAIL (`featureRng`/`authorPerson` not exported).
- [ ] **Step 3: Implement** the three interfaces above.
- [ ] **Step 4: Run** `npx vitest run tests/unit/author.test.js` and `npm test` — PASS; `npm run lint`, `npm run typecheck` clean.
- [ ] **Step 5: Golden check** — `PLAYWRIGHT_BROWSERS_PATH=… npx playwright test worlds host --project=chromium`: all pass, `git status tests/e2e/golden` empty (proves the host is drawn exactly as before).
- [ ] **Step 6: Commit** `refactor(people): one author look shared by the square and the stroll`.

### Task 2: Stroll as the author

**Files:**
- Modify: `src/app/walk.js` (`enter`/`exit`)
- Modify: `CLAUDE.md` (section "Chế độ đi dạo": one line)
- Test: `tests/e2e/walk.spec.js`

**Interfaces:**
- Consumes: `authorPerson()` (Task 1), `Walker` option `person` (Task 1), `world.host` (`{ group, person, … }`, features/host.js).

- [ ] **Step 1: Write the failing e2e tests** in `tests/e2e/walk.spec.js`:
  - `nghinhphong: the author steps out to stroll`: open `nghinhphong` paused, read `hostAt = W.host.person.group.position` and `hostYaw = W.host.person.group.rotation.y`, press `KeyR`. Expect: `W.host.group.visible === false`; `walk.avatar.person.carry === 'laptop'`; avatar vertex colours (`Array.from(walk.avatar.person.mesh.geometry.attributes.color.array)`) equal the host's; avatar start within `2 * k` (horizontal) of `hostAt`; `walk.avatar.heading` equals `hostYaw` within 1e-6. Tap (mouse click) the author's projected screen point (as `host.spec.js` computes it) → `#host-card` stays hidden. Press `Escape` → `W.host.group.visible === true`. Press `KeyR`, then `Digit1` → visible again. `page.errors` empty.
  - `the author strolls in a world without them`: in `nghinhphong` press `KeyR`, keep the avatar's colour array; open `pyn` (`openWorld(page, 'pyn', { paused: true })`), press `KeyR` → `W.host` is null, colours equal the kept array, `carry === 'laptop'`. `page.errors` empty.
  - `switching world mid-stroll brings the author back`: in `nghinhphong` press `KeyR`, then `window.__pyn.switchWorld('pyn')` + `waitForWorld(page, 'pyn')`, then `switchWorld('nghinhphong')` + `waitForWorld(page, 'nghinhphong')` (as `switching worlds while strolling frees everything` does) → `W.host.group.visible === true`, `walk.active === false`.
- [ ] **Step 2: Run** `PLAYWRIGHT_BROWSERS_PATH=… npx playwright test walk.spec -g "author" --project=chromium` — expect FAIL (host still visible, avatar is a tourist).
- [ ] **Step 3: Implement in `src/app/walk.js`:**
  - avatar: `new Walker(mulberry32(1404), g.heightAt, { person: authorPerson() })` (keep the `quiet` flag, scale by k, the rest as now).
  - start candidates: `[w.host?.person.group.position, lm?.walk?.[0], lm?.spot, anchor, rig.controls.target]` (author first).
  - heading: `w.host ? w.host.person.group.rotation.y : <as now: away from the camera>`.
  - enter: `if (w.host) w.host.group.visible = false;` exit (before the avatar is removed): `if (w.host) w.host.group.visible = true;`.
- [ ] **Step 4: Run** the three tests — PASS; then `PLAYWRIGHT_BROWSERS_PATH=… npx playwright test walk host mobile i18n a11y keys worlds switching --project=chromium` (and `--project=mobile` for mobile.spec) — all pass, `git status tests/e2e/golden` empty.
- [ ] **Step 5: CLAUDE.md** — in "Chế độ đi dạo" add: `- Nhân vật đi dạo là **tác giả** (`authorPerson()` trong `features/host.js`, cùng vẻ ngoài ở mọi world); world có tác giả (`world.host`) thì họ "bước ra": xuất phát chỗ họ đứng, hình trên quảng trường ẩn (`host.group.visible`) tới khi thoát.`
- [ ] **Step 6: Commit** `feat(walk): stroll as the author`.
