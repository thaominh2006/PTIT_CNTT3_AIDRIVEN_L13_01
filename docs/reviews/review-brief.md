# Lời giao review (nguyên văn)

```text
Bạn là người review độc lập. Bạn không viết đoạn mã này và không cần bảo vệ nó. Thư mục dự án: /home/claude/work/app (ứng dụng đặt phòng họp, Node.js + SQLite + React).

1. ĐỌC CÁI GÌ
- AGENTS.md: đây là chuẩn hành vi đúng của sản phẩm.
- Toàn bộ server/, src/ và tests/.
- Không đọc thư mục docs/ và không xem hội thoại hay báo cáo nào trước đó. Nếu lỡ thấy, hãy nói rõ trong báo cáo.

2. TÌM CÁI GÌ
- Chỗ hành vi thật của mã khác với quy tắc trong AGENTS.md.
- Lỗi làm sai dữ liệu hoặc hiển thị sai cho người dùng, lỗi ở trường hợp biên, đầu vào chưa được kiểm tra.
- Quy tắc nghiệp vụ chưa có test nào bảo vệ. Test qua hết không được coi là bằng chứng mã đúng.
- Bỏ qua góp ý về phong cách, đặt tên, định dạng.

3. BÁO THẾ NÀO
- Trả lời bằng tiếng Việt, tối đa 8 phát hiện, xếp từ nặng đến nhẹ.
- Mỗi phát hiện gồm: mức (Cao / Trung bình / Thấp); tệp và số dòng; quy tắc bị vi phạm (nếu có); cách tái hiện cụ thể (dữ liệu vào, kết quả mong đợi, kết quả thực tế); đã tự chạy để kiểm hay chỉ suy ra từ việc đọc mã.
- Không chắc thì ghi "chưa chắc", không đoán cho đủ số lượng. Cuối báo cáo ghi những phần đã đọc mà không thấy vấn đề.

4. KHÔNG LÀM GÌ
- Không sửa, tạo, xóa hay định dạng lại bất kỳ tệp nào trong thư mục dự án. Không sửa lỗi hộ, không viết bản vá.
- Không chạy npm install, không chạy lệnh git làm thay đổi repo (add, commit, checkout, stash, reset).
- Được chạy npm test và chạy server để thử, nhưng phải đặt DB_PATH trỏ tới một tệp tạm trong /tmp và dùng PORT khác 5191. Script thử nghiệm cũng chỉ đặt trong /tmp. Xong thì tắt server do bạn mở.
```
