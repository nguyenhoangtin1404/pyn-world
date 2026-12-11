# Chế độ đi dạo — Giai đoạn 1 (đi lại): kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Người xem bấm R / chip "🚶 Đi dạo" / `?walk` để điều khiển một nhân vật đi trong mọi world (máy tính + điện thoại), camera sau lưng, không xuyên vật, không xuống nước — golden và ảnh chuẩn của mọi world không đổi.

**Architecture:** Logic thuần (chỗ đứng, bước đi, quy đổi phím/cần gạt) ở `src/world/stroll.js` và `src/app/stick.js` (unit test, không WebGL). `src/app/walk.js` (phía app) tạo nhân vật khi vào chế độ, thêm vào scene/`world.people`/`world.figures`, gỡ khi ra; `CameraRig` có mode `walk` (camera sau lưng). Không feature nào bị sửa → world dựng ra y như cũ.

**Tech Stack:** three.js r186, Vite, Vitest, Playwright; JS + `// @ts-check` (kiểu trong `src/types.d.ts`).

**Spec:** `docs/superpowers/specs/2026-12-11-walk-mode-design.md` (mục 3, 8, 9, 10 — giai đoạn 1).

## Global Constraints

- Không đổi `tests/e2e/golden/*.json` hay `tests/e2e/golden/*.png`; **không** chạy `--update-snapshots`.
- Không sửa feature nào trong `src/features/`; không gọi `rng` của world; không thêm vào `site.colliders`.
- Không raycast vào mesh; không `PointLight`/`SpotLight`; không sửa material từ `lam()`.
- Kích thước/tốc độ × `world.scale.props` (`k`): đi 1,4 m/s, chạy 3 m/s, bán kính nhân vật 0,3 m, bậc tối đa 0,5 m, camera cách 4 m (2–10 m), cao nhìn 1,8 m.
- Dáng đi theo quãng đường (`gait += s·π / (STEP_LENGTH·scale)`) — không theo thời gian.
- Chữ người xem thấy: khoá trong `STRINGS.vi`, `STRINGS.en` (`src/app/i18n.js`) **và** `src/app/lang/{ko,zh,ru}.js`; trong `index.html` dùng `data-i18n*`.
- File mới: `// @ts-check` dòng đầu. Commit tiếng Anh, Conventional Commits (`feat(walk): …`, `test(walk): …`, `docs: …`), kết bằng hai dòng attribution của phiên.
- `npm install` và `npx playwright install chromium` trước lần chạy đầu (máy này chưa có `node_modules`).
- Hai bản checkout chạy e2e cùng lúc: `E2E_PORT=5211 npm run e2e`.

## Review Focus

1. **Thời gian khung hình nhảy vọt** (đổi tab rồi quay lại; `raw` ≤ 0,1 nhưng test có thể gọi lớn hơn): nhân vật không xuyên tường — Task 1 test `does not tunnel through a thin wall with a big dt`.
2. **Cửa sổ mất focus khi đang giữ W**: nhân vật phải dừng — Task 4 e2e `stops when the window loses focus`.
3. **Ngón tay rời cần gạt bất thường** (xoay màn hình, cuộc gọi đến → `pointercancel`): cần gạt về 0, nhân vật dừng — Task 5 e2e `the stick resets on pointercancel`.
4. **Bấm R lúc world đang dựng** (`world` là null khi đổi world): không lỗi, không vào chế độ — Task 4 e2e `R while a world is being built does nothing`.
5. **Chỗ xuất phát không đứng được** (giữa phòng `noithat`, cây/đá ở `studio`, nước): luôn tìm được chỗ đứng gần đó — Task 1 test `startPoint finds dry free ground near a blocked spot` + Task 4 e2e mọi world.

---

### Task 1: Mặt đất cho người đi bộ (`src/world/stroll.js`)

**Files:**
- Create: `src/world/stroll.js`
- Modify: `src/types.d.ts` (thêm `GroundSource`, `Ground`, `WalkBox`)
- Test: `tests/unit/walk.test.js`

