'use client'

import { useEffect, useState, useCallback } from 'react'
import { fetchAllEvents, type Event } from '@/lib/supabase'
import { computeKpis, computeFunnel, computeTimeline, computeUserJourneys } from '@/lib/metrics'
import { KpiCards } from '@/components/KpiCards'
import { FunnelChart } from '@/components/FunnelChart'
import { EventsTimeline } from '@/components/EventsTimeline'
import { UserJourneyTable } from '@/components/UserJourneyTable'

function Spinner() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-400 text-sm">Carregando dados...</span>
      </div>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="bg-slate-800 border border-red-900 rounded-xl p-8 max-w-md text-center">
        <p className="text-red-400 font-medium mb-2">Erro ao carregar dados</p>
        <p className="text-slate-400 text-sm mb-4">{message}</p>
        <button
          onClick={onRetry}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAllEvents()
      setEvents(data)
      setLastUpdated(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <Spinner />
  if (error) return <ErrorState message={error} onRetry={load} />

  const kpis = computeKpis(events)
  const funnel = computeFunnel(events)
  const timeline = computeTimeline(events)
  const journeys = computeUserJourneys(events)

  return (
    <main className="min-h-screen bg-slate-900 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-50">🪶 Woodpecker Analytics</h1>
            <p className="text-slate-400 text-sm mt-0.5">Beta — métricas de uso em tempo real</p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-slate-500 text-xs">
                Atualizado {lastUpdated.toLocaleTimeString('pt-BR')}
              </span>
            )}
            <button
              onClick={load}
              className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm px-3 py-1.5 rounded-lg transition-colors"
            >
              ↻ Atualizar
            </button>
          </div>
        </div>

        <KpiCards data={kpis} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FunnelChart data={funnel} />
          <EventsTimeline data={timeline} />
        </div>

        <UserJourneyTable data={journeys} />
      </div>
    </main>
  )
}
