---
name: character-acting
description: Direct and dress the toon animal characters of tools/video — expressions (faces), poses and actions, outfits (áo dài, dungarees, office, student, doctor, chef, police, teacher, athlete, artist, scientist…), accessories (nón lá, backpack, handbag, phone, glasses, chef hat, cane…), body builds (chubby, petite, slim, muscular, baby, child, elder), the cat library (coats, fur, ears, eye colours, tails, face shapes; family and job presets), babble voices that follow Vietnamese tones (Animal Crossing–like), lip sync, 3D stickers, and the animal species (cat, dog, buffalo, saola, rabbit, hamster, parrot) or adding a new one; preview them in seconds with the lookbook. Use when asked to change what a character feels, does, says or wears, add an expression/pose/voice/outfit/accessory/animal/character preset (biểu cảm, hành động, giọng nói, quần áo, phụ kiện, thân hình, thêm con vật, nhân vật mèo) in this repository.
---

# Diễn xuất nhân vật (`tools/video/`)

Nhân vật = **thân dùng chung** (`toon/rig.js`: chân que, tay xoay quanh vai, đầu cầu to) + **một file loài**
(`species/<loài>.js`) + **quần áo** (`outfits/`) + **phụ kiện** (`accessories/`) + **mặt vẽ** (`toon/face.js`) +
**sticker 3D** (`toon/stickers.js`) + **giọng** (`audio/voices.py`). Thêm quần áo, phụ kiện, biểu cảm, tư thế, loài:
mỗi thứ là **một mục trong một bảng** (`OUTFITS`, `ACCESSORIES`, `EXPRESSIONS`, `POSES`, `SPECIES`) — không sửa `rig.js`. Kiểu hoạt hình: tô 3 mảng (`MeshToonMaterial` + ramp), viền đen = mặt sau đẩy ra
theo pháp tuyến (bề rộng không đổi trên màn hình). Cao ≈ 1 đơn vị trước khi scale; đầu ở `HEAD_Y` = 0,66.

## Xem nhanh: lookbook

```bash
node tools/video/lookbook.mjs tools/video/looks/outfits.json /tmp/look.png   # ~20 s, nền trơn, không cần world
```

Mỗi ô: `{ species | preset, body?, look?, outfit?, accessories?, colors?, expr?, pose?, u?, open?, turn?, camera?, label? }` (`turn` 1,0 = nhìn
nghiêng, 3,1 = sau lưng). **Thêm hay sửa gì ở nhân vật thì xem lookbook trước** (thẳng, nghiêng, sau lưng), rồi mới
dựng trong world bằng `make.mjs --frames`. Cũng chạy được trong trình duyệt: `npm run dev` →
`/tools/video/lookbook.html?spec=<JSON đã encodeURIComponent>`.

Trong kịch bản (skill **video-production** cho phần còn lại), mỗi beat:

```json
{ "t0": 4.8, "t1": 6.8, "who": "meo", "expr": "smug", "pose": "hip", "line": "Nón lá tui đẹp hông?", "mood": 0.97 }
```

Nhiều nhân vật: mỗi người một chuỗi beat riêng (`who`), được chồng thời gian lên nhau; người không nói để
`"line": ""` (khung thoại hiện câu của beat có lời gần nhất). Beat của cùng một nhân vật không được chồng nhau.

## Biểu cảm (`expr`)

