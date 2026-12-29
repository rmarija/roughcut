import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Button from './Button'
import './Navbar.css'

function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="navbar">
      <nav className="navbar-links">
        <NavLink to="/films" className="navbar-brand">
          RoughCut
        </NavLink>
        <NavLink to="/films" className="navbar-link">
          Films
        </NavLink>
      </nav>

      <div className="navbar-user">
        <span className="navbar-name">
          {user.username} <span className="navbar-role">{user.role}</span>
        </span>
        <Button variant="secondary" onClick={logout}>
          Log out
        </Button>
      </div>
    </header>
  )
}

export default Navbar