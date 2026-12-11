# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | “Cùng agent soạn `AGENTS.md` tối đa 15 dòng, mỗi dòng kiểm được; bỏ dòng code đã kể rõ.” (trích nguyên văn đề người dùng gửi) | Đọc ba màn, API, CSS và mẫu nhật ký; soạn AGENTS.md 12 dòng, lời giao hội thoại mới và bảng kiểm ban đầu. | Agent đếm 12 dòng và đối chiếu code. Lúc này chưa chạy ứng dụng; người học chưa xác nhận tự kiểm. |
| 2 | “làm đầy đủ cho t” | Tiếp tục cùng hội thoại: dựng RoomSchedule, thêm điều hướng, dùng chung formatDate và CSS; viết kiểm thử, chụp 10 ảnh, hoàn thiện bảng đối chiếu, README và đóng gói để nộp repo chỉ định. | Agent chạy build đạt và test:e2e: 3/3 nhóm đạt (4,8 giây). Chrome tự động bấm màn mới và ba màn cũ; mở xem ảnh desktop/mobile; đối chiếu verification.md và evidence/test-results.json. Người học chưa xác nhận tự bấm. |

Lời giao đã chuẩn bị được lưu tại [new-chat-prompt.md](new-chat-prompt.md) nhưng **chưa gửi trong hội thoại mới**. Theo yêu cầu tiếp theo của người dùng, bài được hoàn thiện trong cùng hội thoại; đây là khác biệt với trình tự ban đầu của đề.

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Lần đầu mới chuẩn bị tài liệu, chưa dựng màn. Lần kiểm UI đầu thất bại vì nhãn bộ chọn chứa cả option, cách tìm bộ chọn ở màn cũ chưa đúng và kịch bản mạng tiếp tục request đã bị hủy.
- Phát hiện bằng cách nào: Playwright báo timeout và “Route is already handled”; đọc lại JSX và lỗi kiểm thử. Browser connector không khả dụng nên dùng Playwright với Chrome thật.
- Đã xử lý và kiểm lại ra sao: Tách label khỏi select, giữ liên kết htmlFor/id; tìm bộ chọn cũ trong form; sửa xử lý request thử bị hủy; thống nhất lỗi mạng tiếng Việt. Chạy lại đủ bộ: 3 nhóm đạt; build cuối đạt. Ảnh và JSON là lần chạy sau sửa. Dữ liệu thử nằm trong phòng riêng, đã dọn; giữ nguyên lịch gốc.

Chi tiết thao tác và bằng chứng: [verification.md](verification.md). Mẫu gốc: [templates/ai-log.md](templates/ai-log.md).