| Tên | Mắt | Miệng | Sticker |
|---|---|---|---|
| `happy` | `arc` ^ ^ | `smile` | — |
| `love` | `heart` | `smile` | tim bay lên |
| `smug` | `wink` (nháy + mí khép) | `smirk` | — |
| `shock` | `wide` (tròng nhỏ, mày nhướng) | `o` | mồ hôi |
| `angry` | `glare` + gân trán, mặt đỏ | `shout` | — |
| `cry` | `tears` (nhắm, dòng nước mắt) | `wail` | nước mắt rơi |
| `dizzy` | `spiral` | `wavy` | sao bay vòng |
| `excited` | `sparkle` (mắt to long lanh) | `smile` | lấp lánh quanh đầu |
| `laugh` | `squint` (> <) | `grin` (miệng D) | — |
| `shy` | `down` (nhìn xuống, mày lo) | `tiny` | má đỏ đậm + gạch /// |
| `sleepy` | `sleepy` (mí sụp) | `yawn` | Zzz bay lên |
| `sad` | `sad` (mắt to ướt) | `frown` | — |
| `blank` (mặt ngơ) | `flat` (mí dày phẳng lì) | `flat` (gạch ngang) | — |
| `cheeky` (tinh nghịch) | `wink` (nháy một mắt) | `tongue` (lè lưỡi) | — |

Mỗi (biểu cảm × miệng mở/đóng) là một texture vẽ sẵn lúc dựng nhân vật; đổi bằng `setFace(expr, open)` —
không tạo texture mỗi khung. **Thêm biểu cảm**: viết mắt/miệng mới trong `EYES`/`MOUTHS` (vẽ quanh (0,0) = tâm
mặt, mắt ở x = ±`eyeX`, y ≈ −10; miệng y ≈ +60…+120) hoặc dùng lại, rồi thêm vào `EXPRESSIONS`
(`{ eyes, mouth, blush?, tint?, vein? }`) **trước khi** dựng nhân vật; sticker kèm theo: `STICKERS_FOR[tên] = ['hearts']`.
Thêm tên vào `EXPRESSIONS`/`NAMES` trong `tests/unit/video-acting.test.js` (cả quần áo, phụ kiện mới).

## Tư thế, hành động (`pose`)

`acting.js` `POSES`: hàm của `u` (giây từ đầu beat) → `{ L, R, H, y, z }`: xoay tay trái/phải `[x, y, z]` quanh vai
(**x âm = đưa ra trước**, z = giơ sang ngang; tay ngắn 0,18 nên giơ thẳng lên sẽ bị đầu che), xoay đầu `H`,
nhún/nhảy `y` (× chiều cao), nghiêng người `z`. Có sẵn: `stand wave clasp hip shock angry cry dizzy cheer`
`phone` (cúi nhìn điện thoại) `selfie` (giơ điện thoại lên cao) `shy` (hai tay trước bụng, lắc lư) `sleepy`
(gật gù rồi giật mình) `laugh` (ôm bụng cười) `stare` (đứng im, quay đầu chậm nhìn — đi với `blank`). Tay vào trong (về phía thân): L có `z` âm, R có `z` dương.
0,15 s đầu mỗi beat tự chuyển êm từ tư thế trước (`poseAt`). Chuyển động theo thời gian → viết bằng `sin(u…)`
trong hàm tư thế, không giữ trạng thái giữa các khung (khung được dựng song song, không theo thứ tự).

Hành động riêng một cảnh (nón bay mất rồi rơi trúng đầu, đầu bẹp lại khi bị đập…): hàm `update(t, { cast })`
trong `scenes/<id>.js`, cộng thêm vào vị trí nghỉ của phụ kiện (`ch.props['non-la'].object`), `ch.head.scale`…

## Giọng nói và khớp miệng

`audio/voices.py`: mỗi chữ trong `line` = một âm tiết hát ngắn (~0,13 s), tổng hợp cộng hài (không dùng mẫu âm):
- **nguyên âm chính** của âm tiết → formant (`FORMANTS`); **thanh điệu** → đường cao độ (`vn.contour`: sắc lên,
  huyền xuống, hỏi trũng, ngã gãy giữa chừng, nặng thấp và ngắn); phụ âm đầu → tiếng xì/bật/ngân mũi;
- dấu câu → nghỉ (`,` 0,14 s · `! ? .` 0,2 s · `...` 0,32 s); `mood` nhân cao độ (sốc 1,18, giận 0,9);
- **từ đặc biệt của loài**: mèo "meo" = tiếng meo thật (0,34 s, cao độ lên-xuống, formant i→a→u), chó "gâu" = sủa.

