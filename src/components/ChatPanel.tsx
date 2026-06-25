import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Zap, ChevronRight, FlaskConical, Database, Globe, BookOpen } from 'lucide-react'
import { useStore } from '../store/useStore'
import { streamTranslationChat, parseTranslationsFromResponse, hasApiKey } from '../lib/llm'
import type { Segment, ProjectConfig, PipelineTask } from '../types'
import type { ResourceContext } from '../lib/llm'

interface Props {
  projectId: string
  fileId: string
  segments: Segment[]
  sourceLang: string
  targetLang: string
  editorHidden?: boolean
  projectConfig?: ProjectConfig
  tasks?: PipelineTask[]
  resourceNames?: ResourceContext
}

const QUICK_PROMPTS = [
  'Translate all untranslated segments',
  'Make the tone more formal',
  'Review draft segments for accuracy',
]

const AI_MODE_PROMPTS = [
  { label: 'Run full translation pipeline', desc: 'TM matches → MT fill → AI review', icon: 'pipeline' },
  { label: 'Translate everything with AI', desc: 'LLM-only, context-aware', icon: 'llm' },
  { label: 'Apply TM matches first', desc: 'Leverage existing translations', icon: 'tm' },
  { label: 'Apply MT, then refine with AI', desc: 'Bulk speed + quality pass', icon: 'mt' },
]

