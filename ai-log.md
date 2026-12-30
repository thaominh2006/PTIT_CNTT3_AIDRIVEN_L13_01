# Nhật ký giao việc

Công cụ: Claude. Một agent chính điều phối, soạn hai lời giao, tái hiện lỗi và viết hồ sơ; hai agent phụ chạy trong hai phiên mới, một để review, một để sửa.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Lời giao 1 bên dưới | 7 phát hiện: 2 Cao, 3 Trung bình, 2 Thấp. Báo cáo gốc: `evidence/10-bao-cao-goc-cua-reviewer.md` | `git status` sạch (`evidence/01`). Chạy `evidence/reproduce.mjs` trên server thật với CSDL tạm (`evidence/02`), thử phát hiện 1, 3, 5 trên trình duyệt (`evidence/06`, `08`, `09`) |
| 2 | Lời giao 2 bên dưới | Thêm 1 test, sửa 1 dòng SQL trong `server/index.js` | Tạm cất phần sửa rồi chạy lại: 27 qua, 1 trượt. Trả phần sửa về: 28/28 qua. Chạy lại script tái hiện (`evidence/05`) và xem màn Phòng họp (`evidence/07`) |

### Lời giao 1: review ở phiên mới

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

### Lời giao 2: sửa riêng lỗi lịch đã hủy

```text
Dự án: /home/claude/work/app (Node.js + SQLite + React). Sửa đúng một lỗi.

LỖI: GET /api/rooms?date=... vẫn trả khung giờ của lịch đã hủy trong bookedSlots, nên màn Phòng họp ghi "đã đặt". Quy tắc đúng (AGENTS.md, mục 7): lịch đã hủy không được tính là khung giờ đã đặt.
Tái hiện: đặt phòng 1 ngày 2030-01-01 09:00-10:00, hủy lịch đó, gọi GET /api/rooms?date=2030-01-01. Mong đợi bookedSlots của phòng 1 là [], thực tế vẫn có 09:00-10:00.

LÀM THEO THỨ TỰ
1. Chỉ thêm test vào tests/safety.api.test.js (dùng startServer có sẵn). Trong cùng ngày và cùng phòng, đặt hai lịch, hủy một lịch, rồi kiểm bookedSlots chỉ còn lịch chưa hủy. Tên test viết tiếng Anh cho khớp các test hiện có. Chưa sửa mã nguồn.
2. Chạy npm test, ghi toàn bộ đầu ra vào /home/claude/work/ev/03-test-truot-truoc.txt. Test mới phải trượt vì đúng lý do trên, không phải do lỗi cú pháp hay dữ liệu.
3. Sửa server/index.js với thay đổi nhỏ nhất.
4. Chạy npm test, ghi toàn bộ đầu ra vào /home/claude/work/ev/04-test-qua-sau-khi-sua.txt.

KHÔNG LÀM
- Không sửa lỗi nào khác dù có thấy; chỉ nêu trong báo cáo. Không tái cấu trúc, không đổi định dạng.
- Không sửa hay nới lỏng test đang có. Không chạy npm install, không commit.

BÁO LẠI bằng tiếng Việt: diff đầy đủ, thông báo trượt ở bước 2, số test qua/trượt ở bước 2 và bước 4.
```

## 2. Một chỗ agent làm lệch hoặc làm thiếu

**Reviewer nói quá ở phát hiện 5**

- Lệch gì: báo cáo ghi dòng lỗi hủy lịch "bị lớp nền mờ của hộp thoại che" và xếp mức Trung bình.
- Phát hiện bằng cách nào: làm lại đúng các bước trên trình duyệt khung 390x800. Dòng lỗi chỉ mờ đi, vẫn đọc được (`evidence/09-phat-hien-5-loi-sau-hop-thoai.png`).
- Đã xử lý và kiểm lại ra sao: vẫn ghi nhận vì hộp thoại không báo lỗi, nhưng hạ xuống mức Thấp trong biên bản.

**Phiên review không hoàn toàn độc lập**

- Lệch gì: lời giao không nêu lỗi, nhưng công cụ tự chèn đề bài vào phiên mới nên reviewer biết trước triệu chứng của phát hiện 1.
- Phát hiện bằng cách nào: reviewer tự khai ở đầu báo cáo.
- Đã xử lý và kiểm lại ra sao: ghi rõ giới hạn này trong biên bản, tái hiện phát hiện 1 bằng script riêng thay vì tin báo cáo.
