import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { LayoutGrid, Users, Monitor, LogOut, Bell, Sun, Moon, Plus, Layers } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import ClienteModal from '@/components/ClienteModal'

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
  const { user, logout }                             = useAuthStore()
  const { theme, toggleTheme, clienteModal, openClienteModal, closeClienteModal } = useUIStore()
  const navigate                                     = useNavigate()
  const { pathname }                                 = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'M'

  const onClientes = pathname.startsWith('/clientes')
  const onSuites   = pathname.startsWith('/suites')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--app-bg)' }}>

      {/* Top bar */}
      <header style={{
        height: 52,
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'var(--app-bg)',
      }}>
        <div style={{ ...CONTAINER, height: '100%', display: 'flex', alignItems: 'center', gap: 0 }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginRight: 28 }}>
            <div style={{
              width: 22, height: 22, borderRadius: 6,
              background: 'linear-gradient(135deg,#059669,#047857)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <LayoutGrid size={11} color="white" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.3px' }}>
              ERP Manager
            </span>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 12px', borderRadius: 7,
                  background: isActive ? 'rgba(255,255,255,0.07)' : 'transparent',
                  fontSize: 12, fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--text-1)' : 'var(--text-3)',
                  letterSpacing: '-0.1px',
                  textDecoration: 'none',
                })}
              >
                <Icon size={13} strokeWidth={1.75} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div style={{ flex: 1 }} />

          {/* Context CTA */}
          {onClientes && (
            <button
              className="btn-primary"
              onClick={openClienteModal}
              style={{ marginRight: 10, padding: '6px 13px', fontSize: 12 }}
            >
              <Plus size={12} strokeWidth={2.5} />
              Nueva empresa
            </button>
          )}

          {onSuites && (
            <button
              className="btn-secondary"
              style={{ marginRight: 10, padding: '6px 13px', fontSize: 12 }}
              onClick={() => navigate('/clientes')}
            >
              <Layers size={12} strokeWidth={1.75} />
              Asignar suite
            </button>
          )}

          {/* Theme toggle */}
          <IconBtn onClick={toggleTheme} label={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}>
            {theme === 'dark' ? <Sun size={14} strokeWidth={1.75} /> : <Moon size={14} strokeWidth={1.75} />}
          </IconBtn>

          {/* Notification bell */}
          <div style={{ position: 'relative', marginLeft: 4 }}>
            <IconBtn label="Notificaciones">
              <Bell size={14} strokeWidth={1.75} />
            </IconBtn>
            {/* Dot placeholder — wire to real data later */}
            <span style={{
              position: 'absolute', top: 5, right: 5,
              width: 6, height: 6, borderRadius: '50%',
              background: '#ff453a',
              border: '1.5px solid var(--app-bg)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* Avatar + logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg,#059669,#047857)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'white' }}>{initials}</span>
            </div>
            <button
              onClick={handleLogout}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: 4 }}
              title="Cerrar sesión"
            >
              <LogOut size={14} strokeWidth={1.75} />
            </button>
          </div>

        </div>
      </header>

      {/* Page */}
      <main style={{ flex: 1, paddingTop: 28, paddingBottom: 40 }}>
        <div style={CONTAINER}>
          <Outlet />
        </div>
      </main>

      {/* Global modal */}
      <ClienteModal
        open={clienteModal}
        onClose={closeClienteModal}
        onCreated={() => { closeClienteModal(); navigate('/clientes') }}
      />
    </div>
  )
}

function IconBtn({ onClick, label, children }: {
  onClick?: () => void
  label?: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: 32, height: 32, borderRadius: 8,
        background: 'transparent',
        border: '1px solid var(--border)',
        cursor: 'pointer',
        color: 'var(--text-3)',
        transition: 'background 0.15s, color 0.15s',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-2)'
        ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-1)'
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
        ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-3)'
      }}
    >
      {children}
    </button>
  )
}
