import { useEffect, useState } from 'react'

import Card from '../ui/Card'

export default function SparePartsPage({ api }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [quantity, setQuantity] = useState(0)
  const [unitPrice, setUnitPrice] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')

  async function load() {
    const res = await api.get('/api/spare-parts')
    setItems(res.data.items || [])
  }

  useEffect(() => {
    load().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function submit(e) {
    e.preventDefault()
    setMsg('')

    const body = {
      name,
      category,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      totalPrice: Number(totalPrice)
    }

    try {
      await api.post('/api/spare-parts', body)
      setMsg('Insert successfully ✅')
      setName('')
      setCategory('')
      setQuantity(0)
      setUnitPrice(0)
      setTotalPrice(0)
      await load()
    } catch (err) {
      const status = err?.response?.status
      if (status === 401) {
        // Backend says auth is missing/invalid => force user to login again.
        localStorage.removeItem('token')
        setMsg('Session expired. Please login again.')
        return
      }
      const detail = err?.response?.data?.detail || err?.response?.data?.message
      setMsg(detail || 'Insert failed')
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <Card title="Spare Part (INSERT only)">
        <form className="grid grid-cols-1 md:grid-cols-5 gap-3" onSubmit={submit}>
          <input
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700 md:col-span-1"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700 md:col-span-1"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Unit Price"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
          />
          <input
            type="number"
            className="border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
            placeholder="Total Price"
            value={totalPrice}
            onChange={(e) => setTotalPrice(e.target.value)}
          />
          <div className="md:col-span-5 flex gap-2">
            <button className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700" type="submit">
              Insert
            </button>
            {msg && <div className="text-sm text-green-700 dark:text-green-300 self-center">{msg}</div>}
          </div>
        </form>
      </Card>

      <Card title="Existing Spare Parts">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="py-2 px-2">Name</th>
                <th className="py-2 px-2">Category</th>
                <th className="py-2 px-2">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 px-2">{it.name}</td>
                  <td className="py-2 px-2">{it.category}</td>
<td className="py-2 px-2">{it.quantity ?? ''}</td>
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

