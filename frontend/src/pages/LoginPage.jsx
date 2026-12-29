import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Button from '../components/Button'
import InputField from '../components/InputField'
import './AuthPage.css'

function LoginPage() {
  const { user, loading, login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login(username, password)
    } catch (error) {
      setError(
        error.response?.status === 400
          ? 'Wrong username or password.'
          : 'The server is not responding. Try again in a moment.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return null
  if (user) return <Navigate to="/films" replace />

  return (
    <main className="auth-page">
      <header className="auth-intro">
        <h1>RoughCut</h1>
        <p>See the exact second your audience leaves, before you publish.</p>
      </header>

      <form className="form auth-card" onSubmit={handleSubmit}>
        <h2>Log in</h2>
        <InputField
          label="Username"
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
        <InputField
          label="Password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={error}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
    </main>
  )
}

export default LoginPage