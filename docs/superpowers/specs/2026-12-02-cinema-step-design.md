# Trang mua vé: thêm mục "Chọn rạp" — Thiết kế

Ngày: 2026-12-02 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Ở một thành phố có nhiều rạp (ví dụ Hồ Chí Minh có Lotte Mart quận 7 và Vạn Hạnh Mall), khách muốn chọn đúng rạp mình muốn. Hiện trang `/booking` chỉ có vị trí, phim, suất; rạp chỉ hiện trong mục "Chọn suất" sau khi đã chọn phim, nên không đi từ rạp sang phim được.

Dữ liệu không lỗi: cả hai rạp đều hiện sau khi chọn phim. Thiếu là một bước chọn.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Thêm mục "Chọn rạp" giữa vị trí và phim, mặc định "Tất cả rạp"** (đã chọn) | Đi được từ rạp sang phim; không chọn rạp thì chạy như cũ | Thêm một mục, thêm một tham số trên địa chỉ |
| B. Chỉ ghi chú trong mục "Chọn phim" rằng rạp hiện ở bước sau | Gần như không đổi code | Vẫn không chọn rạp trước được |

**[Đề xuất]** Chọn A. Không sửa server.

## Thứ tự và hành vi

Chọn vị trí → **Chọn rạp** → Chọn phim → Chọn suất.

- **Chọn rạp.** Nút **"Tất cả rạp"** (chọn sẵn) và một nút cho mỗi rạp có suất ở thành phố đang chọn, xếp theo tên. Dòng tóm tắt của mục: tên rạp, hoặc "Tất cả rạp".
- Chọn một rạp thì danh sách phim chỉ gồm phim có suất ở rạp đó, và mục "Chọn suất" chỉ hiện rạp đó. Để "Tất cả rạp" thì như hiện nay.
- **[Mình quyết]** Thành phố chỉ có một rạp thì **ẩn mục "Chọn rạp"** (không có gì để chọn).
- **[Mình quyết]** Đổi thành phố thì rạp, phim, ngày, suất đã chọn bị xoá. Đổi rạp thì phim, ngày, suất bị xoá (giống cách các mục phía sau đang bị xoá).
- **[Mình quyết]** Chọn thành phố thì tự mở "Chọn rạp"; chọn rạp thì tự mở "Chọn phim". Thành phố chỉ có một rạp thì chọn thành phố mở thẳng "Chọn phim".
- **[Đề xuất]** Địa chỉ trang thêm tham số `cinema` (mã rạp). Giá trị không còn khớp dữ liệu (rạp không thuộc thành phố đang chọn, hoặc không còn suất) thì bị bỏ qua và về "Tất cả rạp", giống các tham số khác.
- **[Mình quyết]** Quay lại từ bước chọn ghế dùng địa chỉ cũ (thành phố, phim, ngày, suất), nên về lại vẫn đúng suất và hiện "Tất cả rạp". `pickerPath` không đổi.

## Điện thoại

Nút rạp tự xuống dòng, cao ít nhất 40px, tên rạp dài không làm trang cuộn ngang (dùng chung kiểu nút với các mục khác).

## Ngoài phạm vi

Chọn rạp từ trang "Rạp chiếu phim", tìm kiếm rạp, tách rạp theo quận, đánh dấu suất đã hết vé, thay đổi server.

## Cách kiểm tra

- Test (`node:test`) cho phần chia nhóm trong `ticketPicker`: danh sách rạp theo thành phố và xếp theo tên; lọc phim theo rạp; rạp lạ hoặc rạp của thành phố khác thì về "Tất cả rạp"; đổi thành phố làm rạp không còn hợp lệ; `choose` xoá các lựa chọn sau rạp; `selectionOf` có rạp.
- Trình duyệt (chỉ dùng database `_test`, có thành phố hai rạp và thành phố một rạp): 320, 375, 800, 1024, 1280px; không cuộn ngang; chọn rạp lọc phim và suất; thành phố một rạp không có mục "Chọn rạp"; Back từ bước chọn ghế vẫn về đúng suất.
