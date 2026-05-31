import { useEffect, useState } from 'react'

import Card from '../ui/Card'

export default function StockInPage({ api }) {
  const [spareParts, setSpareParts] = useState([])
  const [sparePartId, setSparePartId] = useState('')
  const [stockInQuantity, setStockInQuantity] = useState(0)
  const [stockInDate, setStockInDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')

  async function load() {
    const res1 = await api.get('/api/spare-parts')
    setSpareParts(res1.data.items || [])
    const res2 = await api.get('/api/stock-in')
    setItems(res2.data.items || [])
  }

  useEffect(() => {
    load().catch(() => {})
  }, [])

  // Get the currently selected spare part details
  const selectedSparePart = spareParts.find((x) => String(x.id) === String(sparePartId))

   async function submit(e) {
     e.preventDefault()
     setMsg('')
     const sparePartIdNum = Number(sparePartId.trim())
     const stockInQuantityNum = Number(stockInQuantity.trim())
     
     if (isNaN(sparePartIdNum)) {
       setMsg('Please select a spare part')
       return
     }
     
     if (sparePartIdNum <= 0) {
       setMsg('Invalid spare part selection')
       return
     }
     
     if (isNaN(stockInQuantityNum)) {
       setMsg('Please enter a valid quantity')
       return
     }
     
     if (stockInQuantityNum <= 0) {
       setMsg('Quantity must be greater than zero')
       return
     }
     
     const datePattern = /^\d{4}-\d{2}-\d{2}$/;
     if (!datePattern.test(stockInDate)) {
       setMsg('Please select a valid date')
       return
     }
     
     try {
       await api.post('/api/stock-in', {
         sparePartId: sparePartIdNum,
         stockInQuantity: stockInQuantityNum,
         stockInDate
       })
       setMsg('Inserted successfully')
       setStockInQuantity(0)
       await load()
     } catch (err) {
       console.error('StockIn error:', err)
       if (err.response && err.response.data && err.response.data.message) {
         setMsg(err.response.data.message)
       } else {
         setMsg('An error occurred')
       }
     }
   }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      {selectedSparePart && (
        <Card title="Selected Spare Part">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Name:</span> {selectedSparePart.name}
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Category:</span> {selectedSparePart.category || 'N/A'}
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Current Qty:</span> {selectedSparePart.quantity ?? 'N/A'}
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Unit Price:</span> {selectedSparePart.unit_price ? `$${selectedSparePart.unit_price}` : 'N/A'}
            </div>
          </div>
        </Card>
      )}

      <Card title="Stock In (INSERT only)">
        <form className="grid grid-cols-1 md:grid-cols-4 gap-3" onSubmit={submit}>
          <select
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            value={sparePartId}
            onChange={(e) => setSparePartId(e.target.value)}
          >
            <option value="">Select Spare Part</option>
            {spareParts.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="StockInQuantity"
            value={stockInQuantity}
            onChange={(e) => setStockInQuantity(e.target.value)}
          />

          <input
            type="date"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            value={stockInDate}
            onChange={(e) => setStockInDate(e.target.value)}
          />

          <div className="flex items-center gap-3">
            <button className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700" type="submit">
              Stock In
            </button>
            {msg && <div className="text-sm text-green-700 dark:text-green-300">{msg}</div>}
          </div>
        </form>
      </Card>

      <Card title="Stock In Records">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="py-2 px-2">Spare Part</th>
                <th className="py-2 px-2">Quantity</th>
                <th className="py-2 px-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 px-2">{it.spare_part_name}</td>
                  <td className="py-2 px-2">{it.stock_in_quantity}</td>
                  <td className="py-2 px-2">{it.stock_in_date}</td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td className="py-6 px-2 text-gray-500" colSpan={3}>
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

