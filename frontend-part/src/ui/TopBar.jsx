import { Link } from 'react-router-dom'

export default function TopBar({ onLogout }) {
  const linkClass = 'px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800'

  return (
    <div className="bg-white/80 dark:bg-gray-900/60 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
        <div className="font-semibold text-purple-700 dark:text-purple-300">SmartPark SIMS</div>
        <div className="flex gap-2 flex-wrap justify-end">
          <Link className={linkClass} to="/spare-parts">
            SparePart
          </Link>
          <Link className={linkClass} to="/stock-in">
            StockIn
          </Link>
          <Link className={linkClass} to="/stock-out">
            StockOut
          </Link>
          <Link className={linkClass} to="/reports">
            Reports
          </Link>
          <button
            onClick={onLogout}
            className="px-3 py-2 rounded bg-purple-600 text-white hover:bg-purple-700"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

