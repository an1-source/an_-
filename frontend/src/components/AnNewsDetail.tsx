import { useEffect } from 'react'
import { Clock, Eye, X } from 'lucide-react'
import type { AnNews } from '../types/news'
import { an_categoryTone, an_formatDate, an_formatViews } from '../lib/newsMeta'

interface AnNewsDetailProps {
  an_news: AnNews | null
  an_onClose: () => void
}

export function AnNewsDetail({ an_news, an_onClose }: AnNewsDetailProps) {
  useEffect(() => {
    if (!an_news) return
    const an_onKey = (an_event: KeyboardEvent) => {
      if (an_event.key === 'Escape') an_onClose()
    }
    window.addEventListener('keydown', an_onKey)
    return () => window.removeEventListener('keydown', an_onKey)
  }, [an_news, an_onClose])

  if (!an_news) return null

  const an_tone = an_categoryTone(an_news.category)
  const an_paragraphs = (an_news.content ?? an_news.summary ?? '暂无正文')
    .split(/\n+/)
    .map((an_text) => an_text.trim())
    .filter(Boolean)

  return (
    <div className="an_modal-mask" onClick={an_onClose}>
      <div
        className={`an_modal an_tone-${an_tone}`}
        role="dialog"
        aria-modal="true"
        aria-label={an_news.title}
        onClick={(an_event) => an_event.stopPropagation()}
      >
        <button className="an_modal-close" type="button" onClick={an_onClose} aria-label="关闭">
          <X size={18} aria-hidden="true" />
        </button>

        <div className="an_modal-head">
          <span className="an_chip">{an_news.category}</span>
          {an_news.is_top && <span className="an_top-flag">置顶</span>}
        </div>

        <h2 className="an_modal-title">{an_news.title}</h2>

        <div className="an_modal-meta">
          <span>{an_news.author ?? '佚名'}</span>
          {an_news.source && <span>来源：{an_news.source}</span>}
          <span>
            <Clock size={14} aria-hidden="true" />
            {an_formatDate(an_news.published_at)}
          </span>
          <span>
            <Eye size={14} aria-hidden="true" />
            {an_formatViews(an_news.views)} 阅读
          </span>
        </div>

        <div className="an_modal-body">
          {an_paragraphs.map((an_text, an_index) => (
            <p key={an_index}>{an_text}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
