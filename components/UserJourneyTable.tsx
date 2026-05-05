'use client'

import type { UserJourney } from '@/lib/metrics'

type Props = { data: UserJourney[] }

const STEPS: { key: keyof UserJourney; label: string }[] = [
  { key: 'appAberto', label: 'App' },
  { key: 'onboardingOk', label: 'Onb.' },
  { key: 'conjuntoCriado', label: 'Conjunto' },
  { key: 'cicloReal', label: 'Ciclo real' },
  { key: 'analiseAberta', label: 'Análise' },
  { key: 'analiseExecutada', label: 'Rodou' },
  { key: 'evolucaoAberta', label: 'Evolução' },
]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function Check({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="text-green-400 font-bold">✓</span>
  ) : (
    <span className="text-slate-700">·</span>
  )
}

function progressScore(u: UserJourney) {
  return STEPS.filter(s => u[s.key]).length
}

export function UserJourneyTable({ data }: Props) {
  const sorted = [...data].sort((a, b) => progressScore(b) - progressScore(a))

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h2 className="text-slate-50 font-semibold mb-4">
        Jornada por usuário
        <span className="ml-2 text-slate-500 font-normal text-sm">({data.length} usuários)</span>
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="text-left py-2 pr-4 font-medium">Usuário</th>
              {STEPS.map(s => (
                <th key={s.key} className="text-center px-2 py-2 font-medium whitespace-nowrap">
                  {s.label}
                </th>
              ))}
              <th className="text-right pl-4 py-2 font-medium">Último acesso</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(u => {
              const score = progressScore(u)
              const pct = Math.round((score / STEPS.length) * 100)
              return (
                <tr key={u.userId} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                  <td className="py-2 pr-4">
                    <div>
                      <span className="text-slate-200">
                        {u.displayName ?? `Anon ${u.userId.slice(0, 8)}`}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-slate-700 rounded-full h-1 w-20">
                          <div
                            className="bg-blue-500 h-1 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-slate-500 text-xs">{pct}%</span>
                      </div>
                    </div>
                  </td>
                  {STEPS.map(s => (
                    <td key={s.key} className="text-center px-2 py-2">
                      <Check ok={Boolean(u[s.key])} />
                    </td>
                  ))}
                  <td className="text-right pl-4 py-2 text-slate-400 whitespace-nowrap">
                    {formatDate(u.lastSeen)}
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
