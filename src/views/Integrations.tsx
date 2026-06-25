import { useState } from 'react'
import { CheckCircle, XCircle, Zap, Globe, Database, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Integration, IntegrationType } from '../types'

const PROVIDER_META: Record<string, { color: string; logo: string; description: string }> = {
  anthropic: { color: 'bg-orange-50 border-orange-200', logo: '🤖', description: 'Claude models for AI-assisted translation and review.' },
  openai: { color: 'bg-green-50 border-green-200', logo: '🧠', description: 'GPT-4o and GPT-4 Turbo via OpenAI API.' },
  deepl: { color: 'bg-blue-50 border-blue-200', logo: '🔵', description: 'High-quality neural machine translation for 30+ languages.' },
  google: { color: 'bg-yellow-50 border-yellow-200', logo: '🌐', description: 'Google Cloud Translation API, 130+ languages.' },
  modernmt: { color: 'bg-purple-50 border-purple-200', logo: '⚡', description: 'Adaptive MT that learns from your corrections in real time.' },
  internal: { color: 'bg-gray-50 border-gray-200', logo: '📁', description: 'Internal file-based resource.' },
}

const TYPE_META: Record<IntegrationType, { label: string; icon: React.ReactNode; color: string }> = {
  llm: { label: 'LLM / AI Assistant', icon: <Zap size={15} />, color: 'text-indigo-600 bg-indigo-50' },
  mt: { label: 'Machine Translation', icon: <Globe size={15} />, color: 'text-blue-600 bg-blue-50' },
  tm: { label: 'Translation Memory', icon: <Database size={15} />, color: 'text-emerald-600 bg-emerald-50' },
  terminology: { label: 'Terminology', icon: <BookOpen size={15} />, color: 'text-violet-600 bg-violet-50' },
}

function IntegrationCard({ integration }: { integration: Integration }) {
  const { toggleIntegration, updateIntegrationKey } = useStore()
  const [expanded, setExpanded] = useState(false)
  const [keyInput, setKeyInput] = useState('')
  const meta = PROVIDER_META[integration.provider] ?? PROVIDER_META.internal
  const typeMeta = TYPE_META[integration.type]
  const connected = integration.status === 'connected'

  return (
    <div className={`border rounded-xl overflow-hidden transition-shadow hover:shadow-md ${meta.color}`}>
      <div className="px-5 py-4">
        <div className="flex items-start gap-4">
          <div className="text-2xl mt-0.5">{meta.logo}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-gray-900">{integration.name}</h3>
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${typeMeta.color}`}>
                {typeMeta.icon}
                {typeMeta.label}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{meta.description}</p>

            {connected && integration.details && (
              <div className="flex flex-wrap gap-3 mt-2">
                {Object.entries(integration.details).map(([k, v]) => (
                  <span key={k} className="text-xs text-gray-600 bg-white/70 border border-gray-200 px-2 py-0.5 rounded">
                    {k.replace(/_/g, ' ')}: <strong>{v}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {connected
              ? <CheckCircle size={16} className="text-green-500" />
              : <XCircle size={16} className="text-gray-300" />
            }
            <button
              onClick={() => {
                if (!connected) setExpanded(e => !e)
                else toggleIntegration(integration.id)
              }}
              className={`text-sm px-4 py-1.5 rounded-lg font-medium transition-colors ${connected
                ? 'bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {connected ? 'Disconnect' : 'Connect'}
            </button>
            {!connected && (
              <button onClick={() => setExpanded(e => !e)} className="text-gray-400 hover:text-gray-600">
                {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {expanded && !connected && (
        <div className="px-5 pb-4 pt-1 border-t border-gray-100 bg-white/60">
          {integration.provider === 'internal' ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => { toggleIntegration(integration.id); setExpanded(false) }}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Enable
              </button>
              <p className="text-xs text-gray-500">File-based — no API key required.</p>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder={`Enter ${integration.name} API key`}
                type="password"
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
              />
              <button
                onClick={() => {
                  updateIntegrationKey(integration.id, keyInput || 'mock-key')
                  setKeyInput('')
                  setExpanded(false)
                }}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 whitespace-nowrap"
              >
                Save & Connect
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const SECTION_ORDER: IntegrationType[] = ['llm', 'mt', 'tm', 'terminology']

export default function Integrations() {
  const { integrations } = useStore()

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
        <p className="text-sm text-gray-500 mt-1">
          Connect external tools — AI engines, MT providers, translation memories, and termbases.
          Connected integrations are available when creating or configuring projects.
        </p>
      </div>

      <div className="space-y-8">
        {SECTION_ORDER.map(type => {
          const group = integrations.filter(i => i.type === type)
          const meta = TYPE_META[type]
          return (
            <div key={type}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`p-1.5 rounded-md ${meta.color}`}>{meta.icon}</span>
                <h2 className="font-semibold text-gray-800">{meta.label}</h2>
                <span className="text-xs text-gray-400 ml-1">
                  {group.filter(i => i.status === 'connected').length}/{group.length} connected
                </span>
              </div>
              <div className="space-y-3">
                {group.map(i => <IntegrationCard key={i.id} integration={i} />)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

