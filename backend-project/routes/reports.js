const router = require('express').Router()
const { requireAuth } = require('../src/middleware/auth')

// Daily report + stock status as per task
router.get('/daily-stock-out', requireAuth, async (req, res) => {
  const date = req.query.date // expected YYYY-MM-DD
  if (!date) return res.status(400).json({ message: 'date query param is required' })

  const db = req.app.locals.db

  const [rows] = await db.query(
    'SELECT sp.name AS spare_part_name, so.stock_out_quantity, so.stock_out_unit_price, so.stock_out_total_price, so.stock_out_date ' +
      'FROM stock_out so JOIN spare_part sp ON sp.id = so.spare_part_id ' +
      'WHERE so.stock_out_date = ? ORDER BY so.id DESC',
    [date]
  )

  res.json({ items: rows, date })
})

router.get('/stock-status', requireAuth, async (req, res) => {
  const db = req.app.locals.db

  // Remaining quantity = current stored quantity (spare_part.quantity)
  // StockOut = total quantity out today (optional for “date” tracking)
  const date = req.query.date // optional YYYY-MM-DD

  let sql =
    'SELECT sp.name AS spare_part_name, sp.quantity AS stored_quantity, ' +
    'COALESCE(SUM(so.stock_out_quantity), 0) AS stock_out_quantity, ' +
    'sp.quantity - COALESCE(SUM(so.stock_out_quantity), 0) AS remaining_quantity ' +
    'FROM spare_part sp LEFT JOIN stock_out so ON so.spare_part_id = sp.id '

  const params = []
  if (date) {
    sql += ' WHERE so.stock_out_date = ? '
    params.push(date)
  }

  sql += ' GROUP BY sp.id, sp.name, sp.quantity ORDER BY sp.id DESC'

  const [rows] = await db.query(sql, params)
  res.json({ items: rows, date: date || null })
})

module.exports = router

