'use client'

import type { KpiData } from '@/lib/metrics'

type Props = { data: KpiData }

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex flex-col gap-1">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-3xl font-bold text-slate-50">{value}</span>
      {sub && <span className="text-slate-500 text-xs">{sub}</span>}
    </div>
  )
}

export function KpiCards({ data }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        label="Usuários beta"
        value={String(data.totalUsers)}
        sub="únicos com eventos"
      />
      <Card
        label="Ativos nos últimos 7 dias"
        value={String(data.activeThisWeek)}
        sub={data.totalUsers > 0 ? `${Math.round(data.activeThisWeek / data.totalUsers * 100)}% do total` : '—'}
      />
      <Card
        label="Taxa de ciclo real"
        value={data.completionRate !== null ? `${data.completionRate}%` : '—'}
        sub="usuários que completaram ciclo ÷ abriram"
      />
      <Card
        label="Total de eventos"
        value={data.totalEvents.toLocaleString('pt-BR')}
        sub={data.totalUsers > 0 ? `~${Math.round(data.totalEvents / data.totalUsers)} por usuário` : '—'}
      />
    </div>
  )
}
