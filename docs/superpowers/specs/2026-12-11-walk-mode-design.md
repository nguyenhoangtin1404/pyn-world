# Chế độ đi dạo trong sa bàn — thiết kế

Ngày: 2026-12-11 · Trạng thái: chờ duyệt

## Ý định

Hôm nay người xem chỉ **nhìn** sa bàn: bay camera từ trên cao hoặc bám theo tàu, người, chim, xe. Chế độ đi dạo cho người
xem **tự đi** trong sa bàn bằng một nhân vật của mình, ngắm cảnh ở tầm người, và **tương tác** với thứ xung quanh: đọc giới
thiệu, nói chuyện với người trong phố, ngồi ghế, mua đồ ăn, cho chim ăn, chụp ảnh check-in. Mục tiêu là sa bàn thành một
nơi để ghé chơi chứ không chỉ để xem — nhất là trang chủ NGHINH PHONG, nơi người xem phần lớn dùng điện thoại.

## Đã chốt với chủ dự án

- **Góc nhìn**: sau lưng (camera theo sau nhân vật, xoay được quanh nó).
- **Thiết bị**: máy tính (WASD / mũi tên + chuột) **và** điện thoại (cần gạt ảo + vuốt xoay camera + nút hành động).
- **World**: **mọi world** ngay từ đầu (NGHINH PHONG, PYN, MAPLE, Tuy Hòa, studio, miền Tây, thành phố, nông thôn, nội thất…).
- **Tương tác**: thẻ giới thiệu, nói chuyện với người, làm gì đó với vật (ngồi, mua đồ ăn, cho chim/cừu ăn, chụp ảnh check-in).
- **Cách làm A**: mỗi feature tự khai báo thứ tương tác được vào `world.interactables`; chế độ đi dạo nằm ở phía app.

## Mục tiêu / không làm / tuyệt đối tránh

**Mục tiêu**
- Vào/ra chế độ đi dạo ở mọi world bằng một chip trong bảng camera, một phím, hoặc `?walk`.
- Đi lại mượt, không xuyên nhà/cây/đá, không rơi xuống nước, không ra khỏi mép sa bàn, leo được bậc/sân ga/mặt lát (`site.walkHeight`).
- Đến gần thứ tương tác được → hiện nút hành động; chạm thẳng vào nó trên màn hình cũng được.
- Mọi chữ có đủ 5 ngôn ngữ (vi, en, ko, zh, ru).

**Không làm (lần này)**
- Nhiều người chơi, túi đồ, tiền, nhiệm vụ, lưu tiến độ.
- Vào trong nhà (trừ world `noithat` vốn là phòng hở), lái xe, lên tàu/xe buýt.
- Đổi trang phục/nhân vật của người xem.

**Tuyệt đối tránh** (dù chạy được cũng là hỏng)
- **Đổi golden hay ảnh chuẩn** của bất kỳ world nào. Khai báo tương tác không được thêm geometry, không được gọi `rng`.
- Ẩn/đổi bất cứ thứ gì trong world để camera tầm thấp nhìn thoáng hơn (niêm phong — `world/seal.js`).
- Raycast vào mesh gộp hay cây instanced (CLAUDE.md): dò bằng vị trí trên màn hình và khoảng cách như `app/host.js`.
- Tụt khung hình trên điện thoại: nhân vật là 1 SkinnedMesh (+~30 µs), dò tương tác không quét cả danh sách mỗi frame nếu danh sách lớn.
- Phá các chế độ camera, phím tắt, thuyết minh, thẻ tác giả hiện có.
- Gây chóng mặt: tôn trọng `reducedMotion()` (cắt cảnh thay vì bay), camera không giật khi va vật cản.

## Ràng buộc từ dự án

- Mọi thứ chuyển động là system; không thêm lời gọi riêng vào vòng lặp `main.js` ngoài cái rig đã gọi (`rig.update`).
- `f` dùng lại mỗi frame — không giữ tham chiếu.
- Kích thước/tốc độ theo `world.scale.props` (người, tầm với), vị trí theo bản đồ.
- `lam()` dùng chung — vật đổi độ sáng (viền chọn, quầng) thì material riêng.
- Không thêm `PointLight`/`SpotLight`.
- `Person`: bone thu về 0 chỉ sau `skinFigure`; ẩn bộ phận bằng `bone.scale.setScalar(0)`.
- Dáng đi theo quãng đường (`Walker.step`), đầu gối gập khi chân vung về trước.
- Chữ người xem thấy: `STRINGS.vi/en` + `src/app/lang/{ko,zh,ru}.js`; chữ từ dữ liệu world: `PHRASES`.
- Thuyết minh: không phát mp3 tiếng Việt cho ngôn ngữ khác.
- File mới trong `src/features/`, `src/worlds/` có `// @ts-check`; kiểu mới vào `src/types.d.ts`.

