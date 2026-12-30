# Bài 03: Mời một người soi mới thay vì hỏi lại người viết

| Yêu cầu ở mục 4 | Kết quả | Xem ở đâu |
|---|---|---|
| 1. Lời giao review ở hội thoại mới, không nói lỗi ở đâu | Đủ bốn phần: đọc gì, tìm gì, báo thế nào, không làm gì | `docs/reviews/review-brief.md` |
| 2. Reviewer không sửa tệp | `working tree clean` | `evidence/01-git-status-sau-review.txt` |
| 3. Biên bản review, tự tái hiện ít nhất một | 7 phát hiện, tái hiện được cả 7 (phát hiện 2 mới kiểm một biến thể) | `docs/reviews/review-report.md`, `evidence/02-tai-hien-truoc-khi-sua.txt` |
| 4. Sửa riêng lỗi lịch đã hủy, test trượt trước | Trước: 27 qua, 1 trượt. Sau: 28 qua | `evidence/03-test-truot-truoc.txt`, `evidence/04-test-qua-sau-khi-sua.txt`, hai commit `test:` và `fix:` |

## Nguyên nhân lỗi

Câu SQL lấy `bookedSlots` trong `GET /api/rooms` thiếu `AND status = 'booked'`. Câu kiểm tra trùng khi đặt phòng thì có điều kiện này, nên khung giờ đã hủy vẫn đặt lại được nhưng màn Phòng họp ghi là "đã đặt".

## Vì sao câu trả lời "đã ổn, toàn bộ test qua" không đủ

Bộ test ban đầu qua 27/27 ngay cả khi lỗi đang tồn tại (`evidence/00-npm-test-ban-dau.txt`). Test hủy lịch cũ chỉ kiểm rằng đặt lại được khung giờ, không gọi lại `GET /api/rooms` sau khi hủy. Phiên vừa viết mã lấy chính bộ test đó làm bằng chứng nên không thấy phần còn thiếu.

## Vì sao lời giao dặn không đọc `docs/`

`docs/change-note.md` ghi sẵn triệu chứng và hàm cần xem. Để reviewer đọc tệp này cũng là kể cho nó biết lỗi nằm ở đâu.
