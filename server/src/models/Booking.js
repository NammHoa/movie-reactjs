const mongoose = require('mongoose')

// Bắp nước mua kèm: chụp lại tên và giá lúc mua, sửa món sau này không đổi đơn cũ
const itemSchema = new mongoose.Schema(
  {
    concession: { type: mongoose.Schema.Types.ObjectId, ref: 'Concession', required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false },
)

const bookingSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    showtime: { type: mongoose.Schema.Types.ObjectId, ref: 'Showtime', required: true },
    seats: { type: [String], required: true },
    pricePerSeat: { type: Number, required: true },
    subtotal: Number, // tiền vé trước giảm giá; đơn cũ không có trường này thì coi như bằng totalPrice
    discount: { type: Number, default: 0 },
    // số tiền khách phải trả = subtotal - discount + concessionsTotal, cũng là số tiền gửi sang cổng thanh toán
    totalPrice: { type: Number, required: true },
    items: { type: [itemSchema], default: [] }, // bắp nước mua kèm; đơn cũ không có trường này
    concessionsTotal: { type: Number, default: 0 }, // mã giảm giá không áp dụng cho phần này
    concessionsDeliveredAt: Date, // lúc nhân viên giao bắp nước; ghi riêng với vào rạp
    concessionsDeliveredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
    couponCode: String, // lưu lại để vẫn hiển thị đúng dù mã sau này bị sửa
    couponHeld: Boolean, // true khi đơn đang giữ một lượt dùng mã (đơn chờ thanh toán hoặc đã thanh toán)
    // refunding: khách đã hủy vé đã thanh toán, đang hoàn tiền; refunded: đã hoàn tiền xong (cả hai đều là vé đã hủy)
    paymentStatus: { type: String, enum: ['pending', 'paid', 'cancelled', 'expired', 'refunding', 'refunded'], default: 'pending' },
    cancelledAt: Date, // lúc hủy vé đã thanh toán
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    refundedAt: Date,
    expiresAt: Date,
    paidAt: Date,
    emailSentAt: Date, // vé điện tử đã được gửi qua email lúc nào; trống nghĩa là chưa gửi hoặc gửi lỗi
    emailError: String,
    reminderSentAt: Date, // email nhắc giờ chiếu đã gửi lúc nào; trống nghĩa là chưa gửi hoặc gửi lỗi
    reminderAttempts: { type: Number, default: 0 }, // số lần đã thử, để vé có email hỏng không bị thử mãi
    reminderError: String,
    checkedInAt: Date, // thời điểm vào rạp (quét vé); có giá trị nghĩa là vé đã được dùng
    checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
)

bookingSchema.index({ user: 1, createdAt: -1 })
// Mỗi người chỉ giữ một lượt dùng cho mỗi mã; chỉ mục unique chặn dùng hai lần ngay cả khi hai request đến cùng lúc
bookingSchema.index({ user: 1, coupon: 1 }, { unique: true, partialFilterExpression: { couponHeld: true } })
bookingSchema.index({ paymentStatus: 1, expiresAt: 1 })
bookingSchema.index({ paymentStatus: 1, paidAt: 1 }) // thống kê doanh thu theo ngày thanh toán

module.exports = mongoose.model('Booking', bookingSchema)
