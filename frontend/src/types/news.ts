// 新闻表数据结构，与 Supabase public.an_news 一一对应
export interface AnNews {
  id: number
  title: string
  category: string
  summary: string | null
  content: string | null
  author: string | null
  source: string | null
  views: number
  is_top: boolean
  published_at: string
  created_at: string
}
