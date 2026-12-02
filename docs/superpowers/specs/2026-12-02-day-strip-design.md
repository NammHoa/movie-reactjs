# Hàng chọn ngày kiểu thẻ — Thiết kế

Ngày: 2026-12-02 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Hàng chọn ngày giống ảnh tham chiếu (Galaxy): mỗi ngày là một thẻ hai dòng, thứ ở trên ("Thứ Ba"), ngày/tháng ở dưới ("15/12"), thẻ đang chọn tô đậm, cả hàng nằm ngang và có mũi tên `‹` `›` để lướt sang các ngày khác. Áp dụng **cả ba nơi** có chọn ngày: trang mua vé `/booking`, trang chi tiết phim, trang lịch chiếu của rạp.

Chỉ làm theo bố cục. Không dùng logo, hình, tên thương hiệu hay nội dung của trang tham chiếu. Màu đỏ của Denim Cinema.

Hiện nút ngày được viết riêng ở ba nơi, mỗi nơi một kiểu một dòng ("T3, 15/12").

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Một component dùng chung `DayStrip`, thay nút ngày ở cả ba nơi** (đã chọn) | Ba trang giống nhau, sau này sửa một chỗ | Đụng thêm hai trang ngoài trang mua vé |
| B. Viết riêng ở trang mua vé | PR nhỏ hơn | Ba trang hai kiểu chọn ngày |

**[Đề xuất]** Chọn A. Không sửa server.

## Component `DayStrip`

`DayStrip({ days, value, onChange })`: `days` là danh sách khoá ngày `YYYY-MM-DD` đã sắp tăng dần, `value` là khoá đang chọn, `onChange(key)` khi bấm một thẻ. Trang nào đang tự lo logic chọn ngày (mặc định ngày đầu, giá trị lạ về ngày đầu...) thì giữ nguyên; component chỉ vẽ và báo lựa chọn.

- **Thẻ.** Hai dòng: thứ (đầy đủ, "Thứ Hai" đến "Chủ Nhật") và "dd/mm". Cao ít nhất 56px, rộng ít nhất 72px, không xuống dòng. Đang chọn: nền đỏ, chữ trắng. Chưa chọn: nền trắng, viền xám nhạt, rê chuột chữ đỏ. Mỗi thẻ là nút có `aria-pressed`.
- **Hàng.** Cuộn ngang, ẩn thanh cuộn. Không làm trang cuộn ngang. **[Mình quyết]** Không dùng scroll snap: thử trên trình duyệt thấy snap kéo ngược lượt lướt mượt của mũi tên về vị trí cũ nên bấm mũi tên không nhúc nhích.
- **Mũi tên.** Hai nút `‹` (nhãn "Ngày trước") và `›` ("Ngày sau") ở hai đầu hàng, từ 640px trở lên. Chỉ hiện khi phía đó còn ngày bị khuất; bấm thì lướt khoảng 80% bề rộng khung.
- **Thẻ đang chọn** tự cuộn vào tầm nhìn khi mở trang và khi đổi ngày.
- **[Mình quyết]** Điện thoại (dưới 640px): vuốt ngang, ẩn mũi tên.
- **[Mình quyết]** Chỉ có một ngày: vẫn hiện một thẻ, không mũi tên.
- **[Mình quyết]** Khoảng cách các thẻ nhỏ, thẻ đầu và cuối canh lề với nội dung bên dưới, không thò ra ngoài lề trang trên điện thoại.

## Hàm thuần (có test)

- `dayParts(key)` trong `lib/movie.js`: trả `{ weekday, date }`, ví dụ `{ weekday: 'Thứ Ba', date: '15/12' }`, theo giờ máy người dùng như `dayLabel`. `dayLabel` giữ nguyên vì trang quản trị và khung tóm tắt vé còn dùng.
- `stripEdges({ scrollLeft, clientWidth, scrollWidth })` trong `lib/dayStrip.js`: trả `{ canPrev, canNext }`. Cho phép sai số làm tròn 1px để không hiện mũi tên thừa khi đã cuộn tới đầu hoặc cuối.

## Ba nơi dùng

- **Trang mua vé** (`TicketBooking.jsx`): thay hàng nút ngày trong mục "Chọn suất"; `onChange` gọi `pick('date', d)`.
- **Chi tiết phim** (`MovieDetail.jsx`): thay hàng nút ngày; `onChange` gọi `setDay`.
- **Lịch chiếu của rạp** (`CinemaSchedule.jsx`): thay hàng nút ngày; `onChange` ghi ngày lên địa chỉ như hiện nay (`setParams({ date })`).

## Ngoài phạm vi

Ô chọn rạp xổ xuống như ảnh (đã có mục "Chọn rạp"), nhãn "Hôm nay", chọn ngày bằng lịch, thay đổi server, đổi cách chọn mặc định ngày ở từng trang.

## Cách kiểm tra

- Test (`node:test`): `dayParts` (thứ và ngày đúng, Chủ Nhật, ngày một chữ số có số 0 đứng đầu); `stripEdges` (ở đầu, ở giữa, ở cuối, vừa khít, sai số 1px).
- Trình duyệt (chỉ dùng database `_test`, có phim nhiều ngày và một phim một ngày): 320, 375, 800, 1024, 1280px trên cả ba trang; không cuộn ngang trang; vuốt ngang trên điện thoại; mũi tên chỉ hiện khi còn ngày khuất và lướt đúng; đổi ngày vẫn lọc đúng suất; thẻ đang chọn tự cuộn vào tầm nhìn; một ngày duy nhất không có mũi tên.
