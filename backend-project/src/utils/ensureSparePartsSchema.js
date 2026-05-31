const { attachDb } = require('./db')

/**
 * Ensures the `spare_part` table has the required columns.
 * Also ensures the `stock_in` table exists.
 * This prevents runtime 500s like:
 * - Unknown column 'id' in 'field list'
 * - Unknown column 'unit_price'
 * - Table 'stock_in' doesn't exist
 */
async function ensureSparePartsSchema(app) {
  // `attachDb` sets app.locals.db
  if (!app?.locals?.db?.query) return

  const db = app.locals.db

  try {
    // 1. Ensure spare_part table has an `id` column that is auto-increment and primary key
    const [idExistsResult] = await db.query(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'spare_part' AND COLUMN_NAME = 'id'`
    )
    const idExists = idExistsResult[0].count > 0

    if (!idExists) {
      // Check for any auto_increment column in spare_part
      const [autoIncResult] = await db.query(
        `SELECT COUNT(*) AS count, GROUP_CONCAT(COLUMN_NAME) AS cols FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'spare_part' AND EXTRA LIKE '%auto_increment%'`
      )
      const autoIncCount = autoIncResult[0].count
      const autoIncCols = autoIncResult[0].cols

      if (autoIncCount === 0) {
        // No auto_increment column, we can add `id` as auto_increment primary key
        await db.query(
          `ALTER TABLE spare_part ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY`
        )
      } else {
        // There is at least one auto_increment column. Check if there is an auto_increment column named `id` that is primary key.
        const [autoIncIdPkResult] = await db.query(
          `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'spare_part' AND COLUMN_NAME = 'id' AND EXTRA LIKE '%auto_increment%' AND COLUMN_KEY = 'PRI'`
        )
        const autoIncIdPk = autoIncIdPkResult[0].count > 0

        if (!autoIncIdPk) {
          // The existing auto_increment column is not named `id` or is not the primary key.
          // We cannot have two auto_increment columns, so we log an error and skip.
          console.warn(`Spare part table has auto_increment column(s) [${autoIncCols}] but none is named 'id' and primary key. Cannot add 'id' column automatically.`)
        }
        // If it is, then we do nothing.
      }
    }

    // 2. Add unit_price if missing
    const [unitPriceExistsResult] = await db.query(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'spare_part' AND COLUMN_NAME = 'unit_price'`
    )
    const unitPriceExists = unitPriceExistsResult[0].count > 0
    if (!unitPriceExists) {
      await db.query(
        `ALTER TABLE spare_part ADD COLUMN unit_price DECIMAL(12,2) NOT NULL DEFAULT 0`
      )
    }

    // 3. Add total_price if missing
    const [totalPriceExistsResult] = await db.query(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'spare_part' AND COLUMN_NAME = 'total_price'`
    )
    const totalPriceExists = totalPriceExistsResult[0].count > 0
    if (!totalPriceExists) {
      await db.query(
        `ALTER TABLE spare_part ADD COLUMN total_price DECIMAL(14,2) NOT NULL DEFAULT 0`
      )
    }

    // 4. Ensure stock_in table exists
    const [stockInTableExistsResult] = await db.query(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stock_in'`
    )
    const stockInTableExists = stockInTableExistsResult[0].count > 0
    if (!stockInTableExists) {
      await db.query(
        `CREATE TABLE stock_in (
          id INT AUTO_INCREMENT PRIMARY KEY,
          spare_part_id INT NOT NULL,
          stock_in_quantity INT NOT NULL,
          stock_in_date DATE NOT NULL,
          FOREIGN KEY (spare_part_id) REFERENCES spare_part(id)
        )`
      )
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('ensureSparePartsSchema error:', {
      message: err?.message,
      sqlMessage: err?.sqlMessage,
      code: err?.code,
      stack: err?.stack,
    })
    // Don't crash the server; routes will surface errors if DB is broken.
  }
}

module.exports = { ensureSparePartsSchema }


