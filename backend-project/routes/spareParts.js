const router = require('express').Router()
const { requireAuth } = require('../src/middleware/auth')
const { requireBody } = require('../src/middleware/validate')

// Insert only (per task note)
router.post(
  '/',
  requireAuth,
  requireBody(['name', 'category', 'quantity', 'unitPrice', 'totalPrice']),
  async (req, res) => {
    const { name, category, quantity, unitPrice, totalPrice } = req.body
    const db = req.app.locals.db

    try {
      await db.query(
        'INSERT INTO spare_part (name, category, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
        [name, category, quantity, unitPrice, totalPrice]
      )

      return res.status(201).json({ message: 'Spare part inserted' })
    } catch (err) {
      // Helps you see the real MySQL error behind the current 500.
      // eslint-disable-next-line no-console
      console.error('SpareParts INSERT error:', {
        message: err?.message,
        sqlMessage: err?.sqlMessage,
        code: err?.code,
        stack: err?.stack,
      })

      return res.status(500).json({
        message: 'Failed to insert spare part',
        detail: err?.message,
      })
    }
  }
)

router.get('/', requireAuth, async (req, res) => {
  const db = req.app.locals.db

  try {
    // Some DBs may still not have `id`. So we detect and fallback.
    // eslint-disable-next-line no-unused-vars
    const [idCols] = await db.query(
      "SHOW COLUMNS FROM spare_part WHERE Field = 'id'"
    )

    let sql =
      'SELECT name, category, quantity, unit_price, total_price FROM spare_part'
    if (idCols?.length) {
      sql =
        'SELECT id, name, category, quantity, unit_price, total_price FROM spare_part ORDER BY id DESC'
    }

    const [rows] = idCols?.length
      ? await db.query(sql)
      : await db.query(sql)

    return res.json({ items: rows })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('SpareParts GET error:', {
      message: err?.message,
      sqlMessage: err?.sqlMessage,
      code: err?.code,
      stack: err?.stack,
    })

    return res.status(500).json({
      message: 'Failed to fetch spare parts',
      detail: err?.message,
    })
  }
})


module.exports = router



