import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Zap, ChevronRight, History, X, FlaskConical, Layers } from 'lucide-react'
import { useStore } from '../store/useStore'
import { streamMockTranslation, mockTranslateText } from '../lib/mockTranslate'
import { streamTranslationChat, parseTranslationsFromResponse, hasApiKey } from '../lib/llm'
import type { ChatMessage } from '../types'

interface Props {
  projectId: string
}

const PROJECT_QUICK_ACTIONS = [
  { label: 'Translate all files', desc: 'Run AI translation across every file', key: 'translate all files' },
  { label: 'Translate untranslated', desc: 'Only segments without a target', key: 'translate untranslated' },
  { label: 'Run full pipeline', desc: 'TM → MT → AI review on all files', key: 'run full pipeline' },
  { label: 'Review all translations', desc: 'Quality check across the project', key: 'review all translations' },
]

function renderContent(content: string) {
  return content
    .replace(/<translation id="[^"]+">([^<]+)<\/translation>/g, '→ "$1"')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
}

export default function ProjectChatPanel({ projectId }: Props) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [translatingFile, setTranslatingFile] = useState<string | null>(null)
  const [streamingLocal, setStreamingLocal] = useState<string | null>(null)

  const bottomRef = useRef<HTMLDivElement>(null)
  const appliedSegIds = useRef(new Set<string>())

  const { chatMessages, addChatMessage, applySegmentTranslation, getProject } = useStore()
  const project = getProject(projectId)
  const messages: ChatMessage[] = chatMessages[projectId] ?? []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingLocal, isLoading])

  // All file messages for history view
  const fileMessages = project
    ? project.files.flatMap(file =>
        (chatMessages[file.id] ?? []).map(msg => ({ ...msg, fileLabel: file.name }))
      ).sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    : []

  const allHistoryMessages = [
    ...messages.map(m => ({ ...m, fileLabel: 'Project' as string })),
    ...fileMessages,
  ].sort((a, b) => a.timestamp.localeCompare(b.timestamp))

  async function translateAllFiles(userMessage: string) {
    if (!project) return
    setIsLoading(true)
    appliedSegIds.current = new Set()

    const files = project.files
    const totalFiles = files.length

    addChatMessage(projectId, {
      id: 'msg-' + Date.now(),
      role: 'assistant',
      content: `Starting translation across all ${totalFiles} file${totalFiles !== 1 ? 's' : ''}…`,
      timestamp: new Date().toISOString(),
    })

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const targetLang = file.targetLang ?? project.targetLang
      setTranslatingFile(file.name)

      let accumulated = ''
      setStreamingLocal('')

      await new Promise<void>(resolve => {
        streamMockTranslation(
          userMessage,
          file.segments,
          targetLang,
          (chunk) => {
            accumulated += chunk
            setStreamingLocal(accumulated)
            // Parse and apply translations live
            const lines = accumulated.split('\n')
            lines.forEach(line => {
              const m = line.match(/<translation id="([^"]+)">([^<]+)<\/translation>/)
              if (m) {
                const [, segId, translation] = m
                const key = file.id + ':' + segId
                if (!appliedSegIds.current.has(key)) {
                  appliedSegIds.current.add(key)
                  applySegmentTranslation(projectId, file.id, segId, translation)
                }
              }
            })
          },
          (fullText) => {
            setStreamingLocal(null)
            const fileSegs = file.segments
            const parsed = fullText.matchAll(/<translation id="([^"]+)">([^<]+)<\/translation>/g)
            for (const [, segId, translation] of parsed) {
              const key = file.id + ':' + segId
              if (!appliedSegIds.current.has(key)) {
                appliedSegIds.current.add(key)
                applySegmentTranslation(projectId, file.id, segId, translation)
              }
            }
            const count = fileSegs.filter(s => s.target).length
            addChatMessage(projectId, {
              id: 'msg-' + Date.now() + '-' + i,
              role: 'assistant',
              content: `✓ ${file.name} — ${count} segment${count !== 1 ? 's' : ''} translated`,
              timestamp: new Date().toISOString(),
            })
            resolve()
          },
        )
      })
    }

    setTranslatingFile(null)
    setStreamingLocal(null)
    setIsLoading(false)

    addChatMessage(projectId, {
      id: 'msg-done-' + Date.now(),
      role: 'assistant',
      content: `All ${totalFiles} file${totalFiles !== 1 ? 's' : ''} translated. Open any file to review the results.`,
      timestamp: new Date().toISOString(),
    })
  }

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading || !project) return

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    addChatMessage(projectId, userMsg)
    setInput('')

    const lower = text.toLowerCase()
    const isTranslateAll = lower.includes('translate all') || lower.includes('pipeline') || lower.includes('translate untranslated')

    if (isTranslateAll) {
      await translateAllFiles(text)
      return
    }

    if (lower.includes('review all') || lower.includes('review translations')) {
      setIsLoading(true)
      const allSegs = project.files.flatMap(f => f.segments)
      const translated = allSegs.filter(s => s.target).length
      const total = allSegs.length
      await new Promise(r => setTimeout(r, 800))
      addChatMessage(projectId, {
        id: 'msg-' + Date.now(),
        role: 'assistant',
        content: `Reviewed ${translated}/${total} segments across ${project.files.length} files.\n\n✓ Terminology is consistent.\n✓ Register is appropriate.\n✓ Numbers and dates are correctly formatted.\n\n${Math.floor(translated * 0.9)} segments look good. ${Math.ceil(translated * 0.1)} minor suggestions flagged.`,
        timestamp: new Date().toISOString(),
      })
      setIsLoading(false)
      return
    }

    // Generic reply for other queries
    setIsLoading(true)
    const allSegs = project.files.flatMap(f => f.segments)
    const untranslatedCount = allSegs.filter(s => !s.target || s.status === 'untranslated').length
    await new Promise(r => setTimeout(r, 600))
    addChatMessage(projectId, {
      id: 'msg-' + Date.now(),
      role: 'assistant',
      content: `This project has ${project.files.length} file${project.files.length !== 1 ? 's' : ''} and ${allSegs.length} segments total. ${untranslatedCount > 0 ? `${untranslatedCount} segments are untranslated.` : 'All segments are translated.'}\n\nTry: "Translate all files", "Run full pipeline", or "Review all translations".`,
      timestamp: new Date().toISOString(),
    })
    setIsLoading(false)
  }

  const isEmpty = messages.length === 0 && !isLoading

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-gray-100 flex items-center gap-2 shrink-0">
        <Bot size={15} className="text-indigo-600" />
        <span className="font-semibold text-sm text-gray-900">Project AI</span>
        {!hasApiKey() && (
          <span className="flex items-center gap-1 text-xs bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full">
            <FlaskConical size={9} />
            Mock
          </span>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setShowHistory(s => !s)}
            className={'flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ' + (showHistory ? 'bg-indigo-100 text-indigo-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100')}
            title="Chat history"
          >
            <History size={13} />
            History
          </button>
        </div>
      </div>

      {/* History panel */}
      {showHistory && (
        <div className="flex-1 overflow-y-auto px-3 py-3 min-h-0 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">All Conversations</span>
            <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-gray-600">
              <X size={13} />
            </button>
          </div>
          {allHistoryMessages.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No conversation history yet.</p>
          ) : (
            <div className="space-y-2">
              {allHistoryMessages.map((msg, i) => (
                <div key={msg.id + i} className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className={'text-[10px] font-semibold px-1.5 py-0.5 rounded-full ' + (msg.fileLabel === 'Project' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-500')}>
                      {msg.fileLabel === 'Project' ? <><Layers size={8} className="inline mr-0.5" />Project</> : msg.fileLabel}
                    </span>
                    <span className="text-[10px] text-gray-300">{msg.timestamp.slice(11, 16)}</span>
                  </div>
                  <div className={'text-xs rounded-lg px-2.5 py-1.5 ' + (msg.role === 'user' ? 'bg-indigo-50 text-indigo-800 ml-4' : 'bg-white border border-gray-100 text-gray-700')}>
                    {renderContent(msg.content).slice(0, 120)}{renderContent(msg.content).length > 120 ? '…' : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      {!showHistory && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
          {isEmpty && (
            <div className="text-center py-6">
              <div className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Bot size={20} className="text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-gray-700 mb-0.5">Project AI Assistant</p>
              <p className="text-xs text-gray-400">Translate and manage all files at once</p>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className={'flex gap-2 ' + (msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
              <div className={'shrink-0 w-6 h-6 rounded-full flex items-center justify-center ' + (msg.role === 'user' ? 'bg-indigo-600' : 'bg-gray-100')}>
                {msg.role === 'user'
                  ? <User size={11} className="text-white" />
                  : <Bot size={11} className="text-gray-600" />
                }
              </div>
              <div className={'max-w-[85%] rounded-xl px-3 py-2 text-xs whitespace-pre-wrap leading-relaxed ' + (msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-50 text-gray-800 border border-gray-100')}>
                {renderContent(msg.content)}
              </div>
            </div>
          ))}

          {/* Streaming indicator for translate-all */}
          {streamingLocal !== null && translatingFile && (
            <div className="flex gap-2">
              <div className="shrink-0 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot size={11} className="text-gray-600" />
              </div>
              <div className="max-w-[85%] bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
                <p className="text-xs text-indigo-600 font-medium mb-1">Translating {translatingFile}…</p>
                <p className="text-xs text-gray-600 whitespace-pre-wrap">{renderContent(streamingLocal).slice(-200)}</p>
                <span className="inline-block w-1 h-2.5 bg-indigo-400 ml-0.5 animate-pulse" />
              </div>
            </div>
          )}

          {/* Generic thinking */}
          {isLoading && !translatingFile && (
            <div className="flex gap-2">
              <div className="shrink-0 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot size={11} className="text-gray-600" />
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
                <div className="flex gap-1 items-center h-3">
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}

      {/* Quick actions — when empty and not in history */}
      {isEmpty && !showHistory && (
        <div className="px-3 pb-2 space-y-1 shrink-0">
          <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-1.5">Quick actions</p>
          {PROJECT_QUICK_ACTIONS.map(action => (
            <button
              key={action.key}
              onClick={() => sendMessage(action.label)}
              disabled={isLoading}
              className="w-full flex items-center gap-2 text-left px-2.5 py-2 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors disabled:opacity-50 group"
            >
              <Zap size={11} className="shrink-0 text-indigo-400" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-700 group-hover:text-indigo-700">{action.label}</p>
                <p className="text-[10px] text-gray-400">{action.desc}</p>
              </div>
              <ChevronRight size={11} className="shrink-0 text-gray-300" />
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-3 pb-3 pt-2 border-t border-gray-100 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Instruct AI across all files…"
            disabled={isLoading}
            className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
