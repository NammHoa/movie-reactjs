import { Link } from 'react-router-dom'

// "Quay lại" (liên kết) và nút đi tiếp của mỗi bước
export default function StepButtons({ backTo, nextLabel, onNext, disabled }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <Link to={backTo} className="flex h-11 items-center px-3 font-semibold text-brand hover:underline">
        Quay lại
      </Link>
      <button
        type="button"
        onClick={onNext}
        disabled={disabled}
        className="h-11 flex-1 rounded bg-brand px-6 font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 sm:flex-none"
      >
        {nextLabel}
      </button>
    </div>
  )
}
