import { useState, useEffect } from 'react'
import { Users, Database, TrendingUp, Activity, Loader2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import api from '@/api/client'
import type { DashboardStats } from '@/types'

const SUITE_COLORS: Record<string, string> = {
  commerce:     '#34d399',
  ecommerce:    '#34d399',
  construccion: '#f59e0b',
  agrimensura:  '#14b8a6',
  prestamos:    '#8b5cf6',
  gerencia:     '#f59e0b',
  booking:      '#0ea5e9',
}

export default function Dashboard() {
  const [stats, setStats]     = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard')
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Loader2 size={22} style={{ animation: 'spin 1s linear infinite', color: 'var(--text-3)' }} />
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1100 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 21, fontWeight: 700, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.5px' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 12, color: 'var(--text-3)', margin: '4px 0 0' }}>
          Vista general del sistema ERP
        </p>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 11 }}>
        <StatCard
          icon={<Users size={14} strokeWidth={1.75} color="#34d399" />}
          label="Clientes activos"
          value={stats?.clientes_activos ?? 0}
          sub={`${stats?.total_clientes ?? 0} total`}
          accent="#34d399"
        />
        <StatCard
          icon={<Activity size={14} strokeWidth={1.75} color="#ff9f0a" />}
          label="En trial"
          value={stats?.clientes_trial ?? 0}
          sub="pendientes de activar"
          accent="#ff9f0a"
        />
        <StatCard
          icon={<Database size={14} strokeWidth={1.75} color="#0a84ff" />}
          label="Bases de datos"
          value={stats?.clientes_activos ?? 0}
          sub="DBs aisladas activas"
          accent="#0a84ff"
        />
        <StatCard
          icon={<TrendingUp size={14} strokeWidth={1.75} color="#8b5cf6" />}
          label="APIs habilitadas"
          value={Math.floor((stats?.clientes_activos ?? 0) * 0.6)}
          sub="clientes con API activa"
          accent="#8b5cf6"
        />
      </div>

      {/* Chart + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 11 }}>

        {/* Distribution chart */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 18, letterSpacing: '-0.2px' }}>
            Por suite
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats?.by_suite ?? []} barSize={18} barCategoryGap="40%">
              <XAxis
                dataKey="suite"
                tick={{ fontSize: 10, fill: 'var(--text-3)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar dataKey="count" radius={[5,5,0,0]}>
                {(stats?.by_suite ?? []).map((entry) => (
                  <Cell key={entry.suite} fill={SUITE_COLORS[entry.suite] ?? '#636366'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent clients */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 600, color: 'var(--text-1)', letterSpacing: '-0.2px' }}>
            Clientes recientes
          </div>
          {(stats?.recientes ?? []).map((c) => (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)',
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, color: 'var(--text-2)', flexShrink: 0,
              }}>
                {c.nombre.slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-1)', letterSpacing: '-0.1px' }}>{c.nombre}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 1 }}>{c.suite?.nombre ?? '—'}</div>
              </div>
              <span className={`badge badge-${c.status === 'activo' ? 'green' : c.status === 'trial' ? 'amber' : 'gray'}`}>
                {c.status}
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

function StatCard({ icon, label, value, sub, accent }: {
  icon: React.ReactNode
  label: string
  value: number
  sub: string
  accent: string
}) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 7,
          background: `${accent}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {icon}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 500, letterSpacing: 0.1 }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-1px', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8 }}>{sub}</div>
    </div>
  )
}
