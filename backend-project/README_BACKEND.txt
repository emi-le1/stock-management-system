SIMS Backend (Stock Management)

Run:
1) Create/Reset DB:
   - Use schema.sql in MySQL to create database SIMS and tables.
   - If you get "Insert failed" errors, run reset-db.sql instead to fix column naming issues.

2) Configure .env in backend-project:
   PORT=5000
   CORS_ORIGIN=http://localhost:5173
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=YOUR_PASSWORD
   DB_NAME=SIMS
   JWT_SECRET=change_me

3) Start backend:
   npm run dev

Endpoints (all protected except auth):
- POST   /api/auth/register
- POST   /api/auth/login
- POST   /api/spare-parts
- GET    /api/spare-parts
- POST   /api/stock-in
- GET    /api/stock-in
- POST   /api/stock-out
- GET    /api/stock-out
- GET    /api/stock-out/:id
- PUT    /api/stock-out/:id
- DELETE /api/stock-out/:id
- GET /api/reports/daily-stock-out?date=YYYY-MM-DD
- GET /api/reports/stock-status?date=YYYY-MM-DD (optional)

