# LL Photobooth · QR Queue System

Website xếp hàng bằng QR cho **Linh Linh Photobooth**. Khách quét mã QR tại
quầy hoặc tại phòng để nhận số thứ tự, theo dõi lượt trên điện thoại và đánh
giá sau buổi chụp. Nhân viên đăng nhập để quản lý lượt chụp theo từng phòng,
tìm kiếm và lọc, hoàn thành hoặc huỷ lượt. Màn hình TV hiển thị các phòng
theo thời gian thực.

## Tech stack

- Vite + React 19 + TypeScript
- Tailwind CSS 3
- React Router 7
- `html5-qrcode` (quét QR), `qrcode` (tạo ảnh QR)
- localStorage + BroadcastChannel cho realtime giữa các tab

## Chạy local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build production
npm run preview    # preview production build
```

## Các đường dẫn chính

| Màn hình | URL |
|---|---|
| Trang chủ | `/` |
| Khách — Chọn phòng | `/s/:siteId/rooms` (ví dụ `/s/site-1/rooms`) |
| Khách — Lượt của tôi | `/s/:siteId/t/:ticketId` |
| Khách — Đăng ký tích điểm | `/s/:siteId/t/:ticketId/loyalty` |
| Khách — Đánh giá | `/s/:siteId/t/:ticketId/feedback` |
| Khách — Cảm ơn | `/s/:siteId/t/:ticketId/thanks` |
| Nhân viên — Đăng nhập | `/staff/login` |
| Nhân viên — Dashboard | `/staff` |
| Nhân viên — Danh sách phòng | `/staff/rooms` |
| Nhân viên — Danh sách lượt chụp | `/staff/tickets` |
| Màn hình TV | `/tv/s/:siteId` |

## Tài khoản nhân viên demo

| Cơ sở | Số điện thoại | Mật khẩu |
|---|---|---|
| Cơ sở 1 | `0900000001` | `123456` |
| Cơ sở 2 | `0900000002` | `123456` |
| Cơ sở 3 | `0900000003` | `123456` |
| Cơ sở 4 | `0900000004` | `123456` |

## Dữ liệu demo

Dữ liệu được lưu trong `localStorage` nên mỗi trình duyệt có một bộ dữ liệu
riêng. Lần đầu mở trang sẽ được seed vài lượt mẫu (đang chờ, đang chụp, đã
hoàn thành, đã huỷ). Xoá storage của site để reset.