Miệng mở trong 80 % mỗi âm tiết (cả âm dài như "meo") — `mouthOpen()`, từ `timeline.json` do `mix.py` ghi.
Chữ trong khung thoại hiện theo từng âm tiết. Câu quá dài cho beat → `mix.py` báo lỗi: tách câu hoặc kéo dài beat.

**Thêm giọng**: một mục trong `VOICES` (`f0` cao độ gốc Hz, `fs` nhân formant, `special` từ → hàm tạo âm). Nhân vật
dùng giọng = `cast[].voice` hoặc tên loài. Từ đặc biệt: khóa ngắn (< 3 chữ, như `o`) phải là cả từ; khóa dài khớp
đầu từ ("meo" trong "meooo"); khóa có dấu (`chít`) khớp đúng chữ viết.

| Giọng | f0 | Từ đặc biệt |
|---|---|---|
| `cat` | 560 | "meo" → tiếng meo |
| `dog` | 380 | "gâu" → sủa |
| `trau` | 230 (formant thấp) | "ò" / "ọ" → rống ò… dài |
| `saola` | 470 | — |
| `rabbit` | 640 | — |
| `hamster` | 760 | "chít" → kêu chít |
| `parrot` | 820 | "chíp", "chiếp" → hai tiếng hót |
| `tibetan-fox` | 300, `flat` (thanh điệu chỉ lên xuống 1/3: giọng đều đều) | — |

Không nghe thử được trong container: **người dùng phải nghe** bản mix mới (`audio.wav`) trước khi coi là xong.

## Các loài có sẵn

| `species` | Là gì | Nét riêng | Hợp với |
|---|---|---|---|
| `cat` | mèo | tai nhọn, vằn, ria | mọi bộ |
| `dog` | chó | tai cụp, mảng lông mắt, mũi to | mọi bộ |
| `trau` | trâu — linh vật nông thôn Việt Nam | sừng cong lưỡi liềm, mõm to có lỗ mũi, đuôi mảnh | `shirt` đỏ, nón lá |
| `saola` | sao la — loài quý hiếm chỉ có ở Trường Sơn | lông nâu hạt dẻ, sọc trắng trên mặt, 2 sừng dài thẳng | áo dài |
| `rabbit` | thỏ | tai dài hồng, răng cửa, đuôi bông | yếm hồng |
| `hamster` | chuột hamster | tròn, má trắng, tai tròn, chân hồng, không đuôi | mọi bộ |
| `parrot` | vẹt yến phụng | mặt vàng, chấm má xanh, mỏ 3D, sọc sau đầu, đuôi dài | `bare` (tay là cánh) |
| `tibetan-fox` | cáo Tây Tạng | đầu rộng dẹt mặt vuông, má xám, cằm trắng, mắt nhỏ, đuôi bông chóp trắng | `bare`, `blank` + `stare` |

Nhân vật là của mình: đừng vẽ lại linh vật có bản quyền (Trâu Vàng SEA Games 22, Sao La SEA Games 31…) — chỉ lấy con vật.

## Thư viện nhân vật (preset) — gia đình mèo, mèo đi làm

Trong `cast`: `{ "id": "ong", "preset": "ong-meo", "offset": [-0.6, 0] }` — lấy loài, ngoại hình, thân hình, bộ đồ,
phụ kiện, cao độ giọng (`pitch`) và tên từ `characters/cats.js`; trường nào cast tự ghi thì thắng (`look`, `outfit`
gộp từng trường; `accessories` thay cả danh sách). `stage.js`, `lookbook.js` và `make.mjs` (ghi `scene.json` đã giải
preset cho `mix.py`/`post.py`) đều dùng `castMember()` của `characters/index.js`. Xem cả bộ: `looks/cats.json`;
cảnh mẫu: `scenes/gia-dinh-meo.json`.