## Các cách đã cân nhắc

| Cách | Ưu | Nhược | |
|---|---|---|---|
| **A. Feature tự khai báo** `world.interactables` (như `world.voices`) | World mới tự có tương tác; vị trí sinh ngẫu nhiên (xe đẩy, ghế, chim) vẫn đúng; không đổi golden | Sửa nhiều feature (mỗi cái vài dòng) | **Chọn** |
| B. Đặt tay điểm tương tác trong config từng world | Dễ hiểu, chỉnh từng điểm | Vị trí sinh lúc dựng nên không viết tay trước được; 10+ world không làm nổi | Bỏ |
| C. Chạm mặt đất để nhân vật tự đi tới (point & click) | Một tay trên điện thoại | Cần dò điểm chạm trên địa hình, tìm đường; chủ dự án chọn cần gạt | Bỏ (có thể thêm sau như phụ) |

## Thiết kế

### 1. Hợp đồng `Interactable` (`src/types.d.ts`)

```ts
type InteractKind = 'info' | 'talk' | 'sit' | 'buy' | 'feed' | 'photo';

interface Interactable {
  kind: InteractKind;
  /** Tên hiện trên nút / thẻ (qua tr()) — "Tháp Nghinh Phong", "Xe bánh mì", "Ghế đá"… */
  label: string;
  /** Vị trí hiện tại (vật đi lại được: người, chim) — ghi vào `out`, trả về `out`. */
  at(out: Vector3): Vector3;
  /** Đi tới trong khoảng này (đơn vị thế giới) thì hiện nút. Mặc định theo kind × scale.props. */
  reach?: number;
  /** Lúc này có dùng được không (ghế có người ngồi, xe đẩy dọn hàng ban đêm, người đã về nhà). */
  ready?(): boolean;
  /** Cho kind 'info': tiêu đề, đoạn giới thiệu (khoá PHRASES), có thuyết minh thì id landmark. */
  info?: { title: string; text: string; landmark?: string };
  /** Phản ứng phía world (feature viết): người bán quay ra chào, chim bay lại, người đi đường dừng.
   *  Gọi khi bắt đầu; trả về hàm gọi khi kết thúc (hoặc không gì). */
  react?(avatar: { pos: Vector3; facing: Vector3 }): (() => void) | void;
  /** Cho 'sit': chỗ ngồi và hướng mặt. Cho 'photo': chỗ đứng và điểm nhìn. */
  seat?: { x: number; y: number; z: number; ry: number };
  look?: Vector3;
}
```

`World` có `this.interactables = []` (kiểu `WorldOutputs`). Feature đẩy vào lúc `build()`; **không gọi `rng`, không tạo mesh**.

### 2. Ai khai báo gì (mỗi feature vài dòng)

| Feature | Khai báo |
|---|---|
| `landmarks` | `info` tháp (tiêu đề + giới thiệu ngắn, `landmark` id để nghe thuyết minh); `photo` ở các điểm ngắm (`landmark.spot`, điểm trên vòng `walk`) |
| `station`, `halt` | `info` ga; `feed` đàn bồ câu sân ga |
| `windmill` | `info` cối xay |
| `sheep` | `feed` mỗi đàn (cừu kéo lại gần, kêu) |
| `birds` | `feed` bồ câu/hải âu ở chỗ chúng đậu |
| `props` | `sit` cho `bench`, `picnic`; `info` cho mục có `id` (`world.anchors`); `buy` cho `stall` |
| `streetlife` | `sit` ghế nhựa trống ở quán vỉa hè; `buy` xe đẩy (người bán quay ra chào) |
| `beach` | `sit` ghế dưới dù trống |
| `strollers`, `tourists`, `villagers`, `hikers`, `beach` (người) | `talk` mỗi người (`ready` = đang ở ngoài, không trên xe) |
| `host` | `talk` → mở thẻ tác giả hiện có (`hostCard.show()`) |
| `buildings` (thành phố), `noithat` | `info` các công trình có tên trong `world.anchors` |

