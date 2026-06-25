import { useState } from 'react'
import { Database, Globe, Zap, BookOpen, ClipboardCopy, PanelRight, ChevronsUpDown } from 'lucide-react'
import type { Segment } from '../types'

export type SourceFilterType = 'all' | 'tm' | 'mt' | 'llm' | 'terminology'
type SourceType = 'tm' | 'mt' | 'llm' | 'terminology'

interface Hint {
  type: SourceType
  label: string
  content: string
  score?: number
}

const TYPE_META: Record<SourceType, { icon: React.ReactNode; color: string; bg: string; border: string; tag: string }> = {
  tm:          { icon: <Database size={11} />,  color: 'text-emerald-700', bg: 'bg-emerald-50',  border: 'border-emerald-200', tag: 'TM' },
  mt:          { icon: <Globe size={11} />,     color: 'text-blue-700',    bg: 'bg-blue-50',     border: 'border-blue-200',    tag: 'MT' },
  llm:         { icon: <Zap size={11} />,       color: 'text-indigo-700',  bg: 'bg-indigo-50',   border: 'border-indigo-200',  tag: 'LLM' },
  terminology: { icon: <BookOpen size={11} />,  color: 'text-violet-700',  bg: 'bg-violet-50',   border: 'border-violet-200',  tag: 'Term' },
}

const FILTER_OPTIONS: { value: SourceFilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'tm', label: 'TM' },
  { value: 'mt', label: 'MT' },
  { value: 'llm', label: 'LLM' },
  { value: 'terminology', label: 'Terminology' },
]

const WORD_MAP: Record<string, string> = {
  this: 'Ce', report: 'rapport', presents: 'présente', the: 'Le', board: 'conseil',
  approved: 'a approuvé', revenue: 'chiffre d\'affaires', grew: 'a augmenté',
  welcome: 'Bienvenue', save: 'Enregistrer', cancel: 'Annuler', loading: 'Chargement',
  operating: 'exploitation', consolidated: 'consolidé', total: 'total', cash: 'trésorerie',
  terms: 'conditions', privacy: 'confidentialité', shareholders: 'actionnaires',
  looking: 'perspective', workforce: 'effectif', customers: 'clients',
}

function mockTranslate(source: string, suffix = ''): string {
  const out = source.split(' ').map(w => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '')
    return WORD_MAP[clean] ?? w
  }).join(' ')
  return suffix ? out + suffix : out
}

function generateHints(seg: Segment): Hint[] {
  const src = seg.source
  const score = 70 + (src.length % 28)
  return [
    { type: 'tm',  label: 'Corporate TM — Global', score, content: mockTranslate(src) },
    { type: 'mt',  label: 'DeepL Pro',  content: mockTranslate(src, ' [DeepL]') },
    { type: 'llm', label: 'Claude (Anthropic)', content: mockTranslate(src, ' [Claude]') },
    ...(/\b(service|data|term|policy|board|intellectual)\b/i.test(src)
      ? [{ type: 'terminology' as SourceType, label: 'Corporate Termbase',
          content: src.match(/\b[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*\b/)?.[0]
            ? `Match: "${src.match(/\b[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*\b/)![0]}" → use preferred term`
            : 'Preferred term: use standard terminology' }]
      : []),
  ]
}

interface Props {
  segment: Segment | undefined
  visible: boolean
  docked: boolean         // true = shown in right panel; false = shown inline above segments
  filter: SourceFilterType
  onFilterChange: (f: SourceFilterType) => void
  onToggleVisible: () => void
  onToggleDocked: () => void
  onApply: (content: string) => void
}

export default function TranslationSourceBar({
  segment, visible, docked, filter, onFilterChange, onToggleVisible, onToggleDocked, onApply,
}: Props) {
  const [appliedIdx, setAppliedIdx] = useState<number | null>(null)

  if (!segment) return null

  const allHints = generateHints(segment)
  const hints = filter === 'all' ? allHints : allHints.filter(h => h.type === filter)

  function apply(content: string, idx: number) {
    onApply(content)
    setAppliedIdx(idx)
    setTimeout(() => setAppliedIdx(null), 1400)
  }

  const controls = (
    <div className={`flex items-center gap-1.5 shrink-0 border-b border-gray-100 px-3 py-1.5 ${docked ? 'bg-white' : 'bg-gray-50'}`}>
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide shrink-0 mr-0.5">Sources</span>
      <div className="flex gap-1 flex-1 flex-wrap">
        {FILTER_OPTIONS.map(opt => (
          <button key={opt.value} onClick={() => onFilterChange(opt.value)}
            className={`px-2 py-0.5 text-xs rounded-full border font-medium transition-colors ${filter === opt.value ? 'bg-gray-800 text-white border-gray-800' : 'border-gray-200 text-gray-500 hover:border-gray-400'}`}>
            {opt.label}
          </button>
        ))}
      </div>
      <button onClick={onToggleDocked} title={docked ? 'Move inline' : 'Dock to side'}
        className={`p-1 rounded hover:bg-gray-100 transition-colors shrink-0 ${docked ? 'text-indigo-600' : 'text-gray-400'}`}>
        <PanelRight size={13} />
      </button>
      <button onClick={onToggleVisible}
        className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors shrink-0">
        <ChevronsUpDown size={13} />
      </button>
    </div>
  )

  const body = visible && (
    docked ? (
      /* Docked: list layout, scrollable */
      <div className="overflow-y-auto">
        {hints.length === 0
          ? <p className="px-4 py-3 text-xs text-gray-400 italic">No suggestions for this filter.</p>
          : hints.map((hint, i) => {
              const meta = TYPE_META[hint.type]
              return (
                <div key={i} className="px-3 py-2.5 border-b border-gray-50 hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${meta.color} ${meta.bg} border ${meta.border} px-1.5 py-0.5 rounded-full`}>
                      {meta.icon}
                      {hint.type === 'tm' ? `${meta.tag} ${hint.score}%` : meta.tag}
                    </span>
                    <span className="text-xs text-gray-400 truncate flex-1">{hint.label}</span>
                    <button onClick={() => apply(hint.content, i)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-indigo-600 font-medium shrink-0">
                      {appliedIdx === i ? '✓ Applied' : <><ClipboardCopy size={10} />Apply</>}
                    </button>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">{hint.content}</p>
                </div>
              )
            })
        }
      </div>
    ) : (
      /* Inline: card row layout */
      <div className="flex gap-2 px-3 py-2 flex-wrap border-b border-gray-100 bg-white">
        {hints.length === 0
          ? <p className="text-xs text-gray-400 italic py-1">No suggestions.</p>
          : hints.map((hint, i) => {
              const meta = TYPE_META[hint.type]
              return (
                <div key={i} className={`flex-1 min-w-[160px] max-w-xs border rounded-lg px-2.5 py-2 ${meta.border} ${meta.bg} relative group`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${meta.color}`}>
                      {meta.icon}
                      {hint.type === 'tm' ? `${meta.tag} ${hint.score}%` : meta.tag}
                    </span>
                    <span className="text-xs text-gray-400 truncate">{hint.label}</span>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">{hint.content}</p>
                  <button onClick={() => apply(hint.content, i)}
                    className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-xs bg-white border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600 font-medium shadow-sm">
                    {appliedIdx === i ? '✓' : 'Apply'}
                  </button>
                </div>
              )
            })
        }
      </div>
    )
  )

  return <>{controls}{body}</>
}
