const router = require('express').Router()
const { requireAuth } = require('../src/middleware/auth')
const { requireBody } = require('../src/middleware/validate')

router.post('/', requireAuth, requireBody(['sparePartId', 'stockInQuantity', 'stockInDate']), async (req, res) => {
  try {
    const { sparePartId, stockInQuantity, stockInDate } = req.body
    const sparePartIdNum = Number(sparePartId)
    if (isNaN(sparePartIdNum) || sparePartIdNum <= 0) {
      return res.status(400).json({ message: 'Invalid spare part ID' })
    }
    const stockInQuantityNum = Number(stockInQuantity)
    if (isNaN(stockInQuantityNum) || stockInQuantityNum <= 0) {
      return res.status(400).json({ message: 'Invalid stock in quantity' })
    }
    // Basic date validation: expecting YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(stockInDate)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' })
    }

    const db = req.app.locals.db

    // Insert stock-in row
    await db.query(
      'INSERT INTO stock_in (spare_part_id, stock_in_quantity, stock_in_date) VALUES (?, ?, ?)',
      [sparePartIdNum, stockInQuantityNum, stockInDate]
    )

    // Update stored quantity (so stock-out remaining is accurate)
    await db.query(
      'UPDATE spare_part SET quantity = quantity + ? WHERE id = ?',
      [stockInQuantityNum, sparePartIdNum]
    )

    res.status(201).json({ message: 'Stock in inserted' })
  } catch (err) {
    console.error('StockIn error:', err)
    res.status(500).json({ message: 'Internal server error', detail: err.message })
  }
})

router.get('/', requireAuth, async (req, res) => {
  const db = req.app.locals.db
  const [rows] = await db.query(
    'SELECT si.id, sp.name AS spare_part_name, si.stock_in_quantity, si.stock_in_date ' +
      'FROM stock_in si JOIN spare_part sp ON sp.id = si.spare_part_id ORDER BY si.id DESC'
  )
  res.json({ items: rows })
})

module.exports = router

