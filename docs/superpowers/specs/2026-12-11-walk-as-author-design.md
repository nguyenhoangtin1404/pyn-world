# Đi dạo bằng nhân vật tác giả — thiết kế ngắn

Ngày: 2026-12-11. Nối tiếp `2026-12-11-walk-mode-design.md` (chế độ đi dạo phase 1, đã merge ở PR #76).

## Ý định

Khi đi dạo (phím R, `#walk-btn`, `?walk`), nhân vật người xem điều khiển là **chính tác giả** — người ôm laptop đứng trên
quảng trường tháp Nghinh Phong (`features/host.js`) — thay cho người khách du lịch ngẫu nhiên hiện nay. Tác giả muốn đi
dạo bằng "nhân vật dev" của mình. (Ý ban đầu dùng mèo hoạt hình của `tools/video` đã bỏ.)

## Mục tiêu

- Nhân vật đi dạo **giống hệt** tác giả trên quảng trường: cùng vẻ ngoài, ôm laptop mở, ở **mọi world**.
- Ở world có tác giả (NGHINH PHONG): bấm R thì tác giả "bước ra": xuất phát **đúng chỗ họ đứng**, hình tác giả trên quảng
  trường **ẩn** trong lúc đi dạo (không có hai người giống nhau); thoát đi dạo thì tác giả lại đứng chỗ cũ, chạm vào vẫn
  hiện thẻ QR.
- World không có tác giả: chỉ đổi vẻ ngoài, chỗ xuất phát như cũ.

## Không làm

- Không dùng mèo / nhân vật hoạt hình `tools/video`.
- Không đổi world: golden mọi world giữ nguyên (nhân vật vẫn do app tạo, không dùng rng của world).
- Không đổi dáng đi, tốc độ, camera.

## Ràng buộc

- Vẻ ngoài tác giả = `new Person(rng, { kind: 'villager', carry: 'laptop', smile: true })` với `rng` là luồng của feature
  `host` trong NGHINH PHONG (`World.rngFor({ id: 'host' })` = `mulberry32(seed ^ hash('host'))`, không theo `stream`), và
  `Person` là thứ đầu tiên dùng `rng` đó. Dựng lại bằng một `mulberry32` mới cùng seed → giống từng chi tiết, không làm
  lệch luồng của world.
- Thẻ QR (`src/app/host.js`) đã bỏ qua tác giả khi `host.group.visible === false` → ẩn bằng `visible` là đủ; thẻ đang mở
  thì đóng khi vào đi dạo.
- Ẩn tác giả **không** đụng niêm phong (`checkSeal` chỉ soát tấm chữ).

## Cách làm (đã chọn)

| Cách | Đánh đổi |
|---|---|
| **Bản sao tác giả là nhân vật đi dạo, tác giả trên quảng trường ẩn lúc đi dạo** (chọn) | Một người duy nhất; bắt đầu đúng chỗ tác giả đứng; thẻ QR tạm không mở được |
| Bản sao đi dạo, tác giả vẫn đứng đó | Hai người giống hệt nhau cạnh nhau — trông như lỗi |
| Dùng mèo hoạt hình `tools/video` | Khác kiểu vẽ (toon + viền), không có dáng đi, vài chục mesh, shader mới lúc vào — tác giả đã bỏ |

## Để người làm quyết

- Chỗ đặt hàm dựng "người tác giả" (một chỗ dùng chung cho `features/host.js` và `src/app/walk.js`, để hai bên không lệch).
- Hướng nhìn lúc xuất phát ở NGHINH PHONG (hướng tác giả đang nhìn, hoặc như hiện nay: quay lưng về phía camera).
- Test: vẻ ngoài trùng với tác giả (so màu/khớp của `Person`), tác giả ẩn khi đi dạo và hiện lại khi thoát, chỗ xuất phát
  ở NGHINH PHONG là chỗ tác giả đứng, golden không đổi.
