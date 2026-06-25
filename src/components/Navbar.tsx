import { Link, useLocation } from 'react-router-dom'
import { Languages } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-4">
      <Link to="/" className="flex items-center gap-2 text-indigo-600 font-semibold text-lg">
        <Languages size={22} />
        <span>TranslateOS</span>
      </Link>
      {!isHome && (
        <span className="text-gray-300 text-sm">|</span>
      )}
    </nav>
  )
}
