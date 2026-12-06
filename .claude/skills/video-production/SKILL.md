---
name: video-production
description: Make a vertical short video (TikTok/Reels, 1080×1920) of toon characters in a PYN World scene (Nghinh Phong tower…) with tools/video — script a scene, render frames with Three.js in a headless browser, depth of field / colour grade / dialogue box, voices + music, MP4. Use when asked to make, render, preview or change a video, clip, short or scene (dựng video, quay clip, xuất MP4, cảnh phim) in this repository.
---

# Dựng video với `tools/video/`

Một cảnh = một file kịch bản JSON (+ một file JS nhỏ cho hành động riêng của cảnh). Một lệnh ra MP4:

```bash
npm install                                   # lần đầu (Playwright, Vite)
pip install numpy pillow                      # python3; cần thêm ffmpeg
node tools/video/make.mjs meo-non-la          # → .cache/video/meo-non-la/meo-non-la.mp4
node tools/video/make.mjs meo-non-la --frames 30,120,300   # chỉ vài khung xem trước (final/f_NNNN.png)
```

Máy không có GPU (container, CI): thêm `SOFTWARE=1`. Trình duyệt khác bản Playwright tải về:
`CHROMIUM_PATH=/đường/dẫn/chromium`. Đã có dev server chạy sẵn: `BASE=http://localhost:5173`.
Đo (SwiftShader, 4 CPU, 3 worker): ~4 s/khung (2 lượt vẽ) → 15 s video (462 khung) ≈ 12 phút; hậu kỳ ~1 s/khung/CPU.

**Luôn xem trước**: nhân vật mới (quần áo, phụ kiện, biểu cảm) bằng lookbook (`node tools/video/lookbook.mjs
<spec.json> <out.png>`, ~20 s, skill **character-acting**), cả cảnh bằng `--frames` (mỗi beat một khung) rồi mới
dựng cả video — và mở ảnh ra xem.

## Quy trình (make.mjs)

1. `audio/mix.py <scene.json> <dir>` — giọng nói, nhạc, hiệu ứng → `audio.wav` + `timeline.json`
   (thời điểm từng âm tiết: khớp miệng và chữ trong khung thoại). Câu dài hơn beat → báo lỗi, dừng.
2. Vite dev server + `render.mjs` (N worker song song, mỗi worker một đoạn khung): mở world, `stage.js`
   `prepare()` dựng dàn nhân vật, rồi mỗi khung `frame(t)` → chụp `raw_NNNN.png`; `mask(true)` → chụp
   `mask_NNNN.png` (chỉ nhân vật trên nền xanh lá) → `mask(false)`.
3. `post.py` (mỗi CPU một tiến trình): nhân vật nét, nền mờ (độ sâu trường ảnh), chỉnh màu nắng ấm, bloom,
   đốm sáng trôi chậm, tối viền, hạt; khung thoại (bảng tên + chữ hiện theo âm tiết + mũi tên nhấp nháy).
4. `ffmpeg`: `final/f_%04d.png` + `audio.wav` → MP4 H.264, 30 fps.

## Viết một cảnh mới

Tạo `tools/video/scenes/<id>.json` + `<id>.js` (chép từ `meo-non-la` — một nhân vật, nón bay; `cho-meo` — hai
nhân vật; `ao-dai` — quần áo, đồ cầm tay; `linh-vat` — trâu và sao la).

```jsonc
{
  "id": "…", "world": "nghinhphong", "hour": 16.6,   // giờ trong ngày (16–17 h: nắng chiều vàng)
  "end": 15.4, "fps": 30, "size": 1.5,               // size: chiều cao nhân vật × world.scale.props
  "cast": [{ "id": "meo", "name": "Mèo Cam", "species": "cat", "outfit": { "id": "ao-dai", "color": "#d94f6b" },
             "accessories": ["non-la", "handbag"], "offset": [0, 0], "turn": 0.15 },
           { "id": "ong", "preset": "ong-meo", "offset": [-0.6, 0] }],   // preset: characters/ (skill character-acting)
  "beats": [{ "t0": 0, "t1": 2.4, "who": "meo", "expr": "happy", "pose": "wave", "line": "Meo meo!", "mood": 1.0 }],
  "camera": [[0, -0.22, 3.5, 0.62, 0.7], [15.4, 0.15, 3.1, 0.55, 0.62]],
  "shake": [[12.35, 0.25, 0.02]],                     // [t, dài, biên độ]
  "audio": { "music": [{ "chord": "C", "t0": 0, "t1": 2.4 }], "sfx": [{ "t": 2.45, "name": "sparkle" }] }
}
```

