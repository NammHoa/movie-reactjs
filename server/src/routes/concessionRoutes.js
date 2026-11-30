const router = require('express').Router()
const { publicList } = require('../controllers/concessionController')

// Ai cũng xem được; thêm, sửa, đánh dấu còn hết nằm ở /api/admin/concessions
router.get('/', publicList)

module.exports = router
