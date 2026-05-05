'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { FunnelStep } from '@/lib/metrics'

type Props = { data: FunnelStep[] }

const COLORS = [
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#a855f7',
  '#ec4899',
  '#f43f5e',
  '#f97316',
]

type TooltipPayloadItem = {
  payload: FunnelStep
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-slate-900 border border-slate-600 rounded-lg p-3 text-sm">
      <p className="text-slate-50 font-medium">{d.step}</p>
      <p className="text-blue-400">{d.users} usuários</p>
      {d.conv !== null && (
        <p className="text-slate-400">{d.conv}% vs etapa anterior</p>
      )}
    </div>
  )
}

type CustomLabelProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  index?: number
}

function CustomLabel({ x = 0, y = 0, width = 0, height = 0, index = 0, data }: CustomLabelProps & { data: FunnelStep[] }) {
  const step = data[index]
  if (!step) return null
  const label = step.conv !== null ? `${step.users}  (${step.conv}%)` : `${step.users}`
  return (
    <text
      x={x + width + 8}
      y={y + height / 2}
      dominantBaseline="middle"
      fill="#cbd5e1"
      fontSize={12}
    >
      {label}
    </text>
  )
}

export function FunnelChart({ data }: Props) {
  const max = data[0]?.users ?? 1

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h2 className="text-slate-50 font-semibold mb-4">Funil de ativação</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 90, left: 0, bottom: 0 }}
        >
          <XAxis type="number" domain={[0, max]} hide />
          <YAxis
            type="category"
            dataKey="step"
            width={180}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="users" radius={4} maxBarSize={28} label={<CustomLabel data={data} />}>
            {data.map((entry, i) => (
              <Cell key={entry.step} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
