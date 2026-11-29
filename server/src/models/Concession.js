const mongoose = require('mongoose')

// Món bắp nước. Danh mục và giá dùng chung cả chuỗi; còn hay hết thì tính riêng từng rạp.
const concessionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    price: { type: Number, required: true }, // VND
    active: { type: Boolean, default: true }, // false: ngừng bán trên toàn chuỗi
    availableAt: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cinema' }], default: [] }, // các rạp đang còn món
  },
  { timestamps: true },
)

module.exports = mongoose.model('Concession', concessionSchema)
