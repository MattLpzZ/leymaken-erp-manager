import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import api from '@/api/client'
import type { Suite } from '@/types'

export default function ClienteNuevo() {
  const navigate = useNavigate()
  const [suites, setSuites]   = useState<Suite[]>([])
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const [form, setForm] = useState({
    nombre:   '',
    slug:     '',
    email:    '',
    plan:     'starter' as 'starter' | 'pro' | 'enterprise',
    suite_id: '' as string | number,
  })

  useEffect(() => {
    api.get('/suites').then((r) => setSuites(r.data))
  }, [])

  const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  const handleNombre = (v: string) => {
    setForm((f) => ({ ...f, nombre: v, slug: slugify(v) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const payload = {
        nombre:   form.nombre,
        slug:     form.slug,
        email:    form.email || null,
        plan:     form.plan,
        suite_id: form.suite_id !== '' ? Number(form.suite_id) : null,
      }
      const { data } = await api.post('/clientes', payload)
      navigate(`/clientes/${data.id}`)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Error al crear la empresa')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 560 }}>

      {/* Back */}
      <div>
        <button
          onClick={() => navigate('/clientes')}
          style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 12, padding: 0, marginBottom: 12 }}
        >
          <ArrowLeft size={13} strokeWidth={1.75} /> Volver
        </button>
        <h1 style={{ fontSize: 21, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.5px' }}>
          Nueva empresa
        </h1>
        <p style={{ fontSize: 12, color: 'var(--text-3)', margin: '4px 0 0' }}>
          Registrar una empresa en el ERP Manager
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          <Field label="Nombre de la empresa" required>
            <input
              className="input"
              value={form.nombre}
              onChange={(e) => handleNombre(e.target.value)}
              placeholder="Ej: LicorLab S.R.L."
              required
            />
          </Field>

          <Field label="Slug / subdominio" required hint={`${form.slug || 'slug'}.leymaken.com`}>
            <input
              className="input"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
              placeholder="Ej: licorlab"
              required
              pattern="[a-z0-9-]+"
              title="Solo letras minúsculas, números y guiones"
            />
          </Field>

          <Field label="Email de contacto">
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="contacto@empresa.com"
            />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Suite ERP">
              <select
                className="input"
                value={form.suite_id}
                onChange={(e) => setForm((f) => ({ ...f, suite_id: e.target.value }))}
              >
                <option value="">Sin asignar</option>
                {suites.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            </Field>

            <Field label="Plan">
              <select
                className="input"
                value={form.plan}
                onChange={(e) => setForm((f) => ({ ...f, plan: e.target.value as typeof form.plan }))}
              >
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </Field>
          </div>

        </div>

        {error && (
          <div style={{ background: 'rgba(255,69,58,0.08)', border: '1px solid rgba(255,69,58,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 12, color: '#ff453a' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn-ghost" onClick={() => navigate('/clientes')}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving
              ? <><Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Guardando...</>
              : 'Crear empresa'
            }
          </button>
        </div>
      </form>

    </div>
  )
}

function Field({ label, required, hint, children }: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase', color: 'var(--text-2)' }}>
        {label}{required && <span style={{ color: 'var(--accent)', marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {hint && <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace' }}>{hint}</div>}
    </div>
  )
}
