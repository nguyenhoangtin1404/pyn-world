---
name: character-acting
description: Direct the toon animal characters of tools/video — expressions (faces), poses and actions, babble voices that follow Vietnamese tones (Animal Crossing–like), lip sync, 3D stickers (hearts, stars, tears, sweat), accessories (nón lá, helmet), and adding a new animal species. Use when asked to change what a character feels, does or says, add an expression/pose/voice/animal (biểu cảm, hành động, giọng nói, thêm con vật) in this repository.
---

# Diễn xuất nhân vật (`tools/video/`)

Nhân vật = **thân dùng chung** (`toon/rig.js`: chân que, áo, tay xoay quanh vai, đầu cầu to) + **một file loài**
(`species/<loài>.js`) + **phụ kiện** + **mặt vẽ** (`toon/face.js`) + **sticker 3D** (`toon/stickers.js`) +
**giọng** (`audio/voices.py`). Kiểu hoạt hình: tô 3 mảng (`MeshToonMaterial` + ramp), viền đen = mặt sau đẩy ra
theo pháp tuyến (bề rộng không đổi trên màn hình). Cao ≈ 1 đơn vị trước khi scale; đầu ở `HEAD_Y` = 0,66.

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

Mỗi (biểu cảm × miệng mở/đóng) là một texture vẽ sẵn lúc dựng nhân vật; đổi bằng `setFace(expr, open)` —
không tạo texture mỗi khung. **Thêm biểu cảm**: viết mắt/miệng mới trong `EYES`/`MOUTHS` (vẽ quanh (0,0) = tâm
mặt, mắt ở x = ±`eyeX`, y ≈ −10; miệng y ≈ +60…+120) hoặc dùng lại, rồi thêm vào `EXPRESSIONS`
(`{ eyes, mouth, blush?, tint?, vein? }`) **trước khi** dựng nhân vật; sticker kèm theo: `STICKERS_FOR[tên] = ['hearts']`.
Thêm tên vào danh sách trong `tests/unit/video-acting.test.js`.

## Tư thế, hành động (`pose`)

`acting.js` `POSES`: hàm của `u` (giây từ đầu beat) → `{ L, R, H, y, z }`: xoay tay trái/phải `[x, y, z]` quanh vai
(**x âm = đưa ra trước**, z = giơ sang ngang; tay ngắn 0,18 nên giơ thẳng lên sẽ bị đầu che), xoay đầu `H`,
nhún/nhảy `y` (× chiều cao), nghiêng người `z`. Có sẵn: `stand wave clasp hip shock angry cry dizzy cheer`.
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

**Thêm giọng**: một mục trong `VOICES` (`f0` cao độ gốc Hz — mèo 560, chó 380; `fs` nhân formant; `special`
từ → hàm tạo âm). Nhân vật dùng giọng = `cast[].voice` hoặc tên loài.

## Thêm một con vật

1. Chép `species/cat.js` → `species/<loài>.js`: `colors` (fur, furDark, muzzle, inner, paw, legs), `head`
   (`radius`, `scale`), `face.eyeX`, `tail` (điểm của đường cong + bán kính, hoặc `null`), `paintBase(c, col)`
   (lông + mõm trên cả texture; tâm mặt `FACE_CENTER`), `paintDetails(c, col)` (mũi, ria… quanh (0,0)),
   `ears({ head, part, toon, col, R })`. `species/dog.js` là ví dụ thứ hai (tai cụp, mảng lông, mũi to).
2. Thêm vào `species/index.js`; giọng vào `VOICES` (`audio/voices.py`).
3. Thử: một cảnh nhỏ như `scenes/cho-meo.json`, `node tools/video/make.mjs <cảnh> --frames …`, mở ảnh xem
   từ chính diện và nghiêng (mặt là texture trên cầu: nhìn nghiêng sẽ cong theo đầu — đúng như mong muốn).

Phụ kiện: `accessories/index.js` (`non-la`, `helmet`) — `({ part, toon, R }) => { object, slot, rest }`; kích thước
theo bán kính đầu `R` để vừa mọi loài.

## Luật

- Mọi khối dùng `part(geo, mat)` (mesh + viền, đổ bóng) và `toonMaterial()`; phần đen/nhỏ thì `outline: false`
  (viền trên khối dẹt sinh gai).
- `stage.js` bật lớp `MASK_LAYER` cho mọi thứ trong `ch.group` và `ch.blob` (sticker, phụ kiện nằm trong nhóm) —
  thứ gì cảnh thêm ngoài nhóm thì tự bật lớp đó, không thì nó mất khỏi mặt nạ (bị làm mờ như nền).
- Nhân vật và giọng là của mình: không vẽ lại nhân vật, không lấy âm thanh của game/kênh khác.
