const STEPS = ['Chọn phim / Rạp / Suất', 'Chọn ghế', 'Chọn thức ăn', 'Thanh toán', 'Xác nhận']

// Trang này mới làm bước 1; các bước sau nằm trong trang chọn ghế hiện có nên chưa bấm được
export default function BookingSteps() {
  return (
    <div className="overflow-x-auto border-b border-gray-200 bg-white">
      <ol aria-label="Các bước mua vé" className="mx-auto flex w-max gap-6 px-4 sm:gap-8">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === 0 ? 'step' : undefined}
            className={`whitespace-nowrap border-b-2 py-3 text-sm font-semibold ${i === 0 ? 'border-brand text-brand' : 'border-transparent text-gray-400'}`}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  )
}