| preset | Ai | Thân | Ngoại hình | Đồ |
|---|---|---|---|---|
| `ong-meo` | Ông Mèo | `elder` | xám, lông dài, mắt hổ phách, mặt tròn | `cardigan`, kính, gậy |
| `ba-meo` | Bà Mèo | `elder` | trắng, tai cụp, mắt xanh | `cardigan` + váy, kính, túi |
| `bo-meo` | Bố Mèo | `chubby` | mướp cam, mắt vàng | `office`, điện thoại |
| `me-meo` | Mẹ Mèo | `slim` | tam thể, mắt xanh lá, mặt dài | áo dài xanh, túi |
| `anh-meo` | Anh Mèo | `child` | mèo mun cổ trắng (tuxedo) | `student`, ba lô |
| `em-be` | Bé Mèo | `baby` | xám lông xoăn, mắt hai màu, đuôi cụt | `onesie`, núm vú, nơ |
| `meo-bac-si`, `meo-dau-bep`, `meo-canh-sat`, `meo-giao-vien`, `meo-van-dong-vien`, `meo-hoa-si`, `meo-khoa-hoc`, `meo-van-phong`, `meo-thuong-ngay` | nghề nghiệp, thường ngày | | | |

**Thêm nhân vật**: một mục trong `characters/cats.js` (hay file mới cho loài khác, gộp vào `CHARACTERS`), dòng vào
`looks/cats.json`. `tests/unit/video-characters.test.js` soát mọi preset dựng được từ thứ có thật.

## Thân hình (`body`)

`"body": "chubby"` trong cast (hoặc ô lookbook); bảng `BODIES` ở `toon/bodies.js`: `normal`, `chubby` (mũm mĩm),
`petite` (nhỏ nhắn), `slim` (cao gầy), `muscular` (cơ bắp: thêm ngực), `baby`, `child`, `elder` (lưng hơi còng).
Hệ số: `W/D/H` thân (ngang, sâu, cao), `L` chân, `legR` cỡ chân, `arm: [to, dài]`, `K` cỡ đầu, `stoop`, `chest`.
Thân dựng ở cỡ chuẩn rồi co giãn theo phần (`hips` → `trunk`, tay, đầu), nên quần áo, phụ kiện mọi bộ đều vừa;
đồ cầm tay gắn ở `userData.hand` của tay. Một object (`{ "W": 1.2 }`) = `normal` sửa vài số. Cảnh co đầu thì nhân với
`ch.body.K` (`meo-non-la.js`). Giọng trẻ/già: `pitch` trong cast (× giọng loài).

## Ngoại hình mèo (`look`)

`"look": { "coat": "calico", "fur": "long", "ears": "fold", "eyes": "odd", "tail": "fluffy", "face": "flat" }`, mọi
trường tùy chọn (`species/cat.js` `variant()`; không `look` = Mèo Cam y như cũ):

- `coat`: `tabby` (mướp cam), `grey` (mướp xám), `solid` (xám xanh Anh), `black`, `white`, `tuxedo` (đen cổ trắng,
  sọc trắng sống mũi), `calico` (tam thể), `siamese` (Xiêm: mặt nạ quanh mõm, tai/đuôi/chân sẫm, mắt xanh). `colors`
  của cast vẫn đè được từng màu.
- `fur`: `short`, `long` (bờm quanh cổ, chỏm lông ở tai, đuôi xù), `curly` (lọn xoăn trên đầu).
- `ears`: `up`, `fold` (cụp về trước), `big`.
- `eyes`: `blue`, `green`, `yellow`, `amber`, `copper`, `odd` (xanh + vàng), `"#hex"` hay `[trái màn hình, phải]`.
  Màu mắt là tròng quanh con ngươi (`face.iris`, `toon/face.js`) — chỉ thấy ở biểu cảm mắt mở (`shock`, `excited`,
  `smug`…), `happy` mắt nhắm.
