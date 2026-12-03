# Tông màu xanh navy và logo mới — Thiết kế

Ngày: 2026-12-03 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Dùng logo "DenimCine" màu xanh navy của chủ dự án làm logo thật, và đổi tông màu cả site sang xanh navy cho khớp logo (trước đó site dùng đỏ, đen và vàng kem).

**[Bạn chốt]** Chọn **bản B**: navy toàn bộ, bỏ vàng kem. Chỉ còn tông xanh, trắng và xám.

Đây là PR đầu của hai việc: PR này làm **bảng màu và logo trên header**. PR sau làm khối giới thiệu dưới trang chủ và footer (dùng logo trắng trên nền navy đậm).

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Đổi biến màu trong `index.css`, rồi thay các màu viết thẳng trong code bằng biến mới** (đã chọn) | Một chỗ định nghĩa; cả site và khu quản trị đổi theo | Phải duyệt khoảng 20 chỗ viết thẳng |
| B. Chỉ đổi header và footer, giữ đỏ ở nơi khác | Ít sửa | Site hai tông màu, lệch logo |

**[Đề xuất]** Chọn A. Không sửa server.

## Bảng màu

Khai báo trong `client/src/index.css` (Tailwind 4 `@theme`, tạo luôn các lớp `bg-ink`, `text-mist`...).

| Biến | Giá trị | Thay cho |
|---|---|---|
| `brand` | `#0F215F` (đo từ ảnh logo) | đỏ `#d71920` |
| `brand-dark` | `#0A1744` | đỏ đậm `#b3141a`, khi rê chuột |
| `ink` (mới) | `#0B1640` | đen `#231f20`: thanh Box Office, khung trailer, nút "Đặt vé", viền trên header, tiêu đề, khung vé, thông báo, tab đang chọn |
| `mist` (mới) | `#C9D3F5` | vàng kem `#e3d9a5` (chữ trên nền tối), `#c9bd8a` (viền poster), `#e5dcc4` (rê chuột tab) |
| `mist-soft` (mới) | `#E4E9F8` | `#ddd3b5` (dải "Phim hot", gạch chân, viền menu điện thoại), `#efe9da` (tab chưa chọn) |
| `tint` (mới) | `#F2F5FB` | nền kem `#f8f5ea` của trang đăng nhập |

- **[Đề xuất]** Độ tương phản (đã tính): chữ trắng trên `brand` 15.0:1, trên `brand-dark` 17.2:1; `mist` trên `ink` 11.7:1; `ink` trên `mist-soft` 14.4:1; `brand` trên trắng 15.0:1.
- **[Mình quyết]** Chữ nâu `#6b6249` (tab chưa chọn) thành `gray-600`; viền nút tròn `#a8975a` (trang đăng nhập) thành `gray-400`. Khu quản trị giữ biến `admin-bg`, `admin-ink` đang có.
- **[Mình quyết]** Nút "Đăng xuất" (header và menu điện thoại) hiện dùng màu chính; đổi sang `red-600` để vẫn là tín hiệu cảnh báo. Lỗi, thanh toán thất bại, hủy đã dùng đỏ riêng nên giữ nguyên.

## Logo

- **[Bạn chốt]** Ảnh logo do chủ dự án gửi: chữ "DenimCine" màu navy, một màu, nền xám nhạt (`#E3E3E3`).
- **[Mình quyết]** Tách khỏi nền bằng cách tính độ trong suốt từ độ đậm của từng điểm ảnh (một màu nên cạnh vẫn mịn). Bỏ dấu ® (khẳng định nhãn hiệu đã đăng ký, chưa có) và dấu sao nhỏ ở góc dưới phải ảnh (dấu của công cụ tạo ảnh). Xuất hai bản: navy (`logo-navy.png`) và trắng (`logo-white.png`, dùng cho footer ở PR sau) vào `client/src/assets/`, cắt sát chữ, độ cao gốc khoảng 170px để rõ trên màn hình nét cao.
- **[Đề xuất]** Header thay hai dòng chữ "Denim / Cinema" bằng ảnh `logo-navy.png`, cao 24px (điện thoại) và 28px (từ `lg`), `alt="Denim Cinema"`, vẫn là link về `/`.
- **[Mình quyết]** Chữ trên logo là "DenimCine" nhưng tên site vẫn là "Denim Cinema" (tiêu đề tab, chữ trong trang).

## Ngoài phạm vi

Khối giới thiệu và footer (PR sau); biểu tượng tab `favicon.svg` (hiện vẫn là hình mặc định của Vite); header đen của email vé, nhắc giờ, hoàn tiền (viết ở phía server, `ticketEmail.js`, `reminderEmail.js`, `refundEmail.js`); thay đổi server.

## Cách kiểm tra

- Không có hàm thuần mới nên không thêm test `node:test`. Chạy lại `npm --prefix client test`, lint và build để chắc không hỏng gì.
- Script tính lại độ tương phản các cặp màu trong bảng.
- Quét mã nguồn: không còn `#231f20`, `#e3d9a5`, `#ddd3b5`, `#c9bd8a`, `#f8f5ea`, `#efe9da`, `#e5dcc4`, `#6b6249`, `#a8975a`, `#d71920`, `#b3141a` trong `client/src` (trừ chú thích nếu có).
- Trình duyệt (chỉ dùng database `_test`): 320, 375, 800, 1024, 1280px; các trang trang chủ, chi tiết phim, mua vé, đăng nhập, vé điện tử và khu quản trị; không cuộn ngang; logo rõ nét, không méo; chữ đọc được trên mọi nền; nút đăng xuất vẫn đỏ.
