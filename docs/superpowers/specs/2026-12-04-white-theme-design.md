# Giao diện nền trắng, nút chính màu cam — Thiết kế

Ngày: 2026-12-04 · Trạng thái: **chờ duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Bản navy đã merge (PR 56) phủ navy đặc lên nhiều khối, nhìn nặng và không hài hòa. Chủ dự án muốn kiểu nền trắng như trang tham chiếu (Galaxy): nền trắng, màu xanh chỉ làm chữ, viền và đường nhấn.

**[Bạn chốt]** Nút chính (như "Mua vé", "Đặt vé", "Tiếp tục") dùng **màu cam**, như hướng B trong hình so sánh.

Chỉ làm theo bố cục và cách phối màu. Không dùng logo, hình, nội dung của trang tham chiếu.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Thêm hai biến màu cam, đổi nút chính sang cam, đổi các khối navy đặc sang nền sáng** (đã chọn) | Khớp trang tham chiếu; nút chính nổi trên nền trắng | Phải duyệt khoảng 20 chỗ |
| B. Nút chính navy viền, không có màu cam | Giữ một tông màu | Nút chính kém nổi, bạn đã không chọn |

## Quy tắc màu

- **Nền** trắng hoặc `tint` (`#F2F5FB`). Navy (`brand`, `ink`) chỉ làm chữ tiêu đề, link, thanh dọc bên trái tiêu đề, viền và đường nhấn.
- **Nút chính** (mỗi màn hình một nút chính): nền `cta` `#F97316`, chữ `ink` đậm, rê chuột `cta-dark` `#EA580C`. **[Mình quyết]** chữ navy đậm chứ không phải chữ trắng, vì trắng trên cam chỉ đạt 2.8:1; `ink` trên `cta` đạt 6.2:1, trên `cta-dark` 4.9:1. Nút bị khóa giữ nền xám như hiện nay.
- **Nút phụ**: viền `brand`, chữ `brand`, rê chuột nền `tint`.
- **Mục đang chọn** (thẻ ngày, ô chọn trên trang mua vé, tab "Phim đang chiếu / sắp chiếu"): viền navy 2px, nền `tint`, chữ `brand`; mục chưa chọn nền trắng viền xám như hiện nay.

## Chỗ đổi

**Nút chính sang cam:** nút "Mua vé" trên header (`TicketButton`), "Mua vé ngay" (`BoxOffice`), "Đặt vé" (`MovieInfo`), "Tiếp tục" (`StepButtons`, `TicketSummary`), nút thanh toán (`PayButton`), nút bấm ở trang đăng nhập (`PrimaryButton` trong `AuthUI`), "Xem vé điện tử (mã QR)" (`PaymentResult`), "Mua vé" (`ComingSoon`).

**Nút phụ (viền navy):** "Đăng nhập" trong menu điện thoại (`MobileMenu`), "Xem vé điện tử" nhỏ trong danh sách vé (`MyTickets`), "Gửi đánh giá" / "Lưu thay đổi" (`MovieReviews`, để trang phim chỉ có một nút cam là "Đặt vé").

**Mục đang chọn:** `DayStrip`, `option()` trong `TicketBooking`, tab trong `MovieTalk`.

**Khối tối sang sáng:** thanh "BOX OFFICE" (nền trắng, chữ `brand`, thanh dọc `brand` bên trái); dải nền quanh trailer và quanh banner "Phim hot" (`TrailerHero`, `HotBanner`: `ink` thành `tint`, riêng khung video vẫn đen); đầu trang vé điện tử (`Ticket`) và đầu trang thanh toán (`Pay`): nền `tint`, chữ `ink`, nhãn nhỏ `brand`.

## Giữ nguyên

- Khu quản trị (menu bên, nút, biểu đồ): là trang làm việc, giữ navy.
- Ghế đang chọn trên sơ đồ ghế: giữ navy đặc để phân biệt với ghế trống và đã bán.
- Thông báo giới hạn truy cập (`RateLimitToast`) vẫn nền tối, vì là thông báo nổi.
- Dải 5px màu `ink` trên cùng của header, nút bật tắt ở trang hồ sơ, các màu đỏ và vàng của lỗi, cảnh báo, hết chỗ.
- Server, email, `favicon.svg`; khối giới thiệu và footer (PR sau).

## Cách kiểm tra

- Không có hàm thuần mới nên không thêm test `node:test`. Chạy lại test, lint và build.
- Script tính độ tương phản cho `ink` trên `cta` và `cta-dark`, `brand` trên `tint`.
- Quét mã nguồn: không còn `bg-brand`, `bg-ink` nào ở nút chính hoặc khối tiêu đề của trang khách (trừ chỗ "Giữ nguyên").
- Trình duyệt (database `_test`): 320, 375, 800, 1024, 1280px; trang chủ, chi tiết phim (có trailer), `/booking`, đăng nhập, Phim (`movie-talk`), vé của tôi, thanh toán và vé điện tử (dùng dữ liệu mẫu có đơn đặt vé); không cuộn ngang; mỗi màn hình chỉ có một nút cam; chữ trên nền cam đọc được.
