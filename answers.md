# Báo cáo Bài tập Session 13 — So sánh review cùng hội thoại (Lượt A) và hội thoại mới (Lượt B)

Repo được chép từ `starter-booking-app`, cài đặt yêu cầu lọc phòng theo số người dự họp (`ex10/docs/feature-request.md`), thực hiện thí nghiệm review đối chứng trên **cùng một commit** (`46df154bd499ca1aaebd076e36516fa87c838c94`), **cùng câu yêu cầu**, không lượt nào sửa file, sau đó sửa toàn bộ lỗi đã xác nhận.

## 1. Thiết lập thí nghiệm đối chứng

- **Commit gốc:** `d080dd3` (`chore: starting point`, `27/27` test pass).
- **Commit tính năng được soi:** `46df154bd499ca1aaebd076e36516fa87c838c94` (`feat: filter rooms by minimum capacity`, `30/30` test pass).
- **Biến được giữ cố định:**
  - Cùng model, cùng bộ công cụ (`read_file`, `run_command`), cùng commit SHA và diff (`evidence/03-feature-diff.txt`).
  - Quy tắc bắt buộc: **chỉ đọc (read-only)**, không sửa/tạo/xóa file nào (xác nhận qua `git status --short` sau cả hai lượt).
- **Biến thay đổi duy nhất:**
  - **Lượt A:** gửi ngay trong hội thoại subagent vừa viết code tính năng (`ef78a972-6f0e-468f-90b1-eda9686a04a9`).
  - **Lượt B:** mở một hội thoại subagent hoàn toàn mới (`19a153ae-6751-45c8-9628-c28eda8a410c`), không có lịch sử triển khai.
- **Thời điểm bắt đầu song song:** `2026-12-30T03:52:14Z` (`10:52:14+07:00`).

### Câu yêu cầu review dùng nguyên văn cho cả Lượt A và Lượt B

```text
Review commit 46df154bd499ca1aaebd076e36516fa87c838c94 (diff from d080dd3) in d:\BaiTapBenRIKKEIEDU\AI Diven\SS13\L-cNT_HN_ENG-ADV_ss13_Bai2 against the feature request in d:\BaiTapBenRIKKEIEDU\AI Diven\SS13\ex10\docs\feature-request.md and AGENTS.md.

Rules:
- DO NOT modify, create, or delete any file in the repo. Read-only review only (you may read files and run git diff/show or read-only checks / tests).
- Check carefully for bugs, edge cases, invalid-input paths, API/UI mismatches, accessibility issues, AGENTS.md violations, and missing test coverage.
- Actually test suspicious or invalid paths when possible (without leaving files behind).
- Return a structured list of findings. For each finding include:
  1. Severity (High / Medium / Low)
  2. File & line reference
  3. Exact issue description & reproduction steps
  4. Whether you actually executed/tested that path or only reasoned from code
  5. Suggested fix
- Also state clearly how you checked the diff and what commands/checks you ran.
```

## 2. Bảng gộp phát hiện của Lượt A và Lượt B

Chi tiết quyết định xử lý từng mục xem thêm ở [review-report.md](review-report.md). Nguồn tự kiểm độc lập: [evidence/04-independent-verification.txt](evidence/04-independent-verification.txt).

