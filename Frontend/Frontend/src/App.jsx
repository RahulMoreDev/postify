import { Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import CreatePost from './pages/CreatePost.jsx'
import Feed from './pages/Feed.jsx'
import Home from './pages/home.jsx'
import ProfileAvatar from './components/ProfileAvatar.jsx'

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Postify home">
          <span className="brand-mark" aria-hidden="true">p</span>
          <span>Postify</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></svg>
            Home
          </NavLink>
          <NavLink to="/create" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Create post
          </NavLink>
          <NavLink to="/feed" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></svg>
            Feed
          </NavLink>
        </nav>
        <div className="topbar-profile" aria-label="Profile: Rahul More">
          <ProfileAvatar className="profile-dot" alt="" />
          <span className="topbar-profile-copy"><strong>Rahul More</strong><small>@rahulmore</small></span>
        </div>
      </header>

      <main className="page-content">
        <Outlet />
      </main>
      <footer className="site-footer">A little space for what you see.</footer>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<AppLayout />}>
        <Route path="create" element={<CreatePost />} />
        <Route path="feed" element={<Feed />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
