import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutGrid, Users, Monitor, Search, LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: Monitor },
  { to: '/suites',    label: 'Suites',    icon: LayoutGrid },
  { to: '/clientes',  label: 'Clientes',  icon: Users },
]

const CONTAINER: React.CSSProperties = {
  maxWidth: 1200,
  width: '100%',
  marginLeft: 'auto',
  marginRight: 'auto',
  paddingLeft: 24,
  paddingRight: 24,
}

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'M'

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>

      {/* Top bar */}
      <header style={{
        height: 52,
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--app-bg)',
      }}>
        <div style={{ ...CONTAINER, height: '100%', display: 'flex', alignItems: 'center', gap: 0 }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginRight: 32 }}>
            <div style={{
              width: 22, height: 22, borderRadius: 6,
              background: 'linear-gradient(135deg,#059669,#047857)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <LayoutGrid size={11} color="white" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.3px' }}>
              Leymaken
            </span>
          </div>

          {/* Nav tabs */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 12px', borderRadius: 7,
                  background: isActive ? 'rgba(255,255,255,0.06)' : 'transparent',
                  fontSize: 12, fontWeight: isActive ? 500 : 400,
                  color: isActive ? 'var(--text-1)' : 'var(--text-3)',
                  letterSpacing: '-0.1px',
                })}
              >
                <Icon size={13} strokeWidth={1.75} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div style={{ flex: 1 }} />

          {/* Search */}
          <button className="btn-ghost" style={{ marginRight: 6 }} aria-label="Buscar">
            <Search size={13} strokeWidth={1.75} />
          </button>

          {/* Avatar + logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'var(--surface-2)', border: '1px solid var(--border-2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)' }}>{initials}</span>
            </div>
            <button
              onClick={handleLogout}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex' }}
              aria-label="Cerrar sesión"
            >
              <LogOut size={14} strokeWidth={1.75} />
            </button>
          </div>

        </div>
      </header>

      {/* Page content */}
      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 32 }}>
        <div style={CONTAINER}>
          <Outlet />
        </div>
      </main>

    </div>
  )
}