World nào thiếu feature nào thì thiếu tương tác đó — không lỗi.

### 3. Chế độ đi dạo (`src/app/walk.js` + mode `walk` trong `CameraRig`)

- **Nhân vật**: **tác giả** (`authorPerson()` trong `features/host.js`, xem `2026-12-11-walk-as-author-design.md`) + `Walker`, do **app** tạo khi vào chế độ và hủy khi đổi
  world/thoát (`dispose`) — không nằm trong `World.steps()` nên golden không đổi. Cỡ × `scale.props`. Khi đi dạo, nó được thêm
  vào `world.people` để cửa mở, bồ câu bay khi tới gần; thoát thì gỡ ra.
- **Chỗ xuất phát**: điểm trên vòng `walk` của landmark đầu tiên → sân ga đầu tiên → anchor đầu tiên → điểm đi được gần
  `controls.target` nhất (tìm vòng xoắn quanh nó bằng `site.spotOK` + không phải nước).
- **Di chuyển**: tốc độ đi 1,4 m/s × props, Shift (hoặc đẩy cần gạt hết cỡ) chạy 3 m/s × props. Hướng đi theo hướng camera.
  Dáng đi: `Walker.step` (theo quãng đường — đừng đổi).
- **Chỗ đi được** — một hàm thuần `canStand(site, x, z, r)` trong `src/world/stroll.js` (unit test được, không cần WebGL):
  - trong sa bàn (cách mép ≥ r);
  - không phải nước: độ cao đi được ≥ `WATER_Y` + 0,05 (biển và lòng sông đều thấp hơn mực nước; cầu là `surface` nếu có);
  - không trên ray trừ chỗ chắn tàu (`site.crossingAt` / cổng chắn của `road`), không trong hầm (`site.tunnel?.footprint`);
  - không trong `site.colliders` (tròn, hộp xoay, trụ) **và không trong `blocks`** (nhà — xem dưới);
  - bậc lên/xuống ≤ 0,5 m × props so với chỗ đang đứng.
  Bước bị chặn thì thử trượt dọc vật (chỉ thành phần x, rồi chỉ z) trước khi đứng yên.
- **Độ cao chân**: `site.walkHeight`, và trên quảng trường công trình thì `landmark.walkHeight` (mặt lát nghiêng của tháp
  không phải `site.surface` — `features/landmarks.js` chỉ để nó trong `world.landmarks`).
- **Nhà làm vật cản (`blocks`)**: nhà trong world từ bản đồ (`features/buildings.js`) **không** vào `site.colliders` — chỉ
  `claimRect` (mà ô `TAKEN` còn gồm cả chỗ đi được) — nên không có gì chặn nhân vật đi xuyên 870 căn nhà của NGHINH PHONG.
  Thêm chúng vào `site.colliders` thì `streetlife` (đọc `colliders` lúc đặt quán) và `NavGrid` của dân làng đổi theo →
  **đổi golden**. May là `world.buildings` (`BuildingDrawn`: `x, z, length, width, angle, foot, height`) đã có sẵn: `stroll.js`
  dựng danh sách hộp `blocks` **từ nó**, phía app, khi vào chế độ — không sửa feature nào, golden không thể đổi. (Nhà của
  `thanhpho`/`props` và nhà làng `houses` đã có trong `site.colliders`.) Lưới thô (ô 16 đơn vị) để dò nhanh.
- **Camera**: mode mới `walk` trong `CameraRig` (không vào `CAMERA_MODES` có phím số; chip riêng). Camera sau lưng, cách 4 m ×
  props, cao 1,8 m × props, xoay quanh nhân vật bằng kéo chuột/vuốt (yaw tự do, pitch −0,2…1,0), lăn chuột để gần/xa (2–10 m ×
  props). Khi `site.occludes(nhân vật, camera)` **hoặc** đoạn thẳng nhân vật → camera cắt một hộp `blocks` thì kéo camera
  vào gần (nội suy, không giật). (`site.occludes` không biết nhà từ bản đồ — cùng lý do như trên.) Không xuống dưới đất.
  `OrbitControls` tắt khi đi dạo.
- **Bóng đổ**: danh sách hình có khớp đổ bóng được `World` gom lúc dựng — nhân vật thêm sau nên phải tự đăng ký vào đó khi
  vào chế độ (và gỡ khi ra), không thì nó không có bóng.
