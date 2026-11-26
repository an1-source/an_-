import { an_supabase } from './supabase'

export interface AnChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface AnChatReply {
  session_id: string
  reply: string
  model: string
  usage: Record<string, unknown> | null
  latency_ms: number
}

// 调用 Supabase Edge Function `ai-chat`，真正的 LLM API Key 只保存在函数端
export async function an_askAi(
  an_messages: AnChatMessage[],
  an_sessionId: string,
): Promise<AnChatReply> {
  const an_started = performance.now()
  console.log('📤 发送给 Edge Function ai-chat', {
    session_id: an_sessionId,
    messages: an_messages,
  })

  const { data, error } = await an_supabase.functions.invoke('ai-chat', {
    body: { session_id: an_sessionId, messages: an_messages },
  })

  if (error) {
    console.error('📥 Edge Function 调用失败', error)
    throw new Error(`函数调用失败：${error.message || '网络或权限错误'}`)
  }

  console.log('📥 Edge Function 返回', {
    code: data?.code,
    msg: data?.msg,
    data: data?.data,
    roundtrip_ms: Math.round(performance.now() - an_started),
  })

  if (!data || data.code !== 0) {
    throw new Error(data?.msg || '大模型没有返回有效内容')
  }

  return data.data as AnChatReply
}