**Interfaces:**
- Consumes: `Site` (`walkHeight`, `colliders`, `tunnel`), `track.distanceTo(x, z, max)`, `WATER_Y` (`src/config.js`), `BuildingDrawn` (`types.d.ts`).
- Produces:
  - `WALK_SPEED = 1.4`, `RUN_SPEED = 3`, `RADIUS = 0.3`, `CLIMB = 0.5` (mét; nhân với `k`).
  - `type GroundSource = { size: number, k: number, site: { walkHeight(x,z): number, colliders: any[], tunnel?: { footprint(x,z,margin?): boolean } | null }, track: { distanceTo(x,z,max?): number }, buildings: BuildingDrawn[], landmarks: { plaza?: {x:number,z:number}[], walkHeight?: (x,z)=>number }[], crossings: [number, number][] }`
  - `sourceOf(world: World): GroundSource` — `k = world.scale.props`, `crossings = world.roads.flatMap(r => r.crossings ?? []).map(c => c.p)` (kiểm tra trong `world/roads/builder.js`/`findLevelCrossings` rằng `p` là toạ độ thế giới `[x, z]`).
  - `createGround(src: GroundSource): Ground` với `Ground = { k, blocks: WalkBox[], heightAt(x, z): number, canStand(x, z, fromY?: number): number | null, segmentBlocked(a: Vector3, b: Vector3): boolean }`.
  - `stepAvatar(ground: Ground, pos: THREE.Vector3, vx: number, vz: number, dt: number): number` — di chuyển `pos` (ghi cả `pos.y`), trả về quãng đã đi.
  - `startPoint(ground: Ground, candidates: {x:number,z:number}[]): THREE.Vector3` — điểm đứng được đầu tiên.

Quy tắc `canStand(x, z, fromY)` (trả về độ cao chân hoặc `null`), bán kính `r = RADIUS·k`:
- `|x|, |z| ≤ size/2 − r`;
- `h = heightAt(x, z)`; `h < WATER_Y + 0.05` → null;
- `site.tunnel?.footprint(x, z, 0)` → null;
- `track.distanceTo(x, z, 2k) < 1.2k` và không có crossing nào trong `4k` → null;
- trong collider: tròn `{x,z,r}` (khoảng cách < `c.r + r`), hộp `{x,z,w,d,rot}` (khung cục bộ như `NavGrid.rasterize`: `lx = dx·cos − dz·sin`, `lz = dx·sin + dz·cos`, `|lx| < w/2 + r`, `|lz| < d/2 + r`) → null;
- trong `blocks` (hộp từ `buildings`: `{ x, z, w: length, d: width, rot: angle, y1: foot + height }`, cùng quy ước) → null;
- `fromY !== undefined` và `|h − fromY| > CLIMB·k` → null.

`heightAt(x, z)` = `site.walkHeight(x, z)`, nhưng trong đa giác `plaza` của một landmark thì lấy `max` với `landmark.walkHeight(x, z)` (mặt lát nghiêng của tháp xác định ở mọi nơi — chỉ dùng trong đa giác). `blocks` và collider tra qua lưới ô 16 đơn vị dựng một lần trong `createGround`.

`stepAvatar`: chia quãng `|v|·dt` thành bước con ≤ `r/2`; mỗi bước con thử (dx, dz) → nếu không đứng được thì thử (dx, 0) → (0, dz) → đứng yên; `fromY` là `pos.y` hiện tại.

`segmentBlocked(a, b)`: đoạn a→b cắt một hộp `blocks` (kiểm tra theo mặt phẳng ở bước 0,5 đơn vị là đủ, trong `[foot, y1]` theo độ cao điểm trên đoạn).

- [ ] **Step 1: Viết test hỏng** — `tests/unit/walk.test.js`, nguồn giả dựng tay (đất phẳng cao 1, hồ `x < −100` ở `WATER_Y − 2`, ray dọc `z = 0` với crossing tại `[50, 0]`, `size 600`, `k = 1` trừ khi nói khác):

