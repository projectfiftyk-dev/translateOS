import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Languages, FolderOpen, Plus, ChevronDown, ChevronRight, X,
  Settings, Globe2, HelpCircle, User, BarChart3, Plug,
  CheckCircle, XCircle, Zap, Globe, Database, BookOpen, ChevronUp,
  FileStack, Layers, Trash2, Workflow, MessageSquarePlus, FileText,
  MoreHorizontal, Pencil,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Integration, IntegrationType, TranslationTemplate } from '../types'
import TaskPipelineEditor, { DEFAULT_PIPELINE_TASKS } from './TaskPipelineEditor'

const LANGS = ['EN', 'FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'JA', 'ZH']

// ─── Integrations panel (embedded in Settings) ──────────────────────────────

const PROVIDER_META: Record<string, { color: string; logo: string; description: string }> = {
  anthropic: { color: 'bg-orange-50 border-orange-200', logo: '🤖', description: 'Claude models for AI-assisted translation and review.' },
  openai: { color: 'bg-green-50 border-green-200', logo: '🧠', description: 'GPT-4o and GPT-4 Turbo via OpenAI API.' },
  deepl: { color: 'bg-blue-50 border-blue-200', logo: '🔵', description: 'High-quality neural machine translation for 30+ languages.' },
  google: { color: 'bg-yellow-50 border-yellow-200', logo: '🌐', description: 'Google Cloud Translation API, 130+ languages.' },
  modernmt: { color: 'bg-purple-50 border-purple-200', logo: '⚡', description: 'Adaptive MT that learns from your corrections in real time.' },
  internal: { color: 'bg-gray-50 border-gray-200', logo: '📁', description: 'Internal file-based resource.' },
}

const TYPE_META: Record<IntegrationType, { label: string; icon: React.ReactNode; color: string }> = {
  llm: { label: 'LLM / AI Assistant', icon: <Zap size={13} />, color: 'text-indigo-600 bg-indigo-50' },
  mt: { label: 'Machine Translation', icon: <Globe size={13} />, color: 'text-blue-600 bg-blue-50' },
  tm: { label: 'Translation Memory', icon: <Database size={13} />, color: 'text-emerald-600 bg-emerald-50' },
  terminology: { label: 'Terminology', icon: <BookOpen size={13} />, color: 'text-violet-600 bg-violet-50' },
}

function IntegrationCard({ integration }: { integration: Integration }) {
  const { toggleIntegration, updateIntegrationKey } = useStore()
  const [expanded, setExpanded] = useState(false)
  const [keyInput, setKeyInput] = useState('')
  const meta = PROVIDER_META[integration.provider] ?? PROVIDER_META.internal
  const typeMeta = TYPE_META[integration.type]
  const connected = integration.status === 'connected'

  return (
    <div className={`border rounded-xl overflow-hidden ${meta.color}`}>
      <div className="px-4 py-3">
        <div className="flex items-start gap-3">
          <div className="text-xl mt-0.5 shrink-0">{meta.logo}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-gray-900 text-sm">{integration.name}</h4>
              <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full font-medium ${typeMeta.color}`}>
                {typeMeta.icon} {typeMeta.label}
              </span>
            </div>
            {connected && integration.details && (
              <div className="flex flex-wrap gap-2 mt-1.5">
                {Object.entries(integration.details).map(([k, v]) => (
                  <span key={k} className="text-xs text-gray-500 bg-white/70 border border-gray-200 px-1.5 py-0.5 rounded">
                    {k.replace(/_/g, ' ')}: <strong>{v}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {connected ? <CheckCircle size={14} className="text-green-500" /> : <XCircle size={14} className="text-gray-300" />}
            <button
              onClick={() => { if (!connected) setExpanded(e => !e); else toggleIntegration(integration.id) }}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${connected
                ? 'bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              {connected ? 'Disconnect' : 'Connect'}
            </button>
            {!connected && (
              <button onClick={() => setExpanded(e => !e)} className="text-gray-400 hover:text-gray-600">
                {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {expanded && !connected && (
        <div className="px-4 pb-3 pt-1 border-t border-gray-100 bg-white/60">
          {integration.provider === 'internal' ? (
            <button onClick={() => { toggleIntegration(integration.id); setExpanded(false) }}
              className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Enable
            </button>
          ) : (
            <div className="flex gap-2">
              <input value={keyInput} onChange={e => setKeyInput(e.target.value)}
                placeholder={`${integration.name} API key`} type="password"
                className="flex-1 text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
              <button onClick={() => { updateIntegrationKey(integration.id, keyInput || 'mock-key'); setKeyInput(''); setExpanded(false) }}
                className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 whitespace-nowrap">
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
const FILTER_OPTIONS: { value: IntegrationType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'llm', label: 'LLM' },
  { value: 'mt', label: 'MT' },
  { value: 'tm', label: 'TM' },
  { value: 'terminology', label: 'Terminology' },
]

function IntegrationsTab() {
  const { integrations } = useStore()
  const [filter, setFilter] = useState<IntegrationType | 'all'>('all')

  const visibleTypes = filter === 'all' ? SECTION_ORDER : SECTION_ORDER.filter(t => t === filter)

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex gap-1 flex-wrap">
        {FILTER_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
              filter === opt.value
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'border-gray-200 text-gray-500 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400 self-center">
          {integrations.filter(i => i.status === 'connected').length}/{integrations.length} connected
        </span>
      </div>

      {visibleTypes.map(type => {
        const group = integrations.filter(i => i.type === type)
        const meta = TYPE_META[type]
        return (
          <div key={type}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`p-1 rounded-md ${meta.color}`}>{meta.icon}</span>
              <h3 className="font-semibold text-gray-800 text-sm">{meta.label}</h3>
              <span className="text-xs text-gray-400">
                {group.filter(i => i.status === 'connected').length}/{group.length}
              </span>
            </div>
            <div className="space-y-2">
              {group.map(i => <IntegrationCard key={i.id} integration={i} />)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Translation Templates tab ────────────────────────────────────────────────

function TranslationTemplatesTab() {
  const { integrations, translationTemplates, addTranslationTemplate, deleteTranslationTemplate } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [llmId, setLlmId] = useState('')
  const [mtId, setMtId] = useState('')
  const [tmId, setTmId] = useState('')
  const [termId, setTermId] = useState('')

  const llms = integrations.filter(i => i.type === 'llm')
  const mts = integrations.filter(i => i.type === 'mt')
  const tms = integrations.filter(i => i.type === 'tm')
  const terms = integrations.filter(i => i.type === 'terminology')

  function handleSave() {
    if (!name.trim()) return
    addTranslationTemplate({
      name: name.trim(),
      description: description.trim() || undefined,
      llmId: llmId || undefined,
      mtId: mtId || undefined,
      tmId: tmId || undefined,
      terminologyId: termId || undefined,
    })
    setName(''); setDescription(''); setLlmId(''); setMtId(''); setTmId(''); setTermId('')
    setShowForm(false)
  }

  function pillsFor(t: TranslationTemplate) {
    const items = [
      t.llmId && { label: integrations.find(i => i.id === t.llmId)?.name, color: 'bg-indigo-50 text-indigo-700' },
      t.mtId && { label: integrations.find(i => i.id === t.mtId)?.name, color: 'bg-blue-50 text-blue-700' },
      t.tmId && { label: integrations.find(i => i.id === t.tmId)?.name, color: 'bg-emerald-50 text-emerald-700' },
      t.terminologyId && { label: integrations.find(i => i.id === t.terminologyId)?.name, color: 'bg-violet-50 text-violet-700' },
    ].filter(Boolean) as { label: string | undefined; color: string }[]
    return items.filter(x => x.label)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Reusable sets of MT, TM, LLM and terminology configurations.</p>
        <button
          onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
        >
          <Plus size={12} />
          New Template
        </button>
      </div>

      {showForm && (
        <div className="border border-indigo-200 rounded-xl p-4 bg-indigo-50/50 space-y-3">
          <h4 className="text-sm font-semibold text-gray-800">New Translation Template</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1">Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Full AI Pipeline"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1">Description</label>
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
            </div>
            {[
              { label: 'LLM / AI Assistant', options: llms, value: llmId, onChange: setLlmId },
              { label: 'Machine Translation', options: mts, value: mtId, onChange: setMtId },
              { label: 'Translation Memory', options: tms, value: tmId, onChange: setTmId },
              { label: 'Terminology', options: terms, value: termId, onChange: setTermId },
            ].map(({ label, options, value, onChange }) => (
              <div key={label}>
                <label className="block text-xs text-gray-500 mb-1">{label}</label>
                <select value={value} onChange={e => onChange(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white">
                  <option value="">None</option>
                  {options.map(i => (
                    <option key={i.id} value={i.id}>{i.name}{i.status === 'disconnected' ? ' ⚠' : ''}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} disabled={!name.trim()} className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 font-medium">Save Template</button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {translationTemplates.map(t => (
          <div key={t.id} className="border border-gray-200 rounded-xl p-4 bg-white hover:border-indigo-200 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <FileStack size={14} className="text-indigo-500 shrink-0" />
                  <span className="font-semibold text-gray-900 text-sm">{t.name}</span>
                </div>
                {t.description && <p className="text-xs text-gray-400 mt-0.5 ml-5">{t.description}</p>}
                <div className="flex flex-wrap gap-1.5 mt-2 ml-5">
                  {pillsFor(t).map((p, i) => (
                    <span key={i} className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.color}`}>{p.label}</span>
                  ))}
                  {pillsFor(t).length === 0 && <span className="text-xs text-gray-400">No integrations configured</span>}
                </div>
              </div>
              <button onClick={() => deleteTranslationTemplate(t.id)}
                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Project Templates tab ───────────────────────────────────────────────────

