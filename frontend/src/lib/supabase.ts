import { createClient } from '@supabase/supabase-js'

// 数据库地址与 publishable key 来自 frontend/.env，构建时由 Vite 注入
const an_url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const an_key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!an_url || !an_key) {
  console.warn('[Supabase] 缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY，请检查 frontend/.env')
}

export const an_supabase = createClient(an_url ?? '', an_key ?? '')
