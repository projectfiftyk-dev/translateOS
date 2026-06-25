import { useState, useRef, useEffect } from 'react'
import { X, Bot, User, Send, Sparkles } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { PipelineTask } from '../types'

interface Message {
  role: 'ai' | 'user'
  text: string
  chips?: string[]
  summary?: ProjectSummary
}

interface ProjectSummary {
  name: string
  sourceLang: string
  targetLangs: string[]
  translationTemplateId?: string
  taskTemplateId?: string
}

const LANG_REGEX = /\b(EN|FR|DE|ES|IT|PT|NL|PL|JA|ZH)\b/gi
const TEMPLATE_KEYWORDS: Record<string, string> = {
  'full ai': 'tt-1',
  'ai pipeline': 'tt-1',
  'ai-first': 'tsk-2',
  'ai first': 'tsk-2',
  'mt only': 'tt-2',
  'machine translation': 'tt-2',
  'human review': 'tt-3',
  standard: 'tsk-1',
}

function extractLangs(text: string): string[] {
  return [...new Set((text.match(LANG_REGEX) ?? []).map(l => l.toUpperCase()))]
}

type Phase = 'name' | 'source' | 'target' | 'template' | 'done'

function buildInitialMessages(): Message[] {
  return [
    {
      role: 'ai',
      text: "Hi! I'll help you set up a new project. What are you working on — what's the project name or topic?",
    },
  ]
}

interface Props {
  onClose: () => void
}

