# Bảng đối chiếu từng dòng AGENTS.md

Kiểm trên Chrome bằng Playwright; đây là thao tác trình duyệt tự động, chưa có xác nhận người học tự bấm. Báo cáo lần chạy cuối: [evidence/test-results.json](evidence/test-results.json), **3/3 nhóm đạt**, tổng 4,8 giây. Kịch bản: [tests/room-schedule.spec.js](tests/room-schedule.spec.js).

| Dòng | Kết quả | Đã bấm / kiểm gì | Kết quả thực tế và bằng chứng |
|---|---|---|---|
| 1 | Đạt | Bấm “Lịch theo phòng”; chọn các phòng thử có lịch, trống, chỉ có lịch hủy và phòng thử màn cũ. | Tiêu đề đúng, bộ chọn hoạt động. [Ảnh 01](evidence/01-room-schedule.png). |
| 2 | Đạt | Chọn phòng “Có lịch”; đọc thẻ của Minh, Hà, Lan, Nam; đổi phòng. | Đủ 4 người; phòng trống không hiện lịch của phòng cũ. [Ảnh 01](evidence/01-room-schedule.png), [02](evidence/02-empty-room.png). |
| 3 | Đạt | Chọn phòng có 5 lịch gồm 1 đã hủy và 1 chưa hủy năm 2020; chọn phòng chỉ có lịch hủy. | Chỉ 4 thẻ chưa hủy, vẫn có lịch quá khứ; phòng chỉ có lịch hủy hiện trống. Nhóm kiểm 1; [ảnh 01](evidence/01-room-schedule.png). |
| 4 | Đạt | Tạo lịch theo thứ tự Muộn → Sớm → Giữa → Đã hủy → Quá khứ, rồi chọn phòng. | Hiện Quá khứ → Sớm → Giữa → Muộn; cùng 14/12 thì 09:00 trước 13:00. [Ảnh 01](evidence/01-room-schedule.png). |
| 5 | Đạt | Đọc thẻ Sớm và đối chiếu dữ liệu thử. | Đủ nội dung, phòng, Hà, Thứ Hai 14/12, 09:00–10:00. [Ảnh 01](evidence/01-room-schedule.png). |
| 6 | Đạt | Chọn phòng Trống và phòng Chỉ lịch hủy. | Lời nhắn chứa đúng tên phòng, không có thẻ lịch. [Ảnh 02](evidence/02-empty-room.png); nhóm kiểm 1. |
| 7 | Đạt | Theo dõi mọi request /api/ khi mở và đổi phòng; kiểm nút trong vùng lịch. | Không có nút ghi; không có POST/PATCH/DELETE, chỉ GET. Nhóm kiểm 1 trong JSON. |
| 8 | Đạt | Bấm nhãn Phòng họp, kiểm focus; đối chiếu thẻ và ngày giờ với Lịch của tôi; kiểm rộng 390px. | Focus đúng; chung hàm formatDate và CSS thẻ/màu; mobile không tràn ngang. [Ảnh 01](evidence/01-room-schedule.png), [03](evidence/03-mobile.png), [08](evidence/08-old-my-bookings.png). |
| 9 | Đạt | Giữ phản hồi API để xem tải; rời màn rồi mở lại; giả lập HTTP 500 và mất mạng; chọn liên tiếp Có lịch → Trống → Có lịch → Chỉ lịch hủy → Trống. | Có tải/lỗi; lỗi không thành trạng thái phòng trống; lần chọn cuối chỉ hiện phòng trống. [Ảnh 04](evidence/04-loading.png), [05](evidence/05-error.png); nhóm kiểm 1–2. |
| 10 | Đạt | Phòng họp → Đặt phòng này → nhập và đặt; Lịch của tôi → đổi giờ sai rồi đúng → giữ lại → xác nhận hủy; mở lại lịch theo phòng. | Chọn sẵn đúng phòng, đặt thành công; chặn giờ sai, lưu 11:00–12:00; giữ lại không hủy; xác nhận hủy làm lịch biến mất ở cả hai màn lịch. [Ảnh 06](evidence/06-old-rooms.png), [07](evidence/07-old-booking.png), [08](evidence/08-old-my-bookings.png), [09](evidence/09-rescheduled.png), [10](evidence/10-after-cancel.png). |
| 11 | Đạt | Đối chiếu đủ 12 dòng với kiểm thử, báo cáo và ảnh; mở xem ảnh desktop/mobile. | Bảng đủ 12 dòng; 10 ảnh PNG thật và báo cáo lần chạy thành công. |
| 12 | Đạt | Kiểm danh mục bài nộp và nhật ký theo mẫu lớp. | Có mã nguồn, AGENTS.md 12 dòng, nhật ký, mẫu gốc, bảng kiểm, 10 ảnh; không đóng gói node_modules, dist hay server/data.db. |

Build cuối: `npm run build` đạt; Vite 7.1.5, 32 modules, 715ms. [Biên bản build](evidence/build-result.txt).

Dữ liệu thử dùng các phòng mới có tiền tố E07, đã dọn sau kiểm thử; còn nguyên 3 lịch mẫu ban đầu. Kiểm tải/lỗi giả lập phản hồi trong trình duyệt; kiểm nghiệp vụ và hồi quy dùng API/SQLite thật.

Yêu cầu “hội thoại mới”: **chưa thực hiện**. Đã chuẩn bị lời giao nhưng sau đó người dùng yêu cầu “làm đầy đủ cho t”, nên tiếp tục cùng hội thoại; không khai báo giả đã mở hội thoại mới.
