'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp, Square } from 'lucide-react'
import clsx from 'clsx'
import { MarketOrb } from './market-orb'

const SUGGESTIONS = [
  'What moved the stock market today?',
  'Is NVDA overvalued right now?',
  'Explain what a P/E ratio means',
  'Which sectors are strongest this month?',
]

const transport = new DefaultChatTransport({ api: '/api/market-ai' })

export function MarketAI() {
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, stop, error } = useChat({ transport })
  const endRef = useRef<HTMLDivElement>(null)
  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  function ask(text: string) {
    const question = text.trim()
    if (!question || busy) return
    sendMessage({ text: question })
    setInput('')
  }

  return (
    <section aria-label="Market AI" className="flex min-h-[70dvh] flex-col gap-6">
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center">
          <MarketOrb size="lg" active={busy} />
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold text-balance">Market AI</h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
              Ask anything about the stock market. Market AI searches the latest news and prices to answer.
            </p>
          </div>
          <ul className="flex max-w-xl flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-full border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="flex flex-1 flex-col gap-6" aria-live="polite">
          {messages.map((message) => {
            const text = message.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
            if (message.role === 'user') {
              return (
                <li key={message.id} className="flex justify-end">
                  <p className="max-w-[80%] rounded-lg bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground whitespace-pre-wrap">
                    {text}
                  </p>
                </li>
              )
            }
            return (
              <li key={message.id} className="flex items-start gap-3">
                <MarketOrb />
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">Market AI</span>
                  <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                    {text || 'Searching the markets...'}
                  </p>
                </div>
              </li>
            )
          })}
          {status === 'submitted' && (
            <li className="flex items-center gap-3">
              <MarketOrb active />
              <span className="text-sm text-muted-foreground">Thinking...</span>
            </li>
          )}
          <div ref={endRef} />
        </ol>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-loss/40 bg-card px-4 py-3 text-sm text-loss">
          Market AI could not answer right now. Try again in a moment.
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
        className="sticky bottom-4 flex items-end gap-2 rounded-lg border bg-card p-2 shadow-sm focus-within:border-primary"
      >
        <label htmlFor="market-ai-input" className="sr-only">
          Ask Market AI
        </label>
        <textarea
          id="market-ai-input"
          rows={1}
          value={input}
          maxLength={2000}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey) return
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            ask(input)
          }}
          placeholder="Ask Market AI about any stock, sector, or market trend..."
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type={busy ? 'button' : 'submit'}
          onClick={busy ? () => stop() : undefined}
          disabled={!busy && !input.trim()}
          aria-label={busy ? 'Stop answer' : 'Send question'}
          className={clsx(
            'flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity',
            'disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
        >
          {busy ? <Square className="size-4" aria-hidden="true" /> : <ArrowUp className="size-4" aria-hidden="true" />}
        </button>
      </form>
      <p className="-mt-4 text-center text-xs text-muted-foreground">
        Market AI can make mistakes. Not financial advice.
      </p>
    </section>
  )
}
