const router = require('express').Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { requireBody } = require('../src/middleware/validate')


router.post('/register', requireBody(['username', 'password', 'address']), async (req, res) => {
  try {
    const { username, password, address } = req.body

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: 'Password is not strong enough' })
    }

    const db = req.app.locals.db

    const [existing] = await db.query('SELECT id FROM users WHERE username = ?', [username])
    if (existing.length) return res.status(409).json({ message: 'Username already exists' })

    const passwordHash = await bcrypt.hash(password, 10)
    await db.query(
      'INSERT INTO users (username, password_hash, address) VALUES (?, ?, ?)',
      [username, passwordHash, address]
    )

    return res.status(201).json({ message: 'Registered successfully' })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Register error:', {
      message: err?.message,
      stack: err?.stack,
    })

    return res.status(500).json({
      message: 'Register failed due to a server error',
      // helps you debug quickly in dev; safe enough for local practical exam
      detail: err?.message,
    })
  }
})


router.post('/login', requireBody(['username', 'password']), async (req, res) => {
  const { username, password } = req.body

  const db = req.app.locals.db
  const [rows] = await db.query('SELECT id, username, password_hash FROM users WHERE username = ?', [username])
  if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' })

  const user = rows[0]
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' })

  const token = jwt.sign(
    { sub: user.id, username: user.username },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  )

  return res.json({ token })
})

function isStrongPassword(pw) {
  // Simple strong password policy (adjust if your teacher specified something else)
  // length >= 8, at least 1 letter, 1 number, 1 special
  return (
    typeof pw === 'string' &&
    pw.length >= 8 &&
    /[A-Za-z]/.test(pw) &&
    /[0-9]/.test(pw) &&
    /[^A-Za-z0-9]/.test(pw)
  )
}

module.exports = router

