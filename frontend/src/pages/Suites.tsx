import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import api from '@/api/client'
import type { Suite, Cliente, ClienteStatus } from '@/types'

const SUITE_META: Record<string, { badge: string; accent: string }> = {
  commerce:     { badge: 'badge-green',  accent: '#34d399' },
  ecommerce:    { badge: 'badge-green',  accent: '#34d399' },
  construccion: { badge: 'badge-amber',  accent: '#f59e0b' },
  agrimensura:  { badge: 'badge-teal',   accent: '#14b8a6' },
  prestamos:    { badge: 'badge-violet', accent: '#8b5cf6' },
  gerencia:     { badge: 'badge-amber',  accent: '#f59e0b' },
  booking:      { badge: 'badge-sky',    accent: '#0ea5e9' },
}

export default function Suites() {
  const [suites, setSuites]       = useState<Suite[]>([])
  const [clientes, setClientes]   = useState<Cliente[]>([])
  const [filterSuite, setFilter]  = useState<string>('all')
  const [loading, setLoading]     = useState(true)
  const navigate                  = useNavigate()

  useEffect(() => {
    Promise.all([api.get('/suites'), api.get('/clientes')])
      .then(([s, c]) => { setSuites(s.data); setClientes(c.data) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filterSuite === 'all'
    ? clientes
    : clientes.filter((c) => c.suite?.slug === filterSuite)

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Loader2 size={22} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-3)' }} />
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 21, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.5px' }}>
            Suites
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-3)', margin: '4px 0 0' }}>
            {suites.length} suites · {clientes.length} empresas activas
          </p>
        </div>
      </div>

      {/* Suite tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 10 }}>
        {suites.map((s) => {
          const meta = SUITE_META[s.slug] ?? { badge: 'badge-gray', accent: '#636366' }
          const isActive = filterSuite === s.slug
          return (
            <button
              key={s.id}
              onClick={() => setFilter(isActive ? 'all' : s.slug)}
              style={{
                background: 'var(--surface)',
                border: `1px solid ${isActive ? meta.accent + '40' : 'var(--border)'}`,
                borderRadius: 13,
                padding: '16px 14px 14px',
                cursor: 'pointer',
                textAlign: 'left',
                outline: 'none',
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: `${meta.accent}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 12,
              }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: meta.accent }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.2px', marginBottom: 4 }}>
                {s.nombre}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.8px', marginBottom: 4 }}>
                {s.clientes_count}
              </div>
              <span className={`badge ${meta.badge}`} style={{ fontSize: 10 }}>activa</span>
            </button>
          )
        })}
      </div>

      {/* Empresas table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.2px' }}>
            Empresas {filterSuite !== 'all' ? `· ${filterSuite}` : ''}
          </div>
          {filterSuite !== 'all' && (
            <button className="btn-ghost" onClick={() => setFilter('all')}>Limpiar filtro</button>
          )}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th className="table-header">Empresa</th>
              <th className="table-header">Suite</th>
              <th className="table-header">Subdominio</th>
              <th className="table-header">Plan</th>
              <th className="table-header">Estado</th>
              <th className="table-header" style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const meta = SUITE_META[c.suite?.slug ?? ''] ?? { badge: 'badge-gray', accent: '#636366' }
              return (
                <tr key={c.id} className="table-row">
                  <td style={{ padding: '11px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-1)', letterSpacing: '-0.1px' }}>{c.nombre}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{c.email ?? '—'}</div>
                  </td>
                  <td style={{ padding: '11px 20px' }}>
                    {c.suite && <span className={`badge ${meta.badge}`}>{c.suite.nombre}</span>}
                  </td>
                  <td style={{ padding: '11px 20px', color: 'var(--text-2)', fontFamily: 'monospace', fontSize: 12 }}>
                    {c.slug}
                  </td>
                  <td style={{ padding: '11px 20px', color: 'var(--text-2)', fontSize: 12 }}>
                    {c.plan}
                  </td>
                  <td style={{ padding: '11px 20px' }}>
                    <StatusBadge status={c.status} />
                  </td>
                  <td style={{ padding: '11px 20px', textAlign: 'right' }}>
                    <button className="btn-ghost" onClick={() => navigate(`/clientes/${c.id}`)}>
                      Ver
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

    </div>
  )
}

function StatusBadge({ status }: { status: ClienteStatus }) {
  const map: Record<ClienteStatus, string> = {
    activo:     'badge-green',
    trial:      'badge-amber',
    config:     'badge-blue',
    suspendido: 'badge-red',
  }
  return <span className={`badge ${map[status]}`}>{status}</span>
}
