import { Link } from 'react-router-dom'

const link = 'text-brand hover:underline'

export default function HomeIntro() {
  return (
    <section aria-labelledby="intro-title" className="mt-12">
      <h2 id="intro-title" className="mb-4 border-l-4 border-brand pl-3 text-2xl font-bold">
        Giới thiệu Denim Cinema
      </h2>
      <div className="space-y-3 leading-relaxed text-gray-700">
        <p>
          <strong>Denim Cinema</strong> là dự án demo bán vé xem phim trực tuyến. Bạn có thể xem{' '}
          <Link to="/movie-talk" className={link}>phim đang chiếu</Link> và{' '}
          <Link to="/movie-talk?tab=coming" className={link}>phim sắp chiếu</Link>, đọc thông tin phim, trailer và
          đánh giá của người xem.
        </p>
        <p>
          Khi muốn đi xem, hãy vào{' '}
          <Link to="/booking" className={link}>mua vé</Link> để chọn phim, rạp, ngày và suất chiếu, rồi chọn ghế
          trên sơ đồ phòng chiếu. Bạn có thể mua kèm bắp nước và nhập mã giảm giá trước khi thanh toán. Danh sách{' '}
          <Link to="/cinemas" className={link}>rạp chiếu phim</Link> cũng cho xem lịch chiếu theo từng rạp.
        </p>
        <p>
          Sau khi thanh toán, vé điện tử có mã QR nằm trong mục Vé của tôi. Hệ thống gửi email xác nhận, nhắc giờ
          chiếu, và bạn có thể huỷ vé hoặc yêu cầu hoàn tiền khi cần.
        </p>
        <p>
          Thanh toán chạy trên cổng thử nghiệm nên không có khoản tiền thật nào bị trừ.
        </p>
      </div>
    </section>
  )
}
