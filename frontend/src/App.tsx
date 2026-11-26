import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  Eye,
  Flame,
  Loader2,
  Newspaper,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react'
import { an_supabase } from './lib/supabase'
import { AN_CATEGORIES, an_categoryTone, an_formatDate, an_formatViews } from './lib/newsMeta'
import { AnNewsCard } from './components/AnNewsCard'
import { AnNewsDetail } from './components/AnNewsDetail'
import type { AnNews } from './types/news'
import './App.css'

type AnSort = 'latest' | 'hot'

function App() {
  const [an_news, setAn_news] = useState<AnNews[]>([])
  const [an_loading, setAn_loading] = useState(true)
  const [an_error, setAn_error] = useState('')
  const [an_category, setAn_category] = useState('全部')
  const [an_keyword, setAn_keyword] = useState('')
  const [an_sort, setAn_sort] = useState<AnSort>('latest')
  const [an_selected, setAn_selected] = useState<AnNews | null>(null)

  // 从 Supabase 拉取全部新闻，请求与响应都打印到控制台便于演示
  const an_loadNews = useCallback(async () => {
    setAn_loading(true)
    setAn_error('')
    const an_started = performance.now()
    console.log('📤 Supabase 请求 →', {
      表: 'public.an_news',
      语句: 'select(*).order(published_at, desc)',
      地址: import.meta.env.VITE_SUPABASE_URL,
    })

    const { data, error } = await an_supabase
      .from('an_news')
      .select('*')
      .order('published_at', { ascending: false })

    console.log('📥 Supabase 响应 ←', {
      行数: data?.length ?? 0,
      耗时: `${Math.round(performance.now() - an_started)} ms`,
      错误: error?.message ?? null,
    })

    if (error) {
      setAn_error(error.message)
      setAn_loading(false)
      return
    }
    setAn_news((data as AnNews[]) ?? [])
    setAn_loading(false)
  }, [])

  useEffect(() => {
    void an_loadNews()
  }, [an_loadNews])

  const an_categories = useMemo(() => {
    const an_set = new Set(an_news.map((an_item) => an_item.category))
    const an_known = AN_CATEGORIES.filter(
      (an_item) => an_item === '全部' || an_set.has(an_item),
    )
    const an_extra = [...an_set].filter(
      (an_item) => !(AN_CATEGORIES as readonly string[]).includes(an_item),
    )
    return [...an_known, ...an_extra]
  }, [an_news])

  const an_filtered = useMemo(() => {
    const an_q = an_keyword.trim().toLowerCase()
    const an_list = an_news.filter((an_item) => {
      const an_matchCategory = an_category === '全部' || an_item.category === an_category
      const an_haystack = `${an_item.title}${an_item.summary ?? ''}${an_item.author ?? ''}`.toLowerCase()
      const an_matchKeyword = !an_q || an_haystack.includes(an_q)
      return an_matchCategory && an_matchKeyword
    })
    return an_sort === 'hot'
      ? [...an_list].sort((an_a, an_b) => an_b.views - an_a.views)
      : an_list
  }, [an_news, an_category, an_keyword, an_sort])

  const an_hero = useMemo(
    () => an_news.find((an_item) => an_item.is_top) ?? an_news[0] ?? null,
    [an_news],
  )

  const an_hotList = useMemo(
    () => [...an_news].sort((an_a, an_b) => an_b.views - an_a.views).slice(0, 5),
    [an_news],
  )

  const an_totalViews = useMemo(
    () => an_news.reduce((an_sum, an_item) => an_sum + an_item.views, 0),
    [an_news],
  )

  const an_topCount = useMemo(
    () => an_news.filter((an_item) => an_item.is_top).length,
    [an_news],
  )

  return (
    <div className="an_page">
      <header className="an_header">
        <div className="an_header-inner">
          <div className="an_brand">
            <span className="an_brand-mark">
              <Newspaper size={22} aria-hidden="true" />
            </span>
            <span className="an_brand-text">
              <strong>每日快讯</strong>
              <small>AN NEWS · Supabase 驱动</small>
            </span>
          </div>

          <nav className="an_nav" aria-label="站点导航">
            <Link className="an_nav-link an_active" to="/">
              新闻
            </Link>
            <Link className="an_nav-link" to="/chat">
              AI 聊天
            </Link>
          </nav>

          <div className="an_header-tools">
            <label className="an_search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={an_keyword}
                onChange={(an_event) => setAn_keyword(an_event.target.value)}
                placeholder="搜索标题、摘要或作者"
                aria-label="搜索新闻"
              />
            </label>
            <button
              className="an_refresh"
              type="button"
              onClick={() => void an_loadNews()}
              disabled={an_loading}
              title="重新拉取数据"
            >
              {an_loading ? (
                <Loader2 size={16} className="an_spin" aria-hidden="true" />
              ) : (
                <RefreshCw size={16} aria-hidden="true" />
              )}
              刷新
            </button>
          </div>
        </div>
      </header>

      <main className="an_main">
        {an_error && (
          <div className="an_alert" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>数据加载失败：{an_error}</span>
            <button type="button" onClick={() => void an_loadNews()}>
              重试
            </button>
          </div>
        )}

        <section className="an_stats" aria-label="数据概览">
          <div className="an_stat">
            <span className="an_stat-label">新闻总数</span>
            <strong>{an_news.length}</strong>
          </div>
          <div className="an_stat">
            <span className="an_stat-label">覆盖分类</span>
            <strong>{Math.max(an_categories.length - 1, 0)}</strong>
          </div>
          <div className="an_stat">
            <span className="an_stat-label">累计阅读</span>
            <strong>{an_formatViews(an_totalViews)}</strong>
          </div>
          <div className="an_stat">
            <span className="an_stat-label">置顶稿件</span>
            <strong>{an_topCount}</strong>
          </div>
        </section>

        {an_loading && an_news.length === 0 ? (
          <div className="an_skeletons" aria-label="加载中">
            {Array.from({ length: 6 }).map((_, an_index) => (
              <div className="an_skeleton" key={an_index} />
            ))}
          </div>
        ) : (
          <>
            <section className="an_hero-wrap">
              {an_hero && (
                <article
                  className={`an_hero an_tone-${an_categoryTone(an_hero.category)}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setAn_selected(an_hero)}
                  onKeyDown={(an_event) => {
                    if (an_event.key === 'Enter' || an_event.key === ' ') {
                      an_event.preventDefault()
                      setAn_selected(an_hero)
                    }
                  }}
                >
                  <div className="an_hero-body">
                    <div className="an_hero-tags">
                      <span className="an_chip">{an_hero.category}</span>
                      {an_hero.is_top && (
                        <span className="an_top-flag">
                          <Flame size={13} aria-hidden="true" /> 今日头条
                        </span>
                      )}
                    </div>
                    <h1 className="an_hero-title">{an_hero.title}</h1>
                    <p className="an_hero-summary">{an_hero.summary}</p>
                    <div className="an_hero-meta">
                      <span>{an_hero.author ?? '佚名'}</span>
                      {an_hero.source && <span>{an_hero.source}</span>}
                      <span>{an_formatDate(an_hero.published_at)}</span>
                      <span>
                        <Eye size={14} aria-hidden="true" />
                        {an_formatViews(an_hero.views)}
                      </span>
                    </div>
                    <span className="an_hero-more">
                      阅读全文 <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                </article>
              )}

              <aside className="an_rank" aria-label="阅读排行">
                <h2 className="an_rank-title">
                  <TrendingUp size={16} aria-hidden="true" /> 阅读排行
                </h2>
                <ol className="an_rank-list">
                  {an_hotList.map((an_item, an_index) => (
                    <li key={an_item.id}>
                      <button type="button" onClick={() => setAn_selected(an_item)}>
                        <span className={`an_rank-no${an_index < 3 ? ' an_rank-top' : ''}`}>
                          {an_index + 1}
                        </span>
                        <span className="an_rank-text">
                          <span className="an_rank-news">{an_item.title}</span>
                          <span className="an_rank-sub">
                            {an_item.category} · {an_formatViews(an_item.views)} 阅读
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </aside>
            </section>

            <section className="an_toolbar">
              <div className="an_chips">
                {an_categories.map((an_item) => (
                  <button
                    key={an_item}
                    type="button"
                    className={`an_filter-chip${an_category === an_item ? ' an_active' : ''}`}
                    onClick={() => setAn_category(an_item)}
                  >
                    {an_item}
                  </button>
                ))}
              </div>
              <div className="an_sort">
                <button
                  type="button"
                  className={an_sort === 'latest' ? 'an_active' : ''}
                  onClick={() => setAn_sort('latest')}
                >
                  最新发布
                </button>
                <button
                  type="button"
                  className={an_sort === 'hot' ? 'an_active' : ''}
                  onClick={() => setAn_sort('hot')}
                >
                  阅读最多
                </button>
              </div>
            </section>

            <p className="an_result-count">
              共 <strong>{an_filtered.length}</strong> 条新闻
              {an_category !== '全部' && ` · ${an_category}`}
              {an_keyword.trim() && ` · 关键词「${an_keyword.trim()}」`}
            </p>

            {an_filtered.length === 0 ? (
              <div className="an_empty">
                <p>没有找到匹配的新闻</p>
                <button
                  type="button"
                  onClick={() => {
                    setAn_category('全部')
                    setAn_keyword('')
                  }}
                >
                  清空筛选条件
                </button>
              </div>
            ) : (
              <div className="an_grid">
                {an_filtered.map((an_item) => (
                  <AnNewsCard key={an_item.id} an_news={an_item} an_onOpen={setAn_selected} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="an_footer">
        <span>数据来源：Supabase Postgres · public.an_news</span>
        <span>安家成 · 高级网页设计课程作业</span>
      </footer>

      <AnNewsDetail an_news={an_selected} an_onClose={() => setAn_selected(null)} />
    </div>
  )
}

export default App