export default function NewSessionModal({ onClose }: Props) {
  const { translationTemplates, taskTemplates, addProject } = useStore()
  const [messages, setMessages] = useState<Message[]>(buildInitialMessages())
  const [input, setInput] = useState('')
  const [phase, setPhase] = useState<Phase>('name')
  const [summary, setSummary] = useState<Partial<ProjectSummary>>({})
  const [streaming, setStreaming] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streaming])

  function pushAI(msg: Omit<Message, 'role'>, delay = 600) {
    setStreaming(true)
    setTimeout(() => {
      setMessages(m => [...m, { role: 'ai', ...msg }])
      setStreaming(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }, delay)
  }

  function handleSend(text?: string) {
    const userText = (text ?? input).trim()
    if (!userText || streaming) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: userText }])

    if (phase === 'name') {
      const name = userText.replace(/^(project|called|named|for|about)\s+/i, '').replace(/^["']|["']$/g, '')
      setSummary(s => ({ ...s, name }))
      setPhase('source')
      pushAI({ text: `Got it — "${name}". What's the source language? (e.g. EN, DE, FR)` })

    } else if (phase === 'source') {
      const langs = extractLangs(userText)
      const sourceLang = langs[0] ?? 'EN'
      setSummary(s => ({ ...s, sourceLang }))
      setPhase('target')
      pushAI({ text: `Source: **${sourceLang}**. Which target language(s)? You can list multiple (e.g. FR, DE, ES).` })

    } else if (phase === 'target') {
      const langs = extractLangs(userText)
      const targetLangs = langs.length > 0 ? langs : ['FR']
      setSummary(s => ({ ...s, targetLangs }))
      setPhase('template')

      const templateChips = translationTemplates.map(t => t.name)
      pushAI({
        text: `Targets: **${targetLangs.join(', ')}**. Should I use a translation template, or configure integrations separately?`,
        chips: [...templateChips, 'No template'],
      })

    } else if (phase === 'template') {
      const lower = userText.toLowerCase()
      let translationTemplateId: string | undefined
      let taskTemplateId: string | undefined

      for (const [kw, id] of Object.entries(TEMPLATE_KEYWORDS)) {
        if (lower.includes(kw)) {
          if (id.startsWith('tt-')) translationTemplateId = id
          else taskTemplateId = id
        }
      }
      const matchedTT = translationTemplates.find(t => lower.includes(t.name.toLowerCase()))
      if (matchedTT) translationTemplateId = matchedTT.id

      const finalSummary: ProjectSummary = {
        name: summary.name ?? 'New Project',
        sourceLang: summary.sourceLang ?? 'EN',
        targetLangs: summary.targetLangs ?? ['FR'],
        translationTemplateId,
        taskTemplateId,
      }
      setSummary(finalSummary)
      setPhase('done')
      setMessages(m => [...m, { role: 'ai', text: "Here's what I'll create:", summary: finalSummary }])
    }
  }

  function handleCreate() {
    if (!summary.name || !summary.targetLangs?.length) return
    const tt = summary.translationTemplateId
      ? translationTemplates.find(t => t.id === summary.translationTemplateId)
      : null
    const taskTpl = summary.taskTemplateId
      ? taskTemplates.find(t => t.id === summary.taskTemplateId)
      : null

    const config = {
      llmId: tt?.llmId,
      mtId: tt?.mtId,
      tmId: tt?.tmId,
      terminologyId: tt?.terminologyId,
    }
    const tasks: PipelineTask[] | undefined = taskTpl?.tasks

    addProject(summary.name, summary.sourceLang ?? 'EN', summary.targetLangs ?? ['FR'], config, tasks)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col" style={{ height: '80vh', maxHeight: 640 }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">New AI Session</p>
            <p className="text-xs text-gray-400">Chat to create a project</p>
          </div>
          <button onClick={onClose} className="ml-auto text-gray-400 hover:text-gray-600 p-1"><X size={18} /></button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-600' : 'bg-gray-100'}`}>
                {msg.role === 'user'
                  ? <User size={13} className="text-white" />
                  : <Bot size={13} className="text-gray-500" />
                }
              </div>
              <div className="max-w-[85%] space-y-2">
                <div className={`rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                  {msg.text.split('**').map((part, j) =>
                    j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                  )}
                </div>

                {/* Quick-reply chips */}
                {msg.chips && phase === 'template' && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.chips.map(chip => (
                      <button key={chip} onClick={() => handleSend(chip)}
                        className="text-xs px-3 py-1.5 rounded-full border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors font-medium">
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                {/* Project summary card */}
                {msg.summary && (
                  <div className="bg-white border border-indigo-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📁</span>
                      <span className="font-bold text-gray-900">{msg.summary.name}</span>
                    </div>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <div className="flex gap-2">
                        <span className="text-gray-400 w-24 shrink-0">Languages</span>
                        <span className="font-mono font-semibold text-gray-800">
                          {msg.summary.sourceLang} → {msg.summary.targetLangs.join(', ')}
                        </span>
                      </div>
                      {msg.summary.translationTemplateId && (
                        <div className="flex gap-2">
                          <span className="text-gray-400 w-24 shrink-0">Template</span>
                          <span className="text-indigo-700 font-medium">
                            {translationTemplates.find(t => t.id === msg.summary!.translationTemplateId)?.name ?? '—'}
                          </span>
                        </div>
                      )}
                      {msg.summary.taskTemplateId && (
                        <div className="flex gap-2">
                          <span className="text-gray-400 w-24 shrink-0">Task pipeline</span>
                          <span className="text-indigo-700 font-medium">
                            {taskTemplates.find(t => t.id === msg.summary!.taskTemplateId)?.name ?? '—'}
                          </span>
                        </div>
                      )}
                      {!msg.summary.translationTemplateId && !msg.summary.taskTemplateId && (
                        <div className="flex gap-2">
                          <span className="text-gray-400 w-24 shrink-0">Configuration</span>
                          <span className="text-gray-500">Default (no integrations)</span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleCreate}
                      className="w-full py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                    >
                      ✓ Create Project
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {streaming && (
            <div className="flex gap-2.5">
              <div className="shrink-0 w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot size={13} className="text-gray-500" />
              </div>
              <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm text-gray-800 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && phase !== 'done' && handleSend()}
              placeholder={phase === 'done' ? 'Project ready — click Create above' : 'Type your answer…'}
              disabled={phase === 'done' || streaming}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:opacity-50 disabled:bg-gray-50"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || phase === 'done' || streaming}
              className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


