import { useMemo } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import axios from 'axios'

import useAuth from './auth/useAuth'
import RequireAuth from './ui/RequireAuth'
import TopBar from './ui/TopBar'

import Login from './pages/Login'
import Register from './pages/Register'
import SparePartsPage from './pages/SparePartsPage'
import StockInPage from './pages/StockInPage'
import StockOutPage from './pages/StockOutPage'
import ReportsPage from './pages/ReportsPage'

export default function App() {
  const { setToken, isAuthed, api: authedApi } = useAuth()

  const publicApi = useMemo(() => {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
    return axios.create({ baseURL })
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {isAuthed ? <TopBar onLogout={() => setToken(null)} /> : null}
        <Routes>
          <Route path="/login" element={<Login api={publicApi} onSuccess={(t) => setToken(t)} />} />
          <Route path="/register" element={<Register api={publicApi} />} />

          <Route
            path="/"
            element={
              <RequireAuth isAuthed={isAuthed}>
                <Navigate to="/spare-parts" replace />
              </RequireAuth>
            }
          />

          <Route
            path="/spare-parts"
            element={
              <RequireAuth isAuthed={isAuthed}>
                <SparePartsPage api={authedApi} />
              </RequireAuth>
            }
          />
          <Route
            path="/stock-in"
            element={
              <RequireAuth isAuthed={isAuthed}>
                <StockInPage api={authedApi} />
              </RequireAuth>
            }
          />
          <Route
            path="/stock-out"
            element={
              <RequireAuth isAuthed={isAuthed}>
                <StockOutPage api={authedApi} />
              </RequireAuth>
            }
          />
          <Route
            path="/reports"
            element={
              <RequireAuth isAuthed={isAuthed}>
                <ReportsPage api={authedApi} />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to={isAuthed ? '/spare-parts' : '/login'} replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}


