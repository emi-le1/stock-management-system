import { useState } from 'react'
import { Link } from 'react-router-dom'

import Card from '../ui/Card'

export default function Login({ api, onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/api/auth/login', { username, password })
      onSuccess(res.data.token)
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <Card title="Login">
        <form className="space-y-3" onSubmit={submit}>
          <label className="block">
            <span className="text-sm text-gray-700 dark:text-gray-200">Username</span>
            <input
              className="mt-1 w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-700 dark:text-gray-200">Password</span>
            <input
              type="password"
              className="mt-1 w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-700"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <button className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700" type="submit">
            Login
          </button>

          <div className="text-sm text-gray-600 dark:text-gray-300">
            No account?{' '}
            <Link className="text-purple-700 dark:text-purple-300 underline" to="/register">
              Register
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}