export default function ChatPanel({ projectId, fileId, segments, sourceLang, targetLang, editorHidden, resourceNames }: Props) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const appliedSegIds = useRef(new Set<string>())

  const { chatMessages, streamingMessage, addChatMessage, setStreamingMessage, applySegmentTranslation } = useStore()
  const messages = chatMessages[fileId] ?? []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingMessage])

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return

    const userMsg = {
      id: 'msg-' + Date.now(),
      role: 'user' as const,
      content: text,
      timestamp: new Date().toISOString(),
    }
    addChatMessage(fileId, userMsg)
    setInput('')
    setIsLoading(true)
    setStreamingMessage('')
    appliedSegIds.current = new Set()

    let accumulated = ''

    try {
      await streamTranslationChat(
        text,
        segments,
        sourceLang,
        targetLang,
        (chunk) => {
          accumulated += chunk
          setStreamingMessage(accumulated)
          // Apply translations as they stream in
          const newTranslations = parseTranslationsFromResponse(accumulated)
          Object.entries(newTranslations).forEach(([segId, translation]) => {
            if (!appliedSegIds.current.has(segId)) {
              appliedSegIds.current.add(segId)
              applySegmentTranslation(projectId, fileId, segId, translation)
            }
          })
        },
        (fullText) => {
          setStreamingMessage(null)
          const assistantMsg = {
            id: 'msg-' + Date.now(),
            role: 'assistant' as const,
            content: fullText,
            timestamp: new Date().toISOString(),
          }
          addChatMessage(fileId, assistantMsg)
          // Apply any remaining translations not yet applied during streaming
          const translations = parseTranslationsFromResponse(fullText)
          Object.entries(translations).forEach(([segId, translation]) => {
            if (!appliedSegIds.current.has(segId)) {
              appliedSegIds.current.add(segId)
              applySegmentTranslation(projectId, fileId, segId, translation)
            }
          })
        },
        resourceNames,
      )
    } catch {
      setStreamingMessage(null)
      addChatMessage(fileId, {
        id: 'msg-' + Date.now(),
        role: 'assistant' as const,
        content: 'Sorry, I encountered an error. Please check your API key and try again.',
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  function renderContent(content: string) {
    return content
      .replace(/<translation id="[^"]+">([^<]+)<\/translation>/g, '→ "$1"')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
  }

  const isEmpty = messages.length === 0 && !streamingMessage

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-gray-100 flex items-center gap-2 shrink-0 ${editorHidden ? 'bg-indigo-50' : ''}`}>
        <Bot size={18} className="text-indigo-600" />
        <span className="font-semibold text-sm text-gray-900">AI Assistant</span>
        {!hasApiKey() && (
          <span className="flex items-center gap-1 text-xs bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full ml-1">
            <FlaskConical size={10} />
            Mock
          </span>
        )}
        {editorHidden && (
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium ml-1">
            AI Mode
          </span>
        )}
        <span className="ml-auto text-xs text-gray-400">{sourceLang} → {targetLang}</span>
      </div>

      {/* Resource context strip — shown in AI mode */}
      {editorHidden && resourceNames && Object.values(resourceNames).some(Boolean) && (
        <div className="px-4 py-2 border-b border-gray-100 flex flex-wrap gap-2 bg-gray-50 shrink-0">
          <span className="text-xs text-gray-400 self-center">Using:</span>
          {resourceNames.tmName && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
              <Database size={10} />{resourceNames.tmName}
            </span>
          )}
          {resourceNames.mtName && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-medium">
              <Globe size={10} />{resourceNames.mtName}
            </span>
          )}
          {resourceNames.llmName && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-medium">
              <Zap size={10} />{resourceNames.llmName}
            </span>
          )}
          {resourceNames.terminologyName && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-violet-700 font-medium">
              <BookOpen size={10} />{resourceNames.terminologyName}
            </span>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {isEmpty && (
          <div className={`text-center ${editorHidden ? 'py-6' : 'py-8'}`}>
            <div className={`mx-auto mb-3 flex items-center justify-center rounded-2xl ${editorHidden ? 'w-14 h-14 bg-indigo-50' : 'w-10 h-10'}`}>
              <Bot size={editorHidden ? 28 : 32} className="text-indigo-400" />
            </div>
            {editorHidden ? (
              <>
                <p className="text-sm font-semibold text-gray-700 mb-1">TranslateOS AI Mode</p>
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  The segment editor is hidden. Use AI to translate this document — choose a quick action below or type an instruction.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-1">Your AI translation assistant</p>
                <p className="text-xs text-gray-400">Give instructions to translate, refine tone, or review segments</p>
              </>
            )}
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className={'flex gap-2 ' + (msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
            <div className={'shrink-0 w-7 h-7 rounded-full flex items-center justify-center ' + (msg.role === 'user' ? 'bg-indigo-600' : 'bg-gray-100')}>
              {msg.role === 'user'
                ? <User size={13} className="text-white" />
                : <Bot size={13} className="text-gray-600" />
              }
            </div>
            <div className={'max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ' + (msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-50 text-gray-800 border border-gray-100')}>
              {renderContent(msg.content)}
            </div>
          </div>
        ))}

        {streamingMessage !== null && (
          <div className="flex gap-2">
            <div className="shrink-0 w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
              <Bot size={13} className="text-gray-600" />
            </div>
            <div className="max-w-[85%] bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-sm text-gray-800 whitespace-pre-wrap">
              {renderContent(streamingMessage)}
              <span className="inline-block w-1 h-3 bg-indigo-400 ml-0.5 animate-pulse" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick prompts — shown when no messages */}
      {isEmpty && (
        <div className="px-4 pb-3 space-y-1.5 shrink-0">
          {editorHidden ? (
            <>
              <p className="text-xs text-gray-400 mb-2">Quick actions</p>
              {AI_MODE_PROMPTS.map(prompt => (
                <button
                  key={prompt.label}
                  onClick={() => sendMessage(prompt.label)}
                  disabled={isLoading}
                  className="w-full flex items-start gap-2.5 text-left px-3 py-2.5 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors disabled:opacity-50 group"
                >
                  <Zap size={13} className="shrink-0 text-indigo-400 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 group-hover:text-indigo-700">{prompt.label}</p>
                    <p className="text-xs text-gray-400">{prompt.desc}</p>
                  </div>
                  <ChevronRight size={12} className="shrink-0 text-gray-300 mt-0.5" />
                </button>
              ))}
            </>
          ) : (
            <>
              <p className="text-xs text-gray-400 mb-2">Quick actions</p>
              {QUICK_PROMPTS.map(prompt => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={isLoading}
                  className="w-full flex items-center gap-2 text-left text-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                >
                  <Zap size={12} className="shrink-0 text-indigo-400" />
                  {prompt}
                  <ChevronRight size={12} className="ml-auto shrink-0 text-gray-300" />
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-gray-100 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder={editorHidden ? 'Instruct AI to translate, refine, or review…' : 'Give an instruction…'}
            disabled={isLoading}
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
