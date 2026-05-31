# TODO - Fix spare_part schema mismatch

- [x] Add DB bootstrap to ensure `spare_part` has columns `unit_price` and `total_price`.
- [x] Call the bootstrap on server start.
- [ ] Retry POST /api/spare-parts to verify the 500 error is gone.

Note: If your environment still shows the error after restart, verify the app is connected to the intended MySQL database (DB_NAME in backend-project/.env).
