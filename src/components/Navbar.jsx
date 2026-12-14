import { Link, NavLink } from 'react-router-dom'
import { Feather, PenSquare, LogOut } from 'lucide-react'
import { useAuth } from '../auth'
import { api, isDemo } from '../lib/api'
import { Avatar } from './ui'

export default function Navbar() {
  const user = useAuth()
  return (
    <header className="navbar">
      {isDemo && <div className="demo-bar">Demo mode: data is saved only in this browser.</div>}
      <nav>
        <Link to="/" className="logo"><Feather size={20} /> Inkwell</Link>
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/my-posts">My posts</NavLink>
          <Link to="/write" className="btn primary"><PenSquare size={16} /> Write</Link>
          <span title={user.email}><Avatar name={user.name} /></span>
          <button className="icon-btn" onClick={api.signOut} title="Sign out" aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </nav>
    </header>
  )
}
