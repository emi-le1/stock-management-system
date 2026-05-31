import { useEffect, useState } from 'react'

import Card from '../ui/Card'

export default function ReportsPage({ api }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [daily, setDaily] = useState([])
  const [status, setStatus] = useState([])
  const [msg, setMsg] = useState('')

  async function loadDaily() {
    const res = await api.get(`/api/reports/daily-stock-out`, { params: { date } })
    setDaily(res.data.items || [])
  }

  async function loadStatus() {
    const res = await api.get(`/api/reports/stock-status`, { params: { date } })
    setStatus(res.data.items || [])
  }

  async function loadAll(e) {
    e?.preventDefault()
    setMsg('')
    try {
      await loadDaily()
      await loadStatus()
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Failed to load reports')
    }
  }

  useEffect(() => {
    loadAll().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <Card title="Reports (Daily StockOut + Stock Status)">
        <form onSubmit={loadAll} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-700 dark:text-gray-200">Date</span>
            <input
              type="date"
              className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <button className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700" type="submit">
            Generate
          </button>
          {msg && <div className="text-sm text-red-600">{msg}</div>}
        </form>
      </Card>

      <Card title="Daily StockOut Report">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="py-2 px-2">Spare Part</th>
                <th className="py-2 px-2">Qty Out</th>
                <th className="py-2 px-2">Unit Price</th>
                <th className="py-2 px-2">Total Price</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((r, idx) => (
                <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 px-2">{r.spare_part_name}</td>
                  <td className="py-2 px-2">{r.stock_out_quantity}</td>
                  <td className="py-2 px-2">{r.stock_out_unit_price}</td>
                  <td className="py-2 px-2">{r.stock_out_total_price}</td>
                </tr>
              ))}
              {!daily.length && (
                <tr>
                  <td className="py-6 px-2 text-gray-500" colSpan={4}>
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Daily Stock Status (Stored Qty - Remaining)">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="py-2 px-2">Spare Part</th>
                <th className="py-2 px-2">Stored Quantity</th>
                <th className="py-2 px-2">StockOut</th>
                <th className="py-2 px-2">Remaining Quantity</th>
              </tr>
            </thead>
            <tbody>
              {status.map((r, idx) => (
                <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 px-2">{r.spare_part_name}</td>
                  <td className="py-2 px-2">{r.stored_quantity}</td>
                  <td className="py-2 px-2">{r.stock_out_quantity}</td>
                  <td className="py-2 px-2">{r.remaining_quantity}</td>
                </tr>
              ))}
              {!status.length && (
                <tr>
                  <td className="py-6 px-2 text-gray-500" colSpan={4}>
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

