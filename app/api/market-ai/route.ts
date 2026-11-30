import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  gateway,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'
import { getSession, unauthorized } from '@/lib/session'

export const maxDuration = 60

const MAX_MESSAGES = 30
const MAX_CHARS = 2000

export async function POST(req: Request) {
  if (!(await getSession())?.user) return unauthorized()

  const { messages }: { messages: UIMessage[] } = await req.json()
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: 'Ask Market AI a question.' }, { status: 400 })
  }

  const recent = messages.slice(-MAX_MESSAGES).map((message) => ({
    ...message,
    parts: message.parts.map((part) =>
      part.type === 'text' ? { ...part, text: part.text.slice(0, MAX_CHARS) } : part,
    ),
  }))

  const today = new Date().toISOString().slice(0, 10)
  const result = streamText({
    model: 'openai/gpt-5.4-mini',
    tools: {
      web_search: gateway.tools.perplexitySearch({ maxResults: 6, searchRecencyFilter: 'week', country: 'US' }),
    },
    stopWhen: isStepCount(4),
    system: `You are Market AI, the stock market assistant inside Marketly. Today is ${today}.
Answer anything about the stock market: specific stocks, sectors, indexes, ETFs, earnings, economic data, investing concepts, and market history.
Use web_search for anything time-sensitive such as prices, news, earnings, or what moved the market today. Never invent numbers.
Write in plain, friendly English. Keep answers concise: short paragraphs or a few dash bullet points. Do not use markdown headings, tables, or bold.
When it matters, briefly note that this is information, not personalized financial advice.
If a question is unrelated to markets, money, or the economy, politely steer back to the stock market.`,
    messages: await convertToModelMessages(recent),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
