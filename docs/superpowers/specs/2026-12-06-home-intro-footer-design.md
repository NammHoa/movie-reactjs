# Khối giới thiệu trang chủ và footer — Thiết kế

Ngày: 2026-12-06 · Trạng thái: **chờ duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Thêm một khối giới thiệu dưới danh sách phim ở trang chủ, và một footer, theo bố cục của trang tham chiếu (Galaxy). Chữ, logo và thông tin đều tự viết: không dùng logo, hình, nội dung, mã số thuế hay huy hiệu của họ.

**[Bạn chốt]** Footer nền **navy đậm**, dùng logo trắng (`logo-white.png`).

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Hai component mới (`HomeIntro`, `Footer`), danh sách liên kết nằm trong `lib/footer.js` có test** (đã chọn) | Liên kết khai báo một chỗ; trang chưa có tự dùng trang "Đang phát triển" như menu | Thêm một file cấu hình |
| B. Viết cứng liên kết trong `Footer.jsx` | Ít file | Phải nhớ thêm route cho từng trang chưa có; dễ sót |

**[Đề xuất]** Chọn A. Không sửa server.

## Khối giới thiệu (trang chủ)

- Nằm dưới danh sách phim, nền trắng. Tiêu đề "Giới thiệu Denim Cinema" cùng kiểu tiêu đề các mục khác (thanh dọc `brand` bên trái, `text-2xl font-bold`).
- **[Mình quyết]** Vài đoạn văn ngắn, nói đúng sự thật về dự án: dự án demo bán vé xem phim; chọn phim, rạp, ngày, suất; chọn ghế; mua bắp nước; mã giảm giá; vé điện tử có mã QR, email xác nhận và nhắc giờ chiếu; hủy và hoàn tiền; thanh toán chạy cổng thử nghiệm nên không có tiền thật bị trừ.
- Tên "Denim Cinema" in đậm; các cụm "phim đang chiếu", "phim sắp chiếu", "rạp chiếu phim", "mua vé" là liên kết `brand` tới `/movie-talk`, `/movie-talk?tab=coming`, `/cinemas`, `/booking`.
- Chỉ ở trang chủ.

## Footer

- Hiện ở mọi trang khách, **không hiện ở khu quản trị** (`/admin/*`). **[Mình quyết]** Trang ngắn (đăng nhập, "Đang phát triển") footer vẫn nằm sát đáy cửa sổ.
- Nền `ink`, chữ `mist` (11.7:1), tiêu đề cột trắng, rê chuột vào liên kết chữ trắng. Cùng chiều rộng nội dung với header (`max-w-6xl`).
- **Hàng trên:** khối thương hiệu (logo trắng cao 32px, dòng "Dự án demo bán vé xem phim") và ba cột liên kết:

| Cột | Liên kết |
|---|---|
| Giới thiệu | Về Denim Cinema, Điều khoản sử dụng, Chính sách bảo mật |
| Phim và rạp | Phim đang chiếu, Phim sắp chiếu, Rạp chiếu phim, Mua vé |
| Hỗ trợ | Vé của tôi, Tin mới & Ưu đãi, Câu hỏi thường gặp, Góp ý |

- **Trang chưa có** (Về Denim Cinema `/about`, Điều khoản `/terms`, Chính sách `/privacy`, Câu hỏi `/faq`, Góp ý `/feedback`) dùng trang "Đang phát triển" sẵn có. Các liên kết còn lại trỏ tới trang thật hoặc trang "Đang phát triển" đã có (`/news`).
- **Hàng dưới** (có đường kẻ phân cách): "Dự án demo, thanh toán chạy cổng thử nghiệm, không thu tiền thật", "© năm Denim Cinema", và liên kết GitHub tới `https://github.com/NammHoa/movie-reactjs` (mở tab mới).
- **[Mình quyết]** Không có tên công ty, mã số thuế, số điện thoại, email liên hệ hay biểu tượng mạng xã hội, vì dự án chưa có. Có thông tin thật thì thay sau.
- **Điện thoại:** khối thương hiệu ở trên cùng, các cột xếp hai cột, hàng dưới xếp dọc; không cuộn ngang ở 320px.

## Giữ nguyên

Server, header, màu và nút ở PR trước, khu quản trị, favicon.

## Cách kiểm tra

- Test (`node:test`) cho `lib/footer.js`: danh sách trang "Đang phát triển" của footer đúng năm đường dẫn; không trùng đường dẫn với menu (tránh khai báo route hai lần); đường dẫn đều bắt đầu bằng `/` và không trùng nhau; hai liên kết phim lấy từ cùng nguồn với menu.
- Lint, build, test.
- Trình duyệt (database `_test`): 320, 375, 800, 1024, 1280px; trang chủ có khối giới thiệu và footer; trang ngắn (đăng nhập, "Đang phát triển") footer sát đáy; trang dài (chi tiết phim) footer ở cuối; khu quản trị không có footer và vẫn hoạt động; mọi liên kết footer mở ra trang thật hoặc "Đang phát triển"; không cuộn ngang.
