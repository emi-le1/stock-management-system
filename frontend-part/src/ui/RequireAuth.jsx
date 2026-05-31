import { Navigate } from 'react-router-dom'

export default function RequireAuth({ isAuthed, children }) {
  if (!isAuthed) return <Navigate to="/login" replace />
  return children
}

