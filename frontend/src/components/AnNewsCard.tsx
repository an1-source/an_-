import { Clock, Eye, Flame } from 'lucide-react'
import type { AnNews } from '../types/news'
import { an_categoryTone, an_formatDate, an_formatViews } from '../lib/newsMeta'

interface AnNewsCardProps {
  an_news: AnNews
  an_onOpen: (an_item: AnNews) => void
}

export function AnNewsCard({ an_news, an_onOpen }: AnNewsCardProps) {
  const an_tone = an_categoryTone(an_news.category)

  return (
    <article
      className={`an_card an_tone-${an_tone}`}
      role="button"
      tabIndex={0}
      onClick={() => an_onOpen(an_news)}
      onKeyDown={(an_event) => {
        if (an_event.key === 'Enter' || an_event.key === ' ') {
          an_event.preventDefault()
          an_onOpen(an_news)
        }
      }}
      aria-label={`查看新闻：${an_news.title}`}
    >
      <div className="an_card-top">
        <span className="an_chip">{an_news.category}</span>
        {an_news.is_top && (
          <span className="an_top-flag">
            <Flame size={13} aria-hidden="true" /> 置顶
          </span>
        )}
      </div>

      <h3 className="an_card-title">{an_news.title}</h3>
      <p className="an_card-summary">{an_news.summary ?? '暂无摘要'}</p>

      <div className="an_card-meta">
        <span className="an_card-author">
          {an_news.author ?? '佚名'}
          {an_news.source ? ` · ${an_news.source}` : ''}
        </span>
        <span className="an_card-figures">
          <span>
            <Clock size={13} aria-hidden="true" />
            {an_formatDate(an_news.published_at)}
          </span>
          <span>
            <Eye size={13} aria-hidden="true" />
            {an_formatViews(an_news.views)}
          </span>
        </span>
      </div>
    </article>
  )
}
