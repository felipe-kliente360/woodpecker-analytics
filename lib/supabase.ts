import { createClient } from '@supabase/supabase-js'

export type Event = {
  id: string
  criado_em: string
  evento: string
  user_id: string
  identified: boolean
  dados: Record<string, unknown> | null
}

export async function fetchAllEvents(): Promise<Event[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY não configuradas')

  const supabase = createClient(url, key)
  const { data, error } = await supabase
    .from('eventos')
    .select('id, criado_em, evento, user_id, identified, dados')
    .order('criado_em', { ascending: true })

  if (error) throw new Error(error.message)
  return data ?? []
}