const ALL_LANGS = ['EN', 'FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'JA', 'ZH']

function ProjectTemplatesTab() {
  const { translationTemplates, projectTemplates, addProjectTemplate, deleteProjectTemplate, getTranslationTemplate } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [sourceLangs, setSourceLangs] = useState<string[]>(['EN'])
  const [targetLangs, setTargetLangs] = useState<string[]>([])
  const [selectedTTs, setSelectedTTs] = useState<string[]>([])

  function toggleLang(lang: string, list: string[], setList: (v: string[]) => void) {
    setList(list.includes(lang) ? list.filter(l => l !== lang) : [...list, lang])
  }

  function toggleTT(id: string) {
    setSelectedTTs(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
  }

  function handleSave() {
    if (!name.trim() || sourceLangs.length === 0 || targetLangs.length === 0) return
    addProjectTemplate({ name: name.trim(), description: description.trim() || undefined, sourceLanguages: sourceLangs, targetLanguages: targetLangs, translationTemplateIds: selectedTTs })
    setName(''); setDescription(''); setSourceLangs(['EN']); setTargetLangs([]); setSelectedTTs([])
    setShowForm(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Project blueprints with language pairs and translation templates.</p>
        <button
          onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
        >
          <Plus size={12} />
          New Template
        </button>
      </div>

      {showForm && (
        <div className="border border-indigo-200 rounded-xl p-4 bg-indigo-50/50 space-y-4">
          <h4 className="text-sm font-semibold text-gray-800">New Project Template</h4>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. EU Localization Bundle"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Description</label>
            <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-2">Source Languages *</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_LANGS.map(l => (
                <button key={l} onClick={() => toggleLang(l, sourceLangs, setSourceLangs)}
                  className={`px-2.5 py-1 text-xs rounded-lg border font-mono font-medium transition-colors ${sourceLangs.includes(l) ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-500 hover:border-indigo-300'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-2">Target Languages *</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_LANGS.map(l => (
                <button key={l} onClick={() => toggleLang(l, targetLangs, setTargetLangs)}
                  className={`px-2.5 py-1 text-xs rounded-lg border font-mono font-medium transition-colors ${targetLangs.includes(l) ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-500 hover:border-emerald-300'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-2">Translation Templates</label>
            <div className="space-y-1.5">
              {translationTemplates.map(tt => (
                <label key={tt.id} className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="checkbox" checked={selectedTTs.includes(tt.id)} onChange={() => toggleTT(tt.id)}
                    className="rounded text-indigo-600 focus:ring-indigo-300" />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{tt.name}</span>
                  {tt.description && <span className="text-xs text-gray-400">{tt.description}</span>}
                </label>
              ))}
              {translationTemplates.length === 0 && <p className="text-xs text-gray-400">No translation templates yet.</p>}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} disabled={!name.trim() || sourceLangs.length === 0 || targetLangs.length === 0}
              className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 font-medium">
              Save Template
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {projectTemplates.map(pt => (
          <div key={pt.id} className="border border-gray-200 rounded-xl p-4 bg-white hover:border-indigo-200 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Layers size={14} className="text-emerald-500 shrink-0" />
                  <span className="font-semibold text-gray-900 text-sm">{pt.name}</span>
                </div>
                {pt.description && <p className="text-xs text-gray-400 mt-0.5 ml-5">{pt.description}</p>}
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 ml-5">
                  <span className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">From:</span>{' '}
                    <span className="font-mono">{pt.sourceLanguages.join(', ')}</span>
                  </span>
                  <span className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">To:</span>{' '}
                    <span className="font-mono">{pt.targetLanguages.join(', ')}</span>
                  </span>
                </div>
                {pt.translationTemplateIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5 ml-5">
                    {pt.translationTemplateIds.map(id => {
                      const tt = getTranslationTemplate(id)
                      return tt ? (
                        <span key={id} className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">{tt.name}</span>
                      ) : null
                    })}
                  </div>
                )}
              </div>
              <button onClick={() => deleteProjectTemplate(pt.id)}
                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Task Templates tab ──────────────────────────────────────────────────────

function TaskTemplatesTab() {
  const { taskTemplates, addTaskTemplate, deleteTaskTemplate } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [tasks, setTasks] = useState(DEFAULT_PIPELINE_TASKS.map((t, i) => ({ ...t, id: `new-${i}` })))

  function handleSave() {
    if (!name.trim()) return
    addTaskTemplate({ name: name.trim(), description: description.trim() || undefined, tasks })
    setName(''); setDescription('')
    setTasks(DEFAULT_PIPELINE_TASKS.map((t, i) => ({ ...t, id: `new-${i}` })))
    setShowForm(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Define reusable task pipelines for your projects.</p>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
          <Plus size={12} />New Template
        </button>
      </div>

      {showForm && (
        <div className="border border-indigo-200 rounded-xl p-4 bg-indigo-50/50 space-y-4">
          <h4 className="text-sm font-semibold text-gray-800">New Task Template</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. AI-First Pipeline"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Description</label>
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-2">Task pipeline</label>
              <TaskPipelineEditor tasks={tasks} onChange={setTasks} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} disabled={!name.trim()} className="px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 font-medium">Save Template</button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {taskTemplates.map(tt => (
          <div key={tt.id} className="border border-gray-200 rounded-xl p-4 bg-white">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Workflow size={14} className="text-indigo-500" />
                  <span className="font-semibold text-gray-900 text-sm">{tt.name}</span>
                </div>
                {tt.description && <p className="text-xs text-gray-400 mt-0.5 ml-5">{tt.description}</p>}
              </div>
              <button onClick={() => deleteTaskTemplate(tt.id)}
                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                <Trash2 size={13} />
              </button>
            </div>
            <div className="space-y-1">
              {tt.tasks.map((task, i) => {
                const TASK_STYLE: Record<string, string> = {
                  analysis: 'bg-gray-100 text-gray-500',
                  convert: 'bg-gray-100 text-gray-500',
                  apply_tm: 'bg-emerald-100 text-emerald-700',
                  apply_terminology: 'bg-violet-100 text-violet-700',
                  apply_mt: 'bg-blue-100 text-blue-700',
                  apply_llm: 'bg-indigo-100 text-indigo-700',
                }
                return (
                  <div key={task.id} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium ${TASK_STYLE[task.type]} ${!task.enabled ? 'opacity-40 line-through' : ''}`}>
                    <span className="text-gray-400 font-mono text-[10px] shrink-0">{String(i + 1).padStart(2, '0')}</span>
                    {task.label}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Settings modal ──────────────────────────────────────────────────────────

type SettingsTab = 'profile' | 'usage' | 'integrations' | 'translation-templates' | 'project-templates' | 'task-templates'

function SettingsModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<SettingsTab>('profile')
  const { projects, integrations } = useStore()

  const totalWords = projects.reduce((s, p) => s + p.files.reduce((fs, f) => fs + f.wordCount, 0), 0)
  const totalSegs = projects.reduce((s, p) => s + p.files.reduce((fs, f) => fs + f.segments.length, 0), 0)
  const translatedSegs = projects.reduce((s, p) => s + p.files.reduce((fs, f) => fs + f.segments.filter(seg => seg.target).length, 0), 0)
  const connectedCount = integrations.filter(i => i.status === 'connected').length

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile & Account', icon: <User size={15} /> },
    { id: 'usage', label: 'Usage', icon: <BarChart3 size={15} /> },
    { id: 'integrations', label: 'Integrations', icon: <Plug size={15} /> },
    { id: 'translation-templates', label: 'Translation Templates', icon: <FileStack size={15} /> },
    { id: 'project-templates', label: 'Project Templates', icon: <Layers size={15} /> },
    { id: 'task-templates', label: 'Task Templates', icon: <Workflow size={15} /> },
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">Settings</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Tab sidebar */}
          <div className="w-52 shrink-0 border-r border-gray-100 py-4 px-3 space-y-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${tab === t.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">

            {tab === 'profile' && (
              <div className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shrink-0">
                    AF
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-lg">Alexandru Florescu</p>
                    <p className="text-sm text-gray-500">aflorescu@rws.com</p>
                    <span className="inline-block mt-1 text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full font-medium">Pro Plan</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-700">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Full Name', value: 'Alexandru Florescu' },
                      { label: 'Email', value: 'aflorescu@rws.com' },
                      { label: 'Company', value: 'Microsoft' },
                      { label: 'Role', value: 'Localization Manager' },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <label className="block text-xs text-gray-500 mb-1">{label}</label>
                        <input defaultValue={value}
                          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5 space-y-3">
                  <h3 className="text-sm font-semibold text-gray-700">Preferences</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Default Source Language</label>
                      <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50">
                        {LANGS.map(l => <option key={l} selected={l === 'EN'}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Default Target Language</label>
                      <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50">
                        {LANGS.map(l => <option key={l} selected={l === 'FR'}>{l}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {tab === 'usage' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">This Month</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Words Processed', value: totalWords.toLocaleString(), sub: 'across all projects', color: 'bg-indigo-50 text-indigo-700' },
                      { label: 'Segments Translated', value: `${translatedSegs}/${totalSegs}`, sub: `${Math.round((translatedSegs / Math.max(totalSegs, 1)) * 100)}% completion rate`, color: 'bg-emerald-50 text-emerald-700' },
                      { label: 'Active Projects', value: projects.length, sub: `${projects.reduce((s, p) => s + p.files.length, 0)} files total`, color: 'bg-violet-50 text-violet-700' },
                      { label: 'Integrations', value: `${connectedCount} active`, sub: 'of 9 available', color: 'bg-amber-50 text-amber-700' },
                    ].map(stat => (
                      <div key={stat.label} className={`rounded-xl p-4 ${stat.color}`}>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs font-semibold mt-0.5">{stat.label}</p>
                        <p className="text-xs opacity-70 mt-0.5">{stat.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Plan</h3>
                  <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl p-5 text-white">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-lg">Pro Plan</p>
                        <p className="text-sm opacity-80 mt-0.5">Unlimited projects · 5M words/mo · All integrations</p>
                      </div>
                      <span className="bg-white/20 text-white text-xs font-semibold px-2.5 py-1 rounded-full">Active</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
                      <p className="text-sm opacity-70">Renews July 24, 2026</p>
                      <button className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg font-medium transition-colors">
                        Manage Plan
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">API Usage (current month)</h3>
                  {[
                    { label: 'Claude (Anthropic)', used: 142000, limit: 1000000, color: 'bg-indigo-500' },
                    { label: 'DeepL Pro', used: 1240000, limit: 5000000, color: 'bg-blue-500' },
                  ].map(item => (
                    <div key={item.label} className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>{item.label}</span>
                        <span>{(item.used / 1000).toFixed(0)}k / {(item.limit / 1000000).toFixed(0)}M chars</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${(item.used / item.limit) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'integrations' && <IntegrationsTab />}
            {tab === 'translation-templates' && <TranslationTemplatesTab />}
            {tab === 'project-templates' && <ProjectTemplatesTab />}
            {tab === 'task-templates' && <TaskTemplatesTab />}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Sidebar ────────────────────────────────────────────────────────────

export default function Sidebar() {
  const { projects, addStandaloneFile, renameProject, removeProject } = useStore()
  const navigate = useNavigate()
  const [projectsOpen, setProjectsOpen] = useState(true)
  const [filesOpen, setFilesOpen] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const [projectMenuId, setProjectMenuId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const regularProjects = projects.filter(p => p.scope !== 'file')
  const fileProjects = projects.filter(p => p.scope === 'file')

  // Close profile menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false)
      }
    }
    if (showProfileMenu) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showProfileMenu])

  // Close project context menu on outside click
  useEffect(() => {
    if (!projectMenuId) return
    function handleClick() { setProjectMenuId(null) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [projectMenuId])

  function handleAddFile() {
    const projId = addStandaloneFile('new_document.docx', 'EN', 'FR')
    // find after store update — use a short timeout to allow state to settle
    setTimeout(() => {
      const updated = useStore.getState().projects.find(p => p.id === projId)
      if (updated && updated.files[0]) {
        navigate(`/projects/${projId}/files/${updated.files[0].id}`)
      }
    }, 0)
  }

  return (
    <>
      <aside className="w-60 shrink-0 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Languages size={17} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-base">TranslateOS</span>
        </div>

        {/* Scrollable area */}
        <div className="flex-1 overflow-y-auto py-3 flex flex-col gap-1">
          {/* New Session button */}
          <div className="px-3 mb-2">
            <NavLink
              to="/session"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full ${isActive ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`
              }
            >
              <MessageSquarePlus size={15} className="shrink-0" />
              + New session
            </NavLink>
          </div>

          {/* PROJECTS section */}
          <div className="px-3 mb-1">
            <div className="flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <button onClick={() => setProjectsOpen(o => !o)} className="flex items-center gap-1 hover:text-gray-700">
                {projectsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                Projects
              </button>
            </div>
          </div>

          {projectsOpen && (
            <div className="px-3 space-y-0.5 mb-2">
              {regularProjects.map(p => (
                <div key={p.id} className="relative group">
                  <NavLink to={`/projects/${p.id}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors pr-8 ${isActive ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`
                    }>
                    <FolderOpen size={14} className="shrink-0" />
                    {renamingId === p.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={e => setRenameValue(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') { renameProject(p.id, renameValue || p.name); setRenamingId(null) }
                          if (e.key === 'Escape') setRenamingId(null)
                        }}
                        onBlur={() => { renameProject(p.id, renameValue || p.name); setRenamingId(null) }}
                        onClick={e => e.preventDefault()}
                        className="flex-1 bg-white border border-indigo-300 rounded px-1 py-0.5 text-sm focus:outline-none min-w-0"
                      />
                    ) : (
                      <span className="truncate flex-1">{p.name}</span>
                    )}
                  </NavLink>
                  <button
                    onClick={e => { e.preventDefault(); e.stopPropagation(); setProjectMenuId(prev => prev === p.id ? null : p.id) }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-all"
                  >
                    <MoreHorizontal size={13} />
                  </button>
                  {projectMenuId === p.id && (
                    <div className="absolute right-0 top-full mt-0.5 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1 overflow-hidden">
                      <button
                        onClick={e => { e.preventDefault(); setRenameValue(p.name); setRenamingId(p.id); setProjectMenuId(null) }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Pencil size={12} />
                        Rename
                      </button>
                      <button
                        onClick={e => { e.preventDefault(); removeProject(p.id); setProjectMenuId(null) }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={12} />
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {regularProjects.length === 0 && (
                <div className="px-2 py-3 text-center">
                  <p className="text-xs text-gray-400 mb-2">No projects yet</p>
                  <NavLink
                    to="/session"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 font-medium transition-colors"
                  >
                    <Plus size={11} />
                    Create your first project
                  </NavLink>
                </div>
              )}
            </div>
          )}

          {/* FILES section */}
          <div className="px-3 mb-1">
            <div className="flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <button onClick={() => setFilesOpen(o => !o)} className="flex items-center gap-1 hover:text-gray-700">
                {filesOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                Files
              </button>
            </div>
          </div>

          {filesOpen && (
            <div className="px-3 space-y-0.5">
              {fileProjects.map(p => (
                <div key={p.id} className="relative group">
                  <NavLink
                    to={`/projects/${p.id}/files/${p.files[0]?.id}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors pr-8 ${isActive ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`
                    }
                  >
                    <FileText size={14} className="shrink-0" />
                    {renamingId === p.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={e => setRenameValue(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') { renameProject(p.id, renameValue || p.name); setRenamingId(null) }
                          if (e.key === 'Escape') setRenamingId(null)
                        }}
                        onBlur={() => { renameProject(p.id, renameValue || p.name); setRenamingId(null) }}
                        onClick={e => e.preventDefault()}
                        className="flex-1 bg-white border border-indigo-300 rounded px-1 py-0.5 text-sm focus:outline-none min-w-0"
                      />
                    ) : (
                      <span className="truncate flex-1">{p.name}</span>
                    )}
                  </NavLink>
                  <button
                    onClick={e => { e.preventDefault(); e.stopPropagation(); setProjectMenuId(prev => prev === p.id ? null : p.id) }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-all"
                  >
                    <MoreHorizontal size={13} />
                  </button>
                  {projectMenuId === p.id && (
                    <div className="absolute right-0 top-full mt-0.5 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1 overflow-hidden">
                      <button
                        onClick={e => { e.preventDefault(); setRenameValue(p.name); setRenamingId(p.id); setProjectMenuId(null) }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Pencil size={12} />
                        Rename
                      </button>
                      <button
                        onClick={e => { e.preventDefault(); removeProject(p.id); setProjectMenuId(null) }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={12} />
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {fileProjects.length === 0 && (
                <div className="px-2 py-3 text-center">
                  <p className="text-xs text-gray-400 mb-2">No standalone files yet</p>
                  <button
                    onClick={handleAddFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 font-medium transition-colors"
                  >
                    <Plus size={11} />
                    Add a file
                  </button>
                </div>
              )}
              {fileProjects.length > 0 && (
                <button
                  onClick={handleAddFile}
                  className="flex items-center gap-2 px-2 py-1.5 text-xs text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors w-full mt-1"
                >
                  <Plus size={12} className="shrink-0" />
                  Add file
                </button>
              )}
            </div>
          )}
        </div>

        {/* Profile section */}
        <div className="border-t border-gray-100 p-3 relative" ref={menuRef}>
          {/* Profile menu popover */}
          {showProfileMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="font-semibold text-gray-900 text-sm">Alexandru Florescu</p>
                <p className="text-xs text-gray-400 mt-0.5">aflorescu@rws.com</p>
              </div>
              <div className="py-1">
                {[
                  {
                    icon: <Settings size={15} />, label: 'Settings',
                    action: () => { setShowSettings(true); setShowProfileMenu(false) }
                  },
                  {
                    icon: <Globe2 size={15} />, label: 'Languages',
                    action: () => setShowProfileMenu(false)
                  },
                  {
                    icon: <HelpCircle size={15} />, label: 'Get Help',
                    action: () => { setShowHelp(true); setShowProfileMenu(false) }
                  },
                ].map(item => (
                  <button key={item.label} onClick={item.action}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left">
                    <span className="text-gray-400">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="border-t border-gray-100 py-1">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left">
                  Sign out
                </button>
              </div>
            </div>
          )}

          {/* Profile button */}
          <button
            onClick={() => setShowProfileMenu(o => !o)}
            className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-100 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
              AF
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-gray-900 truncate">Alexandru Florescu</p>
              <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full inline-block" />
                Microsoft
              </p>
            </div>
            <ChevronUp size={13} className={`text-gray-400 shrink-0 transition-transform ${showProfileMenu ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </aside>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </>
  )
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
            <Languages size={20} className="text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-gray-900">TranslateOS — Demo Guide</h2>
            <p className="text-sm text-gray-500 mt-0.5">This is a high-fidelity mockup, not a live system.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors mt-0.5">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
          <Section
            emoji="🎭"
            title="Everything is simulated"
            text="No files are actually uploaded, no real translations are processed, and no AI APIs are called. All content — projects, files, segments, translations — is pre-seeded mock data that lives entirely in memory."
          />
          <Section
            emoji="📁"
            title="Starting fresh"
            text="The demo starts with an empty workspace — no pre-loaded projects. Use the New Session button to create your first project. It will auto-generate three standard files (.docx, .html, .json) so you can explore all preview and editing features right away."
          />
          <Section
            emoji="✨"
            title="How to create a project"
            text='Click the + button in the sidebar and chat with the AI assistant. It will ask for a project name, target languages (multi-select), and optional instructions. You can also attach "files" — they are synthetic and generated from templates.'
          />
          <Section
            emoji="🌍"
            title="Mock translations (DE, IT, RO, FR, ES)"
            text="When you ask the chat panel to translate segments, the app looks up pre-written professional translations for all known seed sentences. Unknown text falls back to a word-level dictionary. No network call is made."
          />
          <Section
            emoji="💬"
            title="AI chat is scripted"
            text='The chat panel responds to keywords like "translate all", "run pipeline", "apply MT", "refine tone", and "review accuracy". Each triggers a different scripted workflow that streams translations into the segment editor live.'
          />
          <Section
            emoji="👁️"
            title="Live preview"
            text="The preview panel in the project view renders a beautified HTML version of your file as segments are translated. Open files via the Files dropdown, view them side-by-side, and resize panels by dragging the dividers."
          />
          <Section
            emoji="⚙️"
            title="Settings & integrations"
            text="The Settings panel (gear icon or profile menu) lets you configure mock MT engines, TM databases, and LLM providers. These are cosmetic — they label which resource is referenced in chat responses but don't affect actual translation logic."
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <p className="text-xs text-gray-400">Built with React 19 · Zustand · Tailwind v4</p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-xl shrink-0 mt-0.5">{emoji}</span>
      <div>
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{text}</p>
      </div>
    </div>
  )
}