```js
it('stands on dry ground at walkHeight', () => expect(g.canStand(0, 50)).toBe(1));
it('keeps out of water', () => { expect(g.canStand(-150, 50)).toBeNull(); expect(g.canStand(-99, 50)).toBe(1); });
it('keeps inside the diorama', () => expect(g.canStand(299.9, 0)).toBeNull());
it('blocks circles, rotated boxes', () => {
  // collider { x: 0, z: 100, r: 2 } ; box { x: 40, z: 100, w: 4, d: 2, rot: Math.PI / 6 }
  expect(g.canStand(0, 101)).toBeNull(); expect(g.canStand(0, 102.31)).toBe(1);
  expect(g.canStand(40, 100)).toBeNull();
});
it('blocks buildings from world.buildings without adding colliders', () => {
  // building { x: 80, z: 80, length: 10, width: 6, angle: 0.4, foot: 1, height: 8 }
  const n = src.site.colliders.length; const g2 = createGround(src); expect(g2.canStand(80, 80)).toBeNull(); expect(src.site.colliders.length).toBe(n);
});
it('keeps off the rails except at a level crossing', () => { expect(g.canStand(0, 0.5)).toBeNull(); expect(g.canStand(50, 0.5)).toBe(1); });
it('keeps out of the tunnel', () => { /* tunnel.footprint = (x, z) => x > 200 && Math.abs(z) < 30 */ expect(g.canStand(220, 10)).toBeNull(); });
it('refuses a step higher than CLIMB × k', () => { expect(g.canStand(0, 50, 0.4)).toBeNull(); expect(g.canStand(0, 50, 0.6)).toBe(1); });
it('uses the landmark paving only inside its plaza', () => { /* plaza square ±10 at (0, 200), walkHeight = () => 3 */ expect(g.canStand(0, 200)).toBe(3); expect(g.canStand(0, 220)).toBe(1); });
it('slides along a wall instead of stopping', () => { /* collider { x: 10.1, z: 50, w: 0.2, d: 40, rot: 0 } */ const p = at(9, 50); stepAvatar(g, p, 1, 1, 1); expect(p.x).toBeLessThan(9.71); expect(p.z).toBeGreaterThan(50.5); });
it('does not tunnel through a thin wall with a big dt', () => { /* collider { x: 5, z: 60, w: 0.3, d: 10, rot: 0 } */ const p = at(4, 60); stepAvatar(g, p, 3, 0, 0.5); expect(p.x).toBeLessThan(5 - 0.15 - 0.3 + 1e-6); });
it('walks at the speed of the scale', () => { const g6 = createGround({ ...src, k: 0.6 }); const p = at(0, 40); const s = stepAvatar(g6, p, WALK_SPEED * 0.6, 0, 1); expect(s).toBeCloseTo(0.84, 2); });
it('startPoint finds dry free ground near a blocked spot', () => { const p = startPoint(g, [{ x: 0, z: 100 }]); expect(g.canStand(p.x, p.z)).not.toBeNull(); expect(Math.hypot(p.x, p.z - 100)).toBeLessThan(10); });
```

- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run tests/unit/walk.test.js` → FAIL (module không có).
- [ ] **Step 3: Viết `src/world/stroll.js`** theo Interfaces ở trên; `startPoint` tìm theo vòng xoắn quanh từng ứng viên (bước `k`, tới `50k`), ứng viên cuối cùng là `(0, 0)`.
- [ ] **Step 4: Chạy lại** — `npx vitest run tests/unit/walk.test.js` → PASS; `npm run lint && npm run typecheck` → không lỗi.
- [ ] **Step 5: Commit** — `git add src/world/stroll.js src/types.d.ts tests/unit/walk.test.js && git commit -m "feat(walk): ground rules for walking in a world"`

### Task 2: Phím và cần gạt thành hướng đi (`src/app/stick.js`)

**Files:**
- Create: `src/app/stick.js`
- Test: `tests/unit/stick.test.js`

**Interfaces:**
- Produces:
  - `type WalkInput = { x: number, z: number, run: boolean }` (x: sang phải, z: về trước, độ dài ≤ 1) — thêm vào `types.d.ts`.
  - `keysVector(keys: Set<string>): WalkInput` — `KeyW`/`ArrowUp` z+1, `KeyS`/`ArrowDown` z−1, `KeyD`/`ArrowRight` x+1, `KeyA`/`ArrowLeft` x−1, chuẩn hoá về độ dài 1; `run` = `ShiftLeft`/`ShiftRight`.
  - `stickVector(dx: number, dy: number, radius: number): WalkInput` — `dy` màn hình (xuống là dương) → z = −dy; vùng chết 10 % bán kính; quá bán kính → độ dài 1; `run` khi độ dài ≥ 0,9.
  - `toWorld(input: WalkInput, yaw: number): { vx: number, vz: number }` — `yaw` là hướng camera nhìn (quy ước `atan2(dx, dz)`, như `Walker.heading`): forward = `(sin yaw, cos yaw)`, right = `(−cos yaw, sin yaw)`.

- [ ] **Step 1: Viết test hỏng**

```js
it('keys: W forward, D right, diagonal normalised', () => { expect(keysVector(new Set(['KeyW']))).toEqual({ x: 0, z: 1, run: false }); const d = keysVector(new Set(['KeyW', 'KeyD'])); expect(Math.hypot(d.x, d.z)).toBeCloseTo(1); });
it('keys: arrows work and Shift runs', () => expect(keysVector(new Set(['ArrowLeft', 'ShiftLeft']))).toEqual({ x: -1, z: 0, run: true }));
it('stick: centre and dead zone are still', () => { expect(stickVector(0, 0, 60)).toEqual({ x: 0, z: 0, run: false }); expect(stickVector(5, 0, 60)).toEqual({ x: 0, z: 0, run: false }); });
it('stick: up is forward, clamped, runs near the rim', () => { const v = stickVector(0, -200, 60); expect(v.z).toBeCloseTo(1); expect(v.run).toBe(true); expect(stickVector(0, -30, 60).run).toBe(false); });
it('toWorld: yaw 90° and forward goes +x', () => { const w = toWorld({ x: 0, z: 1, run: false }, Math.PI / 2); expect(w.vx).toBeCloseTo(1); expect(w.vz).toBeCloseTo(0); });
it('toWorld: yaw 0, right goes -x', () => expect(toWorld({ x: 1, z: 0, run: false }, 0).vx).toBeCloseTo(-1));
```

- [ ] **Step 2: Chạy, thấy hỏng** — `npx vitest run tests/unit/stick.test.js` → FAIL.
- [ ] **Step 3: Viết `src/app/stick.js`.**
- [ ] **Step 4: Chạy lại** → PASS; lint + typecheck sạch.
- [ ] **Step 5: Commit** — `feat(walk): turn keys and a virtual stick into a walking direction`

### Task 3: Camera sau lưng (`CameraRig` mode `walk`) và `Walker.moveBy`

**Files:**
- Modify: `src/cameras.js` (mode `walk`, kéo xoay, lăn chuột), `src/world/walker.js` (thêm `moveBy`)
- Test: qua e2e ở Task 4 (rig cần DOM/OrbitControls — không unit test được rẻ)

**Interfaces:**
- Consumes: `Ground.segmentBlocked` (Task 1), `site.occludes`.
- Produces:
  - `Walker.moveBy(s: number, heading: number, dt: number, t: number): void` — `s > 0`: xoay `this.heading` về `heading` (`turnToward`, hệ số `min(1, dt·8)`), `gait += s·π / (STEP_LENGTH·group.scale.x)`, `person.walk(gait + person.phase)`; `s === 0`: `person.idle(t)`. Gọi `sync()`. Không đổi `step()` (golden).
  - `rig.startWalk(subject: { pos: THREE.Vector3, heading: number, k: number }, blocked: (a: THREE.Vector3, b: THREE.Vector3) => boolean): void` — lưu chủ thể, đặt `walkYaw = subject.heading`, `walkPitch = 0.35`, `walkDist = 4k`.
  - `rig.setMode('walk')` → false nếu chưa `startWalk`; tắt `controls.enabled`, `fov` 50, không `flyTo` (cắt thẳng — thoả `reducedMotion`).
  - `rig.walkYaw: number` (hướng camera nhìn, quy ước như Task 2), `rig.walkPitch`, `rig.walkDist`.
  - `rig.endWalk(): void` — bỏ chủ thể; mode về `overview` không bay (`setMode('overview', { fly: false })`), camera giữ chỗ, `controls.target` = vị trí nhân vật.
- Trong `update(dt)` khi `mode === 'walk'`: điểm nhìn `T = pos + (0, 1.8k, 0)`; vị trí mong muốn `C = T − (sin yaw, 0, cos yaw)·dist·cos pitch + (0, dist·sin pitch, 0)`; nếu `blocked(T, C)` hoặc `occludes(T, C)` thì `dist` hiện dùng giảm dần về `2k` (nội suy `1 − e^(−10·dt)`), hết che thì nới dần về `walkDist`; giữ trên mặt đất như các mode khác; `camera.lookAt(T)`; `focus = T`.
- Kéo chuột/vuốt ở mode `walk`: `walkYaw −= dx·0.005`, `walkPitch = clamp(walkPitch + dy·0.004, −0.2, 1.0)` (mở rộng handler `pointerdown/move` hiện chỉ chạy cho `isLook`). Lăn chuột ở mode `walk`: `walkDist = clamp(walkDist·(1 + deltaY·0.001), 2k, 10k)`, `preventDefault`.

- [ ] **Step 1: Thêm `Walker.moveBy`** — chạy `npx vitest run` (toàn bộ unit) → PASS (không test nào đổi).
- [ ] **Step 2: Thêm mode `walk` vào `CameraRig`** theo Interfaces; `walk` **không** vào `CAMERA_MODES` (không có phím số).
- [ ] **Step 3: Lint + typecheck** — `npm run lint && npm run typecheck` → sạch.
- [ ] **Step 4: Commit** — `feat(walk): over-the-shoulder camera and distance-driven walker steps` (test e2e ở Task 4 kiểm tra nó).

### Task 4: Vào/ra chế độ đi dạo trên máy tính (`src/app/walk.js`, app, HUD, phím, chữ)

**Files:**
- Create: `src/app/walk.js`, `tests/e2e/walk.spec.js`
- Modify: `src/main.js`, `src/app/keys.js`, `src/hud.js`, `index.html` (bảng phím tắt), `src/app/i18n.js`, `src/app/lang/{ko,zh,ru}.js`
- Test: `tests/e2e/walk.spec.js`, `tests/e2e/keys.spec.js` (thêm 1 test), `tests/unit/i18n.test.js` (tự soát khoá mới)

**Interfaces:**
- Consumes: Task 1 (`createGround`, `sourceOf`, `stepAvatar`, `startPoint`, `WALK_SPEED`, `RUN_SPEED`), Task 2 (`keysVector`, `toWorld`), Task 3 (`rig.startWalk/endWalk/walkYaw`, `Walker.moveBy`).
- Produces:
  - `createWalk({ rig, world: () => World | null, pad?: { vector: WalkInput } }): Walk` với
    `Walk = { readonly active: boolean, readonly avatar: Walker | null, readonly ground: Ground | null, enter(): boolean, exit(): void, tick(dt: number, input: WalkInput): void, update(raw: number): void }`.
  - `enter()`: false nếu `world()` null hoặc đã active. Dựng `ground` (mỗi world một lần, nhớ theo world), `new Walker(mulberry32(1404), ground.heightAt, { kind: 'tourist' })`, `group.scale.multiplyScalar(k)`, đặt ở `startPoint(ground, [landmarks[0]?.walk?.[0], landmarks[0]?.spot, rig.controls.target])` (bỏ ứng viên undefined); thêm `group` vào `world.scene`, walker vào `world.people`, SkinnedMesh của nó vào `world.figures` (để có bóng); `rig.startWalk(...)`, `rig.setMode('walk')`.
  - `exit()`: ngược lại — gỡ khỏi scene/`people`/`figures`, `dispose()` geometry của nhân vật (không dispose material dùng chung), `rig.endWalk()`.
  - `tick(dt, input)`: `toWorld(input, rig.walkYaw)` × `(input.run ? RUN_SPEED : WALK_SPEED)·k` → `stepAvatar` → `avatar.moveBy(s, atan2(vx, vz), dt, t)`.
  - `update(raw)`: `tick(raw, pad?.vector có độ dài > 0 ? pad.vector : keysVector(rig.keys))`.
  - `actions.toggleWalk(): boolean` trong `main.js`: vào (dừng thuyết minh `stopTour(true)`, `hostCard.hide()`, `state.mode = 'walk'`, toast `toast.walkOn`) / ra (`state.mode = 'overview'`, toast `toast.walkOff`); không vào được → toast `toast.noWalk`.
  - `window.__pyn.walk` = đối tượng `Walk` (chỉ dev, như `__pyn` hiện có).
- Nối vào app:
  - `frame()`: `walk.update(raw)` ngay sau `world.update(...)`, trước `rig.update(raw)` (một dòng, như `tour.update` — đây là phần của app, không phải system của world; vẫn chạy khi `state.paused`).
  - `actions.setMode`, `toggleTour`, `flyToLandmark`, `hostCard.onOpen`, `switchWorld` (trước `world?.dispose()`): gọi `walk.exit()` nếu đang active.
  - `boot()`: `params.has('walk')` → `actions.toggleWalk()` sau `show(first)`; khi có `walk` thì **không** tự chạy thuyết minh.
  - `keys.js`: `KeyR` → `actions.toggleWalk()`; `Escape` khi đang đi dạo → thoát đi dạo (trước `stopTour`); phím số vẫn qua `actions.setMode` (đã thoát đi dạo).
  - `hud.js`: chip `walkBtn` (`id="walk-btn"`) trong `#camera-modes` ngay sau "Toàn cảnh", `aria-pressed`, `title` qua `keyed(b, 'R', …)`; `sync()` bật khi `state.mode === 'walk'`.
  - `index.html` `#help`: hai dòng (không `data-needs` — mọi world đều có): `<kbd>R</kbd>` `data-i18n="keys.walk"` và `<kbd>W A S D</kbd>` `data-i18n="keys.walkMove"`.