- **Một bước = một hàm**: `walk.tick(dt, input)` (`input = { x, z, run, act }` — cần gạt/phím đã quy về vector) làm cả di
  chuyển, dò tương tác, hành động; vòng lặp gọi nó với phím thật, test gọi thẳng nó qua `window.__pyn.walk` (như `simulate()`):
  GPU phần mềm chỉ vẽ vài frame/giây nên test **không** đo bằng giữ phím và chờ.
- **Vào / ra**: chip "🚶 Đi dạo" trong bảng camera, phím **R**, `?walk` trên URL (`?walk` cũng tắt việc tự chạy thuyết minh lúc
  mở NGHINH PHONG — `main.js` hôm nay tự bật nó khi không có `?world`/`?notour`). Ra: Esc, chip lại, hoặc chọn chế độ camera khác.
  Vào chế độ thì dừng thuyết minh (`actions.stopTour(true)`) và đóng thẻ tác giả. Đổi world thì thoát.
- **Điều khiển điện thoại**: cần gạt ảo góc trái dưới (vùng chạm ~120 px), vuốt chỗ còn lại để xoay camera, nút hành động
  tròn góc phải dưới (hiện khi có thứ trong tầm). Nhấn-nhả không kéo trên vật = chạm vật.
- **Phím** (chỉ khi đi dạo): WASD / mũi tên đi, Shift chạy, **E** hoặc Enter tương tác, Esc thoát / đứng dậy. Các phím
  khác giữ nguyên nghĩa; Q/E bay lên-xuống của toàn cảnh không chạy khi đi dạo.

### 4. Tìm thứ trong tầm và chạm

- Mỗi 0,15 s: duyệt `world.interactables` có `ready()`, lấy cái gần nhất trong `reach` và ở **phía trước** (góc < 70° so với
  hướng mặt, trừ khi rất gần). Danh sách lớn (Tuy Hòa nhiều người) thì lọc thô theo ô lưới 20 m × map trước — người xây
  quyết định khi đo.
- Thứ được chọn: nút hành động hiện tên + động từ ("Ngồi · Ghế đá", "Nói chuyện", "Mua · Xe bánh mì") và một vòng sáng nhỏ
  dưới chân vật (một mesh dùng chung, material riêng — không đụng `lam()`).
- Chạm trên màn hình: chiếu `at()` của từng thứ trong 15 m × props lên màn hình (như `app/host.js`, ô tối thiểu 24 px); trúng
  thì nhân vật **tự đi tới** cho đủ tầm rồi làm (đường thẳng, dừng nếu bị chặn).

### 5. Ba kiểu tương tác

**Thẻ giới thiệu (`info`)** — khung giống `#host-card` (cùng cách lấy/trả focus, ✕, Esc, chạm chỗ khác đóng): tiêu đề, đoạn
giới thiệu, nút "Nghe thuyết minh" nếu có `landmark` **và** công trình đó có `tour` (hôm nay chỉ tháp Nghinh Phong:
`src/landmarks/nghinh-phong-tour.js`, `tourWords(lang)` + `tourAudio`). Nghe = phát bước đầu tiên của thuyết minh tại chỗ, camera
**không** bay (khác nút Thuyết minh); ngôn ngữ khác tiếng Việt: chỉ hiện chữ, không phát mp3 tiếng Việt. Đoạn giới thiệu của
tháp lấy từ lời thuyết minh đã kiểm chứng (mục "Nội dung thuyết minh" trong CLAUDE.md) — không viết số liệu mới.

**Nói chuyện (`talk`)** — feature dừng người đó vài giây (`react`): quay mặt về nhân vật, vẫy (`person.wave`), bong bóng một câu
(dùng `createSpeech()` của `world/tourist.js`) chọn trong vài câu theo loại người (du khách, người đi dạo, dân làng, người leo
núi, người bán, trẻ con) và theo giờ/thời tiết (sáng/tối, mưa). Nhân vật của người xem vẫy lại. Câu nói qua `PHRASES` (5 ngôn
ngữ). Hết lượt thì họ đi tiếp như cũ. Chọn câu dùng một bộ đếm, **không** dùng `rng` của world.

**Làm gì đó với vật**
- `sit`: nhân vật đi tới `seat`, ngồi (tư thế mới `Person.sit()`: hông gập 90°, gối gập 90°, hạ thân), camera lùi ra, nhìn theo
  hướng ghế. Đứng dậy: đi tiếp, E, Esc. Ghế đang có người trong world thì `ready()` = false.
