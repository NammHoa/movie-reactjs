# Bắp nước theo rạp, thiết kế

Ngày: 2026-11-29. Trạng thái: đã duyệt.

**[Bạn chốt]** là điều bạn đã quyết định. **[Đề xuất]** là phần mình điền thêm và bạn đã duyệt cùng bản thiết kế. **[Mình quyết]** là chi tiết nhỏ mình thêm khi viết tài liệu này, bạn xem và sửa nếu không đúng.

## 1. Mục đích

**[Bạn chốt]** Chuỗi rạp bán bắp nước kèm vé. Trụ sở quản lý danh sách món, mỗi chi nhánh tự quản món nào còn, món nào hết ở rạp mình.

## 2. Không làm

- Đếm số lượng tồn kho; giá riêng từng rạp; bán lẻ không kèm vé (mục Shop vẫn "sắp ra mắt"); mua thêm sau khi đã đặt; hoàn tiền riêng từng phần; mã giảm giá cho bắp nước; tải ảnh lên (ảnh dùng đường dẫn như poster phim).
- Xóa món (chỉ ngừng bán, để đơn cũ không mất liên kết).
- Thêm thư viện.

## 3. Các cách đã cân nhắc

| Câu hỏi | Cách | Được | Mất |
|---|---|---|---|
| Bán ở đâu | **Kèm vé (đã chọn)** | Gắn vào luồng sẵn có | Không mua lẻ được |
| | Thêm bán lẻ ở Shop | Linh hoạt | Thêm loại đơn, thanh toán, hoàn tiền, mã nhận hàng riêng |
| Nhận món | Giao lúc soát vé | Làm gọn | Quầy ở chỗ khác thì không biết đã giao chưa |
| | **Ghi nhận riêng (đã chọn)** | Mỗi việc chỉ một lần, thứ tự tùy khách | Thêm trạng thái và nút |
| Lưu dữ liệu | **Món nằm trong đơn đặt vé (đã chọn)** | Một lần thanh toán, dùng chung hoàn tiền | |
| | Đơn bắp nước riêng | | Hai đơn phải đồng bộ mà không được thêm gì |

## 4. Danh mục và còn / hết (PR 1)

- **[Bạn chốt]** Trụ sở thêm, sửa, ngừng bán món và đặt **một giá chung**. Quản lý rạp **chỉ** đánh dấu còn hoặc hết ở rạp mình. Trụ sở xem được món nào còn ở rạp nào nhưng không đánh dấu.
- **[Bạn chốt]** Món mới mặc định **hết** ở mọi rạp.
- **[Đề xuất]** Mỗi món: tên (bắt buộc, tối đa 100 ký tự), mô tả (tối đa 300), đường dẫn ảnh (để trống hoặc bắt đầu bằng http:// , https://), giá (số nguyên 1–5.000.000đ), đang bán hay ngừng bán.
- **[Mình quyết]** Ngừng bán thì xóa mọi đánh dấu "còn"; bán lại thì từng rạp phải bật lại. Nhờ vậy không có rạp nào bán lại món mà họ chưa chắc còn hàng.
- **[Mình quyết]** Quản lý chỉ thấy các món đang bán, và không thấy tình trạng ở rạp khác.
- **[Mình quyết]** Xóa rạp thì bỏ rạp đó khỏi danh sách "còn".
- Phân quyền chặn ở server, theo quy tắc của tài liệu quản lý rạp. Menu quản trị thêm mục **Bắp nước** cho cả trụ sở và quản lý rạp.
- Sau PR 1, khách chưa thấy gì thay đổi.

## 5. Khách mua (PR 2)

- **[Đề xuất]** Phần "Bắp nước (không bắt buộc)" nằm ngay trên trang chọn ghế; phải chọn ít nhất một ghế. Chỉ hiện món đang bán và còn ở rạp của suất chiếu. Mỗi món tối đa 8 phần một đơn.
- **[Đề xuất]** Server tính giá theo giá hiện tại. Món vừa hết hoặc ngừng bán lúc bấm "Đặt vé" thì báo tên món và **chưa giữ ghế**.
- **[Đề xuất]** Đơn lưu tên, giá và số lượng lúc mua; sửa món sau đó không đổi đơn cũ. `subtotal` vẫn là tiền vé; tổng phải trả = tiền vé − giảm giá + tiền bắp nước. Đơn cũ không cần chuyển dữ liệu.
- **[Đề xuất]** Mã giảm giá và mức đơn tối thiểu chỉ tính trên tiền vé.
- **[Đề xuất]** Trang vé, Vé của tôi, trang thanh toán, email vé và chi tiết đơn ở khu quản trị đều hiện các món. **[Mình quyết]** Email nhắc giờ chiếu không đổi.
- Báo "hết" chỉ áp dụng cho đơn mới; đơn đã đặt giữ nguyên.

## 6. Giao món, hoàn tiền, doanh thu (PR 2)

- **[Bạn chốt]** Vào rạp và nhận bắp nước ghi nhận riêng, mỗi việc một lần, trên cùng mã QR ở trang Soát vé; lưu người giao và giờ giao. Quản lý chỉ làm được với đơn của rạp mình; đơn rạp khác không hiện món.
- **[Đề xuất]** Nhận món cùng khung giờ vào rạp: từ 2 tiếng trước giờ chiếu đến khi suất kết thúc.
- **[Đề xuất]** Đã vào rạp hoặc đã nhận món thì không hoàn tiền được, kể cả trụ sở. Chưa dùng gì thì hoàn cả vé và bắp nước theo thời hạn hiện có. Giao món và hoàn tiền cùng lúc thì chỉ một việc thành công.
- **[Đề xuất]** Tổng quan ghi rõ phần bắp nước trong doanh thu. "Phim bán chạy" chỉ tính tiền vé.

## 7. Cách kiểm tra và bàn giao

- Test server cho quyền, quy tắc còn / hết và (PR 2) tiền, giữ ghế, giao món, hoàn tiền. Test và kiểm trên trình duyệt chỉ dùng database `_test`.
- Giao diện tiếng Việt, kiểm ở 375, 800, 1280px.
- Hai PR, mỗi PR hai commit tiếng Anh, bạn là người commit:
  1. `feature/concessions-catalog`: server, rồi giao diện quản trị.
  2. Mua và nhận món: server, rồi giao diện khách và soát vé.
- PR đã merge không nhận thêm commit: nếu cần sửa sau khi merge thì mở PR mới.