- `tail`: `long`, `short` (đuôi cụt), `fluffy`. `face`: `normal`, `round`, `long`, `flat` (mũi tẹt kiểu Ba Tư).

Loài khác muốn có biến thể: thêm `variant(look)` trả về một species (xem cat.js); rig gọi nó nếu có.

## Thêm một con vật

0. Xem `looks/species.json` (mọi loài, thẳng, nghiêng, sau lưng) để so: con mới phải cùng cỡ, cùng kiểu.
1. Chép `species/cat.js` → `species/<loài>.js`: `colors` (fur, furDark, muzzle, inner, paw, legs), `head`
   (`radius`, `scale`), `face.eyeX`, `tail` (điểm của đường cong + bán kính, hoặc `null`), `paintBase(c, col)`
   (lông + mõm trên cả texture; tâm mặt `FACE_CENTER`), `paintDetails(c, col)` (mũi, ria… quanh (0,0)),
   `ears({ head, part, toon, col, R, taperedTube })` — mọi thứ gắn trên đầu: tai, sừng (`taperedTube(điểm, r gốc,
   r ngọn)`: ống cong thon dần, xem `trau.js`, `saola.js`), mỏ (`parrot.js`). Màu riêng (sừng, mỏ) thêm vào
   `colors`. `tail`: `{ points, radius: r | [r gốc, r ngọn], color? }` hoặc đuôi bông `{ ball: r, at: [x, y, z] }`
   (`rabbit.js`), `null` = không đuôi; `tip: { color, size }` = chóp đuôi khác màu (`tibetan-fox.js`). `face.lid`: màu mí mắt (khóa trong `colors`) khi quanh mắt không phải màu `fur`. Miệng 3D thay miệng vẽ (mỏ vẹt): `face.mouth: false` và `ears()` trả `{ mouth(open, expr) }` — rig gọi mỗi khi đổi mặt (mỏ dưới há ra khi nói, há sẵn với `shock`/`laugh`…); `face.mouthY` chỉ dời miệng vẽ xuống. Xem gần bằng lookbook `"camera": [1.7, 0.72, 0.64]`. Không mặc đồ: outfit `bare`
   (thân màu lông, bụng màu `colors.belly` hoặc `muzzle`).
2. Thêm vào `species/index.js`, vào `looks/species.json`; giọng vào `VOICES` (`audio/voices.py`).
   `tests/unit/video-species.test.js` soát đủ màu, đầu, giọng.
3. Thử: lookbook (thẳng, nghiêng `turn` 1, sau lưng `turn` 2,4), rồi một cảnh nhỏ (`scenes/linh-vat.json`) với
   `make.mjs --frames …`. Mặt là texture trên cầu: nhìn nghiêng sẽ cong theo đầu — đúng như mong muốn.

## Quần áo

`"outfit": { "id": "ao-dai", "color": "#d94f6b", "accent": "#ffb3c4" }` — bỏ `id` là `shirt` (áo ngắn 2 cúc, như cũ:
`{ "shirt": "#3f8fd9" }` vẫn chạy). Có sẵn:

