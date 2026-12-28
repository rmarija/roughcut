import { useState } from 'react'
import api from '../api'
import Button from '../components/Button'
import InputField from '../components/InputField'

function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      const response = await api.post('auth/login/', { username, password })
      localStorage.setItem('token', response.data.token)
      setUser(response.data.user)
    } catch (error) {
      setError(
        error.response
          ? 'Wrong username or password.'
          : 'The server is not responding. Try again in a moment.',
      )
    }
  }

  if (user) {
    return (
      <main className="page">
        <h1>Welcome, {user.username}</h1>
        <p>Your role: {user.role}</p>
      </main>
    )
  }

  return (
    <main className="page">
      <form className="form" onSubmit={handleSubmit}>
        <h1>Log in</h1>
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
        <Button type="submit">Log in</Button>
      </form>
    </main>
  )
}

export default LoginPage