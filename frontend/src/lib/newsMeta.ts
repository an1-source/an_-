// 分类配色与格式化工具，供列表、筛选、详情共用
export const AN_CATEGORIES = ['全部', '科技', '财经', '教育', '社会', '健康', '文化', '体育', '环境'] as const

const AN_TONE_MAP: Record<string, string> = {
  科技: 'tech',
  财经: 'finance',
  教育: 'edu',
  社会: 'society',
  健康: 'health',
  文化: 'culture',
  体育: 'sport',
  环境: 'env',
  国际: 'world',
}

export function an_categoryTone(an_category: string): string {
  return AN_TONE_MAP[an_category] ?? 'other'
}

export function an_formatViews(an_views: number): string {
  if (an_views >= 10000) {
    return `${(an_views / 10000).toFixed(1).replace(/\.0$/, '')} 万`
  }
  return String(an_views)
}

export function an_formatDate(an_iso: string): string {
  const an_date = new Date(an_iso)
  if (Number.isNaN(an_date.getTime())) return ''
  const an_pad = (an_value: number) => String(an_value).padStart(2, '0')
  return `${an_date.getMonth() + 1}月${an_date.getDate()}日 ${an_pad(an_date.getHours())}:${an_pad(an_date.getMinutes())}`
}