- `offset` = [sang phải màn hình, về phía camera] × chiều cao nhân vật; `turn` = xoay thêm (rad).
- `camera`: `[t, góc quanh nhân vật (rad), khoảng cách, độ cao, độ cao điểm nhìn]` — số đo × chiều cao nhân vật,
  nội suy êm giữa các mốc; mốc đầu phải ở t = 0. **Nhìn thấp hơn (look nhỏ) = nhân vật lên cao trong khung**:
  chừa ~1/5 dưới cho khung thoại (đặt `"dialogueBox": false` để bỏ khung).
- Diễn xuất (`expr`, `pose`, `line`, `mood`, nhiều nhân vật, thêm loài): skill **character-acting**.
- File JS của cảnh: `place(W)` → `{ x, z, dir }` (chỗ diễn, `dir` = hướng từ đó về camera) và tùy chọn
  `update(t, { cast, S, … })` cho hành động riêng (nón bay đi…): mỗi khung `frame()` đã đặt lại phụ kiện về
  `rest` trước khi gọi, nên `update` chỉ cộng thêm độ lệch; trả `{ shake }` để rung thêm.
- Âm thanh: `sfx` có sẵn trong `audio/sfx.py` (`sparkle`, `whoosh`, `pop`, `stomp`, `boing`, `tweets`, `cheer`);
  hợp âm nhạc nền: `C F G Am Dm Em` (`CHORDS`), mỗi mục `{ chord, t0, t1, step?, amp?, pattern? }`.
- `checkScript()` (acting.js) chạy trước khi dựng: tên biểu cảm/tư thế/nhân vật sai, beat chồng nhau → lỗi rõ ràng.
  Thêm cảnh vào `tests/unit/video-acting.test.js` ("accepts the scenes").

## Luật (đừng phá)

- **Không ẩn, không sửa gì trong world để làm mặt nạ.** Lượt nền xanh chỉ đổi `camera.layers` sang `MASK_LAYER`
  (5) — nhân vật, bóng mềm, đèn được bật layer đó. Ẩn mọi thứ (cách cũ) làm `world.checkSeal()` khóa app
  (lỗi **T3**: tấm chữ niêm phong bị ẩn) — xem CLAUDE.md, `world/seal.js`.
- Chỉ ẩn thứ tự chuyển động (người, xe, chim, khinh khí cầu, thuyền, người trên bãi biển, tác giả) như
  `tests/e2e/visual.spec.js` (`quiet()` trong `stage.js`). Thời gian do `frame(t)` tự đặt; `state.paused = true`.
- Bóng mặt trời đi theo `focus` = chỗ diễn (khung bóng nhỏ, sắc hơn); bóng mềm dưới chân là `blob` riêng
  (nhỏ lại khi nhảy). Kiểm tra có bóng thật: dựng 1 khung với `castShadow = false` rồi so điểm ảnh.
- Nhân vật đứng trên mặt **vẽ ra** (đường, quảng trường cao hơn địa hình): `groundAt()` bắn tia xuống mesh.
- Không đổi cấu hình renderer (shadow map, tone mapping) — CLAUDE.md "Quy tắc render".
- Font khung thoại phải có dấu tiếng Việt: mặc định DejaVu Sans Bold; `VIDEO_FONT=/…/font.ttf` để đổi
  (Fredoka trong `public/fonts/` **không** có đủ dấu tiếng Việt).
- Kết quả trong `.cache/video/` (gitignored) — không commit video/ảnh khung.
- Hình ảnh, nhân vật, giọng phải là của mình: không chép nhân vật/thương hiệu/âm thanh của kênh hay game khác.

## Khi hỏng

| Triệu chứng | Nguyên nhân / cách sửa |
|---|---|
| Trang báo "Ứng dụng đã bị chỉnh sửa (mã T3)" | Có thứ đã ẩn tấm chữ niêm phong — dùng `mask()` (layers), đừng `visible = false` hàng loạt |
| `Executable doesn't exist … headless_shell` | Playwright của repo khác bản trình duyệt đã cài → `CHROMIUM_PATH=…` hoặc `npx playwright install chromium` |
| Trời một màu, không thấy world | CSS ẩn nhầm canvas — chỉ ẩn `#hud-top, #panel, #toast, #credits` |
| Chân lún xuống đất | Đặt theo `walkHeight` thay vì mặt vẽ ra → dùng `groundAt()` |
| Viền răng cưa quanh nhân vật | Mặt nạ: `MaxFilter(3)` + `GaussianBlur(1.5)` trong `post.py`; đừng tô màu xanh lá cho nhân vật |
| Tay bị đầu che | Tay chỉ dài 0,18: giơ lên thì đưa ra trước (`x` âm), xem POSES `angry`/`cheer` |
