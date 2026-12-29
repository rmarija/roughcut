import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Navbar from './Navbar'

function ProtectedLayout() {
  const { user, loading } = useAuth()

  if (loading) return <p className="page">Loading...</p>
  if (!user) return <Navigate to="/login" replace />

  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}

export default ProtectedLayout