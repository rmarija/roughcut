import { useEffect, useState } from 'react'
import api from '../api'
import { AuthContext } from './AuthContext'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(
    () => localStorage.getItem('token') !== null,
  )

  useEffect(() => {
    if (!localStorage.getItem('token')) return

    api
      .get('auth/me/')
      .then((response) => setUser(response.data))
      .catch((error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(username, password) {
    const response = await api.post('auth/login/', { username, password })
    localStorage.setItem('token', response.data.token)
    setUser(response.data.user)
  }

  async function logout() {
    await api.post('auth/logout/').catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider