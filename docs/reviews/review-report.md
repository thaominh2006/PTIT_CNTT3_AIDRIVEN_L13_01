# Biên bản review

Phạm vi review: `server/`, `src/`, `tests/` đối chiếu với `AGENTS.md`, tại commit gốc `chore: starting point`. Lời giao: `docs/reviews/review-brief.md`.
Ngày review: 30/12/2026

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | `GET /api/rooms?date=...` không lọc trạng thái, nên lịch đã hủy vẫn nằm trong `bookedSlots` và màn Phòng họp ghi "đã đặt" (`server/index.js:87`) | Cao | Đặt, hủy, rồi gọi lại API: vẫn trả 09:00-10:00 (`evidence/02`). Xem trên màn Phòng họp (`evidence/06`) | Đã xác nhận | Sửa ngay. Vi phạm quy tắc 7 của `AGENTS.md`, lễ tân đang bị ảnh hưởng. Có test trượt trước (`evidence/03`), qua sau khi sửa (`evidence/04`, `05`, `07`) |
| 2 | `roomId` sai kiểu (`true`, `[1]`, `"0x1"`) qua được bước kiểm phòng rồi gây ngoại lệ không được bắt, làm sập server (`server/index.js:130`, `140`). Reviewer nêu thêm `GET //` và ngắt kết nối giữa chừng | Cao | Gửi `roomId: true`: mất kết nối, server thoát mã 1, `/api/health` báo ECONNREFUSED (`evidence/02`). Các biến thể còn lại chưa kiểm lại | Đã xác nhận (với `roomId: true`) | Chưa sửa ở lần này vì đề yêu cầu sửa riêng lỗi lịch đã hủy. Ưu tiên làm tiếp theo: một yêu cầu làm cả hệ thống ngừng chạy |
| 3 | Xóa trống ô ngày thì mọi phòng hiện "Còn trống cả ngày"; ngày sai định dạng vẫn trả 200 (`src/RoomsView.jsx:15`, `server/index.js:84`) | Trung bình | Gọi API với ngày rỗng và `15/03/2027` (`evidence/02`); xóa ô ngày trên trình duyệt (`evidence/08`) | Đã xác nhận | Chưa sửa, tách việc riêng. Hiển thị sai nhưng chỉ xảy ra khi người dùng xóa ngày, và nhãn ngày trống là dấu hiệu nhận ra |
| 4 | Đổi giờ được về thời điểm đã qua, sau đó không hủy được nữa (`server/index.js:275-286`) | Trung bình | Đổi lịch hôm nay 23:50 sang 00:00: trả 200, hủy tiếp thì nhận 409 (`evidence/02`) | Đã xác nhận | Chưa sửa. Giao diện chưa có chức năng đổi giờ nên chỉ gặp qua API; cần sửa trước khi làm màn đổi giờ |
| 5 | Hủy lịch thất bại thì hộp thoại không báo gì, lỗi nằm ở trang nền phía sau (`src/MyBookingsView.jsx:49-60`) | Trung bình | Hủy lịch ngày 01/01/2020 trên trình duyệt, khung 390x800 (`evidence/09`) | Đã xác nhận, nhưng reviewer nói quá | Chưa sửa. Dòng lỗi chỉ bị làm mờ, trong ảnh vẫn đọc được, không bị che hẳn. Hạ xuống mức Thấp |
| 6 | Đặt được lịch trong quá khứ (`server/index.js:128-133`) | Thấp | Đặt lịch ngày 01/01/2020: trả 201 (`evidence/02`) | Tùy bối cảnh | Không sửa. `AGENTS.md` không cấm và test hiện có cố ý tạo lịch quá khứ. Cần hỏi người quyết định sản phẩm |
| 7 | Lặp hằng tuần vượt năm 9999 ghi ngày hỏng `+010000-01` (`src/date.js:7-11`) | Thấp | Đặt lặp 2 tuần từ 9999-12-28: trả 201 với ngày hỏng (`evidence/02`) | Đã xác nhận | Không sửa. Hầu như không xảy ra khi dùng thật |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.

## Reviewer có sửa tệp không

Không. Ngay sau review, `git status` báo `nothing to commit, working tree clean`, commit vẫn là commit gốc, mã băm của toàn bộ tệp trùng với trước review (`evidence/01-git-status-sau-review.txt`).

## Giới hạn của lần review này

Lời giao không nói lỗi ở đâu và dặn không đọc `docs/`. Tuy vậy reviewer tự báo rằng công cụ đã chèn đề bài vào phiên của nó, trong đó có câu lễ tân thấy lịch đã hủy vẫn chiếm khung giờ. Vì thế phát hiện 1 không hoàn toàn độc lập: reviewer biết trước triệu chứng, còn vị trí dòng và cách tái hiện do nó tự tìm. Các phát hiện 2-7 không được gợi ý trước.
