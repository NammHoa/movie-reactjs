import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../api/axios'
import { errorMessage } from './errors'

// Mã giảm giá: `code` là mã khách đã nhập; `quote` là báo giá của server cho đúng các ghế đang chọn
export default function useCoupon(showtimeId, seats) {
  const [input, setInput] = useState('')
  const [code, setCode] = useState(null)
  const [quote, setQuote] = useState(null)
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const codeRef = useRef(null)
  const quoteSeq = useRef(0) // chỉ nhận kết quả của lần báo giá mới nhất

  const runQuote = useCallback(
    async (couponCode, chosen, initial = false) => {
      const mine = ++quoteSeq.current
      setApplying(true)
      try {
        const { data } = await api.post('/bookings/quote', { showtime: showtimeId, seats: chosen, coupon: couponCode })
        if (mine !== quoteSeq.current) return
        setQuote({ ...data, key: [...chosen].sort().join(',') })
        setError('')
      } catch (err) {
        if (mine !== quoteSeq.current) return
        setQuote(null)
        setError(errorMessage(err, 'Không thể kiểm tra mã giảm giá'))
        // Mã vừa nhập bị từ chối thì quay về ô nhập (giữ chữ đã gõ) để sửa; mã đang áp dụng mà đổi ghế thì giữ lại để thử lại
        if (initial) {
          codeRef.current = null
          setCode(null)
        }
      } finally {
        if (mine === quoteSeq.current) setApplying(false)
      }
    },
    [showtimeId],
  )

  const clear = () => {
    quoteSeq.current++
    codeRef.current = null
    setCode(null)
    setQuote(null)
    setError('')
    setInput('')
    setApplying(false)
  }

  const apply = (e) => {
    e.preventDefault()
    const value = input.trim().toUpperCase()
    if (!value || seats.length === 0) return
    codeRef.current = value
    setCode(value)
    runQuote(value, seats, true)
  }

  // Server từ chối mã lúc tạo đơn (hết lượt, đã dùng...): báo ngay ở ô mã, ghế vẫn chưa bị giữ
  const reject = (message) => {
    setQuote(null)
    setError(message)
  }

  // Đổi ghế thì giảm giá có thể đổi (đơn tối thiểu, mức giảm theo %), nên hỏi lại server sau một nhịp để không gọi liên tục
  useEffect(() => {
    if (!codeRef.current) return
    if (seats.length === 0) {
      quoteSeq.current++
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuote(null)
      setError('')
      setApplying(false)
      return
    }
    const timer = setTimeout(() => runQuote(codeRef.current, seats), 500)
    return () => clearTimeout(timer)
  }, [seats, runQuote])

  // Báo giá chỉ có giá trị khi khớp đúng các ghế đang chọn (đổi ghế thì báo giá cũ phải bị bỏ qua)
  const live = !!code && !!quote && quote.key === [...seats].sort().join(',')

  return { input, setInput, code, quote, error, applying, live, apply, clear, reject }
}