- `buy`: người bán quay ra, bong bóng chào; nhân vật cầm đồ ăn ở tay trái (bone mới trong `Person`, thu về 0 khi không cầm) —
  bánh mì / ly nước mía / bắp nướng tuỳ xe; ăn xong (30 s) thì mất.
- `feed`: nhân vật cúi rắc (tư thế ngắn); chim/cừu trong bán kính kéo lại gần trong ~8 s (`react` của feature đổi đích đến của
  chúng), rồi tản ra. Lưu ý: nhân vật ở trong `world.people` nên bồ câu **bay đi khi nó tới gần** — trong lúc cho ăn, `react`
  phải tắt việc sợ nhân vật đó (rồi bật lại khi xong).
- `photo`: nhân vật đi tới chỗ đứng, giơ máy (`person.photo`; tác giả là `villager` cầm laptop nên **chưa có máy ảnh** — cần thêm máy (hay điện thoại) cho tác giả và chọn tư thế cho tay đang cầm laptop), camera chuyển sang khung nhìn từ sau vai về `look`, có nút
  "Lưu ảnh" (`canvas.toBlob` → tải về, tên `pyn-<world>-<chỗ>.png`). Không ẩn gì trong world khi chụp.

### 6. Ban đêm, thời tiết, tạm dừng

- Người về nhà (`curfewOf`) → `talk` của họ `ready() = false`; xe đẩy dọn hàng → `buy` tắt.
- Mưa: nhân vật bật ô (tay phải, như người trong world); vẫn mua và cầm đồ ăn được (tay trái). Lưu ý: `Person.setUmbrella` bỏ qua khi có `carry` — đồ ăn
  phải là bone riêng, không đặt qua `carry`, để ô vẫn bật được.
- Tạm dừng (Space): nhân vật vẫn đi được (camera cũng vẫn đi trong toàn cảnh); world đứng yên.

### 7. Xe cộ

Lần đầu: xe **không thấy** nhân vật (đi xuyên qua). Giai đoạn cuối (tuỳ chọn): xe trên làn có nhân vật phía trước thì phanh —
thêm chướng ngại tùy chọn vào `updateTraffic`, khi không có nhân vật thì kết quả giữ nguyên từng số (test so bản cũ vẫn xanh).

### 8. HUD và chữ

- Chip `#walk-btn` (`data-needs` luôn có), nút hành động `#walk-action`, cần gạt `#walk-stick` (chỉ khi `pointer: coarse`),
  thẻ `#info-card`, dòng gợi ý "WASD để đi · E tương tác · Esc thoát" lần đầu. Bảng phím tắt thêm dòng R/E.
- Mọi chữ mới: `STRINGS.vi/en` + ko/zh/ru; nhãn và câu nói: `PHRASES`. `a11y.spec.js` phải xanh (nút có nhãn, thẻ là `dialog`
  hoặc có `role`, focus đúng).

### 9. Kiểm thử

Nguyên tắc: logic thuần (chỗ đứng, chọn vật, cần gạt, câu nói) nằm trong module không cần WebGL → **unit test**; phần cần
world thật → **e2e** gọi `window.__pyn.walk.tick(dt, input)` (xác định, không chờ frame). Mỗi giai đoạn chỉ xong khi test
của nó có trong `npm run check` và xanh. Không retry, không `--update-snapshots`.

#### 9.1 Unit (`tests/unit/`, Vitest)

`walk.test.js` — `src/world/stroll.js` với `Site` dựng tay như `site.test.js` (địa hình giả, vài collider):

| Test | Khẳng định |
|---|---|
| đứng được trên đất khô | `canStand` true, trả về độ cao `walkHeight` |
| không xuống nước | điểm có độ cao < `WATER_Y` (biển, lòng sông `cfg.rivers`) → false; mép nước +0,1 → true |
| không ra mép sa bàn | cách mép < r → false |
| chặn bởi collider tròn / hộp xoay 30° / trụ | điểm trong → false, ngay ngoài (r + ε) → true |
| chặn bởi nhà (`world.buildings`) | điểm trong hộp nhà (xoay theo `angle`) → false; `site.colliders` không đổi số lượng |
| ray và chắn tàu | trên ray → false; ở chỗ chắn tàu → true; trong `tunnel.footprint` → false |
| bậc quá cao | chênh > 0,5 × props → bị chặn; ≤ → đi được (sân ga cao 1,0 phải có dốc/bậc — PYN) |
| trượt dọc tường | đi chéo 45° vào tường dọc x → vị trí mới chỉ đổi z, không đứng im, không xuyên |
| không xuyên khi dt lớn | dt = 0,5 s chạy 3 m/s về phía tường mỏng 0,3 → vẫn ở ngoài (chia bước con) |
| tốc độ theo tỉ lệ | 1 s đi thẳng: quãng đường = 1,4 × props (±1 %); Shift = 3 × props |

