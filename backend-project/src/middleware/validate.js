function requireBody(requiredKeys) {
  return (req, res, next) => {
    for (const k of requiredKeys) {
      if (req.body[k] === undefined) {
        return res.status(400).json({ message: `Missing field: ${k}` })
      }
    }
    next()
  }
}

module.exports = { requireBody }