- Chữ (vi / en — ko, zh, ru dịch sát cùng khoá):

| Khoá | vi | en |
|---|---|---|
| `hud.walk` | 🚶 Đi dạo | 🚶 Stroll |
| `hud.walkTitle` | Tự đi dạo trong sa bàn | Take a stroll through the diorama |
| `keys.walk` | Đi dạo: tự đi trong sa bàn (bấm lại hoặc Esc để thôi) | Stroll: walk through the diorama yourself (again or Esc to stop) |
| `keys.walkMove` | Khi đi dạo: WASD / mũi tên để đi, Shift để chạy, kéo chuột để nhìn quanh | While strolling: WASD / arrows to walk, Shift to run, drag to look around |
| `toast.walkOn` | 🚶 Đi dạo — WASD để đi, Esc để thôi | 🚶 Strolling — WASD to walk, Esc to stop |
| `toast.walkOff` | Thôi đi dạo | Stroll ended |
| `toast.noWalk` | Chưa đi dạo được — thế giới đang dựng | Can't stroll yet — the world is still being built |

- [ ] **Step 1: Viết e2e hỏng** — `tests/e2e/walk.spec.js`, `openWorld(page, id, { paused: true })` cho mọi id trong `WORLDS` (`src/worlds/all.js`); trợ giúp chạy trong trang: `run(n, input) = for n lần __pyn.walk.tick(0.05, input)`.

