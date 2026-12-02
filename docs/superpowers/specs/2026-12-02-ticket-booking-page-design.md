# Trang mua vé: chọn vị trí, phim, suất — Thiết kế

Ngày: 2026-12-02 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Làm một trang mua vé theo từng bước như ảnh tham chiếu (Galaxy): chọn vị trí, chọn phim, chọn suất, có khung tóm tắt bên phải. Trang chủ giữ nguyên như hiện nay; vào web hoặc bấm logo vẫn về trang chủ.

**[Bạn chốt]** Làm **bước 1 trước**. Các bước sau (chọn ghế, thức ăn, thanh toán, xác nhận) để sau.

Chỉ làm theo bố cục. Không dùng logo, hình, tên thương hiệu hay nội dung của trang tham chiếu. Màu đỏ của Denim Cinema.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Bước 1 là trang mới, "Tiếp tục" sang trang chọn ghế hiện có** (đã chọn) | PR nhỏ, dùng được ngay; bắp nước, mã giảm giá, thanh toán giữ nguyên | Thanh các bước chỉ sáng bước 1; các bước sau chưa có thanh |
| B. Làm cả 5 bước, tách `/booking/:id` thành nhiều trang | Giống ảnh nhất | Phải viết lại trang đặt vé đang chạy tốt; PR lớn, dễ lỗi |

**[Đề xuất]** Chọn A. B để sau, từng bước một PR.

## Đường dẫn và menu

- **[Đề xuất]** Trang mới ở `/booking` (không có mã suất). `/booking/:id` giữ nguyên.
- **[Đề xuất]** Nút "Mua vé" trên header (máy tính và điện thoại) trỏ tới `/booking`. Trang chủ ở `/`; logo vẫn về `/`.
- **[Mình quyết]** Trang chủ giữ phần cuộn tới `#movie-list`, để link cũ (đã lưu) vẫn chạy. "Mua vé ngay" ở bảng Box Office vẫn cuộn tới danh sách phim như hiện nay. Trang "Đang phát triển" có nút "Mua vé", cũng trỏ tới `/booking`.
- Mục "Mua vé" được tô khi đang ở `/booking` (không tô khi ở `/booking/:id`).

## Dữ liệu

**[Đề xuất]** Không sửa server. Trang gọi `GET /api/showtimes` một lần (suất sắp chiếu, mỗi suất kèm phim, phòng, rạp, thành phố) rồi tự chia nhóm trên trình duyệt.

- **[Mình quyết]** API chỉ trả tối đa 500 suất gần nhất. Lịch dày hơn thì các ngày xa có thể thiếu; khi đó sẽ thêm bộ lọc ở server.
- **[Mình quyết]** Rạp chưa ghi thành phố được gom vào nhóm "Khác".
- Suất đã bắt đầu không hiện (API đã loại).

## Trang (máy tính)

Trên cùng: thanh 5 bước "Chọn phim / Rạp / Suất", "Chọn ghế", "Chọn thức ăn", "Thanh toán", "Xác nhận". Chỉ bước 1 sáng; bốn bước còn lại xám, không bấm được. Dưới đó hai cột: ba mục chọn bên trái, khung tóm tắt bên phải.

1. **Chọn vị trí.** Các nút thành phố có suất sắp chiếu, xếp theo tên. **[Mình quyết]** Mặc định chọn thành phố đầu tiên.
2. **Chọn phim.** Chỉ phim có suất ở thành phố đã chọn. Mỗi phim là poster và tên; phim đang chọn có viền đỏ. Đổi thành phố mà phim đang chọn không có suất ở đó thì bỏ chọn phim, ngày và suất.
3. **Chọn suất.** Hiện sau khi chọn phim. Hàng nút ngày (ngày có suất của phim đó ở thành phố đó, tối đa như API trả), chọn sẵn ngày gần nhất. Dưới là từng rạp (tên, địa chỉ) kèm các giờ chiếu; mỗi giờ ghi tên phòng và giá. Chọn một giờ là chọn suất.
4. **Mục đã chọn xong thì thu gọn thành một dòng** (ví dụ "Hà Nội", tên phim), bấm vào để mở lại. **[Mình quyết]**
5. **Khung bên phải.** Poster, tên phim, rạp, giờ chiếu, phòng, "Giá vé từ" (giá của suất đã chọn). Chưa chọn thì để dấu "—". Có hai nút: "Quay lại" (về trang trước, không có thì về `/`) và "Tiếp tục".
6. **"Tiếp tục"** chỉ bấm được khi đã chọn suất; bấm thì sang `/booking/<mã suất>`. Chưa đăng nhập thì trang chọn ghế tự hỏi đăng nhập như hiện nay.

- **[Đề xuất]** Lựa chọn nằm trên địa chỉ trang (`?city=…&movie=…&date=…&showtime=…`) để bấm Back từ trang chọn ghế quay lại đúng chỗ. Giá trị sai (không còn trong dữ liệu) bị bỏ qua, không báo lỗi.
- Đang tải: "Đang tải suất chiếu...". Lỗi: một dòng lỗi màu đỏ. Chưa có suất nào: "Hiện chưa có suất chiếu nào." kèm link về trang chủ.

## Điện thoại và máy tính bảng (dưới 1024px)

- Thanh bước cuộn ngang nếu không đủ chỗ (không làm trang cuộn ngang).
- Ba mục xếp dọc. Khung tóm tắt xuống dưới cùng; **[Mình quyết]** nút "Tiếp tục" nằm trong khung đó, không ghim.
- Nút thành phố và giờ chiếu tự xuống dòng; mỗi nút cao ít nhất 40px.

## Ngoài phạm vi

Chọn ghế, thức ăn, thanh toán, xác nhận thành trang riêng; thanh bước trên các trang đó; tìm phim; menu xổ xuống cho rạp; link "Đặt vé" trên poster (vẫn về trang phim); thay đổi server.

## Cách kiểm tra

- Test (`node:test`) cho phần chia nhóm: thành phố, phim theo thành phố, ngày, rạp và giờ chiếu, rạp thiếu thành phố, giá trị sai trên địa chỉ trang.
- Test menu: nút "Mua vé" trỏ `/booking` và được tô đúng.
- Trình duyệt (chỉ dùng database `_test`): 320, 375, 800, 1024, 1280px; không trang nào cuộn ngang; đổi thành phố làm mới phim; Back từ trang chọn ghế giữ lựa chọn.
