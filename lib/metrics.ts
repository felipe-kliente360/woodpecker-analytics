import type { Event } from './supabase'

function uniqueUsers(events: Event[]): number {
  return new Set(events.filter(e => e.user_id).map(e => e.user_id)).size
}

function pct(a: number, b: number): number | null {
  if (b === 0) return null
  return Math.round((a / b) * 100)
}

export type FunnelStep = {
  step: string
  users: number
  conv: number | null
}

export function computeFunnel(events: Event[]): FunnelStep[] {
  const abriram = uniqueUsers(events.filter(e => e.evento === 'app_aberto'))
  const concluiram_onb = uniqueUsers(
    events.filter(e => e.evento === 'ciclo_concluido' && parseInt(String(e.dados?.total)) === 5)
  )
  const criaram = uniqueUsers(events.filter(e => e.evento === 'conjunto_criado'))
  const completaram = uniqueUsers(
    events.filter(e => e.evento === 'ciclo_concluido' && parseInt(String(e.dados?.total)) > 5)
  )
  const abriram_analise = uniqueUsers(events.filter(e => e.evento === 'analise_aberta'))
  const rodaram_analise = uniqueUsers(events.filter(e => e.evento === 'analise_executada'))
  const viram_evolucao = uniqueUsers(events.filter(e => e.evento === 'evolucao_aberta'))

  return [
    { step: 'Abriram o app', users: abriram, conv: null },
    { step: 'Concluíram onboarding', users: concluiram_onb, conv: pct(concluiram_onb, abriram) },
    { step: 'Criaram conjunto', users: criaram, conv: pct(criaram, abriram) },
    { step: 'Completou ciclo real', users: completaram, conv: pct(completaram, criaram) },
    { step: 'Abriram análise', users: abriram_analise, conv: pct(abriram_analise, abriram) },
    { step: 'Rodaram análise', users: rodaram_analise, conv: pct(rodaram_analise, abriram_analise) },
    { step: 'Viram evolução', users: viram_evolucao, conv: pct(viram_evolucao, abriram) },
  ]
}

export type KpiData = {
  totalUsers: number
  activeThisWeek: number
  completionRate: number | null
  totalEvents: number
}

export function computeKpis(events: Event[]): KpiData {
  const totalUsers = uniqueUsers(events)
  const totalEvents = events.length

  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const activeThisWeek = uniqueUsers(
    events.filter(e => new Date(e.criado_em) >= oneWeekAgo)
  )

  const opened = uniqueUsers(events.filter(e => e.evento === 'app_aberto'))
  const completedReal = uniqueUsers(
    events.filter(e => e.evento === 'ciclo_concluido' && parseInt(String(e.dados?.total)) > 5)
  )
  const completionRate = pct(completedReal, opened)

  return { totalUsers, activeThisWeek, completionRate, totalEvents }
}

export type TimelinePoint = {
  date: string
  eventos: number
  usuarios: number
}

export function computeTimeline(events: Event[]): TimelinePoint[] {
  const byDate: Record<string, Set<string>> = {}

  events.forEach(e => {
    const date = e.criado_em.split('T')[0]
    if (!byDate[date]) byDate[date] = new Set()
    if (e.user_id) byDate[date].add(e.user_id)
  })

  // count events per date separately
  const eventsByDate: Record<string, number> = {}
  events.forEach(e => {
    const date = e.criado_em.split('T')[0]
    eventsByDate[date] = (eventsByDate[date] || 0) + 1
  })

  return Object.keys(byDate)
    .sort()
    .slice(-30) // last 30 days
    .map(date => ({
      date,
      eventos: eventsByDate[date] ?? 0,
      usuarios: byDate[date].size,
    }))
}

export type UserJourney = {
  userId: string
  displayName: string | null
  lastSeen: string
  appAberto: boolean
  onboardingOk: boolean
  conjuntoCriado: boolean
  cicloReal: boolean
  analiseAberta: boolean
  analiseExecutada: boolean
  evolucaoAberta: boolean
}

export function computeUserJourneys(events: Event[]): UserJourney[] {
  const userMap: Record<string, {
    events: Set<string>
    lastSeen: string
    displayName: string | null
  }> = {}

  events.forEach(e => {
    if (!e.user_id) return
    if (!userMap[e.user_id]) {
      userMap[e.user_id] = { events: new Set(), lastSeen: e.criado_em, displayName: null }
    }

    const u = userMap[e.user_id]
    if (e.criado_em > u.lastSeen) u.lastSeen = e.criado_em

    if (e.identified && e.dados?.name) {
      u.displayName = String(e.dados.name)
    } else if (e.identified && e.dados?.email) {
      u.displayName = String(e.dados.email)
    }

    u.events.add(e.evento)

    if (e.evento === 'ciclo_concluido') {
      const total = parseInt(String(e.dados?.total))
      if (total === 5) u.events.add('__onboarding_ok__')
      if (total > 5) u.events.add('__ciclo_real__')
    }
  })

  return Object.entries(userMap)
    .map(([userId, u]) => ({
      userId,
      displayName: u.displayName,
      lastSeen: u.lastSeen,
      appAberto: u.events.has('app_aberto'),
      onboardingOk: u.events.has('__onboarding_ok__'),
      conjuntoCriado: u.events.has('conjunto_criado'),
      cicloReal: u.events.has('__ciclo_real__'),
      analiseAberta: u.events.has('analise_aberta'),
      analiseExecutada: u.events.has('analise_executada'),
      evolucaoAberta: u.events.has('evolucao_aberta'),
    }))
    .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen))
}