```js
for (const { id } of WORLDS) test(`${id}: enter, walk, stay on the ground, leave`, async ({ page }) => {
  await openWorld(page, id, { paused: true });
  const before = await page.evaluate(() => __pyn.W.people.length);
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => { const { walk, rig, W } = __pyn; const k = W.scale.props;
    const p = walk.avatar.pos.clone(); const cam = rig.camera.position.distanceTo(p);
    // 60 steps forward; if blocked at once, turn 90° and try again (4 directions)
    let moved = 0, onGround = true;
    for (let turn = 0; turn < 4 && moved < 2 * k; turn++, rig.walkYaw += Math.PI / 2) {
      for (let i = 0; i < 60; i++) { walk.tick(0.05, { x: 0, z: 1, run: false });
        const a = walk.avatar.pos; if (walk.ground.canStand(a.x, a.z) === null || Math.abs(a.y - walk.ground.heightAt(a.x, a.z)) > 0.06) onGround = false; }
      moved = walk.avatar.pos.distanceTo(p); }
    return { mode: rig.mode, k, cam, moved, onGround, inScene: walk.avatar.group.parent === W.scene, people: W.people.length };
  });
  expect(r.mode).toBe('walk'); expect(r.inScene).toBe(true); expect(r.people).toBe(before + 1);
  expect(r.cam).toBeGreaterThan(1.9 * r.k); expect(r.cam).toBeLessThan(10.5 * r.k);
  expect(r.moved).toBeGreaterThanOrEqual(2 * r.k); expect(r.onGround).toBe(true);
  await expect(page.locator('#walk-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => [__pyn.rig.mode, __pyn.walk.active, __pyn.W.people.length])).toEqual(['overview', false, before]);
  expect(page.errors).toEqual([]);
});
```

