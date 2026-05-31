import { useEffect, useState } from 'react'

import Card from '../ui/Card'

export default function StockOutPage({ api }) {
  const [spareParts, setSpareParts] = useState([])
  const [items, setItems] = useState([])

  const [form, setForm] = useState({
    sparePartId: '',
    stockOutQuantity: 0,
    stockOutUnitPrice: 0,
    stockOutTotalPrice: 0,
    stockOutDate: new Date().toISOString().slice(0, 10)
  })

  const [editId, setEditId] = useState(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const res1 = await api.get('/api/spare-parts')
    setSpareParts(res1.data.items || [])

    const res2 = await api.get('/api/stock-out')
    setItems(res2.data.items || [])
  }

  useEffect(() => {
    load().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setField(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }))
  }

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    setError('')

    const payload = {
      sparePartId: Number(form.sparePartId),
      stockOutQuantity: Number(form.stockOutQuantity),
      stockOutUnitPrice: Number(form.stockOutUnitPrice),
      stockOutTotalPrice: Number(form.stockOutTotalPrice),
      stockOutDate: form.stockOutDate
    }

    try {
      if (editId) {
        await api.put(`/api/stock-out/${editId}`, payload)
      } else {
        await api.post('/api/stock-out', payload)
      }

      setMsg(editId ? 'Updated successfully' : 'Inserted successfully')
      setEditId(null)
      setForm({
        sparePartId: '',
        stockOutQuantity: 0,
        stockOutUnitPrice: 0,
        stockOutTotalPrice: 0,
        stockOutDate: new Date().toISOString().slice(0, 10)
      })
      await load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Action failed')
    }
  }

  async function startEdit(row) {
    setError('')
    setMsg('')
    setEditId(row.id)
    setForm({
      sparePartId: row.spare_part_id ?? row.id,
      stockOutQuantity: row.stock_out_quantity,
      stockOutUnitPrice: row.stock_out_unit_price,
      stockOutTotalPrice: row.stock_out_total_price,
      stockOutDate: row.stock_out_date
    })
  }

  async function del(id) {
    setError('')
    setMsg('')
    await api.delete(`/api/stock-out/${id}`)
    setMsg('Deleted successfully')
    await load()
  }

  async function pickFromSpareParts() {
    if (!form.sparePartId) return
    const sp = spareParts.find((x) => String(x.id) === String(form.sparePartId))
    if (!sp) return

    // Auto-fill unit price from spare part if not already set
    if (!form.stockOutUnitPrice && sp.unit_price) {
      setField('stockOutUnitPrice', sp.unit_price)
    }

    // convenience: total price = unitPrice * quantity (simple UI helper)
    if (form.stockOutUnitPrice && form.stockOutQuantity) {
      setField('stockOutTotalPrice', Number(form.stockOutUnitPrice) * Number(form.stockOutQuantity))
    }
  }

  useEffect(() => {
    pickFromSpareParts().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.stockOutUnitPrice, form.stockOutQuantity, form.sparePartId])

  // Get the currently selected spare part details
  const selectedSparePart = spareParts.find((x) => String(x.id) === String(form.sparePartId))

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
              <span className="text-gray-500 dark:text-gray-400">Available Qty:</span> {selectedSparePart.quantity ?? 'N/A'}
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Unit Price:</span> {selectedSparePart.unit_price ? `$${selectedSparePart.unit_price}` : 'N/A'}
            </div>
          </div>
        </Card>
      )}

      <Card title="Stock Out (INSERT/UPDATE/DELETE on StockOut only)">
        <form className="grid grid-cols-1 md:grid-cols-5 gap-3" onSubmit={submit}>
          <select
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700 md:col-span-2"
            value={form.sparePartId}
            onChange={(e) => setField('sparePartId', e.target.value)}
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
            placeholder="Quantity"
            value={form.stockOutQuantity}
            onChange={(e) => setField('stockOutQuantity', e.target.value)}
          />

          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Unit Price"
            value={form.stockOutUnitPrice}
            onChange={(e) => setField('stockOutUnitPrice', e.target.value)}
          />

          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Total Price"
            value={form.stockOutTotalPrice}
            onChange={(e) => setField('stockOutTotalPrice', e.target.value)}
          />

          <input
            type="date"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700 md:col-span-2"
            value={form.stockOutDate}
            onChange={(e) => setField('stockOutDate', e.target.value)}
          />

          <div className="md:col-span-5 flex items-center gap-3">
            <button className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700" type="submit">
              {editId ? 'Update' : 'Stock Out'}
            </button>

            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null)
                  setMsg('')
                  setError('')
                }}
                className="px-4 py-2 rounded border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            )}

            {msg && <div className="text-sm text-green-700 dark:text-green-300">{msg}</div>}
            {error && <div className="text-sm text-red-600">{error}</div>}
          </div>
        </form>
      </Card>

      <Card title="Stock Out Records">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="py-2 px-2">Spare Part</th>
                <th className="py-2 px-2">Qty</th>
                <th className="py-2 px-2">Unit Price</th>
                <th className="py-2 px-2">Total</th>
                <th className="py-2 px-2">Date</th>
                <th className="py-2 px-2">Actions</th>
              </tr>
            </thead>

            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 px-2">{it.spare_part_name}</td>
                  <td className="py-2 px-2">{it.stock_out_quantity}</td>
                  <td className="py-2 px-2">{it.stock_out_unit_price}</td>
                  <td className="py-2 px-2">{it.stock_out_total_price}</td>
                  <td className="py-2 px-2">{it.stock_out_date}</td>
                  <td className="py-2 px-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(it)}
                        className="px-2 py-1 rounded border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => del(it.id)}
                        className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!items.length && (
                <tr>
                  <td className="py-6 px-2 text-gray-500" colSpan={6}>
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

