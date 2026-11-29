import { useAuth } from '../../context/AuthContext'
import ConcessionStock from './ConcessionStock'
import ConcessionsHq from './ConcessionsHq'

// Cùng một địa chỉ: trụ sở quản lý danh mục, quản lý rạp chỉ đánh dấu còn hoặc hết
export default function Concessions() {
  const { user } = useAuth()
  return user.role === 'admin' ? <ConcessionsHq /> : <ConcessionStock />
}