| id | Là gì | Tùy chọn |
|---|---|---|
| `shirt` | áo ngắn, 2 cúc | `color` (hay `shirt`), `buttons: false` |
| `ao-dai` | áo dài: thân ôm, tay dài, hai tà trước/sau xẻ hông tới mắt cá, quần trắng | `color`, `accent` (màu hoa; `false` = trơn), `pants` |
| `dungarees` | yếm jean + áo thun, quần đùi, 2 dây, 2 cúc vàng | `color` (jean), `shirt` |
| `bare` | không mặc gì: thân màu lông, bụng sáng | `belly: false` |
| `tee` | áo thun hình cá + quần jean (thường ngày) | `color`, `print`, `pants` |
| `office` | vest + sơ mi trắng + cà vạt (công sở) | `color`, `tie`, `pants` |
| `student` | sơ mi trắng, khăn quàng đỏ, quần sóc xanh đen (học sinh) | `scarf`, `pants` |
| `doctor` | áo blouse trắng dài mở vạt, đồ xanh bên trong, ống nghe | `scrubs`, `length` |
| `chef` | áo đầu bếp hai hàng cúc, khăn cổ đỏ | `scarf`, `pants` |
| `police` | áo xanh đậm, túi ngực, sao vàng trơn, thắt lưng (chung chung, không phù hiệu thật) | `color` |
| `teacher` | áo len mở trên áo sơ mi, bút đỏ | `color`, `blouse`, `skirt` |
| `athlete` | áo ba lỗ có số + quần đùi | `color`, `number`, `stripe` |
| `artist` | áo choàng vẽ dính sơn | `color` |
| `scientist` | áo phòng thí nghiệm cài cúc, áo xanh ngọc, bút | `shirt`, `length` |
| `cardigan` | áo len đan có cúc (ông bà) | `color`, `pants`, `skirt` |
| `onesie` | áo liền quần em bé, yếm hình chân mèo | `color` |

Thêm trong `outfits/fashion.js`: `hoodie` (áo nỉ có mũ, túi kangaroo), `jacket` (áo khoác khóa kéo), `sweater` (áo len cổ lọ), `raincoat` (áo mưa vàng), `pajamas` (đồ ngủ), `tuxedo` (`lapel`, `bow`), `waiter` (`vest`, `bow`), `apron` (`apron`; barista/bán hàng), `hotel` (nhân viên khách sạn), `farmer` (nông dân), `ao-ba-ba` (áo bà ba đen + khăn rằn: `scarfA`, `scarfB`), `sundress` (đầm có hoa; `skirt` đổi màu váy), `swimwear` (đồ bơi, `stripe`).

**Giày dép** không phải bộ đồ mà là một trường của nó: `"outfit": { "id": "tee", "shoes": "sneakers" }` hay `"shoes": { "id": "boots", "color": "#6b4a2f" }`. Bảng `SHOES` trong `outfits/shoes.js`: `sneakers` (giày thể thao; `color`, `sole`), `boots`, `rain-boots` (ủng cao su), `heels` (cao gót), `sandals` (dép quai hậu; `color`, `sole`), `flip-flops` (dép tông), `loafers` (giày lười), `slippers` (dép lông). Không có `shoes` = bàn chân trần. Thêm giày: một hàm `({ part, toon, o, f }) => Group` cho MỘT bàn chân (gốc dưới mắt cá, +z là mũi giày).

Mọi bộ trong `outfits/wear.js` nhận thêm `skirt: '#màu'` (váy thay quần), `pants`, `color`.

**Thêm bộ áo vẽ** (cách nhanh nhất): một mục trong `DRESS` (`outfits/wear.js`): `base` (màu), `paint(c, o)` vẽ mặt
trước lên canvas 512×192 quấn quanh thân (x 256 = giữa ngực, nhìn thẳng thấy 128…384; y 0 = vai, 711 px mỗi đơn
vị), `sleeve`, `pants`, `skirt` (vạt áo dài), `extra()` (khối 3D: khăn quàng). **Bộ có hình khối riêng**: một hàm trong `outfits/index.js` `({ part, toon, col, o }) => { body, sleeve, pants? }` + tên trong
`OUTFITS`. Kích thước thân (giống nhau mọi loài) ghi ở đầu file: thân y 0,195…0,465, vai (±0,115; 0,43), chân x ±0,06.
`sleeve` = material của tay áo (`null` = tay trần), `pants` = `{ color, radius?, height? }` bọc chân từ hông xuống.
Khối mỏng (tà áo) dùng `extrude(shape, dày, bevel)` của `kit.js` — cạnh bo tròn thì viền đen liền.

## Phụ kiện

