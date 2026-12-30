BÁO CÁO REVIEW ĐỘC LẬP - /home/claude/work/app

**Về tính độc lập (cần đọc trước)**
- Tôi không mở thư mục docs/ và không đọc báo cáo review nào.
- Hệ thống có tự chèn vào phiên của tôi nguyên văn đề bài của người dùng. Trong đó có câu "lễ tân thấy lịch đã hủy vẫn chiếm khung giờ". Vì vậy phát hiện 1 không hoàn toàn "mù": tôi đã biết trước triệu chứng. Vị trí dòng và cách tái hiện là do tôi tự tìm từ mã. Các phát hiện 2-7 không được gợi ý trước.

**Cách kiểm**
- Đã chạy `npm test`: 27/27 test qua, dù các lỗi dưới đây vẫn tồn tại.
- API: chạy server của dự án với DB_PATH trong /tmp, PORT 5987.
- Giao diện: build một bản sao trong /tmp/rv/copy (không chép docs/), PORT 5988, mở bằng Chromium.
- Giờ Việt Nam lúc thử: 30/12/2026, khoảng 14:16.

## Phát hiện

**1. [Cao] Màn Phòng họp vẫn báo "đã đặt" cho lịch đã hủy**
- Vị trí: `server/index.js:86-88`. Câu truy vấn `bookedSlots` không lọc `status = 'booked'`, trong khi truy vấn kiểm tra trùng ở dòng 136 và 281 có lọc.
- Quy tắc: 7 (khung giờ của lịch đã hủy được mở lại) và 5.
- Tái hiện: POST /api/bookings phòng 1, 2030-01-01, 09:00-10:00; PATCH /api/bookings/{id}/cancel; GET /api/rooms?date=2030-01-01.
  - Mong đợi: phòng 1 có `bookedSlots: []`, hiện "Còn trống cả ngày".
  - Thực tế: `bookedSlots: [{"startTime":"09:00","endTime":"10:00"}]`. Đặt lại đúng khung giờ đó vẫn được 201, rồi khung giờ hiện hai lần.
- Thiếu test: `tests/booking.api.test.js:255-302` chỉ kiểm việc đặt lại được, không gọi lại /api/rooms sau khi hủy.
- Đã tự chạy qua API.

**2. [Cao] Một yêu cầu sai định dạng làm sập cả server**
- Vị trí: `server/index.js:76-77` (hàm xử lý async không có try/catch bao ngoài), `:109` (đọc body), `:130` so với `:140-143` (kiểm phòng bằng `Number(roomId)` nhưng truy vấn và ghi bằng `roomId` gốc).
- Quy tắc: không có quy tắc riêng trong AGENTS.md; đây là đầu vào chưa được kiểm tra.
- Tái hiện: gửi một trong các yêu cầu sau.
  - POST đặt phòng hợp lệ nhưng `roomId` là `true`, `[1]` hoặc `"0x1"`.
  - `GET // HTTP/1.1`.
  - POST rồi ngắt kết nối khi chưa gửi hết body.
  - Mong đợi: trả 400, hoặc bỏ qua kết nối bị ngắt; server vẫn chạy.
  - Thực tế: tiến trình thoát với mã 1 ở cả năm trường hợp. Ở ba trường hợp `roomId`, gọi tiếp /api/health bị ECONNREFUSED.
- Trường hợp ngắt kết nối có thể xảy ra tự nhiên khi mạng di động chập chờn.
- Thiếu test: `tests/safety.api.test.js` chỉ thử JSON hỏng và phòng 9999.
- Đã tự chạy.

**3. [Trung bình] Xóa trống bộ lọc ngày thì mọi phòng hiện "Còn trống cả ngày"**
- Vị trí: `src/RoomsView.jsx:15` và `:56-63`; `server/index.js:84`. Ngày rỗng thì server trả phòng không kèm `bookedSlots`, giao diện coi đó là trống.
- Quy tắc: 5.
- Tái hiện: màn Phòng họp ngày 15/03/2027 đang có Phòng Sen 09:00-10:00 và Phòng Trúc 13:30-14:30 đã đặt; xóa giá trị ô ngày.
  - Mong đợi: yêu cầu chọn ngày, hoặc giữ ngày cũ.
  - Thực tế: cả ba phòng hiện "Còn trống cả ngày", nhãn chỉ còn "Ngày:".
- Liên quan: GET /api/rooms?date=15/03/2027 trả 200 với mọi phòng trống, thay vì 400.
- Đã tự chạy trên trình duyệt và API.

