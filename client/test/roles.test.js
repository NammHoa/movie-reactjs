import test from 'node:test'
import assert from 'node:assert/strict'
import { ADMIN_ICONS } from '../src/lib/adminIcons.js'
import { adminLinks, adminMenu, givenName, homePathFor, initialOf, isStaff } from '../src/lib/roles.js'

test('nhân viên là trụ sở và quản lý rạp', () => {
  assert.deepEqual([{ role: 'admin' }, { role: 'manager' }, { role: 'user' }, null].map(isStaff), [true, true, false, false])
})

test('quản lý rạp thấy 5 mục, trụ sở thấy đủ 11', () => {
  assert.deepEqual(adminLinks('manager').map((l) => l.to), ['/admin', '/admin/bookings', '/admin/checkin', '/admin/showtimes', '/admin/concessions'])
  assert.equal(adminLinks('admin').length, 11)
  assert.deepEqual(adminLinks('user'), [])
})

test('đăng nhập xong nhân viên vào thẳng khu quản trị', () => {
  assert.deepEqual([homePathFor({ role: 'manager' }), homePathFor({ role: 'admin' }), homePathFor({ role: 'user' })], ['/admin', '/admin', '/'])
})

const outline = (role) => adminMenu(role).map((g) => [g.title, g.links.map((l) => l.label)])

test('menu trụ sở chia nhóm đúng thứ tự', () => {
  assert.deepEqual(outline('admin'), [
    [null, ['Tổng quan']],
    ['Bán vé', ['Đơn đặt vé', 'Soát vé', 'Hoàn tiền']],
    ['Phim và lịch chiếu', ['Quản lý phim', 'Suất chiếu', 'Banner']],
    ['Rạp và bán hàng', ['Rạp & phòng chiếu', 'Bắp nước', 'Mã giảm giá']],
    ['Hệ thống', ['Người dùng']],
  ])
})

test('menu quản lý rạp bỏ nhóm trống, khách không có menu', () => {
  assert.deepEqual(outline('manager'), [
    [null, ['Tổng quan']],
    ['Bán vé', ['Đơn đặt vé', 'Soát vé']],
    ['Phim và lịch chiếu', ['Suất chiếu']],
    ['Rạp và bán hàng', ['Bắp nước']],
  ])
  assert.deepEqual(adminMenu('user'), [])
})

test('mục nào cũng có icon đã vẽ', () => {
  for (const link of adminLinks('admin')) assert.ok(ADMIN_ICONS[link.icon], link.label)
})

test('chữ cái đại diện lấy từ tên gọi', () => {
  assert.deepEqual(
    ['Hoa Nam', '  đỗ văn ân ', 'Quản lý A', 'đ', '   ', undefined].map(initialOf),
    ['N', 'Â', 'A', 'Đ', '?', '?'],
  )
  assert.equal(initialOf('Ân'.normalize('NFD')), 'Â'.normalize('NFC'))
})

test('givenName lấy từ cuối của họ tên', () => {
  assert.equal(givenName('Nguyễn Văn Nam'), 'Nam')
  assert.equal(givenName('  Lan  '), 'Lan')
  assert.equal(givenName('Đặng Thị Ánh'.normalize('NFD')), 'Ánh')
  assert.equal(givenName('   '), '')
  assert.equal(givenName(undefined), '')
})