`interact.test.js` — chọn vật trong tầm:

| Test | Khẳng định |
|---|---|
| gần nhất phía trước | hai vật trong tầm, một sau lưng gần hơn → chọn vật phía trước |
| rất gần thì không cần phía trước | vật sau lưng trong 0,5 × reach → được chọn |
| `ready()` false bị bỏ | ghế có người, người đã về nhà |
| `reach` mặc định theo kind × props | NGHINH PHONG (props 0,6) nhỏ hơn PYN (1) |
| vật di chuyển | `at()` đổi → lần dò sau chọn lại đúng |
| không gọi `rng` | dò 1 000 lần với `Math.random` bị thay bằng hàm ném lỗi → không lỗi |

`stick.test.js` — cần gạt ảo: tâm → (0, 0); trong vùng chết 10 % → (0, 0); kéo quá bán kính → độ dài 1; ≥ 0,9 → `run`;
hướng xoay theo yaw camera (yaw 90° + kéo lên → đi theo +x).

`talk.test.js` — câu nói: chọn theo loại người, giờ (sáng/tối), mưa; xoay vòng không lặp lại liền 2 lần; mọi câu có đủ 5 ngôn
ngữ trong `PHRASES`/`phrases`; không dùng `rng` của world.

`i18n.test.js` (mở rộng) — mọi khoá mới (`walk.*`, `act.*`, `info.*`) có trong vi/en/ko/zh/ru (test hiện có đã soát độ phủ —
chỉ cần thêm khoá).

#### 9.2 Không đổi world (bảo vệ golden)

- `npm run e2e` toàn bộ golden `tests/e2e/golden/*.json` và ảnh `visual.spec.js` **giữ nguyên** sau mỗi giai đoạn — nghiệm
  thu chính. Diff golden khác rỗng = sai thiết kế, không cập nhật để cho qua.
- Golden đã ghi số collider, checksum instance và hash từng feature từ **trước** thay đổi — nên nó chính là phép thử "khai
  báo không ăn `rng`, không thêm mesh, không thêm collider". (Unit test không dựng được cả world: `World.steps()` trong
  `worlds.test.js` chỉ soát danh sách bước; dựng thật cần canvas/WebGL → e2e.)
- `simulate()` 300 s (`worlds.spec.js`) không đổi số liệu vì không có nhân vật khi chưa vào chế độ.

#### 9.3 E2E (`tests/e2e/walk.spec.js`, Chromium, mở bằng `openWorld(page, id, { paused: true })`)

Chạy cho **mọi world** trong `worlds/all.js` (`for (const w of WORLDS) test(...)`):
0. **Danh sách tương tác**: mỗi phần tử `W.interactables` có `kind` hợp lệ, `label` dịch được (`tr`), `at()` trong sa bàn
   và có chỗ `canStand` trong `reach`; `sit`/`photo` có `seat` đứng được. Số tối thiểu mỗi world (NGHINH PHONG: ≥ 1 info
   tháp, ≥ 1 photo, ≥ 5 talk, ≥ 1 buy, ≥ 1 sit; PYN: info ga + cối xay, feed cừu + bồ câu, talk; studio/nội thất: info theo
   anchors; thanhpho: info các công trình có tên).
1. **Vào chế độ**: bấm `R` → `rig.mode === 'walk'`, nhân vật có trong scene, đứng được (`canStand`), camera sau lưng
   (khoảng cách 2–10 × props), chip `#walk-btn` `aria-pressed="true"`.
2. **Đi**: 60 × `tick(0.05, { z: 1 })` → đã đi ≥ 2 m × props (trừ khi bị chặn ngay — thì xoay 90° và thử lại, tối đa 4 hướng);
   mọi vị trí trên đường đi đều `canStand`; chân luôn ≈ `walkHeight` (±0,05).
