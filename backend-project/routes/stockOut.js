const router = require('express').Router()
const { requireAuth } = require('../src/middleware/auth')
const { requireBody } = require('../src/middleware/validate')

router.post('/', requireAuth, requireBody(['sparePartId', 'stockOutQuantity', 'stockOutUnitPrice', 'stockOutTotalPrice', 'stockOutDate']), async (req, res) => {
  const { sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutTotalPrice, stockOutDate } = req.body
  const db = req.app.locals.db

  // Check stock availability
  const [spareRows] = await db.query('SELECT quantity FROM spare_part WHERE id = ?', [sparePartId])
  if (!spareRows.length) return res.status(404).json({ message: 'Spare part not found' })
  const available = spareRows[0].quantity

  if (available < stockOutQuantity) {
    return res.status(400).json({ message: 'Insufficient stock quantity' })
  }

  // Insert stock-out row
  await db.query(
    'INSERT INTO stock_out (spare_part_id, stock_out_quantity, stock_out_unit_price, stock_out_total_price, stock_out_date) VALUES (?, ?, ?, ?, ?)',
    [sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutTotalPrice, stockOutDate]
  )

  // Update stored quantity
  await db.query('UPDATE spare_part SET quantity = quantity - ? WHERE id = ?', [stockOutQuantity, sparePartId])

  res.status(201).json({ message: 'Stock out inserted' })
})

// Update/Delete/Retrieve only on StockOut (per task note)
router.get('/', requireAuth, async (req, res) => {
  const db = req.app.locals.db
  const [rows] = await db.query(
    'SELECT so.id, sp.name AS spare_part_name, so.stock_out_quantity, so.stock_out_unit_price, so.stock_out_total_price, so.stock_out_date ' +
      'FROM stock_out so JOIN spare_part sp ON sp.id = so.spare_part_id ORDER BY so.id DESC'
  )
  res.json({ items: rows })
})

router.get('/:id', requireAuth, async (req, res) => {
  const db = req.app.locals.db
  const [rows] = await db.query(
    'SELECT * FROM stock_out WHERE id = ?',
    [req.params.id]
  )
  if (!rows.length) return res.status(404).json({ message: 'Not found' })
  res.json(rows[0])
})

router.put('/:id', requireAuth, requireBody(['sparePartId', 'stockOutQuantity', 'stockOutUnitPrice', 'stockOutTotalPrice', 'stockOutDate']), async (req, res) => {
  const db = req.app.locals.db
  const id = req.params.id

  const [existingRows] = await db.query('SELECT spare_part_id, stock_out_quantity FROM stock_out WHERE id = ?', [id])
  if (!existingRows.length) return res.status(404).json({ message: 'Not found' })

  const existing = existingRows[0]

  // Reverse old quantity then apply new quantity
  await db.query('UPDATE spare_part SET quantity = quantity + ? WHERE id = ?', [existing.stock_out_quantity, existing.spare_part_id])

  const [spareRows] = await db.query('SELECT quantity FROM spare_part WHERE id = ?', [req.body.sparePartId])
  if (!spareRows.length) return res.status(404).json({ message: 'Spare part not found' })
  const available = spareRows[0].quantity

  if (available < req.body.stockOutQuantity) {
    // Re-apply old quantity if validation fails
    await db.query('UPDATE spare_part SET quantity = quantity - ? WHERE id = ?', [existing.stock_out_quantity, existing.spare_part_id])
    return res.status(400).json({ message: 'Insufficient stock quantity' })
  }

  await db.query('UPDATE stock_out SET spare_part_id=?, stock_out_quantity=?, stock_out_unit_price=?, stock_out_total_price=?, stock_out_date=? WHERE id=?', [
    req.body.sparePartId,
    req.body.stockOutQuantity,
    req.body.stockOutUnitPrice,
    req.body.stockOutTotalPrice,
    req.body.stockOutDate,
    id
  ])

  await db.query('UPDATE spare_part SET quantity = quantity - ? WHERE id = ?', [req.body.stockOutQuantity, req.body.sparePartId])

  res.json({ message: 'Stock out updated' })
})

router.delete('/:id', requireAuth, async (req, res) => {
  const db = req.app.locals.db
  const id = req.params.id

  const [existingRows] = await db.query('SELECT spare_part_id, stock_out_quantity FROM stock_out WHERE id = ?', [id])
  if (!existingRows.length) return res.status(404).json({ message: 'Not found' })

  const existing = existingRows[0]

  // Reverse quantity
  await db.query('UPDATE spare_part SET quantity = quantity + ? WHERE id = ?', [existing.stock_out_quantity, existing.spare_part_id])
  await db.query('DELETE FROM stock_out WHERE id = ?', [id])

  res.json({ message: 'Stock out deleted' })
})

module.exports = router

