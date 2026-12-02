// Còn ngày bị khuất ở đầu hoặc cuối hàng không. Chừa 1px vì scrollLeft có thể lẻ khi màn hình thu phóng
export const stripEdges = ({ scrollLeft, clientWidth, scrollWidth }) => ({
  canPrev: scrollLeft > 1,
  canNext: scrollLeft + clientWidth < scrollWidth - 1,
})
