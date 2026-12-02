# Các bước chọn ghế, thức ăn, thanh toán — Thiết kế

Ngày: 2026-12-02 · Trạng thái: **đã duyệt**

Ký hiệu: **[Bạn chốt]** ý của chủ dự án · **[Đề xuất]** mình đề xuất, đã được duyệt · **[Mình quyết]** chi tiết mình tự chọn, đổi được.

## Mục đích

**[Bạn chốt]** Làm tiếp trang mua vé theo thanh 5 bước ở ảnh tham chiếu. Bước 1 (phim, rạp, suất) đã xong; giờ tách trang `/booking/:id` đang gom hết một màn hình thành ba bước: **Chọn ghế**, **Chọn thức ăn**, **Thanh toán**. Bước 5 "Xác nhận" là trang kết quả thanh toán đã có.

**[Bạn chốt]** Ghế chỉ được giữ khi sang bước thanh toán, không giữ ngay sau khi chọn ghế.

Chỉ làm theo bố cục, không dùng logo, hình, tên thương hiệu hay nội dung của trang tham chiếu.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Giữ ghế khi bấm "Thanh toán"** (đã chọn) | Không sửa server; đơn tạo một lần với ghế, món, mã giảm giá | Ghế chưa được giữ lúc chọn món: có thể bị người khác lấy trước |
| B. Giữ ghế ngay sau chọn ghế | Ghế an toàn hơn trong lúc chọn món | Phải sửa server để thêm món vào đơn đang giữ và tính lại tiền, mã giảm giá; PR to và rủi ro hơn |

**[Đề xuất]** Chọn A. B để sau nếu cần.

## Đường dẫn

- `/booking/:id` → **Chọn ghế** (địa chỉ cũ giữ nguyên, nên link "Đặt lại vé" và trang chọn suất vẫn chạy).
- `/booking/:id/food` → **Chọn thức ăn**.
- `/booking/:id/payment` → **Thanh toán** (xem lại đơn).
- `/pay/:id` (cổng giả lập) và `/payment/result/:id` giữ nguyên, thêm thanh bước: cổng là bước "Thanh toán", kết quả là bước "Xác nhận".

## Thanh bước (dùng chung, dùng lại thanh của bước 1)

- Bước hiện tại tô đỏ. **[Đề xuất]** Bước đã qua bấm quay lại được; bước chưa tới thì xám, không bấm.
- Bước 1 quay về `/booking?city=…&movie=…&date=…&showtime=…` đúng suất đang đặt, nên chọn lại không mất chỗ.
- **[Mình quyết]** Trên `/pay/:id` và trang kết quả không có bước nào bấm được (đã giữ ghế hoặc đã trả tiền, quay lại chọn ghế sẽ sai).

## Lưu lựa chọn giữa các bước

- **[Đề xuất]** Ghế, món trong giỏ và dữ liệu suất chiếu nằm trong bộ nhớ của trang đặt vé, dùng chung cho cả ba bước. Không lưu vào trình duyệt.
- **[Mình quyết]** Tải lại trang ở bước thức ăn hoặc thanh toán (hoặc gõ thẳng địa chỉ) khi chưa có ghế thì đưa về bước chọn ghế.
- Mã giảm giá chỉ ở bước thanh toán; quay lại chọn ghế rồi trở lại thì phải nhập lại. **[Mình quyết]**

## Từng bước

**Chọn ghế**
- Sơ đồ ghế, chú thích, tối đa 8 ghế, thông báo "Suất chiếu này đã bắt đầu" khi đã quá giờ: giữ như hiện nay, chuyển nguyên từ trang cũ.
- Khung tóm tắt bên phải: phim, rạp, giờ, ghế đã chọn, giá mỗi ghế, tiền vé. Nút "Quay lại" (về bước 1) và "Tiếp tục" (cần ít nhất một ghế và suất chưa bắt đầu).
- **[Đề xuất]** Chưa đăng nhập vẫn xem và chọn ghế; "Tiếp tục" đổi thành "Đăng nhập để tiếp tục", đăng nhập xong quay lại bước chọn ghế (lựa chọn ghế phải chọn lại).

**Chọn thức ăn**
- Danh sách bắp nước của rạp (giữ nguyên `ConcessionPicker`, không bắt buộc), khung tóm tắt thêm các món đã chọn. "Quay lại" và "Tiếp tục".
- **[Mình quyết]** Rạp không bán gì hoặc không tải được danh sách: vẫn hiện bước này, ghi "Rạp này chưa bán bắp nước." hoặc câu báo lỗi hiện có, và cho đi tiếp.

**Thanh toán**
- Chỉ vào được khi đã đăng nhập (chưa thì chuyển tới đăng nhập) và đã có ghế.
- Xem lại đơn: phim, rạp, giờ, ghế, món, tiền vé, mã giảm giá (ô nhập và báo giá như hiện nay), tổng tiền.
- Nút "Thanh toán": tạo đơn (giữ ghế) rồi tạo giao dịch và mở thẳng cổng thanh toán. **[Mình quyết]** Không còn màn "Đã giữ ghế" ở giữa; đồng hồ đếm ngược nằm ở cổng thanh toán như hiện nay.
- **Lỗi:** ghế bị người khác lấy → báo, bỏ các ghế đó khỏi lựa chọn, tải lại sơ đồ, về bước chọn ghế; món vừa hết → báo, tải lại món, về bước thức ăn; mã giảm giá lỗi → báo ngay trên ô mã, ở lại bước này (giữ như hiện nay).
- **[Mình quyết]** Đã tạo đơn mà tạo giao dịch lỗi: ghế đang được giữ, nên không tạo đơn thứ hai; hiện lỗi, mã đặt vé, đồng hồ giữ ghế và nút "Thanh toán" (`PayButton`) để thử lại. Đơn cũng nằm sẵn trong "Vé của tôi".

## Điện thoại và máy tính bảng

- Hai cột từ 1024px; dưới đó khung tóm tắt xuống dưới nội dung, nút "Quay lại" và "Tiếp tục" cao ít nhất 44px.
- Thanh bước cuộn ngang trong khung của nó (không làm cả trang cuộn ngang).

## Ngoài phạm vi

Giữ ghế sớm hơn (cách B); thay đổi server; lưu lựa chọn qua lần tải lại; chọn thức ăn riêng cho từng người; giao diện của cổng thanh toán giả lập và của VNPay.

## Cách kiểm tra

- Test (`node:test`) cho phần tính toán thuần: đường dẫn các bước, đường dẫn quay về bước 1, chuyển hướng khi chưa có ghế, tổng tiền, gộp lỗi từ server về đúng bước.
- Trình duyệt (chỉ database `_test`): đủ luồng ghế → thức ăn → thanh toán → cổng giả lập → xác nhận; ghế bị lấy giữa chừng; món hết; mã giảm giá sai; chưa đăng nhập; tải lại giữa chừng; 320, 375, 800, 1024, 1280px, không trang nào cuộn ngang.