Thêm, cũng trong `walk.spec.js`:
- `does not walk through things` (NGHINH PHONG, PYN): đặt nhân vật cách mép một nhà (`W.buildings[0]`) / một collider hộp 1k, `walkYaw` hướng vào, 100 × `tick(0.05, forward)` → `canStand` vẫn khác null và điểm vẫn ngoài hộp.
- `does not walk into the sea or a river` (NGHINH PHONG, PYN, mientay): tìm bằng `walk.ground.heightAt` một điểm bờ (đứng được, cách 3k có chỗ < `WATER_Y`), quay về phía nước, 200 bước → `heightAt(pos) ≥ WATER_Y + 0.05`.
- `?walk starts strolling and skips the tour`: `page.goto('/?walk&clock=fast')` (không `?world`) → `__pyn.rig.mode === 'walk'`, `#narration` không hiện.
- `R stops the tour`: `I` rồi `R` → thuyết minh dừng (`#app` không còn class `touring`), mode `walk`.
- `digits and V leave the stroll`: `R`, `Digit1` → mode `overview`, `walk.active` false; `R`, `KeyV` → tương tự.
- `the overview keys fly again after strolling`: `R`, `Escape`, giữ `KeyW` 300 ms với trang không tạm dừng → camera dịch chuyển.
- `still walks while paused`: `Space` → `tick` vẫn di chuyển nhân vật; `W.time` không tăng.
- `stops when the window loses focus`: giữ `KeyW` (`keyboard.down`), `page.evaluate(() => dispatchEvent(new Event('blur')))`, rồi `walk.update(0.05)` 20 lần → vị trí không đổi.
- `R while a world is being built does nothing`: gọi `__pyn.switchWorld('pyn')` không await, ngay lập tức `__pyn.walk.enter()` → false; chờ `waitForWorld(page, 'pyn')` → không lỗi.
- `switching worlds while strolling frees everything` (mẫu `switching.spec.js`): 2 vòng NGHINH PHONG ↔ PYN, mỗi vòng `R` + 20 `tick` + `N`/`switchWorld`; `renderer.info.memory.geometries/textures` và `programs.length` sau vòng 2 bằng sau vòng 1.
- `reduced motion: the camera cuts`: `page.emulateMedia({ reducedMotion: 'reduce' })`, `R` → ngay sau một `rig.update(0.016)` camera đã ở khoảng cách 2k–10k nhân vật.

`keys.spec.js`: thêm `the shortcuts list has R on every world` — `#help` có `kbd` chữ "R" và dòng không `hidden` ở NGHINH PHONG và PYN.

- [ ] **Step 2: Chạy, thấy hỏng** — `npx playwright test walk keys --trace off` → FAIL (`#walk-btn` không có, `__pyn.walk` undefined).
- [ ] **Step 3: Viết `src/app/walk.js`** theo Interfaces.
- [ ] **Step 4: Nối vào `main.js`, `keys.js`, `hud.js`, `index.html`; thêm chữ 5 ngôn ngữ.**
- [ ] **Step 5: Chạy lại** — `npx vitest run tests/unit/i18n.test.js` → PASS; `npx playwright test walk keys i18n --trace off` → PASS, không lỗi console.
- [ ] **Step 6: Commit** — `feat(walk): stroll through any world with the keyboard`

### Task 5: Điện thoại — cần gạt ảo (`src/app/walkpad.js`)

**Files:**
- Create: `src/app/walkpad.js`
- Modify: `src/style.css`, `src/main.js` (truyền `pad` vào `createWalk`, hiện/ẩn theo `walk.active`), `src/app/i18n.js`, `src/app/lang/{ko,zh,ru}.js`
- Test: `tests/e2e/mobile.spec.js` (test mới), `tests/e2e/walk.spec.js` (1 test máy bàn)

