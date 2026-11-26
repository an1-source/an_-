import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Loader2,
  Plus,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { an_askAi, type AnChatMessage } from '../lib/chat'
import './AnChatPage.css'

interface AnChatItem extends AnChatMessage {
  an_id: string
  an_ts: number
}

const AN_STORAGE_KEY = 'an_chat_history_v1'
const AN_SESSION_KEY = 'an_chat_session_v1'

const AN_SUGGESTIONS = [
  '用三句话解释什么是 RAG（检索增强生成）',
  '帮我把这段文字改写成一条新闻导语：学校新建了人工智能实验室',
  'Supabase 的行级安全（RLS）解决什么问题？',
]

function an_loadHistory(): AnChatItem[] {
  try {
    const an_raw = localStorage.getItem(AN_STORAGE_KEY)
    if (!an_raw) return []
    const an_data = JSON.parse(an_raw) as AnChatItem[]
    return Array.isArray(an_data) ? an_data.slice(-40) : []
  } catch {
    return []
  }
}

function an_loadSession(): string {
  const an_exist = localStorage.getItem(AN_SESSION_KEY)
  if (an_exist) return an_exist
  const an_new = crypto.randomUUID()
  localStorage.setItem(AN_SESSION_KEY, an_new)
  return an_new
}

export function AnChatPage() {
  const [an_items, setAn_items] = useState<AnChatItem[]>(an_loadHistory)
  const [an_input, setAn_input] = useState('')
  const [an_sending, setAn_sending] = useState(false)
  const [an_error, setAn_error] = useState('')
  const an_session = useRef(an_loadSession())
  const an_listRef = useRef<HTMLDivElement>(null)
  const an_inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    localStorage.setItem(AN_STORAGE_KEY, JSON.stringify(an_items.slice(-40)))
    an_listRef.current?.scrollTo({ top: an_listRef.current.scrollHeight, behavior: 'smooth' })
  }, [an_items, an_sending])

  useEffect(() => {
    if (!an_sending) an_inputRef.current?.focus()
  }, [an_sending])

  const an_send = useCallback(
    async (an_text: string) => {
      const an_content = an_text.trim()
      if (!an_content || an_sending) return

      const an_userItem: AnChatItem = {
        an_id: crypto.randomUUID(),
        an_ts: Date.now(),
        role: 'user',
        content: an_content,
      }
      const an_next = [...an_items, an_userItem]
      setAn_items(an_next)
      setAn_input('')
      setAn_error('')
      setAn_sending(true)

      try {
        const an_payload: AnChatMessage[] = an_next
          .slice(-10)
          .map((an_item) => ({ role: an_item.role, content: an_item.content }))
        const an_result = await an_askAi(an_payload, an_session.current)
        setAn_items((an_prev) => [
          ...an_prev,
          {
            an_id: crypto.randomUUID(),
            an_ts: Date.now(),
            role: 'assistant',
            content: an_result.reply,
          },
        ])
      } catch (an_err) {
        setAn_error(an_err instanceof Error ? an_err.message : String(an_err))
      } finally {
        setAn_sending(false)
      }
    },
    [an_items, an_sending],
  )

  const an_newChat = () => {
    if (an_items.length > 0 && !window.confirm('确定开始新的对话？当前记录会被清空。')) return
    setAn_items([])
    setAn_error('')
    an_session.current = crypto.randomUUID()
    localStorage.setItem(AN_SESSION_KEY, an_session.current)
  }

  const an_onKeyDown = (an_event: KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing：避免中文输入法选词时误触发发送
    if (an_event.key === 'Enter' && !an_event.shiftKey && !an_event.nativeEvent.isComposing) {
      an_event.preventDefault()
      void an_send(an_input)
    }
  }

  return (
    <div className="an_chat-page">
      <header className="an_chat-header">
        <div className="an_chat-header-inner">
          <Link className="an_chat-back" to="/">
            <ArrowLeft size={16} aria-hidden="true" />
            新闻列表
          </Link>
          <div className="an_chat-brand">
            <span className="an_chat-brand-mark">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <span className="an_chat-brand-text">
              <strong>AI 智能助手</strong>
              <small>Supabase Edge Function · deepseek-v4.1-flash</small>
            </span>
          </div>
          <button className="an_chat-new" type="button" onClick={an_newChat}>
            <Plus size={15} aria-hidden="true" />
            新建对话
          </button>
        </div>
      </header>

      <main className="an_chat-main">
        <div className="an_chat-list" ref={an_listRef}>
          {an_items.length === 0 && !an_sending && (
            <div className="an_chat-welcome">
              <span className="an_chat-welcome-icon">
                <Bot size={30} aria-hidden="true" />
              </span>
              <h1>今天想聊点什么？</h1>
              <p>
                消息会经由 Supabase Edge Function 转发给大模型，接口密钥只保存在函数环境里，
                浏览器端拿不到。发送内容与返回结果都会打印在控制台。
              </p>
              <div className="an_chat-suggestions">
                {AN_SUGGESTIONS.map((an_text) => (
                  <button key={an_text} type="button" onClick={() => void an_send(an_text)}>
                    {an_text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {an_items.map((an_item) => (
            <div key={an_item.an_id} className={`an_chat-row an_chat-${an_item.role}`}>
              <span className="an_chat-avatar">
                {an_item.role === 'user' ? (
                  <UserRound size={17} aria-hidden="true" />
                ) : (
                  <Bot size={17} aria-hidden="true" />
                )}
              </span>
              <div className="an_chat-bubble">
                <p>{an_item.content}</p>
                <time>
                  {new Date(an_item.an_ts).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
            </div>
          ))}

          {an_sending && (
            <div className="an_chat-row an_chat-assistant">
              <span className="an_chat-avatar">
                <Bot size={17} aria-hidden="true" />
              </span>
              <div className="an_chat-bubble an_chat-typing" aria-label="正在思考">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {an_error && (
            <div className="an_chat-error" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{an_error}</span>
            </div>
          )}
        </div>

        <div className="an_chat-composer">
          <div className="an_chat-input-wrap">
            <textarea
              ref={an_inputRef}
              className="an_chat-input"
              rows={1}
              value={an_input}
              onChange={(an_event) => setAn_input(an_event.target.value)}
              onKeyDown={an_onKeyDown}
              placeholder="输入消息，Enter 发送，Shift + Enter 换行"
              aria-label="聊天输入框"
            />
            <button
              className="an_chat-send"
              type="button"
              onClick={() => void an_send(an_input)}
              disabled={an_sending || an_input.trim() === ''}
            >
              {an_sending ? (
                <Loader2 size={16} className="an_chat-spin" aria-hidden="true" />
              ) : (
                <Send size={16} aria-hidden="true" />
              )}
              发送
            </button>
          </div>
          <p className="an_chat-tip">
            会话编号：{an_session.current.slice(0, 8)} · 记录已保存到本机浏览器，并由函数写入 Supabase 日志表
          </p>
        </div>
      </main>
    </div>
  )
}