3. **Không xuyên**: dịch nhân vật tới sát một collider/block có sẵn (lấy từ `site`), đi thẳng vào 5 s → vẫn ngoài.
4. **Không xuống nước** (world có biển/sông): đặt ở mép nước, đi về phía nước 10 s → vẫn trên bờ.
5. **Ra**: `Escape` → `rig.mode === 'overview'`, nhân vật khỏi scene, `world.people` như trước khi vào.
6. **Không lỗi console** (fixture `page.errors` của `helpers.js`).

Riêng NGHINH PHONG / PYN / thanhpho:
7. **Thẻ giới thiệu**: dịch tới cạnh tháp → `#walk-action` hiện tên tháp; `E` → `#info-card` mở, focus vào trong; `Escape`
   đóng, focus về chỗ cũ; vẫn đang đi dạo (Esc lần 2 mới thoát).
8. **Nói chuyện**: tới cạnh một du khách → `E` → người đó dừng (vị trí không đổi 2 s mô phỏng), quay về phía nhân vật (góc < 30°),
   bong bóng có trong scene; sau thời gian nói → đi tiếp.
9. **Tác giả**: tới cạnh `W.host` → `E` → `#host-card` mở (dùng lại thẻ hiện có).
10. **Ngồi** (giai đoạn 4): tới ghế → `E` → hông gập (góc bone hông ≈ 90°), vị trí = `seat`; đi tiếp → đứng dậy.
11. **Mua**: xe đẩy → bone đồ ăn tay trái scale 1; 30 s mô phỏng → 0.
12. **Cho ăn** (PYN): cừu trong bán kính lại gần hơn sau 4 s; bồ câu không bay đi trong lúc cho ăn.
13. **Chụp ảnh**: `#walk-photo-save` tạo tải xuống `pyn-<world>-<chỗ>.png` (`page.waitForEvent('download')`).
14. **Ban đêm** (`?clock` tới 23 h như `night.spec.js`): không có `talk` của người đã về; xe đẩy không `buy`.

Tương tác với phần còn lại của app:
15. **Thuyết minh**: đang thuyết minh, bấm `R` → thuyết minh dừng; `?walk` mở NGHINH PHONG → thuyết minh **không** tự chạy.
16. **Đổi world khi đang đi dạo** (`N`) → thoát chế độ, không lỗi; **2 vòng** đổi world có vào/ra đi dạo → `renderer.info`
    geometry/texture/programs như vòng đầu (mẫu `switching.spec.js`).
17. **Phím cũ vẫn chạy**: sau khi thoát, `W`/`E` lại bay camera toàn cảnh; phím số chuyển chế độ camera và thoát đi dạo.
18. **Tạm dừng**: Space → world đứng, `tick` vẫn đi được.
19. **`prefers-reduced-motion`**: vào chế độ là cắt cảnh (camera tới vị trí ngay frame sau).

#### 9.4 Điện thoại (`tests/e2e/mobile.spec.js`, Pixel 7)

- Chip đi dạo chạm được; `#walk-stick` hiện (chỉ khi `pointer: coarse` — trên máy bàn ẩn, kiểm ở 9.3).
- Kéo cần gạt lên (`touchscreen` / `dispatchEvent` touch) rồi `tick` → nhân vật đi về trước.
- Vuốt nửa phải màn hình → yaw camera đổi, nhân vật không đi.
- Chạm thẳng vào tháp trên màn hình (vị trí chiếu như `host.spec.js`) → nhân vật tự đi tới rồi `#info-card` mở.
- Nút hành động ≥ 44 × 44 px.

#### 9.5 Truy cập, ngôn ngữ, phím tắt

- `a11y.spec.js`: thêm trạng thái "đang đi dạo + thẻ giới thiệu mở" vào các trang axe quét (không lỗi serious/critical);
  `#walk-action`, `#walk-btn`, `#walk-stick` có tên đọc được; thẻ là `dialog` hoặc `role="dialog"` có nhãn.
- `i18n.spec.js`: `?lang=en` → chip, nút hành động, thẻ tháp, câu nói bằng tiếng Anh; `?lang=ko` không phát mp3 (chặn
  `'**/tour/*.mp3*'` như test hiện có, khẳng định không có request).
