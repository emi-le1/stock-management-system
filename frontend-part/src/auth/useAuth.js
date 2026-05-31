import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

export default function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const isAuthed = !!token

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  const api = useMemo(() => {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
    const instance = axios.create({ baseURL })
    if (token) instance.defaults.headers.common.Authorization = `Bearer ${token}`
    return instance
  }, [token])

  return { token, setToken, isAuthed, api }
}