**4. [Trung bình] Đổi giờ được về thời điểm đã qua, sau đó không hủy được nữa**
- Vị trí: `server/index.js:275-286`. Mã chỉ kiểm giờ cũ chưa bắt đầu, không kiểm giờ mới.
- Quy tắc: AGENTS.md không nêu rõ. Tôi suy ra từ việc mã cấm đổi hoặc hủy lịch đã bắt đầu.
- Tái hiện: lúc 14:16, đặt lịch hôm nay 23:50-23:59; PATCH reschedule sang 00:00-00:30.
  - Mong đợi: bị từ chối.
  - Thực tế: 200. Hủy ngay sau đó nhận 409 "Không thể hủy lịch đã bắt đầu hoặc đã qua".
- Chỉ xảy ra qua API; giao diện hiện không có chức năng đổi giờ. Chưa có test.
- Đã tự chạy.

**5. [Trung bình] Hủy lịch thất bại thì thông báo lỗi nằm sau hộp thoại**
- Vị trí: `src/MyBookingsView.jsx:49-50` (lỗi không đóng hộp thoại), `:60` (lỗi hiện ở trang nền), `:83`.
- Quy tắc: liên quan 7 và 8. Nút "Hủy lịch" hiện ở mọi thẻ "Đã đặt", đúng chữ của quy tắc 7, nhưng server từ chối lịch đã qua.
- Tái hiện: có lịch ngày 01/01/2020 trạng thái Đã đặt; bấm "Hủy lịch", rồi "Xác nhận hủy".
  - Mong đợi: người dùng thấy rõ lý do không hủy được.
  - Thực tế: hộp thoại vẫn mở và không có thông báo bên trong; dòng lỗi bị lớp nền mờ của hộp thoại che.
- Chưa chắc: có nên ẩn nút ở lịch đã qua hay không là quyết định sản phẩm.
- Đã tự chạy trên trình duyệt, khung 390x800.

**6. [Thấp] Đặt được lịch trong quá khứ**
- Vị trí: `server/index.js:128-133`; `src/BookingForm.jsx:47-58`.
- Quy tắc: AGENTS.md không nói. Chưa chắc là lỗi, vì các test hiện có chủ động tạo lịch quá khứ và mong 201 (`tests/booking.api.test.js:399-410`).
- Tái hiện: POST với date 2020-01-01. Mong đợi (nếu coi là lỗi): 400. Thực tế: 201, và lịch này không hủy được nữa.
- Đã tự chạy qua API; phần form chỉ đọc mã.

**7. [Thấp] Lặp hằng tuần vượt năm 9999 ghi ngày hỏng vào CSDL**
- Vị trí: `src/date.js:7-11` (cắt 10 ký tự của chuỗi ISO); `server/index.js:152` không kiểm lại các ngày sinh ra.
- Quy tắc: 3 (dữ liệu API là YYYY-MM-DD).
- Tái hiện: POST date 9999-12-28, repeatWeekly true, weeks 2. Mong đợi: 400. Thực tế: 201 với dates `["9999-12-28","+010000-01"]`.
- Rất hiếm trong thực tế. Đã tự chạy.

## Quy tắc chưa có test bảo vệ
- Quy tắc 7, phần hiển thị ở màn Phòng họp sau khi hủy (phát hiện 1).
- Toàn bộ phần giao diện: quy tắc 1, 2, 4, 5, 6, 8 không có test nào. Quy tắc 3 chỉ có test cho hàm `formatDateVN`.

## Đã đọc, không thấy vấn đề
- Kiểm tra trùng lịch khi đặt mới và khi đổi giờ: loại lịch đã hủy, cho phép hai khung giờ liền kề.
- Hủy bằng đổi trạng thái, không xóa dòng; hủy "các buổi còn lại" bỏ qua buổi đã bắt đầu.
- Lặp hằng tuần: giới hạn 2-12 tuần, xung đột một phần, ghi trong transaction.
- `server/db.js`: tạo bảng, bổ sung cột. Truy vấn dùng tham số, không thấy SQL injection.
- Phục vụ tệp tĩnh: có chặn đường dẫn ra ngoài dist (chỉ đọc mã).
- Giao diện: 3 mục điều hướng, tên ứng dụng và mục đang chọn đúng màu #b3121b, dùng thẻ thay cho bảng, định dạng DD/MM/YYYY, "Đặt phòng này" điền sẵn đúng phòng và ngày, có bước xác nhận hủy. Không có chức năng quản lý phòng, không thấy "Ôn tập sprint" trong mã.

## Trạng thái dự án sau review
- Không sửa, tạo hay xóa tệp nào trong dự án. Mã băm của toàn bộ tệp ngoài docs/ và .git/ trước và sau khi thử giống nhau; `git status --short` trống.
- Đã tắt các server tôi mở. Tệp thử nghiệm còn lại ở /tmp/rv và /tmp/before.sum.