- `keys.spec.js`: `R` có trong bảng phím tắt (dòng `data-needs` luôn hiện), `E`/`Esc` khi đi dạo; không phím cũ nào đổi nghĩa
  ngoài chế độ đi dạo.

#### 9.6 Hiệu năng (đo tay, ghi vào `docs/performance.md`)

- NGHINH PHONG, `?stats`, cùng góc: draw call và ms/frame toàn cảnh trước/sau (không đổi khi chưa vào chế độ); khi đi dạo:
  +≤ 3 draw call (nhân vật, vòng chọn, bong bóng), dò tương tác < 0,2 ms/lần trên máy bàn.
- Điện thoại (Pixel 7 giả lập không đo được GPU thật): ghi số trên một máy thật nếu có, không thì ghi là chưa đo.

### 10. Giai đoạn (và test đi kèm)

| Giai đoạn | Làm | Test phải xanh |
|---|---|---|
| 1. Đi lại | mode `walk`, nhân vật, `stroll.js` (cả `blocks` từ `world.buildings`), camera, máy tính + điện thoại, chip/phím/`?walk`, chữ | 9.1 walk/stick, 9.3 #1–6, 15–19, 9.4 (trừ chạm vật), 9.5, golden |
| 2. Thẻ giới thiệu | `world.interactables`, dò tầm, nút hành động, chạm vật, `info` | 9.1 interact, 9.3 #0, #7, 9.4 chạm vật, golden |
| 3. Nói chuyện | `talk` cho mọi loại người + tác giả | 9.1 talk, 9.3 #8, #9, #14 |
| 4. Hành động | `sit` → `buy` → `feed` → `photo` (mỗi cái một PR được) | 9.3 #10–13 |
| 5. (Tuỳ chọn) Xe phanh | chướng ngại tùy chọn trong `updateTraffic` | `traffic.test.js` so bản cũ giữ nguyên; e2e: xe dừng trước nhân vật |

Mỗi giai đoạn một PR, `npm run check` xanh, golden và ảnh chuẩn không đổi.

## Rà soát (2026-12-11) — điều đã sửa trong bản này

- **Nhà từ bản đồ không chặn gì**: `buildings.js` chỉ `claimRect`, không vào `colliders`; thêm vào `colliders` sẽ đổi golden
  (`streetlife`, `NavGrid` đọc nó) → dựng hộp chặn từ `world.buildings` có sẵn, phía app (mục 3). Camera đi dạo cũng phải xét nó (`site.occludes` không biết nhà).
- **Mặt lát quảng trường tháp** là `landmark.walkHeight`, không phải `site.surface` → nhân vật phải hỏi cả nó.
- **`tourWords` không chung cho mọi công trình** — chỉ tháp Nghinh Phong có thuyết minh; nút "Nghe" chỉ hiện khi có `tour`.
- **Bồ câu sợ người trong `world.people`** — nhân vật cũng vậy; cho ăn phải tạm tắt.
- **Bóng đổ** gom lúc dựng — nhân vật phải tự đăng ký.
- **Thuyết minh tự chạy** khi mở trang chủ — `?walk` phải tắt nó.
- **`Person.setUmbrella` bỏ qua khi có `carry`** — đồ ăn là bone riêng.
- **Test không chờ frame**: GPU phần mềm vài frame/giây → `walk.tick()` gọi thẳng, như `simulate()`.
- **Unit test không dựng được cả world** → kiểm danh sách tương tác ở e2e.

## Quyết định của người viết thiết kế (chủ dự án xem lại)

- Phím vào chế độ là **R** (còn trống); E/Enter tương tác; Esc thoát.
- Nhân vật là tác giả (cầm laptop), ngoại hình cố định (không ngẫu nhiên mỗi lần).
- Không cho xuống nước, không đi trên ray (trừ chỗ chắn tàu), không vào hầm.
- Xe đi xuyên nhân vật ở giai đoạn đầu; phanh là giai đoạn 5.
- Đồ ăn biến mất sau 30 s; chim/cừu kéo lại ~8 s.
- Ảnh check-in tải về máy, không lưu bộ sưu tập.

## Để người xây tự quyết

- Cấu trúc file trong `src/app/` (một `walk.js` hay tách `walk/`), lưới lọc tương tác có cần không (đo trước).
- Câu nói cụ thể cho từng loại người (vài câu mỗi loại, đúng giọng du khách hiện có).
- Hình vòng sáng chọn vật, kiểu cần gạt.
