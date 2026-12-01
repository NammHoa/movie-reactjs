# Thanh menu trang khách một hàng — Thiết kế

Ngày: 2026-12-01 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Thanh menu hiện tại muốn được thiết kế theo bố cục của một trang rạp phim lớn (ảnh tham chiếu): một hàng nền trắng, nút "Mua vé" hình cuống vé, các mục nằm ngang.

Chỉ làm theo bố cục. Không dùng logo, hình, tên thương hiệu hay nội dung của trang tham chiếu. Giữ màu đỏ của Denim Cinema.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Chỉ đổi giao diện, thêm xổ xuống cho "Phim" và tài khoản** (đã chọn) | Có kết quả sớm, PR nhỏ; "Phim" đã có sẵn hai tab để dẫn tới | Chưa có tìm phim |
| B. A + xổ xuống cho "Rạp chiếu phim" | Giống ảnh hơn | Phải quyết định nội dung và tải dữ liệu rạp ngay trên header |
| C. B + ô tìm phim | Giống ảnh nhất | Thêm một tính năng mới, PR lớn |

**[Đề xuất]** Chọn A. B và C để sau, mỗi thứ một PR.

## Máy tính (từ 1024px)

Một hàng, từ trái sang phải: logo, nút "Mua vé", sáu mục menu, phần tài khoản. Phía trên cùng có một dải tối mỏng.

- **[Đề xuất]** Logo "Denim / Cinema" xuống hai dòng.
- **[Đề xuất]** "Mua vé" tách khỏi menu thành nút đỏ hình cuống vé: có hai khuyết tròn ở hai bên và biểu tượng ngôi sao. Dẫn tới `/#movie-list` như hiện nay.
- Sáu mục: Phim, Rạp chiếu phim, Tin mới & Ưu đãi, Shop, De Coin, Quảng cáo & Thuê rạp. Mục của trang đang xem được tô đỏ.
- **[Mình quyết]** Chữ menu viết thường (không viết hoa toàn bộ như hiện nay), cỡ 13px ở 1024px và 14px từ 1280px.
- **[Mình quyết]** Không vẽ đường gạch đứt trên cuống vé; không ghim header khi cuộn (giữ như hiện nay).

## Mục "Phim"

- **[Bạn chốt]** Đổi tên "Movie Talk" thành "Phim".
- **[Đề xuất]** Trên máy tính, "Phim" xổ xuống "Phim đang chiếu" và "Phim sắp chiếu", dẫn tới đúng hai tab của trang. Tab đang xem được tô đỏ.
- **[Đề xuất]** Giữ đường dẫn `/movie-talk` để link cũ vẫn dùng được.
- Tên mới cũng áp dụng cho tiêu đề ẩn của trang (trình đọc màn hình), test của menu và README. **[Mình quyết]** Tên file code (`MovieTalk.jsx`, `movieTalk.js`) giữ nguyên.

## Tài khoản

**Chưa đăng nhập**
- **[Bạn chốt]** Bỏ chữ "Đăng ký", vì trang đăng nhập đã gồm cả tạo tài khoản. Chỉ còn "Đăng nhập", ở cả máy tính và menu điện thoại.
- **[Mình quyết]** Trên máy tính, "Đăng nhập" có thêm biểu tượng người.
- **[Đề xuất]** Giữ route `/register` để link đã lưu vẫn vào được.

**Đã đăng nhập (máy tính)**
- **[Đề xuất]** Một nút gồm vòng tròn chữ cái đầu, tên và mũi tên. Bấm vào xổ ra: "Hồ sơ của tôi", "Vé của tôi", "Quản trị" (chỉ nhân viên), "Đăng xuất".
- **[Mình quyết]** Tên hiển thị là từ cuối của họ tên ("Nguyễn Văn Nam" → "Nam"), quá dài thì cắt bằng dấu ba chấm. Vòng tròn dùng chữ cái đầu của từ đó. Không còn dòng "Xin chào" trên máy tính.

## Cách menu xổ xuống hoạt động (dùng chung cho "Phim" và tài khoản)

- Mở và đóng bằng cách **bấm** (dùng được trên màn hình cảm ứng và bằng bàn phím).
- Đóng khi: chọn một mục, chuyển trang, bấm ra ngoài, nhấn Esc (con trỏ bàn phím quay về nút), hoặc dùng Tab đi ra khỏi menu. Vì vậy mỗi lúc chỉ có một menu mở.

## Điện thoại và máy tính bảng (dưới 1024px)

- **[Đề xuất]** Hàng trên: logo hai dòng, nút "Mua vé" nhỏ, nút ba gạch.
- Menu ba gạch: sáu mục (không còn dòng "Mua vé" vì đã có nút). "Phim" là một dòng thường, chuyển tab ngay trên trang.
- Chưa đăng nhập: một nút "Đăng nhập" dài hết chiều ngang. Đã đăng nhập: giữ như hiện nay.
- Danh sách vẫn phủ đúng phần màn hình bên dưới header, mục cuối không bị che.

## Ngoài phạm vi

Menu xổ xuống cho rạp, ô tìm phim, header ghim khi cuộn, chân trang, trang quản trị, thay đổi server.

## Cách kiểm tra

- Test (`node:test`): dữ liệu menu, mục và tab được tô, tên hiển thị.
- Trình duyệt (chỉ dùng database `_test`): 320, 375, 800, 1024, 1280px; chưa đăng nhập, khách và nhân viên có tên dài; không trang nào bị cuộn ngang.