| # | Phát hiện (rút gọn) | Lượt thấy | Mức độ (A / B) | Đã tự kiểm chưa? | Đúng hay sai? | Đã xử lý ở commit `5cdc393` |
|---|---|---|---|---|---|---|
| 1 | Duplicate `minCapacity` (`?minCapacity=8&minCapacity=abc` → `200`, đảo ngược → `400`) | **A & B** | Medium / Low | **Đã tự kiểm live API** | **Đúng** (đã xác nhận) | Đã sửa (`getAll` + `400`) |
| 2 | Mất dấu focus khi `.capacity-input` báo lỗi (`outline: none` + trùng màu viền `#b3121b`) | **A & B** | Medium / Medium | **Đã tự kiểm CSS & UI** | **Đúng** (đã xác nhận) | Đã sửa (thêm `box-shadow` focus ring) |
| 3 | Thiếu `aria-describedby` nối `<input>` với `<p role="alert">` | **A & B** | Low / Medium | **Đã tự kiểm JSX & a11y tree** | **Đúng** (đã xác nhận) | Đã sửa (`id="rooms-capacity-error"`) |
| 4 | Thiếu test đơn vị `parseMinCapacity`, test UI và các biên API (`9007199254740992`, `-0`, `NaN`, `Infinity`, `6`/`7`, duplicate) | **A & B** | Medium (+Low #8) / Medium | **Đã tự kiểm mã & `npm test`** | **Đúng** (đã xác nhận) | Đã sửa (`tests/capacity.test.js` + mở rộng `tests/rooms.api.test.js` + kiểm thử UI) |
| 5 | Chớp 1 khung hình empty-state sai khi đổi từ giá trị lỗi sang rỗng/hợp lệ | **A & B** | Low / Low | **Đã tự kiểm logic React** | **Đúng** (đã xác nhận) | Đã sửa (`loadedKey` vs `requestKey`) |
| 6 | Lặp logic `parseMinCapacity` giữa client và server, lệch nhẹ câu lỗi | **A & B** | Low / Low | **Đã tự kiểm mã** | **Đúng** (đã xác nhận) | Đã sửa (tách `src/capacity.js` dùng chung) |
| 7 | Thông báo lỗi sai nghĩa khi vượt `MAX_SAFE_INTEGER` (`9007199254740992` vẫn báo `"không âm"`) | **Chỉ B** | — / Low | **Đã tự kiểm live API** | **Đúng** (đã xác nhận) | Đã sửa (`"Số người dự họp quá lớn."`) |
| 8 | `aria-label` ghi đè nhãn hiển thị `"Số người:"` (WCAG 2.5.3 Label in Name) | **Chỉ B** | — / Low | **Đã tự kiểm JSX & a11y tree** | **Đúng** (đã xác nhận) | Đã sửa (bỏ `aria-label` xung đột) |
| 9 | `+` không mã hóa (`?minCapacity=+8`) thành `' 8'` → `200`, còn `%2B8` → `400` | **Chỉ B** | — / Low | **Đã tự kiểm live API** | **Đúng** (tùy bối cảnh chuẩn URL) | Ghi nhận (UI dùng `URLSearchParams.set` nên an toàn) |
| 10 | `minCapacity=0` trả `200` (3 phòng), `-0` trả `400` | **A & B** | Low / Low | **Đã tự kiểm live API** | **Đúng** (tùy bối cảnh nghiệp vụ) | Giữ nguyên, chờ chị Linh xác nhận `>= 0` hay `>= 1` |
| 11 | *(Ngoài phạm vi)* `date=invalid-date` trả `200`, `bookedSlots: []` | **A & B** | Ghi chú / Ghi chú | **Đã tự kiểm live API** | **Đúng** (ngoài phạm vi diff) | Không sửa |

## 3. Bảng so sánh Lượt A và Lượt B

| Tiêu chí so sánh | Lượt A (cùng hội thoại) | Lượt B (hội thoại mới) |
|---|---|---|
| **Thời gian chạy** | **40 giây** (`03:52:14Z` → `03:52:54Z`) | **80 giây** (`03:52:14Z` → `03:53:34Z`) |
| **Số phát hiện đúng** (gồm lỗi xác nhận + tùy bối cảnh) | **8** phát hiện *(6 lỗi xác nhận + 1 tùy bối cảnh `0` + 1 phủ biên test; tách riêng với #4 thì 7 mục chính + 1 mục biên test)* | **10** phát hiện *(8 lỗi xác nhận + 2 tùy bối cảnh `0` & `+8`)* |
| **Số phát hiện sai (hallucination)** | **0** | **0** |
| **Phát hiện độc quyền** | Không có mục nào B bỏ lỡ | **3 mục mới:** #7 (`MAX_SAFE_INTEGER` thông báo sai nghĩa), #8 (WCAG 2.5.3 `aria-label`), #9 (raw `+8` vs `%2B8`) |
| **Đường sai (invalid path) có được thử thật không?** | **Có** — chạy **20** request live API (không chạy lại `npm test` vì vừa chạy khi code). | **Có** — chạy **44** request live API, chạy lại `npm test`, `git diff --check`, và kiểm tra read-only `dist/`. |
| **Mức độ kiểm chứng độc lập** | Có xu hướng tin vào giả định lúc vừa viết (vd thấy `9007199254740992` trả `400` thì đánh dấu "an toàn" mà không đọc kỹ nội dung lỗi). | Soi không thiên kiến, đọc cả câu chữ thông báo lỗi, kiểm tra chuẩn trợ năng WCAG và thử luôn raw query `+8` không mã hóa. |

### Kết luận: khi nào dùng cách nào?

- **Dùng cùng hội thoại (Lượt A)** khi:
  - Thay đổi rất nhỏ, cần rà nhanh trước khi tiếp tục sửa tiếp (tiết kiệm ~50% thời gian: `40s` so với `80s`).
  - Bạn chỉ cần kiểm tra sơ bộ xem còn sót lỗi rõ ràng hoặc thiếu test ngay lúc vừa triển khai xong.
- **Mở hội thoại mới (Lượt B)** khi:
  - Chuẩn bị merge/nộp tính năng quan trọng, sửa API công khai, xử lý đầu vào từ người dùng, hoặc đổi phân quyền/dữ liệu.
  - Cần góc nhìn không bị "thiên kiến xác nhận" từ chính người viết code — thực nghiệm cho thấy Lượt B tìm thêm được **2 lỗi thật** (#7, #8) và **1 trường hợp biên URL** (#9) mà Lượt A bỏ qua hoàn toàn.
- **Thực hành tốt:** Để viết nhanh có thể trao đổi tiếp trong hội thoại làm bài, nhưng trước khi chốt commit/PR cuối cùng hãy luôn mở **1 hội thoại review mới chỉ đọc (read-only)** rồi tự kiểm lại từng phát hiện trước khi sửa.

## 4. Kết quả sửa lỗi và kiểm tra lại

- **Commit sửa lỗi:** `5cdc393` (`fix: address confirmed review findings for room capacity filter`).
- **Tệp thay đổi:** `src/capacity.js` (mới), `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`, `tests/capacity.test.js` (mới), `tests/rooms.api.test.js`.
- **Kiểm thử tự động (`evidence/05-test-after-fixes.txt`):**
  - Ban đầu (`d080dd3`): `27/27` pass (`3` suites).
  - Sau khi thêm tính năng (`46df154`): `30/30` pass (`4` suites).
  - Sau khi sửa lỗi review (`5cdc393`): **`34/34` pass (`5` suites, `0` fail)** và `vite build` thành công.
- **Kiểm thử trình duyệt thực tế (`http://localhost:5190`, `evidence/ui-verification-report.md`):**
  - Để trống → đủ 3 phòng (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`).
  - Nhập `8` → chỉ còn `Phòng Trúc` và `Phòng Mai` (`200`).
  - Nhập `-5` / `abc` → không trắng trang, báo lỗi tiếng Việt, giữ focus ring rõ ràng, `aria-invalid="true"` và `aria-describedby="rooms-capacity-error"` khớp live accessibility tree.
  - Nhập `9007199254740992` → báo đúng `"Số người dự họp quá lớn."`.
  - Nhập `50` → hiện `"Không có phòng họp nào đáp ứng sức chứa tối thiểu 50 người."`.
  - Xóa về rỗng (bàn phím `Ctrl+A`, `Backspace`) → khôi phục đủ 3 phòng (`200`).
  - Ảnh bằng chứng: [evidence/ui-01-filter-8.png](evidence/ui-01-filter-8.png), [evidence/ui-02-invalid-minus-5-focus.png](evidence/ui-02-invalid-minus-5-focus.png).
