import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Database, Key, Copy, RefreshCw, Eye, EyeOff, Loader2, Plus, Trash2, AlertCircle } from 'lucide-react'
import api from '@/api/client'
import type { Cliente, ApiKey } from '@/types'

type Tab = 'general' | 'database' | 'modulos' | 'actividad'

export default function ClienteDetail() {
  const { id }              = useParams<{ id: string }>()
  const navigate            = useNavigate()
  const [tab, setTab]       = useState<Tab>('general')
  const [cliente, setCliente]       = useState<Cliente | null>(null)
  const [apiKeys, setApiKeys]       = useState<ApiKey[]>([])
  const [loading, setLoading]       = useState(true)
  const [notFound, setNotFound]     = useState(false)
  const [toggling, setToggling]     = useState(false)
  const [generating, setGenerating] = useState(false)
  const [newKey, setNewKey]         = useState<string | null>(null)
  const [showKey, setShowKey]       = useState(false)

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) { setNotFound(true); setLoading(false); return }
    Promise.all([api.get(`/clientes/${id}`), api.get(`/clientes/${id}/api-keys`)])
      .then(([c, k]) => { setCliente(c.data); setApiKeys(k.data) })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  const toggleApi = async () => {
    if (!cliente) return
    setToggling(true)
    try {
      const { data } = await api.patch(`/clientes/${id}`, { api_enabled: !cliente.api_enabled })
      setCliente(data)
    } finally { setToggling(false) }
  }

  const generateKey = async () => {
    setGenerating(true)
    try {
      const { data } = await api.post(`/clientes/${id}/api-keys`, { name: 'Default', scopes: ['catalog', 'orders', 'clients'] })
      setApiKeys((prev) => [data.api_key, ...prev])
      setNewKey(data.plain_key)
      setShowKey(true)
    } finally { setGenerating(false) }
  }

  const revokeKey = async (keyId: number) => {
    await api.delete(`/clientes/${id}/api-keys/${keyId}`)
    setApiKeys((prev) => prev.filter((k) => k.id !== keyId))
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Loader2 size={22} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-3)' }} />
    </div>
  )

  if (notFound || !cliente) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 80, gap: 12 }}>
      <AlertCircle size={28} strokeWidth={1.5} style={{ color: 'var(--text-3)' }} />
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-1)' }}>Empresa no encontrada</div>
      <button className="btn-ghost" onClick={() => navigate('/clientes')}>
        <ArrowLeft size={12} strokeWidth={1.75} /> Volver a clientes
      </button>
    </div>
  )

  const TABS: { id: Tab; label: string }[] = [
    { id: 'general',   label: 'General' },
    { id: 'database',  label: 'Base de datos' },
    { id: 'modulos',   label: 'Módulos' },
    { id: 'actividad', label: 'Actividad' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 820 }}>

      {/* Back + title */}
      <div>
        <button
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 12, padding: 0, marginBottom: 12 }}
        >
          <ArrowLeft size={13} strokeWidth={1.75} /> Volver
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 42, height: 42, borderRadius: '50%',
            background: 'var(--surface)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: 'var(--text-2)',
          }}>
            {cliente.nombre.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.5px' }}>
              {cliente.nombre}
            </h1>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>
              {cliente.slug}.leymaken.com · {cliente.suite?.nombre ?? 'Sin suite'}
            </div>
          </div>
          <span className={`badge ${cliente.status === 'activo' ? 'badge-green' : 'badge-amber'}`} style={{ marginLeft: 'auto' }}>
            {cliente.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 1, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '8px 16px',
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontSize: 13, fontWeight: tab === t.id ? 600 : 400,
              color: tab === t.id ? 'var(--text-1)' : 'var(--text-3)',
              borderBottom: `2px solid ${tab === t.id ? 'var(--accent)' : 'transparent'}`,
              marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'general' && <TabGeneral cliente={cliente} />}
      {tab === 'database' && (
        <TabDatabase
          cliente={cliente}
          apiKeys={apiKeys}
          newKey={newKey}
          showKey={showKey}
          toggling={toggling}
          generating={generating}
          onToggleApi={toggleApi}
          onGenerateKey={generateKey}
          onRevokeKey={revokeKey}
          onToggleShow={() => setShowKey(!showKey)}
        />
      )}
      {tab === 'modulos' && <TabModulos suite={cliente.suite?.slug} />}
      {tab === 'actividad' && <TabActividad clienteId={parseInt(id!)} />}

    </div>
  )
}

function TabGeneral({ cliente }: { cliente: Cliente }) {
  const fields = [
    { label: 'Nombre', value: cliente.nombre },
    { label: 'Slug', value: cliente.slug },
    { label: 'Email', value: cliente.email ?? '—' },
    { label: 'Suite', value: cliente.suite?.nombre ?? 'Sin asignar' },
    { label: 'Plan', value: cliente.plan },
    { label: 'Estado', value: cliente.status },
    { label: 'Creado', value: new Date(cliente.created_at).toLocaleDateString('es-DO') },
  ]
  return (
    <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 32px' }}>
      {fields.map(({ label, value }) => (
        <div key={label}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>
            {label}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 500 }}>{value}</div>
        </div>
      ))}
    </div>
  )
}

