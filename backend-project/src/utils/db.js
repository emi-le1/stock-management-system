const mysql = require('mysql2/promise')

function attachDb(app) {
  app.locals.db = {
    // “No pool” requirement: create a new connection per query.
    // (Simple + good enough for a practical exam.)
    query: async (sql, params) => {
      const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      })
      try {
        return await connection.execute(sql, params)
      } finally {
        await connection.end()
      }
    }
  }
}

module.exports = { attachDb }


