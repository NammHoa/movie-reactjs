# Khung mới cho khu quản trị

Trạng thái: **đã duyệt** (2026-12-01). Ký hiệu: **[Bạn chốt]** người dùng quyết; **[Đề xuất]** đề xuất đã được duyệt; **[Mình quyết]** chi tiết người viết tự chọn, đổi được.

## 1. Mục đích

- **[Bạn chốt]** Đổi khung khu quản trị theo cách bố trí của [Mazer](https://preview.themewagon.com/mazer/), làm bằng Tailwind, không dùng Bootstrap. Lý do: giao diện hiện tại quá đơn giản, chưa đẹp.
- Thành công khi: trụ sở và quản lý rạp tìm mục dễ hơn, menu không còn đẩy nội dung xuống trên điện thoại, và khu quản trị trông như một trang quản trị riêng.

## 2. Không làm

Chế độ tối; đường dẫn breadcrumb (mọi trang quản trị cùng một cấp); thay đổi server hoặc nghiệp vụ; sửa nội dung bảng và form; thêm thư viện; đổi font chữ; chép mã, ảnh hay logo của Mazer (chỉ theo bố cục).

## 3. Các cách đã cân nhắc

| Cách | Được | Mất | Chọn |
|---|---|---|---|
| Cài template Mazer (Bootstrap) | Có sẵn nhiều thành phần | Bootstrap và Tailwind dễ đè nhau, kể cả ở trang khách; bản xem thử là HTML, không phải React | Không |
| Khung riêng dựng bằng Tailwind, ẩn thanh menu trang khách | Giống bố cục Mazer, không thêm thư viện | Phải tự vẽ icon và menu trượt | **Có** |
| Giữ thanh menu trang khách, đặt menu trái bên dưới | Sửa ít hơn | Hai lớp menu chồng nhau, không giống Mazer | Không |

Mức độ: **[Bạn chốt]** chỉ đổi khung trước; làm lại bảng và form (nếu cần) là một đợt khác.

## 4. Khung

- **[Đề xuất]** Mọi địa chỉ `/admin...` dùng khung riêng toàn màn hình, không hiện thanh menu trang khách. Thông báo giới hạn tần suất vẫn hoạt động. Rời khu quản trị thì thanh menu trang khách trở lại.
- **[Đề xuất]** Từ 1024px: menu trái cố định rộng 260px, tự cuộn khi màn hình thấp. Nội dung bên phải rộng tối đa 1152px.
- **[Đề xuất]** Dưới 1024px: thanh trên có nút ba gạch, tên "DENIM CINEMA" và ảnh đại diện; menu trượt ra từ trái. Menu đóng khi chọn mục (kể cả mục đang xem), bấm ra ngoài, bấm nút đóng, nhấn Esc, hoặc khi màn hình rộng lên 1024px.
- **[Mình quyết]** Khi menu đang mở, trang phía sau không cuộn và không bấm được. Mở menu thì tiêu điểm vào nút đóng; đóng bằng Esc, nút đóng hoặc bấm ra ngoài thì tiêu điểm về nút ba gạch.
- **[Đề xuất]** Thanh trên bên phải có "Trang khách" (về trang chủ), "Đăng xuất" và ảnh đại diện dẫn tới hồ sơ. Trang hồ sơ vẫn dùng khung trang khách.
- **[Mình quyết]** Dưới 1024px, "Trang khách" và "Đăng xuất" nằm ở cuối menu trượt. Ảnh đại diện là chữ cái đầu của tên gọi (từ cuối trong họ tên).
- **[Đề xuất]** Đầu menu có tên "DENIM CINEMA"; dưới đó trụ sở ghi "Quản trị trụ sở", chi nhánh ghi "Quản lý rạp" và tên rạp. Tên dài thì xuống dòng, không làm tràn.

### Menu

**[Đề xuất]** Mỗi mục có icon, mục đang mở nền đỏ chữ trắng. Chi nhánh chỉ thấy 5 mục của mình; nhóm không còn mục nào thì ẩn.

| Nhóm | Mục (theo thứ tự) | Chi nhánh thấy |
|---|---|---|
| (không tên) | Tổng quan | Tổng quan |
| Bán vé | Đơn đặt vé, Soát vé, Hoàn tiền | Đơn đặt vé, Soát vé |
| Phim và lịch chiếu | Quản lý phim, Suất chiếu, Banner | Suất chiếu |
| Rạp và bán hàng | Rạp & phòng chiếu, Bắp nước, Mã giảm giá | Bắp nước |
| Hệ thống | Người dùng | (ẩn) |

## 5. Làm đẹp

- **[Đề xuất]** Nền khu quản trị xám xanh nhạt (`#f2f5fb`), tiêu đề màu xanh đậm (`#25396f`). Màu đỏ thương hiệu giữ cho mục đang mở và nút chính.
- **[Đề xuất]** Tiêu đề trang mới thay cho vạch đỏ, sửa ở thành phần dùng chung nên áp dụng cho mọi trang quản trị.
- **[Đề xuất]** Bốn thẻ ở Tổng quan có icon màu: Doanh thu (đỏ), Vé đã bán (xanh dương), Đơn đã thanh toán (xanh lá), Chờ thanh toán (vàng). Số liệu không đổi.
- **[Mình quyết]** Icon tự vẽ bằng SVG. Bảng, form và các khung trắng trong trang giữ nguyên.

## 6. Cách kiểm tra và bàn giao

- Test thư viện cho cách chia menu theo quyền, icon của từng mục và chữ cái đại diện.
- Kiểm trên trình duyệt với database `_test`, ở 375, 800, 1024 và 1280px: đủ 11 trang của trụ sở và 5 trang của chi nhánh, không trang nào tràn ngang.
- Test, lint và build đều qua.
- Một PR từ nhánh `feature/admin-shell`, 2 commit: khung và menu, rồi tiêu đề trang và thẻ Tổng quan.
