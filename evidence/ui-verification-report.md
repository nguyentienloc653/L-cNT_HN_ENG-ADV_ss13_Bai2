# Biên bản kiểm thử giao diện web (`http://localhost:5190`)

- **Thời điểm:** 2026-12-30
- **Commit đang chạy:** `5cdc393` (`fix: address confirmed review findings for room capacity filter`)
- **Màn hình kiểm thử:** `Phòng họp` (ngày mặc định `2027-03-15`, hiển thị `15/03/2027`)

## Kết quả từng bước

| Bước | Thao tác | Kết quả quan sát | Network / A11y | Trạng thái |
|---|---|---|---|---|
| 1 | Để trống `Số người:` (mặc định) | Hiện đủ 3 phòng: `Phòng Sen` (6 người, `09:00–10:00 đã đặt`), `Phòng Trúc` (10 người, `13:30–14:30 đã đặt`), `Phòng Mai` (20 người, `Còn trống cả ngày`). | Không báo lỗi | PASS |
| 2 | Nhập `8` | Chỉ hiện `Phòng Trúc` (10 người) và `Phòng Mai` (20 người); ẩn `Phòng Sen`. | `GET /api/rooms?date=2027-03-15&minCapacity=8` → `200` | PASS |
| 3a | Nhập `-5` | Không trắng màn hình; hiện cảnh báo `Số người dự họp phải là số nguyên không âm (ví dụ: 8).`; viền/focus ring màu `#b3121b` rõ ràng. | Không gọi API; `invalid="true"`, `description` = đúng câu lỗi | PASS |
| 3b | Nhập `abc` | Không trắng màn hình; hiện cùng cảnh báo tiếng Việt. | Không gọi API; `invalid="true"`, `description` = đúng câu lỗi | PASS |
| 4 | Nhập `9007199254740992` | Hiện cảnh báo chính xác: `Số người dự họp quá lớn.` | Không gọi API cho số vượt giới hạn; `invalid="true"`, `role="alert"` | PASS |
| 5 | Nhập `50` | Ẩn cảnh báo lỗi; hiện thông báo rỗng `Không có phòng họp nào đáp ứng sức chứa tối thiểu 50 người.` | `GET /api/rooms?date=2027-03-15&minCapacity=50` → `200` | PASS |
| 6 | Xóa về rỗng (`Ctrl+A`, `Backspace`) | Hiện lại đủ 3 phòng (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`). | `GET /api/rooms?date=2027-03-15` → `200` | PASS |

## Kiểm tra thuộc tính trợ năng (Accessibility)
- Nhãn liên kết: `LabelText` bọc `Số người:` → `textbox "Số người:"` (khớp nhãn hiển thị).
- `aria-invalid`: bật `"true"` khi nhập `-5`, `abc`, `9007199254740992`; tắt khi hợp lệ/rỗng.
- `aria-describedby="rooms-capacity-error"`: trỏ đúng vào `<p id="rooms-capacity-error" className="feedback error" role="alert">`.

## Console / Network
- Console errors/warnings: `0`.
- Network errors: `0` (43/43 request trả `200` hoặc `304`).
- DevTools note nhỏ (hiện trạng): 5 form field chưa có `id`/`name`.

## Ảnh bằng chứng
- `ui-01-filter-8.png`: lọc `Số người: 8` chỉ còn `Phòng Trúc` và `Phòng Mai`.
- `ui-02-invalid-minus-5-focus.png`: nhập `-5`, có focus ring rõ ràng và thông báo lỗi tiếng Việt.
