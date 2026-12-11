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

- **Nhân vật**: một `Person` (`kind: 'tourist'` để có máy ảnh) + `Walker`, do **app** tạo khi vào chế độ và hủy khi đổi
  world/thoát (`dispose`) — không nằm trong `World.steps()` nên golden không đổi. Cỡ × `scale.props`. Khi đi dạo, nó được thêm
  vào `world.people` để cửa mở, bồ câu bay khi tới gần; thoát thì gỡ ra.
- **Chỗ xuất phát**: điểm trên vòng `walk` của landmark đầu tiên → sân ga đầu tiên → anchor đầu tiên → điểm đi được gần
  `controls.target` nhất (tìm vòng xoắn quanh nó bằng `site.spotOK` + không phải nước).
- **Di chuyển**: tốc độ đi 1,4 m/s × props, Shift (hoặc đẩy cần gạt hết cỡ) chạy 3 m/s × props. Hướng đi theo hướng camera.
  Mỗi bước: thử vị trí mới → chặn nếu trong `colliders` (đẩy trượt dọc theo vật), nếu là nước (dưới `WATER_Y`, sông qua
  `world.rivers`), ngoài mép sa bàn, trên ray (trừ chỗ chắn tàu), trong hầm. Độ cao = `site.walkHeight`; bậc cao hơn
  0,5 m × props thì chặn. Dáng đi: `Walker.step` (theo quãng đường — đừng đổi).
- **Camera**: mode mới `walk` trong `CameraRig` (không vào `CAMERA_MODES` có phím số; chip riêng). Camera sau lưng, cách 4 m ×
  props, cao 1,8 m × props, xoay quanh nhân vật bằng kéo chuột/vuốt (yaw tự do, pitch −0,2…1,0), lăn chuột để gần/xa (2–10 m ×
  props). Khi `site.occludes(nhân vật, camera)` thì kéo camera vào gần (nội suy, không giật). Không xuống dưới đất.
  `OrbitControls` tắt khi đi dạo.
- **Vào / ra**: chip "🚶 Đi dạo" trong bảng camera, phím **R**, `?walk` trên URL. Ra: Esc, chip lại, hoặc chọn chế độ camera khác.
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
giới thiệu, nút "Nghe thuyết minh" nếu có `landmark` (dùng `tourWords(lang)` và bản thu hiện có; ngôn ngữ khác tiếng Việt chỉ
hiện chữ). Lời tháp chỉ dùng điều đã kiểm chứng (mục "Nội dung thuyết minh" trong CLAUDE.md).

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
  chúng), rồi tản ra.
- `photo`: nhân vật đi tới chỗ đứng, giơ máy (`person.photo`), camera chuyển sang khung nhìn từ sau vai về `look`, có nút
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

- **Unit** (`tests/unit/walk.test.js`): chặn bởi collider (tròn, hộp xoay), trượt dọc vật cản, không xuống nước, không ra mép;
  chọn thứ gần nhất phía trước; cần gạt → vector đi; lượt nói chuyện chọn câu không dùng rng.
- **E2E** (`tests/e2e/walk.spec.js`, mọi world): vào chế độ, đi về trước 3 s → vị trí đổi, vẫn trên đất; có ≥ 1 interactable ở
  NGHINH PHONG/PYN/thành phố; ngồi ghế → tư thế ngồi; nói chuyện → bong bóng hiện; thẻ giới thiệu tháp mở/đóng bằng Esc;
  thoát → về toàn cảnh. Đổi world 2 vòng khi đang đi dạo: số geometry/texture/shader như lần đầu.
- **Mobile** (`mobile.spec.js`): cần gạt kéo → nhân vật đi; chạm vật → nút hành động.
- **Golden + ảnh chuẩn không đổi** cho mọi world (tiêu chí nghiệm thu chính của bước 2). Không `--update-snapshots`.
- Hiệu năng: ghi draw call + ms/frame ở cùng góc (`?stats`) trước/sau trên NGHINH PHONG; số vào `docs/performance.md`.

### 10. Giai đoạn

1. **Đi lại**: mode `walk`, nhân vật, va chạm, camera sau lưng, điều khiển máy tính + điện thoại, chip/phím/`?walk`, chữ, test.
2. **Danh sách tương tác + thẻ giới thiệu**: `world.interactables`, nút hành động, chạm vật, `info` ở landmark/ga/cối
   xay/anchors; golden không đổi.
3. **Nói chuyện**: `talk` cho mọi loại người + tác giả.
4. **Hành động**: `sit` → `buy` → `feed` → `photo` (mỗi cái một PR nhỏ được).
5. (Tuỳ chọn) Xe phanh trước nhân vật.

Mỗi giai đoạn một PR, `npm run check` xanh.

## Quyết định của người viết thiết kế (chủ dự án xem lại)

- Phím vào chế độ là **R** (còn trống); E/Enter tương tác; Esc thoát.
- Nhân vật là du khách cầm máy ảnh, ngoại hình cố định (không ngẫu nhiên mỗi lần).
- Không cho xuống nước, không đi trên ray (trừ chỗ chắn tàu), không vào hầm.
- Xe đi xuyên nhân vật ở giai đoạn đầu; phanh là giai đoạn 5.
- Đồ ăn biến mất sau 30 s; chim/cừu kéo lại ~8 s.
- Ảnh check-in tải về máy, không lưu bộ sưu tập.

## Để người xây tự quyết

- Cấu trúc file trong `src/app/` (một `walk.js` hay tách `walk/`), lưới lọc tương tác có cần không (đo trước).
- Câu nói cụ thể cho từng loại người (vài câu mỗi loại, đúng giọng du khách hiện có).
- Hình vòng sáng chọn vật, kiểu cần gạt.