**Interfaces:**
- Consumes: `stickVector` (Task 2).
- Produces: `createWalkPad(): { el: HTMLElement, vector: WalkInput, show(on: boolean): void }` — `<div id="walk-stick" role="application" aria-label={t('walk.stick')}>` có đế tròn + núm; góc trái dưới, đế đường kính 120 px (bán kính 60 dùng cho `stickVector`), cách mép 24 px + `env(safe-area-inset-*)`; chỉ hiện khi `show(true)` **và** `matchMedia('(pointer: coarse)').matches`. Pointer events trên `el` (`setPointerCapture`, `stopPropagation` để rig không xoay); `pointerup`/`pointercancel`/`lostpointercapture` → `vector` về `{0, 0, false}`, núm về giữa. Vuốt ngoài cần gạt đã xoay camera nhờ Task 3.
- Chữ: `walk.stick` — vi "Cần gạt để đi", en "Joystick to walk" (ko/zh/ru dịch sát).

- [ ] **Step 1: Viết test hỏng** — `mobile.spec.js` thêm `strolling on a phone: the stick walks, a swipe looks around`:
  - `openWorld(page, 'nghinhphong', { paused: true })`; mở bảng, chạm `#walk-btn` → `#walk-stick` hiện; vùng chạm ≥ 44 × 44.
  - Kéo núm lên 50 px bằng `dispatchEvent` pointer (`pointerType: 'touch'`) và giữ; 40 × `__pyn.walk.update(0.05)` → nhân vật đã đi ≥ 1k.
  - `the stick resets on pointercancel`: gửi `pointercancel` → `pad.vector` (qua `__pyn.walk`… — lộ `pad` thành `__pyn.walkPad`) bằng `{ x: 0, z: 0, run: false }`; 20 `update` → không đi.
  - Vuốt ngang 100 px ở nửa phải canvas → `rig.walkYaw` đổi, nhân vật không đi.
  - `walk.spec.js` (máy bàn): `the stick is hidden on a desktop` — `R` → `#walk-stick` không hiện.
- [ ] **Step 2: Chạy, thấy hỏng** — `npx playwright test mobile walk --trace off` → FAIL.
- [ ] **Step 3: Viết `walkpad.js` + CSS; nối vào `main.js`** (`__pyn.walkPad` chỉ dev).
- [ ] **Step 4: Chạy lại** → PASS.
- [ ] **Step 5: Commit** — `feat(walk): virtual joystick for phones`

### Task 6: Truy cập, ngôn ngữ, toàn bộ kiểm tra, tài liệu, số đo

**Files:**
- Modify: `tests/e2e/a11y.spec.js`, `tests/e2e/i18n.spec.js`, `CLAUDE.md`, `docs/performance.md`
- Test: `npm run check`

- [ ] **Step 1: Thêm test** —
  - `a11y.spec.js`: một trang quét mới "đang đi dạo" (NGHINH PHONG, `R`; và trên project `mobile` với `#walk-stick` hiện) → không lỗi serious/critical; `#walk-btn` có tên đọc được (`getByRole('button', { name: /Đi dạo/ })`).
  - `i18n.spec.js`: `?lang=en` → `#walk-btn` chứa "Stroll"; toast sau `R` chứa "Strolling".
- [ ] **Step 2: Chạy** — `npx playwright test a11y i18n --trace off` → PASS.
- [ ] **Step 3: Toàn bộ** — `npm run check` → lint, typecheck, unit, **toàn bộ e2e xanh, golden JSON và ảnh chuẩn không đổi** (`git status tests/e2e/golden` sạch). Đỏ ở golden = có thứ đã đổi world: tìm nguyên nhân, không cập nhật golden.
- [ ] **Step 4: Đo** — `npm run dev`, NGHINH PHONG `?stats`, góc mặc định: draw call + ms/frame trước (nhánh `main`) và sau, chưa vào đi dạo (phải bằng nhau) và khi đi dạo ở quảng trường tháp; ghi một mục ngày 2026-12-xx vào `docs/performance.md`.
- [ ] **Step 5: Tài liệu** — `CLAUDE.md` thêm mục ngắn "Chế độ đi dạo": `src/app/walk.js` + `world/stroll.js`, nhân vật do app tạo (không thuộc world — golden không đổi), nhà chặn qua `world.buildings` (không thêm vào `colliders`), test lái bằng `__pyn.walk.tick` (không giữ phím chờ), link spec.
- [ ] **Step 6: Commit** — `test(walk): accessibility and language checks; docs: walk mode notes` (tách 2 commit nếu muốn: `test(walk): …` và `docs: …`).