`"accessories": ["non-la", { "id": "phone", "color": "#ff7eb6" }, { "id": "handbag", "slot": "handR" }]`.

| id | Chỗ | Tùy chọn |
|---|---|---|
| `non-la` | đầu | — (cảnh `meo-non-la` thổi bay nó) |
| `helmet` | đầu | `color` |
| `backpack` (ba lô) | lưng; quai qua vai xuống ngực | `color` |
| `handbag` (túi xách) | tay trái (`handL`), luôn thõng thẳng xuống dù tay vung | `color`, `slot` |
| `phone` (điện thoại) | tay phải (`handR`), màn hình luôn quay về mặt chủ | `color` |
| `glasses` (kính) | đầu, trước mắt | `color`, `shape: 'square'` |
| `goggles` (kính bảo hộ) | đầu, đẩy lên trán | `color` (dây) |
| `chef-hat`, `police-cap`, `beret` (mũ nồi), `headband` (băng đô), `bow` (nơ) | đầu | `color` |
| `pacifier` (núm vú giả) | miệng — em bé nói thì bỏ đi | `color` |
| `book` (sách) | tay trái | `color`, `slot` |
| `brush` (cọ), `flask` (bình thí nghiệm), `cane` (gậy chống) | tay phải | `color`, `slot` |

Thời trang (`accessories/fashion.js`): mũ `cap` (`peak`, `backwards`), `beanie` (`cuff`, `pompom: false`), `straw-hat` (nón rơm), `top-hat`, `crown` (`jewel`), `cowboy-hat`, `bucket-hat`, `party-hat`, `flower-crown`; mặt/đầu `headphones`, `sunglasses` (`lens`, `shape`); cổ/thân `scarf`, `khan-ran` (khăn rằn), `bowtie`, `necklace` (`gem`), `shoulder-bag`; tay `watch` (trái), `umbrella` (phải). Xem cả bộ: `looks/fashion.json`.

**Thêm món mới**: hàm `({ part, toon, R, col, o }) => { object, slot, rest }` trong `accessories/gear.js` (`GEAR`) hay
`accessories/index.js` (`ACCESSORIES`). Mắt vẽ ở (±0,44 R; −0,08 R; 0,95 R), miệng (0; −0,5 R; 0,86 R). `slot`: `head`, `body`, `handL`, `handR` (gốc ở vai, bàn tay ở `PAW_Y`). `rest`: `position`,
`rotation`, và cho đồ cầm tay: `keep` (giữ hướng so với thân — túi thõng xuống) hoặc `aim: 'head'` (mặt +z quay về
mặt chủ — màn hình). Kích thước theo bán kính đầu `R` cho đồ đội đầu. Sau khi đặt tay, `stage.js` gọi
`ch.resetProps()` để đưa mọi phụ kiện về chỗ; cảnh muốn làm bay nón thì sửa sau lời gọi đó (`update()` của cảnh).

## Sticker

`STICKERS_FOR[biểu cảm] = ['hearts' | 'stars' | 'tears' | 'sweat' | 'twinkles' | 'zs']`. Loại mới: tạo mesh trong
`createStickers()` (vài cái, dùng `part()`), cho chạy trong `animateStickers()` theo `u` (giây từ đầu beat).

## Luật

- Mọi khối dùng `part(geo, mat)` (mesh + viền, đổ bóng) và `toonMaterial()`; phần đen/nhỏ thì `outline: false`
  (viền trên khối dẹt sinh gai).
- `stage.js` bật lớp `MASK_LAYER` cho mọi thứ trong `ch.group` và `ch.blob` (sticker, phụ kiện nằm trong nhóm) —
  thứ gì cảnh thêm ngoài nhóm thì tự bật lớp đó, không thì nó mất khỏi mặt nạ (bị làm mờ như nền).
- Nhân vật và giọng là của mình: không vẽ lại nhân vật, không lấy âm thanh của game/kênh khác.
