const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { attachDb } = require('./utils/db')
const authRoutes = require('../routes/auth')
const sparePartRoutes = require('../routes/spareParts')
const stockInRoutes = require('../routes/stockIn')
const stockOutRoutes = require('../routes/stockOut')
const reportRoutes = require('../routes/reports')

dotenv.config()

const app = express()

// Allow localhost dev origins (Vite runs on different ports), and keep credentials support.
// This avoids preflight failures from mismatched Access-Control-Allow-Origin headers.
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true)
      const allowed = /^http:\/\/localhost:\d+$/.test(origin)
      cb(allowed ? null : new Error('Not allowed by CORS'), allowed)
    },
    credentials: true,
    optionsSuccessStatus: 200,
  })
)

app.use(express.json())


attachDb(app)

// Fix schema mismatches (e.g., missing unit_price/total_price)
const { ensureSparePartsSchema } = require('./utils/ensureSparePartsSchema')
ensureSparePartsSchema(app)

app.get('/api/health', (req, res) => res.json({ ok: true }))


app.use('/api/auth', authRoutes)
app.use('/api/spare-parts', sparePartRoutes)
app.use('/api/stock-in', stockInRoutes)
app.use('/api/stock-out', stockOutRoutes)
app.use('/api/reports', reportRoutes)

const port = process.env.PORT || 5000
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`SIMS backend listening on port ${port}`)
})

