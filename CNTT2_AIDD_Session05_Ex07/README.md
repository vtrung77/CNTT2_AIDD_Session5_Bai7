# CNTT2 — AIDD Session 05 — Bài 07

Màn **Lịch theo phòng**: chọn phòng để xem lịch chưa hủy của mọi người, tăng dần theo ngày rồi giờ; có người đặt, nội dung, khoảng giờ và lời nhắn khi trống. Màn chỉ xem.

## Chạy sản phẩm

Cần Node.js 22.13 trở lên (node:sqlite). Đã kiểm với Node.js 24.18.0.

```powershell
npm ci
```

Mở hai terminal trong thư mục sản phẩm và chạy riêng:

```powershell
npm run server
```

```powershell
npm run dev
```

Mở http://localhost:5190, bấm **Lịch theo phòng**. API ở cổng 5191. Lần đầu tự tạo ba phòng và ba lịch mẫu; không cần đăng nhập. Màn Lịch của tôi dùng người đặt Nam theo ứng dụng gốc.

## Kiểm tra

```powershell
npm run build
npm run test:e2e
```

Kiểm UI khi cả API và Vite đang chạy. Playwright dùng Google Chrome có sẵn; nếu chưa có, cài Chrome hoặc chạy `npx playwright install chrome`. Không chạy nhiều bộ kiểm đồng thời trên cùng database. Kiểm thử tạo phòng E07 riêng rồi dọn, không sửa lịch có sẵn.

Kết quả: **build đạt, 3/3 nhóm kiểm UI đạt, 10 ảnh thật**. Bao phủ lọc phòng/mọi người, lịch hủy, thứ tự, phòng trống, chỉ đọc, mobile, tải/lỗi, rời màn khi đang tải và hồi quy đặt/đổi giờ/hủy.

## Tài liệu nộp

- [AGENTS.md](AGENTS.md): 12 dòng quy ước.
- [ai-log.md](ai-log.md): nhật ký theo [mẫu gốc](templates/ai-log.md).
- [verification.md](verification.md): bảng kết quả và thao tác từng dòng.
- [evidence/](evidence/): 10 ảnh, báo cáo JSON và biên bản build.
- [new-chat-prompt.md](new-chat-prompt.md): lời giao đã chuẩn bị cho hội thoại mới.
- [tests/room-schedule.spec.js](tests/room-schedule.spec.js): tái hiện thao tác kiểm UI.

Hội thoại mới chưa thực hiện: theo lời nhắn tiếp theo “làm đầy đủ cho t”, bài hoàn thiện ở cùng hội thoại. Nhật ký ghi rõ. Tên lớp CNTT2 suy từ repo người dùng cung cấp.

Màn mới tận dụng GET /api/rooms và GET /api/bookings. API đã loại lịch hủy; component lọc phòng và sắp xếp. Dữ liệu tải khi mở màn; muốn cập nhật thay đổi từ nơi khác, chuyển màn rồi mở lại. Không bổ sung đăng nhập/phân quyền hoặc tự cập nhật nền.