function TabDatabase({ cliente, apiKeys, newKey, showKey, toggling, generating, onToggleApi, onGenerateKey, onRevokeKey, onToggleShow }: {
  cliente: Cliente
  apiKeys: ApiKey[]
  newKey: string | null
  showKey: boolean
  toggling: boolean
  generating: boolean
  onToggleApi: () => void
  onGenerateKey: () => void
  onRevokeKey: (id: number) => void
  onToggleShow: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* DB info */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(10,132,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Database size={16} strokeWidth={1.75} color="#0a84ff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.2px' }}>
            {cliente.db_name ?? `erp_${cliente.slug}`}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>MySQL 8 · leymaken_mysql:3307</div>
        </div>
        <span className={`badge ${cliente.db_name ? 'badge-green' : 'badge-gray'}`}>
          {cliente.db_name ? 'Activa' : 'Sin crear'}
        </span>
      </div>

      {/* API toggle */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: cliente.api_enabled ? 18 : 0 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.2px' }}>
              API pública
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
              Permite que el WA Agent y otros sistemas consuman datos de este cliente
            </div>
          </div>
          <button
            onClick={onToggleApi}
            disabled={toggling}
            style={{
              padding: '7px 14px', borderRadius: 20, border: 'none', cursor: 'pointer',
              fontSize: 12, fontWeight: 600,
              background: cliente.api_enabled ? 'rgba(52,211,153,0.12)' : 'var(--surface-2)',
              color: cliente.api_enabled ? '#34d399' : 'var(--text-2)',
            }}
          >
            {toggling ? '...' : cliente.api_enabled ? 'Habilitada' : 'Deshabilitada'}
          </button>
        </div>

        {cliente.api_enabled && (
          <>
            <div style={{ height: 1, background: 'var(--border)', margin: '0 0 16px' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>API Keys</div>
              <button className="btn-ghost" onClick={onGenerateKey} disabled={generating}>
                {generating ? <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={11} />}
                Generar key
              </button>
            </div>

            {newKey && (
              <div style={{ background: 'rgba(52,211,153,0.07)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 9, padding: '10px 14px', marginBottom: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.3, color: '#34d399', marginBottom: 6 }}>
                  GUARDA ESTA KEY — no se mostrará de nuevo
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <code style={{ flex: 1, fontSize: 11, color: 'var(--text-1)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {showKey ? newKey : '•'.repeat(40)}
                  </code>
                  <button onClick={onToggleShow} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                    {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                  <button onClick={() => navigator.clipboard.writeText(newKey)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                    <Copy size={13} />
                  </button>
                </div>
              </div>
            )}

            {apiKeys.map((k) => (
              <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <Key size={13} strokeWidth={1.75} color="var(--text-3)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-1)' }}>{k.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace', marginTop: 1 }}>{k.key_prefix}...</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {k.last_used_at ? `Usado ${new Date(k.last_used_at).toLocaleDateString('es-DO')}` : 'Sin uso'}
                </div>
                <span className={`badge ${k.is_active ? 'badge-green' : 'badge-gray'}`} style={{ fontSize: 10 }}>
                  {k.is_active ? 'activa' : 'revocada'}
                </span>
                <button onClick={() => onRevokeKey(k.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                  <Trash2 size={13} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Endpoint info */}
      {cliente.api_enabled && (
        <div className="card" style={{ background: 'var(--surface-2)' }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.3, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase' }}>
            Endpoint base
          </div>
          <code style={{ fontSize: 12, color: 'var(--text-1)', fontFamily: 'monospace' }}>
            https://erp.leymaken.com/api/v1/{cliente.slug}
          </code>
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['GET /catalog', 'GET /clients', 'POST /orders', 'GET /inventory'].map((e) => (
              <span key={e} style={{ fontSize: 10, padding: '2px 8px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, color: 'var(--text-2)', fontFamily: 'monospace' }}>
                {e}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TabModulos({ suite }: { suite?: string }) {
  const modulos: Record<string, string[]> = {
    commerce:     ['Dashboard', 'Clientes', 'Facturas', 'Cotizaciones', 'Productos', 'Inventario', 'POS', 'Compras', 'Reportes'],
    ecommerce:    ['Dashboard', 'Clientes', 'Facturas', 'Productos', 'Pedidos web', 'Reportes'],
    construccion: ['Dashboard', 'Clientes', 'Cotizaciones', 'Facturas', 'Proyectos', 'Actas', 'Reportes'],
    agrimensura:  ['Dashboard', 'Clientes', 'Proyectos', 'Cotizaciones', 'Facturas', 'Caja', 'Herramientas', 'Reportes'],
    prestamos:    ['Dashboard', 'Solicitudes', 'Préstamos', 'Clientes', 'Garantías', 'Caja', 'Calculadora', 'Reportes'],
    gerencia:     ['Dashboard', 'Ventas', 'Cuentas', 'Inventario', 'Compras', 'Alertas', 'Metas', 'Empleados'],
    booking:      ['Dashboard', 'Reservas', 'Clientes', 'Atracciones', 'Disponibilidad', 'Facturas', 'Ofertas', 'Reportes'],
  }
  const list = suite ? (modulos[suite] ?? []) : []
  return (
    <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {list.map((m) => (
        <span key={m} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 20, fontSize: 12, color: 'var(--text-1)' }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />
          {m}
        </span>
      ))}
      {list.length === 0 && <span style={{ color: 'var(--text-3)', fontSize: 13 }}>Sin suite asignada</span>}
    </div>
  )
}

function TabActividad({ clienteId: _clienteId }: { clienteId: number }) {
  return (
    <div className="card" style={{ color: 'var(--text-3)', fontSize: 13, textAlign: 'center', padding: 40 }}>
      <RefreshCw size={18} strokeWidth={1.75} style={{ marginBottom: 8, opacity: 0.4 }} />
      <div>Historial de actividad próximamente</div>
    </div>
  )
}
